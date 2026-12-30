#!/usr/bin/env python3
"""
tools/crawl4ai/crawl_developers.py

Собирает новости, акции и условия покупки (ипотека, рассрочка, скидки)
с открытых сайтов застройщиков Кирова с помощью Crawl4AI.

ВАЖНО:
- Используется только для открытых сайтов застройщиков (не для Авито/Циан).
- Не обходит капчу, логины и антибот-проверки.
- Запускается локально или на VPS/GitHub Actions (не внутри Vercel Functions).
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
DEFAULT_SOURCES = HERE / "sources.json"
DEFAULT_OUTPUT = HERE / "output" / "developer_updates.json"

PRICE_RE = re.compile(
    r"(?:от\s+)?\d[\d\s\u00a0]{0,12}(?:[.,]\d+)?\s*(?:млн|тыс\.?|₽|руб\.?)",
    re.IGNORECASE,
)
PROMO_KEYWORDS = [
    "акци",
    "скидк",
    "ипотек",
    "рассрочк",
    "семейн",
    "транш",
    "выгод",
    "ставк",
    "субсиди",
    "кэшбэк",
    "подарок",
    "трейд-ин",
    "trade-in",
]


def extract_highlights(markdown: str, limit: int = 8) -> list[str]:
    """Извлекает короткие строки с ценами или условиями акций/ипотеки."""
    hits: list[str] = []
    seen: set[str] = set()
    for raw_line in markdown.splitlines():
        line = re.sub(r"\s+", " ", raw_line).strip(" -*#\t|")
        if len(line) < 20 or len(line) > 220:
            continue
        low = line.lower()
        if any(k in low for k in PROMO_KEYWORDS) or PRICE_RE.search(line):
            key = low[:80]
            if key in seen:
                continue
            seen.add(key)
            hits.append(line)
            if len(hits) >= limit:
                break
    return hits


async def crawl_all(sources_path: Path, out_path: Path, only_ids: set[str] | None = None) -> dict[str, Any]:
    try:
        from crawl4ai import AsyncWebCrawler, BrowserConfig, CacheMode, CrawlerRunConfig
    except ImportError as exc:
        raise SystemExit(
            "crawl4ai не установлен. Выполните:\n"
            "  pip install -r tools/crawl4ai/requirements.txt\n"
            "  crawl4ai-setup"
        ) from exc

    config = json.loads(sources_path.read_text(encoding="utf-8"))
    developers = config.get("developers", [])
    if only_ids:
        developers = [d for d in developers if d.get("id") in only_ids]

    browser_cfg = BrowserConfig(headless=True, verbose=False)
    run_cfg = CrawlerRunConfig(
        cache_mode=CacheMode.BYPASS,
        word_count_threshold=10,
        page_timeout=30000,
    )

    results: list[dict[str, Any]] = []
    fetched_at = datetime.now(timezone.utc).isoformat()

    async with AsyncWebCrawler(config=browser_cfg) as crawler:
        for dev in developers:
            dev_id = dev.get("id", "unknown")
            dev_name = dev.get("name", dev_id)
            for url in dev.get("urls", []):
                print(f"[crawl4ai] {dev_name}: {url}")
                try:
                    res = await crawler.arun(url=url, config=run_cfg)
                    if not res.success:
                        results.append(
                            {
                                "developer_id": dev_id,
                                "developer_name": dev_name,
                                "url": url,
                                "ok": False,
                                "error": res.error_message or "crawl failed",
                                "fetched_at": fetched_at,
                            }
                        )
                        continue

                    md = ""
                    if getattr(res, "markdown", None) is not None:
                        md = str(getattr(res.markdown, "raw_markdown", res.markdown))

                    title = ""
                    if isinstance(getattr(res, "metadata", None), dict):
                        title = str(res.metadata.get("title") or "").strip()

                    results.append(
                        {
                            "developer_id": dev_id,
                            "developer_name": dev_name,
                            "url": url,
                            "ok": True,
                            "title": title,
                            "highlights": extract_highlights(md),
                            "markdown_chars": len(md),
                            "markdown_preview": md[:1200],
                            "fetched_at": fetched_at,
                        }
                    )
                except Exception as exc:  # noqa: BLE001
                    results.append(
                        {
                            "developer_id": dev_id,
                            "developer_name": dev_name,
                            "url": url,
                            "ok": False,
                            "error": str(exc),
                            "fetched_at": fetched_at,
                        }
                    )

    payload = {
        "generated_at": fetched_at,
        "total_urls": len(results),
        "ok_count": sum(1 for r in results if r.get("ok")),
        "items": results,
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[crawl4ai] Готово: {payload['ok_count']}/{payload['total_urls']} -> {out_path}")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Сбор условий и акций застройщиков через Crawl4AI")
    parser.add_argument("--sources", type=Path, default=DEFAULT_SOURCES, help="Путь к sources.json")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUTPUT, help="Путь к выходному JSON")
    parser.add_argument("--only", type=str, default="", help="Список id застройщиков через запятую (например: zhelezno,ksm)")
    args = parser.parse_args()

    only_ids = {s.strip() for s in args.only.split(",") if s.strip()} or None
    asyncio.run(crawl_all(args.sources, args.out, only_ids))


if __name__ == "__main__":
    main()
