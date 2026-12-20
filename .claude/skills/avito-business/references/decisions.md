# Решения по продвижению в Авито для бизнеса

Практикум LidFly. Объявления и числа учебные — отделяйте их от данных профиля. Перед записью проверьте `connection_id` через `get_provider_context`.

## 1. Аукцион и автостратегия

Учебный автосалон тестирует седан (ID 410021) 7 дней с бюджетом 6 000 ₽ и пределом 1 500 ₽ за звонок.

Сначала выберите доступный для объявления способ продвижения. В CPA-аукционе читайте ставки в копейках в `avito_auction_get_bids` (`batchSize` до 200, `fromItemID` до конца), проверьте кошелёк и CPA-баланс. В автостратегии (авто в продаже) проверьте кампании в `avito_autostrategy_post_campaigns`, детали и `version` в `avito_autostrategy_post_campaign_info`, расчёт в рублях и `calcId` в `avito_autostrategy_post_budget`.

В аукционе `pricePenny` — копейки (1 200 ₽ равно `120000`). Ошибки — передать рубли вместо копеек, оставить `expirationTime` пустым (бессрочная ставка), смешать `AS` (выбранные авто, `budget`) с `AP` (все авто, `budgetReal`, `budgetBonus`) или править без `version`.

Если нужен предел ставки по одному авто, предложите `120000` со сроком `expirationTime` через `avito_auction_post_bids`. Для распределения общего бюджета среди выбранных машин рассмотрите `AS` на 6 000 ₽ в `avito_autostrategy_post_campaign_create`. Не складывайте оба варианта как обязательные шаги.

Согласуйте критерий остановки, например к середине теста потрачено более половины бюджета и звонок дороже 1 500 ₽. На 3–4 день сверьте звонки и просмотры в `avito_autostrategy_post_stat`, расход по данным кабинета. В аукционе проверьте статистику конкретного объявления и списания. Если ушло 3 600 ₽ на один звонок, оба условия выполнены. Предложите остановку автостратегии через `avito_autostrategy_post_campaign_stop` или согласуйте новый план через `avito_autostrategy_post_campaign_edit`. Один звонок и прогнозы `callsForecast`, `viewsForecast` не доказывают причину потерь. Проверьте цену и описание автомобиля.

## 2. Платное продвижение и продление

Учебная мастерская мебели ведёт объявление (ID 520194) с нормой 350 ₽ за контакт и решает, продлевать ли схему.

Прочитайте сводку в `avito_cpxpromo_post_get_promotions_by_item_ids`, сетку в `avito_cpxpromo_get_get_bids_by_item_id`, цены разовых услуг в рублях в `avito_item_post_accounts_vas_prices`. В аренде проверьте комиссию в `avito_trxpromo_get_trx_promo_commissions`. В рассылках скидок проверьте доступность в `avito_sbc_gateway_post_special_offers_available`, пакет в `avito_sbc_gateway_post_special_offers_tariff_info`, историю в `avito_sbc_gateway_post_special_offers_stats`.

Для одной и той же цели `actionTypeID` и периода сравните затраты. За 7 дней при автобюджете `210000` коп. (2 100 ₽, `7d`) списано 1 890 ₽ за 9 целевых обращений в чат. Фактическая цена 210 ₽. Ручная ставка `28000` коп. (280 ₽) относится к действию площадки. Дневной лимит `limitPenny` задают отдельно. Если целевыми оказываются лишь 50% действий, даже при средней цене действия 280 ₽ обращение обойдётся в 560 ₽. Услуга за 1 400 ₽ уложится в 350 ₽ при четырёх дополнительных обращениях. Обычные обращения без услуги исключите из прироста.

При 210 ₽ и сопоставимом качестве предложите ещё один период с тем же пределом, если доступен `avito_cpxpromo_post_set_auto`. При стабильной доле целевых 50% ориентир средней цены действия — 175 ₽. Сверьте сетку для `avito_cpxpromo_post_set_manual` или обсудите возврат к базовой цене через `avito_cpxpromo_post_remove`. Не продлевайте по одному прогнозу.

Разовые услуги подключайте через `avito_item_put_items_vas` — устаревшие `avito_item_put_accounts_items_vas` и `avito_item_put_accounts_items_vas_packages` не поддерживаются. Комиссию аренды включают в `avito_trxpromo_post_trx_promo_apply` и снимают в `avito_trxpromo_post_trx_promo_cancel`. В спецпредложениях `avito_sbc_gateway_post_special_offers_multi_create` создаёт черновик без списания. Сохраняйте исходные значения API, единица messagePrice и stats.price не установлена. Оплата `avito_sbc_gateway_post_special_offers_multi_confirm` заблокирована до подтверждения единицы. Контакт не равен сделке, пустой `tariffInfo` значит нет пакета, не бесплатность.

## 3. Проверка записи и запрет слепых повторов

До платной записи проверьте объект, цену и баланс, покажите план и списание, получите согласие и используйте в MCP `call_write_tool`. Слепые повторы платежа запрещены. При таймауте, 5xx или ответе без кода ошибки (покупка VAS могла пройти) проверьте `get_write_operation_status`, перечитайте ставки или карточку, при `verification="manual"` сверьте списание в Авито.

Сверено 20.12.2026 (Bridge8, 03.11.2026) — [аукцион](https://developers.avito.ru/api-catalog/auction/documentation), [автостратегия](https://developers.avito.ru/api-catalog/autostrategy/documentation), [CPX](https://developers.avito.ru/api-catalog/cpxpromo/documentation), [VAS](https://developers.avito.ru/api-catalog/item/documentation), [TrxPromo](https://developers.avito.ru/api-catalog/trxpromo/documentation), [спецпредложения](https://developers.avito.ru/api-catalog/sbc-gateway/documentation).
