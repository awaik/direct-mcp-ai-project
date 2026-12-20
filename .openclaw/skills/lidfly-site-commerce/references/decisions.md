# Как найти потерянную заявку

Учебный пример LidFly, 20.12.2026. Числа замените данными сайта.

## 1. Измерение заявок

За 14 дней в `lidfly_get_stats` 12 заявок на 600 уникальных посетителей (2 на 100), в Метрике 9 достижений, в Calltouch 7 записей, в CRM 10 карточек. Приведите к одному периоду, часовому поясу, домену и форме. В `lidfly_get_leads` у трёх заявок пуст `metrika_client_id`. Совпадение разницы в три не доказывает причину.

1. Проверьте `lidfly_get_site_integrations`, `lidfly_get_metrika`, `lidfly_get_ga4` и `lidfly_get_html_integrations`. Сверьте согласия, ID счётчика, ручные дубли и полноту выдачи. Для HTML проверьте разрешение на передачу формы.
2. С согласия клиента отправьте одну тестовую заявку. Зафиксируйте время и ID. Убедитесь, что успех дал одно событие, а перезагрузка не добавила второе. По ID найдите отправку в `lidfly_list_calltouch_deliveries` и карточку CRM. Предпросмотр `lidfly_preview_calltouch_delivery_plan` проверяет поля. Факт получения сверяйте у адресата.
3. Отдельно проверьте подмену номера и согласованный звонок. При конфликте в `lidfly_get_mango_integration` или `lidfly_get_calltouch_integration` согласуйте выбор сервиса до отключения.

Меняйте только установленную причину с подтверждением и свежей ревизией. Счётчики — `lidfly_set_metrika`, `lidfly_set_ga4`. HTML — `lidfly_preview_html_integrations` → `lidfly_apply_html_integrations`. MANGO — `lidfly_inspect_mango`, `lidfly_get_mango_preview_status`, `lidfly_apply_mango`, отключение — `lidfly_disconnect_mango`. Calltouch — `lidfly_connect_calltouch`, `lidfly_disconnect_calltouch`. Перечитайте настройки и проверьте результат.

## 2. Повторная доставка

После сбоя одна заявка отмечена как failed, другая как unknown. Дочитайте журналы, сопоставьте ID, профиль, время и запись у получателя. Если карточка уже есть или исход неясен, повтор грозит дублем. Перед повтором покажите адресата, ошибку и риск, получите согласие. После проверьте итоговый статус.

- Bitrix24. В `lidfly_list_crm_deliveries` проверьте `can_retry` и профиль. При разрешении — `lidfly_retry_bitrix24_delivery` или `lidfly_retry_crm_delivery`. Для нового профиля отдельно согласуйте адресата и ревизии в `lidfly_rebind_and_retry_crm_delivery`.
- amoCRM. В `lidfly_list_amocrm_deliveries` различайте failed_not_created и readback_incomplete. Во втором случае `lidfly_retry_amocrm_delivery` дочитает известные ID. При unknown сверяйте вручную. Для `lidfly_resolve_amocrm_delivery` нужно однозначное доказательство.
- Calltouch. Только failed текущей settings_revision допускает `lidfly_retry_calltouch_delivery`.
- Вебхук. Сверьте `lidfly_get_lead_webhook_integration` и историю заявки. При включённом канале для failed или skipped проверьте допустимость `lidfly_retry_lead_webhook_delivery`.
