"""Small, isolated services used only by the legacy GUI preview.

This module intentionally contains no scraper or backend imports. It keeps the
old interface usable as a visual reference while the current application is
developed separately.
"""

import json
import logging
from copy import deepcopy
from pathlib import Path

LOG = logging.getLogger(__name__)
ASSETS_FOLDER = str(Path(__file__).resolve().parent / "assets")
DATA_SUBFOLDER = str(Path(__file__).resolve().parent / "data")


class UserService:
    """Minimal JSON preferences and catalog storage for the legacy UI."""

    DEFAULTS = {
        "user_firstname": "Jérôme",
        "user_lastname": "LECHAT",
        "user_mail": "",
        "system_language": "FR",
        "language": "FR",
        "websites_to_watch": ["CLABOTS", "FIXAMI", "KLIUM", "LECOT", "TOOLNATION"],
        "websites_cache_duration": 3,
        "websites_cache_duration_days": 3,
        "catalog_items": [],
    }

    def __init__(self) -> None:
        # The legacy GUI is a visual reference; its state lives only in memory.
        self.user_config = deepcopy(self.DEFAULTS)

    def get(self, key: str, default=None):
        return self.user_config.get(key, default)

    def set(self, key: str, value) -> None:
        self.user_config[key] = value

    def get_catalog_items(self) -> list:
        items = self.user_config.get("catalog_items", [])
        return items if isinstance(items, list) else []

    def set_catalog_items(self, items: list) -> None:
        self.set("catalog_items", items)


class TranslatorService:
    """Loads the translations shipped with the legacy UI."""

    def __init__(self) -> None:
        self.current_lang = "FR"
        self.translations: dict[str, str] = {}
        self.load_language("FR")

    def load_language(self, lang_code: str) -> None:
        code = lang_code.upper()
        translation_file = Path(ASSETS_FOLDER) / "i18n" / f"{code}.json"
        try:
            translations = json.loads(translation_file.read_text(encoding="utf-8"))
            if not isinstance(translations, dict):
                raise ValueError("Translation file must contain a JSON object")
            self.translations = translations
            self.current_lang = code
        except (OSError, json.JSONDecodeError, ValueError):
            LOG.exception("Could not load legacy translation %s", code)
            if code != "FR":
                self.load_language("FR")

    def get(self, key: str, fallback: str = "") -> str:
        value = self.translations.get(key, fallback or key)
        return value if isinstance(value, str) else str(value)
