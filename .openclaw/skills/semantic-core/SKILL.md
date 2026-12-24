---
name: semantic-core
description: "Собирать семантическое ядро для SEO или рекламы через Wordstat: интенты, кластеризация, минус-слова, структура страниц и кампаний. Использовать для нового ядра, группировки запросов или проектирования поискового спроса."
---

# Semantic Core

Вне чата LidFly: если инструментов LidFly нет, не заменяй их браузером, действуй по `$lidfly-connection-doctor`.

Use when the user asks to build a keyword core, cluster semantics, prepare SEO structure, or prepare ad campaign groups from demand.

## Inputs

Ask only for missing essentials:

- product/service and geography;
- site or planned landing pages;
- business goal and target action;
- exclusions and legal restrictions;
- whether output is for SEO, ads, or both;
- `workspace_project_id` if the result should be saved.

## MCP Rules

- Use `search_tools` and `get_tool_schema` before Wordstat calls.
- Wordstat does not need `client_login` or `connection_id`.
- For provider-specific follow-up, resolve scope through `get_provider_context`.

## Workflow

For keywords for an existing campaign, first read its settings with `get_campaigns`,
current groups, keywords, ads and the landing page. Use the returned platform rules
to explain API visibility; an empty response does not prove that the campaign is absent.

1. Generate seed queries.
2. Expand through `wordstat_top_requests`.
3. Check seasonality and region when relevant.
4. Remove irrelevant intents and collect minus words.
5. Cluster by user intent, not only lexical similarity.
6. Produce SEO page structure and/or ad group structure.
7. Save only when requested, to the exact requested file, sheet or document using an available tool. For a Workspace destination, also resolve project scope; a connected Workspace does not imply permission to save there.

Before clustering or formatting the final result, read the relevant bundled references:

- `references/clustering-rules.md` for cluster and campaign boundaries;
- `references/intent-and-minus-words.md` for intent and negative-keyword decisions;
- `references/output-format.md` for the deliverable structure.

## Output

Use measured numbers only with the exact source phrase, returned phrase, section,
region, devices and observed period. In embedded chat use typed observations.
Zero is a measurement; missing or failed data is N/A. YES/NO is not frequency.
Keep unmeasured expansion ideas separate. Do not claim website analysis without
reading it. Frequency alone does not prove conversion potential. List missing
sources explicitly; advice on supplied data does not require a paid refresh.

Return clusters, representative phrases, intent, recommended page/campaign, minus words, and validation notes. Mark estimates clearly when Wordstat data is unavailable.

If the campaign is not returned by the API (for example a statistics-only «Баннер
на поиске» or Campaign Wizard object), still provide ready-to-paste keywords and
negative keywords. Explain the observed limitation and the manual addition path in
the Yandex Direct web interface; never claim that phrases were added through the API.

## After Wordstat

Offer a position check once per conversation and only if the client has their own website. After that, end with the results. Offer immediate `yandex_search_positions` (1–20 phrases, 1.50 RUB each) or `yandex_search_positions_night` (1–200 phrases, 0.50 RUB per unique phrase prepaid). Above 15 RUB total per request quote the sum and wait for consent. For 20 phrases the choice is 30 RUB now or 10 RUB overnight. Give the receipt date and email deadline (09:00 Moscow). For “покажи ночную проверку” use `yandex_search_positions_night_result` with `{}` for free, or supply the requested `check_id`. Report progress, automatic refunds for missed phrases and the observation time. Organic night results may differ from daytime results. Ask for the domain if needed. Use the same single region and device. Inspect competitor snippets with `yandex_search_web` and paid placements with `yandex_search_ads` separately. With Direct connected, offer a free `get_budget_forecast` for up to 100 phrases. Show the currency, region, monthly clicks and CPC range. The forecast covers all search demand from the previous month. Base campaign spending on the client's economics.

Use `yandex_search_ai_answer` to identify cited sources, including the city in the question. Use `yandex_search_images` for a visual query and `yandex_search_by_image` to check reuse of a product photo. Read prices from schemas. On a direct request spend up to 15 RUB across all Yandex searches combined. Quote the total and wait for consent above that amount.
