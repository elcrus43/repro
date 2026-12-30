# Crawl4AI для застройщиков (tools/crawl4ai)

Отдельный Python-скрипт на базе [unclecode/crawl4ai](https://github.com/unclecode/crawl4ai) для сбора открытых условий, акций и ипотечных программ с сайтов застройщиков Кирова.

Запускается локально, на VPS или в GitHub Actions (не внутри Vercel Serverless Functions). Для Авито и Циан не используется.

## Установка

```bash
pip install -r tools/crawl4ai/requirements.txt
crawl4ai-setup
```

## Запуск

Все застройщики из `sources.json`:

```bash
python tools/crawl4ai/crawl_developers.py
```

Только выбранные застройщики:

```bash
python tools/crawl4ai/crawl_developers.py --only zhelezno,ksm
```

Результат сохраняется в `tools/crawl4ai/output/developer_updates.json`.

## Настройка источников

Список сайтов и страниц акций редактируется в `tools/crawl4ai/sources.json`.
