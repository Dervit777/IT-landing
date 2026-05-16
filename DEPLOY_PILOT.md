# Деплой и запуск пилота трафика

## 1. Деплой на VPS

1. Загрузите папку `it-vendor-landing` на сервер (scp, SFTP или git).
2. Установите Python 3.10+.
3. Скопируйте `server_config.example.json` → `server_config.json`, укажите SMTP/Telegram.
4. Запуск:

```bash
cd it-vendor-landing
HOST=0.0.0.0 PORT=8080 python server.py
```

5. Поставьте nginx с TLS перед сервером или используйте Caddy:

```
your-domain.ru {
  reverse_proxy 127.0.0.1:8080
}
```

6. В `js/config.js` на проде укажите `YANDEX_METRIKA_ID`.

## 2. UTM-разметка

Используйте ссылки вида:

```
https://your-domain.ru/?utm_source=linkedin&utm_medium=social&utm_campaign=it_vendor_pilot_v1
https://your-domain.ru/?utm_source=telegram&utm_medium=channel&utm_campaign=it_vendor_pilot_v1
https://your-domain.ru/?utm_source=email&utm_medium=outreach&utm_campaign=it_vendor_pilot_v1
```

Параметры сохраняются в `leads.jsonl` и `journey.jsonl`.

## 3. Каналы трафика (1–2 недели)

### LinkedIn

- Пост от личного профиля: боль выбора IT-подрядчика + ссылка с UTM.
- 2–3 комментария в обсуждениях CIO/IT-директоров (без спама).
- Целевая аудитория: средний бизнес, manufacturing, retail, fintech.

### Telegram

- Пост в профильном чате (IT-директора, закупки) с кратким описанием пилота.
- Кнопка на сайте ведёт в личный Telegram — дублирует конверсию.

### Холодная рассылка (осторожно)

- 30–50 писем на IT-директоров из целевого сегмента.
- Тема: «Shortlist IT-подрядчиков за 20 минут брифа — пилот».
- Одна ссылка с `utm_source=email`.

## 4. Критерии после 30–50 заявок

- Конверсия визит → `form_submit`: **≥ 3–5%**
- `commitment` = `call_20m` или `shortlist_email`: **≥ 30%** лидов
- `delegate` ∈ {yes, likely_yes, if_transparent}: **≥ 50%**
- `payment_model` ≠ `not_willing`: не более **60%**

## 5. Анализ данных

```bash
# Все заявки
cat leads/leads.jsonl

# События воронки
cat leads/journey.jsonl

# Отсев на шаге A (есть form_start, нет form_step_a_complete)
```

## 6. A/B hero (итерация 2)

В `js/config.js` смените `LANDING_VARIANT` на `v2` и подготовьте альтернативный заголовок в `index.html` (или через отдельную сборку).
