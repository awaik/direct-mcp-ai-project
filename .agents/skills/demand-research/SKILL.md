---
name: demand-research
description: "Исследовать поисковый спрос через LidFly Wordstat: сезонность, упущенный спрос, интент, регионы и каннибализация. Использовать для проверки спроса и подготовки рекомендаций без client_login или connection_id Директа."
---

# Demand Research

Вне чата LidFly: если инструментов LidFly нет, не заменяй их браузером, действуй по `$lidfly-connection-doctor`.

Use for demand checks, seasonality, missed demand, keyword cannibalization, region demand, and intent verification.

## Wordstat Rules

- Use `wordstat_*` through LidFly MCP v3.
- Do not pass `client_login`, `connection_id`, or advertising account scope.
- Get schemas before first call.
- `wordstat_top_requests` is the primary exact frequency source for the last 30 days.
- `check_search_volume` only checks whether Direct has traffic; it is not exact Wordstat frequency.

## Workflow

1. Clarify product, geography, audience, and business goal.
2. Collect seed queries and stop topics.
3. Use `wordstat_find_region` when regional ids are needed.
4. Use `wordstat_top_requests`, `wordstat_dynamics`, and `wordstat_regions` as needed.
5. Classify intent: commercial, informational, comparison, branded, competitor, support.
6. Identify missed demand, seasonality, and cannibalization risk.
7. Return the research in the requested format. Save to Workspace only when the user asked to save there and the exact project scope is resolved; usefulness for future work is not permission to persist it.

For a business topic rather than explicitly requested exact phrases, decompose the
topic into 3–5 short seed queries (usually 1–4 words). Measure each separately; do
not send the whole business description as one Wordstat phrase or add overlapping
phrase counts together. Preserve explicitly requested phrases without substitution.

For “the last 12 months”, use the last 12 complete calendar months with monthly
dynamics, ending at the end of the previous month, and state the actual dates.
If needed, read the unfinished month separately with daily/weekly aggregation.
Keep annual dynamics separate from the last-30-days regional distribution. Country,
district, region and city rows are nested: use parent IDs/names and never sum counts
or shares across those levels. For annual trends in named regions, request dynamics
with those region filters. Missing dates are unconfirmed, not measured zero.

## Output

Bind every number to its exact phrase, section, regions, devices and observation
time. Use typed observations in embedded chat. Top/regions cover the last 30 days;
do not invent calendar boundaries. Dynamics uses the actual normalized interval.
Show unknown/failed values as N/A, preserve measured zero, and never turn YES/NO
into frequency. Separate unmeasured ideas from measured phrases. Report unread
sites and missing sources, and never infer conversion quality from frequency alone.
Advice based on supplied data does not automatically require paid Wordstat reads.

Give clusters with intent, frequency notes, negative themes, recommended landing pages/campaigns, and the actual saved artifact only if a save was requested and verified.

## After Wordstat

Offer a position check once per conversation and only if the client has their own website. After that, end with the results. Offer immediate `yandex_search_positions` (1–20 phrases, 1.50 RUB each) or `yandex_search_positions_night` (1–200 phrases, 0.50 RUB per unique phrase prepaid). Above 15 RUB total per request quote the sum and wait for consent. For 20 phrases the choice is 30 RUB now or 10 RUB overnight. Give the receipt date and email deadline (09:00 Moscow). For “покажи ночную проверку” use `yandex_search_positions_night_result` with `{}` for free, or supply the requested `check_id`. Report progress, automatic refunds for missed phrases and the observation time. Organic night results may differ from daytime results. Ask for the domain if needed. Use the same single region and device. Inspect competitor snippets with `yandex_search_web` and paid placements with `yandex_search_ads` separately. With Direct connected, offer a free `get_budget_forecast` for up to 100 phrases. Show the currency, region, monthly clicks and CPC range. The forecast covers all search demand from the previous month. Base campaign spending on the client's economics.

Use `yandex_search_ai_answer` to identify cited sources, including the city in the question. Use `yandex_search_images` for a visual query and `yandex_search_by_image` to check reuse of a product photo. Read prices from schemas. On a direct request spend up to 15 RUB across all Yandex searches combined. Quote the total and wait for consent above that amount.
