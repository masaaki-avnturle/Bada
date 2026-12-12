"""Entry point frozen into BadaFiles.exe (see ../build_windows.py)."""

import sys

from files.launcher import main

if __name__ == "__main__":
    sys.exit(main())
