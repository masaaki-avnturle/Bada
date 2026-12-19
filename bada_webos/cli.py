#!/usr/bin/env python3
"""bada-webos — command line for the Bada Web OS.

Subcommands
  boot [--html PATH]   boot the whole OS, print the report, write the desktop
  qec [--kind --qubit] run Shor-9 error correction (single case, or --all)
  rails NAME f:type..  transpile a Rails scaffold into an OS app
  ultranet             boot the ultranetwork (TupleSpace/XOR/gravity/repeater)
  android              install + launch the Android 12 demo app
  wm                   demo the w9wm window manager (ASCII)
  term [-i]            terminal bundling bash + vim + emacs (-i interactive)
  run FILE.bada        run a Bada application through the kernel
"""

from __future__ import annotations

import argparse
import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
_ROOT = os.path.dirname(_HERE)
for p in (_HERE, _ROOT, os.path.join(_ROOT, "bada_silent_vim")):
    if p not in sys.path:
        sys.path.insert(0, p)

from webos import BadaWebOS                                   # noqa: E402
from quantum.shor9 import demo_correct                       # noqa: E402
from railsbridge.rails_to_os import (RailsField, RailsResource,  # noqa
                                     RailsToOS)
from ultranet import UltraNetwork                            # noqa: E402
from android.installer import Android12Installer, AndroidManifest  # noqa
from wm.w9wm import W9wm                                     # noqa: E402
from kernel.kernel import QuantumKernel                      # noqa: E402
from terminal import Terminal                                # noqa: E402


def cmd_boot(args):
    os_ = BadaWebOS()
    r = os_.boot()
    print("== BadaWebOS boot report ==")
    print(f"Shor-9 QEC : {r['qec']['injected']} -> {r['qec']['recovery']} "
          f"-> fidelity {r['qec']['fidelity_corrected']} "
          f"({'OK' if r['qec']['ok'] else 'FAIL'})")
    print(f"objects    : {r['objects']}")
    print(f"drivers    : {r['drivers']}")
    print(f"windows    : {[w for w, _ in r['windows']]}")
    print(f"ultranet   : XOR acc {r['ultranetwork']['xor']['accuracy']}, "
          f"propagation {r['ultranetwork']['propagation']['strengths']}")
    print(f"settings   : layout={r['settings']['layout']} "
          f"font_scale={r['settings']['font_scale']} "
          f"(cloud v{r['cloud_version']})")
    print(f"android    : {r['android']}")
    if args.html:
        os_.save_html(args.html)
        print(f"desktop    : {args.html}")


def cmd_qec(args):
    if args.all:
        ok = 0
        for kind in ("X", "Y", "Z"):
            for q in range(9):
                d = demo_correct(kind, q)
                ok += d["fidelity_after"] > 0.999
                print(f"{kind}@{q}: syndrome {d['syndrome']} -> "
                      f"{d['recovery']} fidelity {d['fidelity_after']:.4f}")
        print(f"\n{ok}/27 single-qubit errors corrected")
    else:
        d = demo_correct(args.kind, args.qubit)
        for k, v in d.items():
            print(f"{k:18}: {v}")


def cmd_rails(args):
    fields = []
    for spec in args.fields:
        name, _, typ = spec.partition(":")
        fields.append(RailsField(name, typ or "string"))
    app = RailsToOS().transpile(RailsResource(args.name, fields))
    print(f"OS app   : {app.name}")
    print(f"object   : {app.object_schema}")
    print(f"methods  : {app.methods}")
    print(f"routes   : {app.routes}")
    print(f"driver   : {app.driver}")
    print(f"\n--- index window template ---\n{app.windows['index']}")


def cmd_ultranet(args):
    r = UltraNetwork().boot()
    print("TupleSpace output:", r["tuplespace"]["output"])
    print("Akashic store    :", r["tuplespace"]["tuplespace"])
    print("XOR truth table  :", r["xor"]["truth_table"],
          "acc", r["xor"]["accuracy"])
    print("propagation      :", r["propagation"]["strengths"])
    print("gravity-gated    :", r["propagation"]["gravity_gated"])


def cmd_android(args):
    inst = Android12Installer()
    m = AndroidManifest("com.bada.notes", "Bada Notes", target_sdk=31,
                        permissions=["android.permission.INTERNET",
                                     "android.permission.CAMERA",
                                     "android.permission.BLUETOOTH_CONNECT"])
    inst.install(m)
    print(inst.launch("com.bada.notes"))
    print("\n".join(inst.log))


