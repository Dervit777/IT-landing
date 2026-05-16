# Лендинг: подбор IT-поставщиков (пилот)

Одностраничный лендинг для проверки спроса на услугу подбора IT-поставщиков для среднего бизнеса (250–1000 сотрудников).

## Быстрый старт

```bash
cd it-vendor-landing
python server.py
```

Или двойной клик по `start.bat`. Откройте http://127.0.0.1:8080

## Структура

- `index.html` — 7 блоков + двухшаговая форма
- `js/wizard.js` — шаг A (гипотезы) / шаг B (контакты)
- `js/labels.js` — словари значений для JSONL
- `js/analytics.js` — Метрика + `/api/journey`
- `leads/leads.jsonl` — заявки с контактами
- `leads/journey.jsonl` — события воронки

## Настройка (`js/config.js`)

| Параметр | Описание |
|----------|----------|
| `FORM_ENDPOINT` | `/api/lead` при `server.py` |
| `JOURNEY_ENDPOINT` | `/api/journey` |
| `YANDEX_METRIKA_ID` | ID счётчика |
| `TELEGRAM_URL` | Ссылка на Telegram |
| `PRODUCT_NAME` | Название в письмах |

## Цели Метрики

- `cta_hero` — клик «Получить подбор»
- `form_start` — загрузка формы
- `form_step_a_complete` — завершён шаг A
- `form_submit` — отправка с контактами
- `telegram_click` — клик по FAB
- `scope_card_click` — клик по категории

## Поля заявки (гипотезы)

| Поле | Гипотеза |
|------|----------|
| `categories` | H3 — фокус спроса |
| `pain_primary` | H2 — главная боль |
| `timeline` | H6 — срочность |
| `search_frequency` | H1 — частота поиска |
| `delegate` | H5 — делегирование |
| `payment_model` | H7 — готовность платить |
| `role` | H8 — ЛПР |
| `company_size` | H9 — сегмент |
| `commitment` | H11 — следующий шаг |

## Почта / Telegram

Скопируйте `server_config.example.json` → `server_config.json` (в `.gitignore`).

## Деплой пилота

См. [DEPLOY_PILOT.md](DEPLOY_PILOT.md) — VPS, UTM-метки, каналы трафика.

## Пересборка index.html

После правки `_main_fragment.html` или `_form.html`:

```bash
python build_index.py
```
