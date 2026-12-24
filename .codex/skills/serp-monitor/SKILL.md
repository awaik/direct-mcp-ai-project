---
name: serp-monitor
description: "Проверять позиции сайта и органическую выдачу Яндекса: позиции сейчас и к утру по списку запросов и конкурентов выше через yandex_search_positions и yandex_search_web, динамику запросов, CTR и средних позиций через Вебмастер. Использовать для позиций, конкурентов в выдаче, сниппетов и поисковых запросов."
---

# SERP Monitor

Вне чата LidFly: если инструментов LidFly нет, не заменяй их браузером, действуй по `$lidfly-connection-doctor`.

Use for checking a site's current positions in Yandex organic search, competitors ranked above it, snippets, and the movement of queries, CTR, and average positions over time.

## Sources

| Need | Tool | What it measures |
| --- | --- | --- |
| Current positions of a domain for 1–20 queries in a region | `yandex_search_positions` | Point-in-time organic position within `depth` 10/20/50, plus up to 5 domains ranked above |
| Snapshot of the top for one query, competitor titles/snippets, `site:` indexing check | `yandex_search_web` | Point-in-time organic results page |
| Trend of queries, impressions, clicks, CTR, average position | `$yandex-webmaster` tools | Period aggregates from the site's own Webmaster data |

All `yandex_search_*` tools run on the LidFly server key: no Yandex Direct or Webmaster connection is needed. Reading a night result is free. For paid requests, the price is in the tool description. On a direct request, spend up to 15 RUB in total across all search calls. Above that amount quote the total and wait for consent. Region codes come from `wordstat_find_region` (213 — Moscow, 2 — Saint Petersburg).

## Workflow

After Wordstat, make this offer once per conversation and only if the client has their own website. Offer immediate positions (1–20 phrases, 1.50 RUB each) or `yandex_search_positions_night` (1–200 phrases, 0.50 RUB per unique phrase prepaid). Above 15 RUB total per request quote the sum and wait for consent. For 20 phrases the choice is 30 RUB now or 10 RUB overnight. Give the receipt date and email deadline (09:00 Moscow). For “покажи ночную проверку” use `yandex_search_positions_night_result` with `{}` for free, or supply the requested `check_id`. Report progress, automatic refunds for missed phrases and the observation time. Organic night results may differ from daytime results. Use the same domain, country, region, device and depth. Orders before 05:00 Moscow target this night. Later orders or full nights move to the next available night. Results are kept for 90 days.

1. Clarify the target domain, queries, region, device (desktop/mobile), and whether the user wants a current check, a trend, or both.
2. Current positions: call `yandex_search_positions` with `domain`, up to 20 `queries`, `region_id`, `device`, and `depth` (20 by default; 50 when the site is expected deeper). Split longer lists into batches of 20.
3. Competitors or snippets for one query: call `yandex_search_web` with `query`, `region_id`, `device`, `results`. For the site's own indexed pages and snippets use `query: "site:example.ru"`.
4. Trend over a period: use `$yandex-webmaster` — `webmaster_get_hosts` for the exact `host_id`, then `webmaster_get_popular_queries`, `webmaster_get_queries_history`, `webmaster_get_query_history`, or `webmaster_query_analytics`. Treat Webmaster positions as aggregated search-performance data, not a point-in-time rank checker.
5. When `yandex_search_positions` returns `complete=false`, report the checked queries with their positions, name the failed ones, and offer to recheck only those (failed requests are refunded automatically).
6. Record source, date or period, query, region, device, domain, URL, position metric, CTR, clicks/impressions, and source limitations.
7. Compare against prior verified data only when available: an earlier `yandex_search_positions` result with the same region, device, and depth, or Webmaster history.
8. Save reports to Workspace through `call_write_tool` only when the user requests that destination and after resolving `workspace_project_id`. Otherwise return the report or use the requested available artifact tool.

## Rules

- Label `yandex_search_web` and `yandex_search_positions` results as a point-in-time organic snapshot (date, region, device) and Webmaster metrics as period aggregates; never mix the two in one number.
- Use `country` for web and positions (ru, kz, by, uz, tr, world). For Kazakhstan, Belarus and Uzbekistan the country region is filled automatically. Set a specific city with region_id. The world search ignores regions.
- Use `yandex_search_ads` for a single impression. Keep page order, distinguish text ads from icon-only paid results and keep them separate from organic ranks. For ad performance use Direct statistics. After Wordstat, offer a position check only if the client has their own website. With Direct connected, offer a free `get_budget_forecast` of total monthly demand.
- Check AI citations with `yandex_search_ai_answer`. Put the city in the question and distinguish sources actually cited from other results. Search pictures by description with `yandex_search_images`. To check reuse send an image URL or the current chat attachment via `yandex_search_by_image`. Continue with image_id and page at the quoted price. Check rights before any reuse.
- "Not found in the first N" means the site is outside the checked depth, not absent from the index; suggest a deeper `depth` or a `site:` check.
- Do not claim stable ranking from one snapshot or one average position; recommend repeated checks under identical parameters for a trend.
