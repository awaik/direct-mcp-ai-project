# Цены, остатки, заказы и возвраты в Авито

Практикум LidFly. Объявления, заказы и числа учебные, отделяйте их от данных профиля. Сначала проверьте `connection_id` в `get_provider_context`. Записи согласуйте и проводите через `call_write_tool`, для операций высокого риска сначала получите предварительный расчёт через `call_tool` с `confirmed_preflight=false`, после подтверждения передайте `confirmed_preflight=true`, а при `outcome="unknown"` — `get_write_operation_status` и повторное чтение без слепого повтора.

## 1. Цены и остатки

Учебный магазин обновляет объявления 610101 и 610102 из складской выгрузки. По 610101 на складе 12 штук, 3 в брони по заказам, свободно 9, цену хотят поднять до 12 900 ₽. По 610102 остаток обнуляют.

Проверьте статус `active` и `autoload_item_id` в `avito_item_get_accounts_items_by_item_id`. При автозагрузке правка вне фида может затереться выгрузкой, а цену карточка не отдаёт, её сверяют в Авито или прайсе. Остатки читайте в `avito_stock_management_post_info` (личные ключи, до 10 ID по описанию) с `strong_consistency=true`. Поле `quantity` показывает доступный остаток (число с подачи или правки минус бронь), а `is_multiple`, `is_unlimited` и `is_out_of_stock` отражают режим. Если видите 7 вместо 9, проверьте, одни ли заказы зарезервированы на складе и в Авито.

Девять — ожидаемый свободный остаток. Для записи Авито не уточняет, как зачтёт активную бронь. Если из девяти повторно вычесть три, останется шесть. Сверьте способ учёта в интеграции, при неопределённости отложите эту позицию. Цену меняют для «Товаров», «Запчастей», «Авто» и долгосрочной «Недвижимости».

После согласования отправьте целое `12900` через `avito_item_post_items_update_price`, а остатки (до 200 позиций, `quantity` 0–999999, опционально `external_id`) — через `avito_stock_management_put_stocks`. Обёртка разбирает ответ построчно. Если после сверки брони 610101 дал `success=true`, а 610102 — `success=false` с `errors`, проверьте обе позиции, исправьте причину и согласуйте повтор только для 610102.

Обе записи возвращают `verification="manual"` без readback. Перечитайте остатки с `strong_consistency=true`, сверив 9 штук и `is_out_of_stock`, а цену проверьте в Авито.

## 2. Заказы и возвраты

Учебный B2C-магазин ведёт три заказа (7001, 7002, 7003) с отгрузкой, маркировкой и возвратом. Раздел доступен только B2C-продавцам по личным ключам.

Прочитайте заказы в `avito_order_management_get_orders` по `statuses` или `ids` (до 20 на страницу, пока `hasMore=true`). Сверьте `id`, `marketplaceId`, `status`, `delivery.serviceType`, `schedules`, `returnPolicy` и `availableActions` (`required=true` — обязательный шаг).

Типичная ошибка — вызывать переход в обход `availableActions`, путать `id` и `marketplaceId`, пропускать `success=false` в HTTP 200, повторять весь пакет маркировки из-за одной ошибки или принимать возврат без `returnPolicy`.

Выполняйте только разрешённые шаги. Переходы `confirm`, `reject`, `perform` (RDBS) и `receive` (RDBS, CNC с `params.cnc`) проводите через `avito_order_management_post_apply_transition`. Для DBS трек передают и правят в `avito_order_management_post_set_tracking_number` (проверяйте `incorrect_number` и `already_set`). Для CNC адрес, `bookingPeriod`, комментарий, `id` и `marketplaceId` задают в `avito_order_management_post_cnc_set_details`. Для курьера окна берут в `avito_order_management_get_get_courier_delivery_range` и закрепляют слот (`fixed`, `asap`) с контактами в `avito_order_management_post_set_courier_delivery_range`.

Маркировка, этикетки и код выдачи требуют прав `admin`. Коды «Честный знак» (до 50 позиций) отправляйте через `avito_order_management_post_markings` и разбирайте `results`. Если 7001 дал `success=true`, а 7002 — `success=false` с `error`, сверьте состояние и согласуйте исправление только 7002.

Для ПВЗ-заказов задачу PDF-этикеток создают по `orderIDs` в `avito_order_management_post_orders_labels` или `avito_order_management_post_orders_labels_extended` (для расширенной версии один запрос в минуту). Для обеих версий используйте пакеты до 50 по схеме, хотя заголовки обещают больше. Сохраните `taskID` для получения результата. Код выдачи в ПВЗ проверяют через `avito_order_management_post_check_confirmation_code` (`success`, `fail`, `expired`, `attempts`).

По возврату 7003 (`on_return`) проверьте `returnPolicy` (`returnStatus` `in_transit`, `ready_to_pickup` или `self_return` для DBS, `trackingNumber`) и шаг `acceptReturnOrder`. Если шаг доступен для курьерского заказа, согласуйте отделение Почты `terminalNumber` с `recipient` и вызовите `avito_order_management_post_accept_return_order`.

При `verification="manual"` перечитайте заказ по `ids`, проверьте статус, следующие действия и движение возврата. Выбранное отделение ещё не подтверждает получение товара или возврат денег. Если действие отсутствует, проверьте текущий этап и способ доставки вместо повторной отправки.
