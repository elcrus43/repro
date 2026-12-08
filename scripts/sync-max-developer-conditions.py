#!/usr/bin/env python3
"""
Ежедневная синхронизация актуальных условий застройщиков и прайс-листов
за текущий месяц из каналов/чатов мессенджера МАКС (PyMax).

Сохраняет:
  - public/data/max-developer-conditions.json
  - tmp/max-pricelists/<YYYY-MM>/<filename> (скачанные PDF/XLSX прайсы)
"""

import asyncio
import json
import os
import re
import ssl
import sys
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

LEADS_DIR = Path(os.environ.get("LEADS_PROJECT_DIR", r"D:\CODING\leadsfromsocial"))
if str(LEADS_DIR) not in sys.path:
    sys.path.insert(0, str(LEADS_DIR))

from max_client import RealtorMaxManager, MSK

PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = PROJECT_ROOT / "public" / "data" / "max-developer-conditions.json"
PRICELIST_DIR = PROJECT_ROOT / "tmp" / "max-pricelists"

DEVELOPER_CHATS = [
    {"chat_id": -73741738013369, "developerId": "kssk", "developerName": "КССК", "channel": "АО СЗ «Кировский ССК»"},
    {"chat_id": -72138684085681, "developerId": "ksm", "developerName": "КСМ", "channel": "ВАШ КУРАТОР КСМ"},
    {"chat_id": -72234004063524, "developerId": "ksm", "developerName": "КСМ", "channel": "Партнёры КСМ"},
    {"chat_id": -72459887794348, "developerId": "stroysoyuz", "developerName": "Стройсоюз", "channel": "Спецзастройщик «Стройсоюз» | Киров"},
    {"chat_id": -71142555142844, "developerId": "smu5", "developerName": "СМУ-5", "channel": "Партнёрский канал СМУ-5"},
    {"chat_id": -72273863848018, "developerId": "smt", "developerName": "СМТ", "channel": "СМТ, Застройщик"},
    {"chat_id": -72049683945644, "developerId": "profstroy", "developerName": "ПрофСтрой", "channel": "PRO ПрофСтрой"},
    {"chat_id": -70923675153814, "developerId": "kino", "developerName": "КИНО", "channel": "КИНО девелопмент"},
    {"chat_id": -72157524799570, "developerId": "altai", "developerName": "Алтай-Строй", "channel": "Алтай-Строй, застройщик"},
    {"chat_id": -72279085363282, "developerId": "smu16", "developerName": "СМУ-16", "channel": "СМУ-16, застройщик"},
]

CONDITION_RE = re.compile(
    r"акци|скид|кв\s|кв\.|комис|прайс|ставк|рассрочк|ипотек|старт|предпродаж|повышен|цены|фиксац|бронь|опцион|ввод|сдан",
    re.IGNORECASE,
)

PRICELIST_EXT_RE = re.compile(r"\.(pdf|xlsx|xls|csv)$", re.IGNORECASE)


def safe_filename(name: str) -> str:
    return re.sub(r'[<>:"/\\|?*]+', "_", name).strip()


async def sync_current_month():
    now = datetime.now(tz=MSK)
    month_key = now.strftime("%Y-%m")
    month_start = datetime(now.year, now.month, 1, 0, 0, 0, tzinfo=MSK)

    month_dir = PRICELIST_DIR / month_key
    month_dir.mkdir(parents=True, exist_ok=True)
    ssl_ctx = ssl._create_unverified_context()

    mgr = RealtorMaxManager()
    client = await mgr.get_client()

    entries = []
    downloaded_pricelists = []

    for spec in DEVELOPER_CHATS:
        cid = spec["chat_id"]
        try:
            msgs = await client.fetch_history(chat_id=cid, backward=40)
        except Exception as exc:
            entries.append({
                "developerId": spec["developerId"],
                "developerName": spec["developerName"],
                "channel": spec["channel"],
                "chat_id": cid,
                "error": str(exc),
                "messages": [],
                "pricelists": [],
            })
            continue

        dev_messages = []
        dev_pricelists = []

        for m in (msgs or []):
            ts = getattr(m, "time", 0) or 0
            if ts > 1e12:
                ts = ts / 1000.0
            dt = datetime.fromtimestamp(ts, tz=MSK) if ts else None
            if dt and dt < month_start:
                continue

            text = (getattr(m, "text", "") or "").strip()
            attaches = getattr(m, "attaches", None) or []

            for a in attaches:
                name = getattr(a, "name", None) or getattr(a, "title", None)
                fid = getattr(a, "file_id", None)
                if name and PRICELIST_EXT_RE.search(name) and fid:
                    target_path = month_dir / safe_filename(name)
                    if not target_path.exists():
                        try:
                            req = await asyncio.wait_for(
                                client.get_file_by_id(chat_id=cid, message_id=int(m.id), file_id=int(fid)),
                                timeout=10,
                            )
                            url = getattr(req, "url", None)
                            if url:
                                with urllib.request.urlopen(url, context=ssl_ctx, timeout=20) as resp:
                                    target_path.write_bytes(resp.read())
                        except Exception:
                            pass
                    file_info = {
                        "name": name,
                        "date": dt.strftime("%Y-%m-%d %H:%M") if dt else "",
                        "localPath": str(target_path.relative_to(PROJECT_ROOT)).replace("\\", "/"),
                        "downloaded": target_path.exists(),
                    }
                    dev_pricelists.append(file_info)
                    downloaded_pricelists.append({"developer": spec["developerName"], **file_info})

            if text and (CONDITION_RE.search(text) or len(text) > 40):
                dev_messages.append({
                    "id": str(getattr(m, "id", "")),
                    "date": dt.strftime("%Y-%m-%d %H:%M") if dt else "",
                    "text": text,
                })

        entries.append({
            "developerId": spec["developerId"],
            "developerName": spec["developerName"],
            "channel": spec["channel"],
            "chat_id": cid,
            "messagesCount": len(dev_messages),
            "pricelists": dev_pricelists,
            "messages": dev_messages,
        })

    await mgr.close()

    payload = {
        "monthKey": month_key,
        "updated_at": now.isoformat(),
        "source": "max-channels-sync",
        "pricelists_count": len(downloaded_pricelists),
        "pricelists": downloaded_pricelists,
        "developers": entries,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"Synced MAX conditions for {month_key}: {len(entries)} channels, {len(downloaded_pricelists)} pricelists")


if __name__ == "__main__":
    asyncio.run(sync_current_month())
