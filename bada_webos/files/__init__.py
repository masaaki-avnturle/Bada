"""Bada Files — a file-sharing file manager whose logic is written in Bada.

Every-OS tolerant file identification, Reviser-driven mutual conversion
between operating systems, cut & paste, and database-style records / layouts /
find mode.  See ``files/README.md``.
"""

from .store import FileStore
from .app import FilesApp

__all__ = ["FileStore", "FilesApp"]
