# -*- coding: utf-8 -*-
from pathlib import Path

ROOT = Path(__file__).parent
t = ROOT.joinpath("index.html").read_text(encoding="utf-8")
header_end = t.split("<main>")[0]
footer = t.split("</main>")[-1]

hero = ROOT.joinpath("_main_fragment.html").read_text(encoding="utf-8").strip()
form = ROOT.joinpath("_form.html").read_text(encoding="utf-8").strip()

pain = """
    <section class="pain section" id="pain">
      <div class="container">
        <motion class="section__head reveal">
          <h2 class="section__title">Знакомая ситуация?</h2>
          <p class="section__desc">Три причины, почему выбор IT-подрядчика затягивается.</p>
        </div>
        <div class="pain__grid">
          <article class="pain-card reveal"><h3 class="pain-card__title">Долгий поиск и сравнение КП</h3><p class="pain-card__text">Ответы неделями, не хватает ресурсов всё разобрать.</p></article>
          <article class="pain-card reveal reveal--delay"><h3 class="pain-card__title">Риск «не того» подрядчика</h3><p class="pain-card__text">Сложно проверить опыт и стек до договора.</p></article>
          <article class="pain-card reveal reveal--delay-2"><h3 class="pain-card__title">Нет владельца процесса</h3><p class="pain-card__text">IT, закупки и ИБ не синхронизированы.</p></article>
        </div>
      </div>
    </section>
"""

how = """
    <section class="how section" id="how">
      <div class="container">
        <div class="section__head reveal">
          <h2 class="section__title">Как это работает</h2>
          <p class="section__desc">Вы контролируете выбор — мы ускоряем отбор.</p>
        </div>
        <ol class="steps">
          <li class="step reveal"><span class="step__num">01</span><h3 class="step__title">Короткий бриф</h3><p class="step__text">Форма или созвон ~20 минут.</p></li>
          <li class="step reveal reveal--delay"><span class="step__num">02</span><h3 class="step__title">Shortlist</h3><p class="step__text">3–5 поставщиков с обоснованием.</p></li>
          <li class="step reveal reveal--delay-2"><span class="step__num">03</span><h3 class="step__title">Переговоры</h3><p class="step__text">Договор только по вашему решению.</p></li>
        </ol>
      </div>
    </section>
"""

scope = """
    <section class="scope section" id="scope">
      <div class="container">
        <div class="section__head reveal">
          <h2 class="section__title">Что подбираем</h2>
          <p class="section__desc">Категории совпадают с полями формы.</p>
        </div>
        <div class="scope__grid">
          <article class="scope-card reveal" data-category="cloud_infra"><h3 class="scope-card__title">Облако и инфраструктура</h3><p class="scope-card__text">Хостинг, миграция, DevOps</p></article>
          <article class="scope-card reveal" data-category="security_soc"><h3 class="scope-card__title">ИБ и SOC</h3><p class="scope-card__text">Аудит, SOC, compliance</p></article>
          <article class="scope-card reveal" data-category="dev_integration"><h3 class="scope-card__title">Разработка</h3><p class="scope-card__text">Кастом, API, интеграции</p></article>
          <article class="scope-card reveal" data-category="erp_crm"><h3 class="scope-card__title">ERP / CRM</h3><p class="scope-card__text">1С, SAP, Битрикс</p></article>
          <article class="scope-card reveal" data-category="support_outsource"><h3 class="scope-card__title">Аутсорс поддержки</h3><p class="scope-card__text">Service desk</p></article>
          <article class="scope-card reveal" data-category="telecom"><h3 class="scope-card__title">Телеком</h3><p class="scope-card__text">Связь, ВКС</p></article>
          <article class="scope-card reveal" data-category="bi_analytics"><h3 class="scope-card__title">BI и аналитика</h3><p class="scope-card__text">Дашборды, DWH</p></article>
          <article class="scope-card reveal" data-category="saas_procurement"><h3 class="scope-card__title">ПО / SaaS</h3><p class="scope-card__text">Лицензии, подписки</p></article>
        </div>
      </div>
    </section>
"""

trust = """
    <section class="trust section" id="trust">
      <div class="container trust__layout">
        <div class="trust__intro reveal">
          <h2 class="section__title">Почему нам можно доверить подбор</h2>
          <p class="section__desc">Независимый пилот без привязки к вендору.</p>
        </div>
        <ul class="trust-principles reveal reveal--delay">
          <li class="trust-principle"><span class="trust-principle__icon">✓</span><motion><h3 class="trust-principle__title">Независимость</h3><p class="trust-principle__text">Shortlist под вашу задачу.</p></div></li>
          <li class="trust-principle"><span class="trust-principle__icon">✓</span><div><h3 class="trust-principle__title">Прозрачные критерии</h3><p class="trust-principle__text">Обоснование по каждому кандидату.</p></div></li>
          <li class="trust-principle"><span class="trust-principle__icon">✓</span><div><h3 class="trust-principle__title">Конфиденциальность</h3><p class="trust-principle__text">NDA по запросу.</p></div></li>
        </ul>
      </div>
    </section>
"""

faq = """
    <section class="faq section" id="faq">
      <div class="container">
        <h2 class="section__title reveal">Частые вопросы</h2>
        <details class="faq-item reveal"><summary class="faq-item__q">Это уже готовый сервис?</summary><p class="faq-item__a">Пилот: проверяем спрос на реальных задачах.</p></details>
        <details class="faq-item reveal"><summary class="faq-item__q">Сколько стоит?</summary><p class="faq-item__a">Обсуждаем после брифа.</p></details>
        <details class="faq-item reveal"><summary class="faq-item__q">Комиссия от поставщиков?</summary><p class="faq-item__a">Критерии прозрачны; модели раскроем заранее.</p></details>
        <details class="faq-item reveal"><summary class="faq-item__q">Обязан заключать договор?</summary><p class="faq-item__a">Нет.</p></details>
      </div>
    </section>
"""

def fix(html: str) -> str:
    return html.replace("<motion", "<div").replace("</motion>", "</div>")


for name in ("pain", "how", "scope", "trust"):
    locals()[name] = fix(locals()[name])

footer = footer.replace("АО «Альфа-Банк»", "VendorMatch · Пилот")
footer = footer.replace("#solutions", "#scope")
footer = footer.replace(
    '<img class="logo__img logo__img--footer" data-logo alt="Альфа-Банк" width="120" height="34" decoding="async">',
    '<span class="logo__mark logo__mark--sm" aria-hidden="true">IT</span>',
)
footer = footer.replace(
    "Условия подключения партнёрских решений уточняйте у корпоративного менеджера.",
    "Условия пилота уточняются после брифа.",
)
footer = footer.replace(
    '<script src="js/config.js"></script>\n  <script src="js/main.js"></script>',
    '<script src="js/config.js"></script>\n  <script src="js/labels.js"></script>\n  <script src="js/analytics.js"></script>\n  <script src="js/wizard.js"></script>\n  <script src="js/main.js"></script>',
)

main = "\n".join([hero, pain, how, scope, trust, form, faq])
ROOT.joinpath("index.html").write_text(header_end + main + "\n" + footer, encoding="utf-8")
print("ok")
