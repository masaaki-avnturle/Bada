#!/usr/bin/env python3
# =====================================================================
# selftest-boot.py — boot an installed Bada 9W image in QEMU and verify it
# =====================================================================
# Boots a disk image produced by bada9w-install.sh (BIOS, serial console),
# waits for the Bada 9W auto-login session, then — from inside the running OS —
# fetches the w9wm control-panel desktop on :9000 and checks it responds.
#
#   python3 selftest-boot.py <image> [serial.log]
#
# Exit 0 only if the OS booted into the Bada 9W session AND the desktop served
# HTTP 200 containing the w9wm marker. Otherwise exit 1.
import os, re, socket, subprocess, sys, tempfile, threading, time

IMG = sys.argv[1]
LOG = sys.argv[2] if len(sys.argv) > 2 else os.path.join(tempfile.gettempdir(), "bada9w-serial.log")
SOCK = os.path.join(tempfile.mkdtemp(), "serial.sock")
PORT = os.environ.get("BADA_PORT", "9000")

qemu = subprocess.Popen([
    "qemu-system-x86_64", "-machine", "pc", "-m", "1024",
    "-drive", f"file={IMG},format=raw,if=ide",
    "-serial", f"unix:{SOCK},server,nowait",
    "-display", "none", "-no-reboot", "-net", "none",
], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

for _ in range(120):
    if os.path.exists(SOCK): break
    time.sleep(0.25)
time.sleep(0.5)
try:
    s = socket.socket(socket.AF_UNIX); s.connect(SOCK)
except OSError as e:
    print("FAIL: could not attach to the VM serial console:", e); qemu.kill(); sys.exit(1)
s.settimeout(1.0)

buf = bytearray(); logf = open(LOG, "wb")
def pump():
    while True:
        try:
            d = s.recv(4096)
            if not d: break
            buf.extend(d); logf.write(d); logf.flush()
        except socket.timeout: continue
        except OSError: break
threading.Thread(target=pump, daemon=True).start()

def wait_re(pat, timeout):
    rx = re.compile(pat.encode()); end = time.time() + timeout
    while time.time() < end:
        if rx.search(buf): return True
        time.sleep(0.5)
    return False

def send(line): s.sendall(line.encode() + b"\n")

def finish(code):
    try: send("poweroff")
    except Exception: pass
    time.sleep(6)
    try: qemu.terminate(); qemu.wait(timeout=10)
    except Exception: qemu.kill()
    s.close(); logf.close()
    print(f"serial log: {LOG}")
    sys.exit(code)

# 1) booted into the Bada 9W auto-login session?
if not wait_re(r"bada@bada9w", 300):
    print("FAIL: did not reach the Bada 9W auto-login shell"); finish(1)
if not wait_re(r"Bada 9W\s+.*control panel", 10) and b"Bada 9W" not in buf:
    print("FAIL: Bada 9W session banner not shown"); finish(1)
print("PASS: booted into the Bada 9W session (auto-login)")

# 2) does the w9wm desktop actually serve from inside the OS?
# the service boots Bada::OS::System at startup (CPU-heavy under TCG), so give
# the prompt a moment and let the probe retry generously while it binds.
time.sleep(6); send(""); time.sleep(2)
# The marker is assembled at runtime (%w{...}.join), so the literal never
# appears in the typed command — otherwise wait_re would match the echo.
probe = (
    "ruby -rnet/http -e 'tag=%w{BADA RSLT}.join;60.times{begin;"
    f"r=Net::HTTP.get_response(URI(%q{{http://127.0.0.1:{PORT}/}}));"
    "puts %Q{#{tag} code=#{r.code} w9wm=#{r.body.include?(%q{w9wm})}};exit;"
    "rescue=>e;sleep 2;end};puts %Q{#{tag} code=000 w9wm=false}'"
)
send(probe)
if not wait_re(r"BADARSLT code=", 150):
    print("FAIL: desktop self-test produced no result"); finish(1)
m = re.search(rb"BADARSLT code=(\d+) w9wm=(true|false)", bytes(buf))
code = m.group(1).decode() if m else "???"; w9 = m.group(2).decode() if m else "???"
print(f"desktop self-test: HTTP {code}, w9wm markup present={w9}")
if code == "200" and w9 == "true":
    print("PASS: the w9wm control-panel desktop is served on :" + PORT); finish(0)
print("FAIL: the w9wm desktop did not serve correctly"); finish(1)