def cmd_wm(args):
    wm = W9wm()
    wm.new_window("rio", 10, 10, 300, 180)
    wm.new_window("acme", 120, 80, 400, 240)
    wm.switch_screen(2)
    wm.new_window("stats", 60, 40, 280, 160)
    wm.switch_screen(0)
    print(wm.render_ascii())
    print("\nroot menu:", wm.root_menu())


def cmd_term(args):
    t = Terminal()
    if args.interactive:
        # real keyboard input: vim/emacs open an interactive editor
        t.interactive(force_line=args.line)
        return
    # scripted demo: bash + vim + emacs over one VFS
    t.run_script(["pwd",
                  'echo say \\"hello from the terminal\\" > hello.bada',
                  "cat hello.bada"])
    t.open_vim("hello.bada", ["o", "print 6 * 7", "ESC", ":wq"])
    t.run_script(["bada hello.bada"])
    t.open_emacs("notes.txt",
                 ["bash, vim and emacs share one VFS", "C-x C-s", "C-x C-c"])
    t.run_script(["ls", "wc hello.bada", "help"])
    print(t.render_ascii())


def cmd_files(args):
    """Bada Files: serve the sharing app, or identify / convert from the CLI."""
    from files import bridge
    from files.store import FileStore

    if args.action == "serve":
        from files.server import serve
        serve(os.path.expanduser(args.root), args.host, args.port, args.pin,
              args.demo)
        return 0
    if args.action == "html":
        from files.snapshot import write_snapshot
        out = args.paths[0] if args.paths else "generated/files.html"
        print("wrote", write_snapshot(out))
        return 0
    if not args.paths:
        print(f"usage: cli.py files {args.action} PATH...", file=sys.stderr)
        return 2
    for path in args.paths:
        path = os.path.abspath(path)
        store = FileStore(os.path.dirname(path))
        name = os.path.basename(path)
        if args.action == "identify":
            r = store.record(name)
            print(f"{name}: {r['type']} [{r['kind']}]  by {r['how']}  "
                  f"os={r['os_text']}  eol={r['eol']}")
            for n in r["notes"]:
                print("   tolerated:", n)
        else:
            if args.to not in bridge.os_list():
                print("--to must be one of: " + ", ".join(bridge.os_list()),
                      file=sys.stderr)
                return 2
            r = store.convert(name, args.to)
            print(f"{name} -> {r['path']}" if r["changed"]
                  else f"{name}: already fine for {args.to}")
    return 0


def cmd_run(args):
    k = QuantumKernel()
    proc = k.run_app_file(os.path.basename(args.file), args.file)
    print(f"[{proc.state}] pid {proc.pid} {proc.name}")
    print("\n".join(proc.output))


def build_parser():
    p = argparse.ArgumentParser(
        prog="bada-webos", description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    sp = sub.add_parser("boot"); sp.add_argument("--html")
    sp.set_defaults(func=cmd_boot)

    sp = sub.add_parser("qec")
    sp.add_argument("--kind", default="Y", choices=["X", "Y", "Z"])
    sp.add_argument("--qubit", type=int, default=4)
    sp.add_argument("--all", action="store_true")
    sp.set_defaults(func=cmd_qec)

    sp = sub.add_parser("rails")
    sp.add_argument("name")
    sp.add_argument("fields", nargs="*", help="name:type ...")
    sp.set_defaults(func=cmd_rails)

    sub.add_parser("ultranet").set_defaults(func=cmd_ultranet)
    sub.add_parser("android").set_defaults(func=cmd_android)
    sub.add_parser("wm").set_defaults(func=cmd_wm)

    sp = sub.add_parser("term", help="terminal: bash + vim + emacs")
    sp.add_argument("-i", "--interactive", action="store_true")
    sp.add_argument("--line", action="store_true",
                    help="force line-input editors (no curses)")
    sp.set_defaults(func=cmd_term)

    sp = sub.add_parser("files", help="Bada Files: every-OS file sharing")
    sp.add_argument("action", nargs="?", default="serve",
                    choices=["serve", "identify", "convert", "html"])
    sp.add_argument("paths", nargs="*")
    sp.add_argument("--root", default="~/BadaFiles")
    sp.add_argument("--host", default="127.0.0.1")
    sp.add_argument("--port", type=int, default=8765)
    sp.add_argument("--pin", default="")
    sp.add_argument("--to", default="", help="target OS for convert")
    sp.add_argument("--demo", action="store_true",
                    help="fill an empty drive with samples from every OS")
    sp.set_defaults(func=cmd_files)

    sp = sub.add_parser("run"); sp.add_argument("file")
    sp.set_defaults(func=cmd_run)
    return p


def main(argv=None):
    args = build_parser().parse_args(argv)
    args.func(args)


if __name__ == "__main__":
    main()
