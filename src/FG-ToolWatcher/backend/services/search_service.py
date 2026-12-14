# backend/services/search_service.py
# by LECHAT Jérôme; creation date: 11/2026, last edit: 11/2026

# INTERNAL(S)
import logging
import sqlite3
from pathlib import Path

LOG = logging.getLogger(__name__)


class SearchService:
    """Searches canonical products and resolves their supplier URLs."""

    DEFAULT_RESULT_LIMIT = 50
    MAX_RESULT_LIMIT = 200

    def __init__(self, database_path: str | Path) -> None:
        """Initializes the service with the client's read-only catalog database."""

        # === variable(s) ===
        self.database_path = Path(database_path)

    def __str__(self) -> str:
        return f"[SearchService]: using product catalog at {self.database_path}."


    # === Public Method(s) ===
    def search_products(
        self,
        query: str,
        limit: int = DEFAULT_RESULT_LIMIT,
    ) -> list[dict[str, str]]:
        """Searches canonical `master_index` products by EAN, MPN, brand, or name.

        Only products with both an EAN and an MPN are returned. Search terms may
        match part of a field, and exact EAN/MPN matches are ranked first.
        """

        if not isinstance(query, str):
            raise TypeError("query must be a string")
        if not isinstance(limit, int) or isinstance(limit, bool):
            raise TypeError("limit must be an integer")

        search_term = query.strip()
        if not search_term:
            return []
        if not self.database_path.is_file():
            raise FileNotFoundError(f"Product catalog database not found: {self.database_path}")

        result_limit = max(1, min(limit, self.MAX_RESULT_LIMIT))
        escaped_term = self._escape_like_term(search_term)
        like_term = f"%{escaped_term}%"
        starts_with_term = f"{escaped_term}%"
        normalized_term = search_term.lower()

        sql = """
            SELECT ean, brand, mpn, article_name
            FROM master_index
            WHERE
                trim(coalesce(ean, '')) NOT IN ('', '-')
                AND trim(coalesce(mpn, '')) NOT IN ('', '-')
                AND (
                    ean LIKE ? ESCAPE '\\' COLLATE NOCASE
                    OR mpn LIKE ? ESCAPE '\\' COLLATE NOCASE
                    OR brand LIKE ? ESCAPE '\\' COLLATE NOCASE
                    OR article_name LIKE ? ESCAPE '\\' COLLATE NOCASE
                )
            ORDER BY
                CASE
                    WHEN lower(ean) = ? THEN 0
                    WHEN lower(mpn) = ? THEN 1
                    WHEN article_name LIKE ? ESCAPE '\\' COLLATE NOCASE THEN 2
                    ELSE 3
                END,
                article_name COLLATE NOCASE
            LIMIT ?
        """

        try:
            connection = self._connect()
            try:
                rows = connection.execute(
                    sql,
                    (
                        like_term,
                        like_term,
                        like_term,
                        like_term,
                        normalized_term,
                        normalized_term,
                        starts_with_term,
                        result_limit,
                    ),
                ).fetchall()
            finally:
                connection.close()
        except sqlite3.Error:
            LOG.exception("Unable to search the product catalog at %s", self.database_path)
            raise

        results = [
            {
                "ean": row["ean"],
                "brand": row["brand"],
                "mpn": row["mpn"],
                "name": row["article_name"],
            }
            for row in rows
        ]
        LOG.debug("Product search for '%s' returned %s result(s).", search_term, len(results))
        return results

    def get_product_offers(
        self,
        ean: str,
        mpn: str,
        brand: str,
    ) -> list[dict[str, str]]:
        """Returns available supplier URLs for a selected canonical product.

        EAN is the primary link. Brand and MPN are also used as a fallback and
        to retain supplier rows whose EAN is missing or differs from the index.
        """

        if not all(isinstance(value, str) for value in (ean, mpn, brand)):
            raise TypeError("ean, mpn, and brand must be strings")

        normalized_ean = ean.strip()
        normalized_mpn = mpn.strip()
        normalized_brand = brand.strip()
        if not normalized_ean or not normalized_mpn or not normalized_brand:
            return []
        if not self.database_path.is_file():
            raise FileNotFoundError(f"Product catalog database not found: {self.database_path}")

        sql = """
            SELECT DISTINCT site_key, url
            FROM vendor_products
            WHERE
                (ean = ? AND ? NOT IN ('', '-'))
                OR (
                    mpn = ? COLLATE NOCASE
                    AND brand = ? COLLATE NOCASE
                    AND ? NOT IN ('', '-')
                    AND ? NOT IN ('', '-')
                )
            ORDER BY site_key COLLATE NOCASE, url COLLATE NOCASE
        """

        try:
            connection = self._connect()
            try:
                rows = connection.execute(
                    sql,
                    (
                        normalized_ean,
                        normalized_ean,
                        normalized_mpn,
                        normalized_brand,
                        normalized_mpn,
                        normalized_brand,
                    ),
                ).fetchall()
            finally:
                connection.close()
        except sqlite3.Error:
            LOG.exception("Unable to resolve supplier offers for EAN %s", normalized_ean)
            raise

        return [{"site_key": row["site_key"], "url": row["url"]} for row in rows]


    # === Private Method(s) ===
    def _connect(self) -> sqlite3.Connection:
        """Opens the catalog in read-only mode."""
        database_uri = f"{self.database_path.resolve().as_uri()}?mode=ro"
        connection = sqlite3.connect(database_uri, uri=True, timeout=10)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA query_only = ON")
        return connection

    @staticmethod
    def _escape_like_term(value: str) -> str:
        """Escapes SQL LIKE wildcards so user text is treated literally."""
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
