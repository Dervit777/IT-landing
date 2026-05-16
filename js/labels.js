/**
 * Словари значений формы → человекочитаемые labels для JSONL и писем
 */
window.FORM_LABELS = {
  categories: {
    cloud_infra: "Облако и инфраструктура",
    security_soc: "ИБ и SOC",
    dev_integration: "Разработка и интеграции",
    erp_crm: "Внедрение ERP/CRM",
    support_outsource: "Аутсорс поддержки",
    telecom: "Телеком и связь",
    bi_analytics: "Аналитика и BI",
    saas_procurement: "Закупка ПО / SaaS",
    other: "Другое",
  },
  pain_primary: {
    time_comparison: "Время и сравнение КП",
    quality_selection: "Качество отбора подрядчика",
    security_compliance: "ИБ и compliance",
    budget: "Бюджет и стоимость",
    no_owner: "Нет владельца процесса",
  },
  timeline: {
    now_1m: "Сейчас — в течение месяца",
    "1_3m": "1–3 месяца",
    "3_6m": "3–6 месяцев",
    exploring: "Присматриваюсь",
  },
  search_frequency: {
    weekly: "Часто (раз в месяц и чаще)",
    quarterly: "Периодически (раз в квартал)",
    yearly: "Редко (раз в год и реже)",
    rare: "Почти не ищем",
  },
  delegate: {
    yes: "Да, рассмотрел бы",
    likely_yes: "Скорее да",
    if_transparent: "Только если критерии прозрачны",
    no: "Нет",
  },
  payment_model: {
    fixed_fee: "Фикс за подбор shortlist",
    success_fee: "% от контракта с поставщиком",
    free_pilot: "Только бесплатный пилот",
    not_willing: "Не готов платить",
  },
  role: {
    it_director: "IT-директор / CIO",
    infra: "Руководитель инфраструктуры",
    security: "ИБ / CISO",
    procurement: "Закупки",
    ceo: "Генеральный директор",
    other: "Другое",
  },
  company_size: {
    "50_250": "50–250 сотрудников",
    "250_500": "250–500 сотрудников",
    "500_1000": "500–1000 сотрудников",
    "1000_plus": "1000+ сотрудников",
  },
  commitment: {
    call_20m: "Созвон 20 минут",
    shortlist_email: "Shortlist на email",
    launch_news: "Только новости о запуске",
  },
};

window.labelFor = function (dict, key) {
  if (!key) return "—";
  const d = window.FORM_LABELS[dict];
  return (d && d[key]) || key;
};
