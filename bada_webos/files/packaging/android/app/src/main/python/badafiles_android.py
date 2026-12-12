"""Started by MainActivity: runs the Bada Files server inside the app.

The Bada libraries travel as text in ``badalib_data`` (written by stage.py),
because the VM's loader reads them from real files; they are written to the
app's private storage on each start.
"""

import os
import threading

_srv = None


def start(root, libdir, port=8765):
    """Start the server once; returns the port it listens on (127.0.0.1)."""
    global _srv
    if _srv is not None:
        return _srv.server_address[1]
    print("badafiles: start", root)
    import badalib_data
    os.makedirs(libdir, exist_ok=True)
    for name, text in badalib_data.FILES.items():
        with open(os.path.join(libdir, name), "w", encoding="utf-8",
                  newline="\n") as f:
            f.write(text)
    from files import bridge
    bridge.LIB = os.path.join(libdir, "relate.bada")
    from files.server import make_server, seed_demo
    last = None
    for p in range(port, port + 20):
        try:
            srv = make_server(root, "127.0.0.1", p, quiet=True)
            break
        except OSError as e:
            last = e
    else:
        raise last
    print("badafiles: listening on", srv.server_address[1])
    srv.store.ensure_cloud()
    seed_demo(srv.store)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    _srv = srv
    print("badafiles: ready")
    return srv.server_address[1]
