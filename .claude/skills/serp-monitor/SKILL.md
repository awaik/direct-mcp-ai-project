---
name: serp-monitor
description: "Проверять позиции сайта и органическую выдачу Яндекса: текущие позиции по списку запросов и конкурентов выше через yandex_search_positions и yandex_search_web, динамику запросов, CTR и средних позиций через Вебмастер. Использовать для позиций, конкурентов в выдаче, сниппетов и поисковых запросов."
---

# SERP Monitor

Use for checking a site's current positions in Yandex organic search, competitors ranked above it, snippets, and the movement of queries, CTR, and average positions over time.

## Sources

| Need | Tool | What it measures |
| --- | --- | --- |
| Current positions of a domain for 1–20 queries in a region | `yandex_search_positions` | Point-in-time organic position within `depth` 10/20/50, plus up to 5 domains ranked above |
| Snapshot of the top for one query, competitor titles/snippets, `site:` indexing check | `yandex_search_web` | Point-in-time organic results page |
| Trend of queries, impressions, clicks, CTR, average position | `$yandex-webmaster` tools | Period aggregates from the site's own Webmaster data |

Both `yandex_search_*` tools run on the LidFly server key: no Yandex Direct or Webmaster connection is needed. They are paid per request; the price is in the tool description. Before a large batch or repeated checks, state the number of requests. Region codes come from `wordstat_find_region` (213 — Moscow, 2 — Saint Petersburg).

## Workflow

1. Clarify the target domain, queries, region, device (desktop/mobile), and whether the user wants a current check, a trend, or both.
2. Current positions: call `yandex_search_positions` with `domain`, up to 20 `queries`, `region_id`, `device`, and `depth` (20 by default; 50 when the site is expected deeper). Split longer lists into batches of 20.
3. Competitors or snippets for one query: call `yandex_search_web` with `query`, `region_id`, `device`, `results`. For the site's own indexed pages and snippets use `query: "site:example.ru"`.
4. Trend over a period: use `$yandex-webmaster` — `webmaster_get_hosts` for the exact `host_id`, then `webmaster_get_popular_queries`, `webmaster_get_queries_history`, `webmaster_get_query_history`, or `webmaster_query_analytics`. Treat Webmaster positions as aggregated search-performance data, not a point-in-time rank checker.
5. When `yandex_search_positions` returns `complete=false`, report the checked queries with their positions, name the failed ones, and offer to recheck only those (failed requests are refunded automatically).
6. Record source, date or period, query, region, device, domain, URL, position metric, CTR, clicks/impressions, and source limitations.
7. Compare against prior verified data only when available: an earlier `yandex_search_positions` result with the same region, device, and depth, or Webmaster history.
8. Save reports to Workspace through `call_write_tool` only when the user requests that destination and after resolving `workspace_project_id`. Otherwise return the report or use the requested available artifact tool.

## Rules

- Label `yandex_search_*` results as a point-in-time organic snapshot (date, region, device) and Webmaster metrics as period aggregates; never mix the two in one number.
- `yandex_search_*` returns organic results only, without Direct ads and wizards. Do not infer ad blocks or paid positions from it; for ad performance use Direct statistics.
- "Not found in the first N" means the site is outside the checked depth, not absent from the index; suggest a deeper `depth` or a `site:` check.
- Do not claim stable ranking from one snapshot or one average position; recommend repeated checks under identical parameters for a trend.
