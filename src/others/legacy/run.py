"""Launch the legacy GUI in isolated visual-preview mode.

Run from the repository root with: python src/others/legacy/run.py
"""

import sys
from pathlib import Path

SOURCE_ROOT = Path(__file__).resolve().parents[2]
if str(SOURCE_ROOT) not in sys.path:
    sys.path.insert(0, str(SOURCE_ROOT))

from PySide6.QtWidgets import QApplication

from others.legacy.Client import WatcherGUI
from others.legacy.services import TranslatorService, UserService


def main() -> int:
    app = QApplication(sys.argv)
    settings = UserService()
    translations = TranslatorService()
    window = WatcherGUI(settings, translations, preview=True)
    window.show()
    return app.exec()


if __name__ == "__main__":
    raise SystemExit(main())
