# Bidding Strategy And Learning

## Maximum Clicks: UI and API

- In the Direct web interface, "Максимум кликов" asks the user to choose the primary limit: budget or average CPC. Do not tell a user in budget mode to set an average-CPC limit in that same mode. Source: https://yandex.ru/support/direct/ru/strategies/average-cpc, checked 2026-09-26.
- In the Direct API for unified campaigns, `WB_MAXIMUM_CLICKS` requires `WeeklySpendLimit` and may also carry `BidCeiling`; `AVERAGE_CPC` is a separate strategy with required `AverageCpc` and optional weekly spend. Explain these API and UI controls separately. Source: https://yandex.ru/dev/direct/doc/ru/campaigns/add-unified-campaign, checked 2026-09-26.
- A maximum bid ceiling can reduce delivery and is not the same as a guaranteed charged CPC. Read recent clicks, cost and conversion goals before recommending a number. The tool rejects `average_cpc` with `WB_MAXIMUM_CLICKS` and `bid_ceiling` with `AVERAGE_CPC` before the provider write.
- If a click costs more than `BidCeiling`, read `get_bid_modifiers` for the campaign and ad group, check the cost basis via `report_flags.include_vat` and the report period; without settings observed on the click date, the cause remains a hypothesis. Source: https://yandex.ru/support/direct/ru/impressions/bids-adjustment, checked 2026-10-29.

## Strategy Learning

- For one named campaign pass its exact `campaign_ids` to `get_strategy_learning_status`.
- Without manual `goals`, the tool derives targets from `BiddingStrategy` and `PriorityGoals`. `GoalId=13` is the Direct sentinel “all priority goals”; it never means that 13 goals are configured. Count the actual `PriorityGoals` items instead.
- Treat the result as a Reports API estimate, not the native learning status: the public Direct API does not expose the status shown in the UI. If the tool and the Direct panel disagree, trust the Direct panel and explain the limitation.
- Never turn `status not determined` into “learning is normal”. Multi-goal sums, package strategies, engaged sessions (`GoalId=12`), incomplete goals, and unavailable reports may be intentionally indeterminate.
- Manual `goals` overrides the automatically derived targets for the calculation and may not match the campaign strategy; say so explicitly.

## Goals And Values Before A Conversion Strategy

- Use agreed values from the conversation or project memory. Otherwise propose `priority_goals[].value` now. Multiply profit or margin per paid order before ad spend by the fraction of goal completions that become paid orders. Compare the result with the current cost per completion on the same basis and state whether that goal pays for itself. If an input is missing, show two labeled scenarios and ask once. Use earlier answers. Show each amount for client approval before changing settings.
- Example. At ₽2,000 margin and 1–2 paid orders per 10 forms, propose ₽200 at 10% or ₽400 at 20%. A ₽1,002 form costs more than either estimate, so forms alone do not cover ad spend.
- When several sequential steps of one funnel are selected together, allocate one order’s margin across them. Multiply each nominal value by its assigned share (shares sum to 1). With equal thirds, nominal ₽50, ₽1,000 and ₽10,000 become ₽16.67, ₽333.33 and ₽3,333.33. Independent goals keep their own values. Source [Целевые действия](https://yandex.ru/support/direct/ru/strategies/priority-goals#conversion-value), Bridge8 snapshot 2026-11-10, checked 2026-12-22.
- The strategy goals must match what was discussed. If a goal the conversation proposed (for example, calls) is not in the package, say so before confirmation.
- Before a conversion strategy, compare the conversion volume of the chosen goals over a recent period with the learning condition: Yandex recommends a goal reached at least 10 times a week, and learning takes at least 1–2 weeks. With fewer conversions, consider a more frequent meaningful goal, pay per click, or several valued steps of the funnel (below). Source: https://yandex.ru/support/direct/ru/troubleshooting/conversions, checked 2026-10-04 (the same fact is the `direct.strategy_learning_volume` platform note of `get_strategy_learning_status`).

## Evidence for a proposed ceiling

A ceiling chosen from a partial auction forecast and historical average CPC is a starting hypothesis, not a proven optimum. State the coverage of the forecast, selected commercial goal, conversion value or target acquisition cost, and what remains unknown. A list of all counter goals does not identify business leads; choose the client's actual business goals before evaluating commercial efficiency. Preserve attribution and VAT/cost-basis notices when comparing periods. No report rows means no observed rows, not zero demand or a dated balance depletion.

Wordstat `regions_scope=all_regions` measures the unfiltered geographic slice, even when the campaign has a narrower geography. Attribute that frequency to the measured slice; use a requested regional filter before making a regional numeric claim. This is interpretation methodology, not an additional mutation gate. Updated 2026-10-27; request contract: https://aistudio.yandex.ru/docs/ru/search-api/api-ref/Wordstat/getTop.

## Payment for conversions and a sparse final goal

For `PAY_FOR_CONVERSION` / `WB_MAXIMUM_CONVERSION_RATE`, distinguish the payment model from optimization and learning. With payment for conversions the advertiser pays for selected goal achievements attributed within 21 days after the click. Too few conversions can leave learning incomplete and reduce delivery; it does not automatically turn the campaign into payment for clicks. Explain low volume as a learning risk, not a different charging rule. Source: https://yandex.ru/support/direct/ru/strategies/average-cpa-conversions, checked through Bridge8 2026-11-10.

When the final goal is rare, compare three options against the client's economics: a more frequent meaningful goal, a click-paid start, or optimization on several funnel goals (`PAY_FOR_CONVERSION_MULTIPLE_GOALS`). Give each step an explicit agreed price/value; intermediate signals add learning data but are not final sales. With conversion payment, different selected goals achieved in one visit are each charged; repeated achievements of the same goal in that visit are charged once. Budget their combined cost against the acceptable acquisition cost of the final order. Read each goal's volume and preserve its attribution; do not silently sum funnel steps as unique customers. Source: https://yandex.ru/support/direct/ru/statistics/multiple-goals-strategy, checked through Bridge8 2026-11-10.

## Device Bid Modifiers Compatibility

- `DESKTOP_ADJUSTMENT` (`desktop` in `add_bid_modifiers`) applies to **all devices except smartphones** (desktops, tablets, Smart TV) and is incompatible on the same campaign or ad group with `TABLET_ADJUSTMENT` (`tablet`) and `DESKTOP_ONLY_ADJUSTMENT` (`desktop_only`) (Direct returns error `[6000]`). For separate desktop and tablet adjustments on the same level, use `desktop_only` + `tablet`. Source: https://yandex.ru/dev/direct/doc/ru/objects/bidmodifier, checked 2026-12-10.
- `MOBILE_ADJUSTMENT` (`mobile` in `add_bid_modifiers`) allows **at most 1 mobile adjustment per campaign or ad group** (Direct returns error `[9801]` if a second mobile adjustment is added). You cannot set separate `IOS` and `ANDROID` adjustments on the same level — choose either one OS or omit `os` for all smartphones. Source: https://yandex.ru/dev/direct/doc/ru/bidmodifiers/add#restrictions, checked 2026-12-10.
