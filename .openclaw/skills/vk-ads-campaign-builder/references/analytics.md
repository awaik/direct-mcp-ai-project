# VK Ads Analytics

Use after the VK scope is resolved. Statistics results already state the executed period, attribution, conversion type, pagination and substituted scope; read that header before drawing conclusions.

## Reading Statistics

- `period=summary` is lifetime delivery and does not accept dates. For a date range use `period=day`: all objects' period totals come before any day rows. Take period figures from the total line; never sum CTR, CPC, CPM or cumulative reach across days.
- `uniques.total` is cumulative reach from campaign start, `increment` is growth within the row's range, `frequency` is daily frequency. After a delivery pause longer than 90 days unique metrics are not reliable.
- V3 (`sort_by`, `limit`, `offset`, `fields`) returns period totals per object without days. `count` is the total number of matching objects (live check 2026-09-27); continue with `offset`.
- A zero, a missing metric, an empty response and unavailable detail (delegated `_user_id` cabinet) are different states. Do not report a missing field as zero or an empty response as "no delivery".

Source: [Statistics API](https://ads.vk.com/doc/api/info/Statistics), checked 2026-09-27.

## Offline web conversions via server-to-server (S2S)

For a site pixel, configure a JS event with its conversion category. Copy the activation URL from **Сайты → События → Добавить событие → Условие наступления → JS-событие → Как подключить событие**. Use the pixel ID, goal name and value from that configuration.

- Capture `rb_clickid` from the landing URL in the advertiser's system. Keep the latest click ID per customer for last-click attribution.
- When the offline conversion occurs, the advertiser's server activates `https://top-fwz1.mail.ru/tracker?id=PIXELID;e=RG%3AGOAL_VALUE/GOAL_NAME;rb_clickid=RBCLICKID` using the saved ID. This records an event. Keep examples inert and use placeholders.
- The alternative `userid` flow requires user synchronization in the site pixel and a matching `pid`. Mobile app postbacks follow the selected tracker's integration. Creating a goal alone does not transmit conversions.

[VK Ads official offline event guide](https://ads.vk.com/help/general/sites/offline_events), checked via Bridge8 on 2026-12-14.

## Comparing Results

- Compare CPA only for the same goal or event with the same `attribution` and `conversion_type`. A cheap intermediate event (page view, add to cart) does not replace a purchase or a qualified lead; changing the optimization goal is a separate decision agreed with the user.
- One high CPA does not identify its cause. State the observation, list hypotheses (audience, creative, landing page, bid or budget, tracking) and request the data that separates them: goal statistics for the same objects and period, banner-level statistics, the video or community report.
- `value` in goal and in-app statistics is the configured event value, not revenue; ROMI and ad cost share derive from it. A payback conclusion needs the client's actual revenue and costs from project memory, not a universal ROMI threshold.
- CPJ, Join Rate, video drop-off and CPV are compared between comparable objects of the same account; do not apply fixed thresholds.

## No Impressions

Diagnose before changing anything: moderation and statuses of the campaign, groups and banners, schedule and dates, balance (bonuses alone may not pay for delivery), bid cap for the "max price" strategy, budget size against audience size, audience width, placements and ad formats. Then check the last hour with `vk_get_realtime_stats`. `status=active` alone does not prove delivery. Do not raise the budget or widen targeting before the cause is established.

Source: [VK help — why a campaign is not delivering](https://ads.vk.ru/help/faq/no_impressions), web UI help, local copy checked 2026-09-27.

## Budget Level

Budget optimization distributes spend between groups when it is set on the campaign and between banners when it is set on the group; results are evaluated at the level where the budget is optimized. A group's small spend under a campaign-level budget does not prove it is ineffective. In the API the campaign budget is `budget_limit`/`budget_limit_day` on the campaign; `autobidding_mode=max_goals` requires it. Any budget, goal or targeting change is a write: show the plan, get confirmation, reread.

Sources: [VK help — budget optimization](https://ads.vk.ru/help/features/optimization) (web UI), [AdPlan](https://ads.vk.com/doc/api/object/AdPlan), checked 2026-09-27.

## Reach Forecast

Use `vk_get_projection` with either the ad group ID (`campaign_id`) or `package_ids`. Supply the full `targetings` including compatible `pads` from `vk_get_package`. The group supplies package, objective, positive daily budget and bidding mode. For `package_ids` the objective comes from the package; pass `objective` when a package has several. Explicit budget, mode and objective override these values.

Compare `budget_limit_day` of 1000 and 5000 RUB in separate calls with the same package, objective, targeting and `autobidding_mode`. Compare reach, shows, clicks and conversions against the potential audience. Check the echoed inputs, ignored fields and package verification notes. All zeros can mean incompatible pads. The forecast covers seven days. CR = conversions / clicks. VK v4 provides no recommended bid, click price or conversion price.

Source: [Прогнозатор](https://ads.vk.ru/help/features/forecaster), official VK guide on moving from `/api/v3/projection.json` to `/api/v4/forecast.json`, live API check 2026-12-31.

## Bounded reports and banner details

Chat report coverage distinguishes `totals_complete` from `buckets_truncated`: complete period totals can support an audit even when daily detail is omitted. Smaller historical evidence retains its source, time and coverage; omitted rows require a narrower read, not a claim that no statistics exist. Never sum rates or overlapping goals to reconstruct omitted totals.

Banner `content` returns asset IDs, roles, dimensions and the original URL without resize variants. A large banner page still advances `offset`; use the reported next offset and a narrow `vk_get_banner(fields=...)` for omitted details.


### Идентичность результата и оплаты (09.11.2026)

В сводке сохраняй имя поля: `base.goals` / `base.vk.goals` — общий счётчик, не доказательство корзины или покупки по `priced_goal`. `events.*` описывает отдельные действия. Для вывода о конкретном ecommerce-событии сопоставь `vk_get_goal_statistics` с теми же объектами, датами и явной атрибуцией: `ec:add`, `ec:purchase`, `ag:product_list` различаются. Пустой detail означает отсутствие подтверждения в этом срезе, а не доказанный ноль продаж. Событие покупки не равно оплаченному заказу: сверяй оплаты с доступными данными CRM/оплат в разрешённой области. Без выручки, затрат и сопоставимого учёта не рассчитывай бизнес-ROI. Расходы и клики можно анализировать без дополнительного отчёта целей.

Источник: [Statistics VK Ads](https://ads.vk.com/doc/api/info/Statistics), снимок официальной API-документации Bridge8 `/vk/ads`, проверен 09.11.2026; правило `vk.statistics_goals_identity` доставляется общим инструментом MCP и чата.
