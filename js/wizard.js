/**
 * Двухшаговая форма проверки гипотез
 */
window.Wizard = (function () {
  "use strict";

  const config = () => window.LANDING_CONFIG || {};
  const label = (dict, key) => (window.labelFor ? window.labelFor(dict, key) : key);

  let sessionId = "";
  let stepAData = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function getSessionId() {
    if (sessionId) return sessionId;
    const stored = sessionStorage.getItem("it_vendor_session");
    if (stored) {
      sessionId = stored;
      return sessionId;
    }
    sessionId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `s_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem("it_vendor_session", sessionId);
    return sessionId;
  }

  function setFieldError(id, message) {
    const input = document.getElementById(id);
    const err = document.getElementById(id + "Error");
    if (input && input.classList) {
      input.classList.toggle("field__input--error", Boolean(message));
    }
    if (err) err.textContent = message || "";
  }

  function clearRadioErrors(names) {
    names.forEach((name) => {
      const err = document.getElementById(name + "Error");
      if (err) err.textContent = "";
    });
  }

  function getRadio(name) {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : "";
  }

  function getCategories() {
    return $$('input[name="categories"]:checked').map((cb) => cb.value);
  }

  function categoriesLabels(values) {
    return values.map((v) => label("categories", v)).join(", ");
  }

  function collectStepA() {
    const categories = getCategories();
    const otherText = $("#categoryOtherText")?.value.trim() || "";
    return {
      categories,
      categories_labels: categoriesLabels(categories),
      category_other_text: categories.includes("other") ? otherText : "",
      pain_primary: getRadio("pain_primary"),
      pain_primary_label: label("pain_primary", getRadio("pain_primary")),
      timeline: $("#timeline")?.value || "",
      timeline_label: label("timeline", $("#timeline")?.value),
      company_size: $("#company_size")?.value || "",
      company_size_label: label("company_size", $("#company_size")?.value),
      search_frequency: getRadio("search_frequency"),
      search_frequency_label: label("search_frequency", getRadio("search_frequency")),
      delegate: getRadio("delegate"),
      delegate_label: label("delegate", getRadio("delegate")),
      payment_model: getRadio("payment_model"),
      payment_model_label: label("payment_model", getRadio("payment_model")),
      role: $("#role")?.value || "",
      role_label: label("role", $("#role")?.value),
      commitment: getRadio("commitment"),
      commitment_label: label("commitment", getRadio("commitment")),
      comment: $("#comment")?.value.trim() || "",
    };
  }

  function validateStepA() {
    clearRadioErrors([
      "categories",
      "pain_primary",
      "timeline",
      "company_size",
      "search_frequency",
      "delegate",
      "payment_model",
      "role",
      "commitment",
    ]);

    let valid = true;
    const categories = getCategories();

    if (categories.length === 0) {
      const err = $("#categoriesError");
      if (err) err.textContent = "Выберите хотя бы одну категорию";
      valid = false;
    }

    if (categories.includes("other") && !$("#categoryOtherText")?.value.trim()) {
      setFieldError("categoryOtherText", "Укажите категорию");
      valid = false;
    } else {
      setFieldError("categoryOtherText", "");
    }

    const radioRequired = [
      "pain_primary",
      "search_frequency",
      "delegate",
      "payment_model",
      "commitment",
    ];
    radioRequired.forEach((name) => {
      if (!getRadio(name)) {
        const err = document.getElementById(name + "Error");
        if (err) err.textContent = "Выберите вариант";
        valid = false;
      }
    });

    ["timeline", "company_size", "role"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el?.value) {
        setFieldError(id, "Выберите вариант");
        valid = false;
      } else {
        setFieldError(id, "");
      }
    });

    if (!valid) {
      $("#wizardStepA")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return valid;
  }

  function validateStepB() {
    const form = $("#leadForm");
    if (!form) return false;

    let valid = true;
    const company = form.company.value.trim();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const consent = $("#consent")?.checked;

    if (!company) {
      setFieldError("company", "Укажите компанию");
      valid = false;
    } else setFieldError("company", "");

    if (!name) {
      setFieldError("name", "Укажите ФИО");
      valid = false;
    } else setFieldError("name", "");

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("email", email ? "Некорректный email" : "Укажите email");
      valid = false;
    } else setFieldError("email", "");

    const digits = phone.replace(/\D/g, "");
    if (!phone || digits.length < 10) {
      setFieldError("phone", "Укажите телефон");
      valid = false;
    } else setFieldError("phone", "");

    const consentErr = $("#consentError");
    if (!consent) {
      if (consentErr) consentErr.textContent = "Необходимо согласие";
      valid = false;
    } else if (consentErr) consentErr.textContent = "";

    return valid;
  }

  function setStep(step) {
    const a = $("#wizardStepA");
    const b = $("#wizardStepB");
    if (a) a.hidden = step !== "a";
    if (b) b.hidden = step !== "b";

    $$("[data-step-indicator]").forEach((el) => {
      const n = el.getAttribute("data-step-indicator");
      el.classList.toggle("wizard-progress__step--active", n === (step === "a" ? "1" : "2"));
    });
  }

  function utmParams() {
    const p = new URLSearchParams(window.location.search);
    return {
      utm_source: p.get("utm_source") || "",
      utm_medium: p.get("utm_medium") || "",
      utm_campaign: p.get("utm_campaign") || "",
    };
  }

  function buildLeadPayload(form) {
    const utm = utmParams();
    const a = stepAData || collectStepA();

    return {
      ...a,
      company: form.company.value.trim(),
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      product: config().PRODUCT_NAME || "Подбор IT-поставщиков",
      lead_email: config().LEAD_EMAIL || "",
      session_id: getSessionId(),
      landing_variant: config().LANDING_VARIANT || "v1",
      step_completed: "b",
      ...utm,
      _subject: "Заявка: подбор IT-поставщиков (пилот)",
    };
  }

  function setLoading(loading) {
    const btn = $("#submitBtn");
    const loader = btn?.querySelector(".btn__loader");
    const text = btn?.querySelector(".btn__text");
    if (!btn) return;
    btn.disabled = loading;
    btn.classList.toggle("btn--loading", loading);
    if (loader) loader.hidden = !loading;
    if (text) text.style.opacity = loading ? "0.5" : "1";
  }

  async function submitLead(form) {
    const endpoint = (config().FORM_ENDPOINT || "").trim();
    const formError = $("#formError");
    const formSuccess = $("#formSuccess");

    if (!endpoint) {
      if (formError) {
        formError.hidden = false;
        formError.textContent = "Укажите FORM_ENDPOINT в js/config.js";
      }
      return;
    }

    if (window.location.protocol === "file:") {
      if (formError) {
        formError.hidden = false;
        formError.textContent = "Запустите start.bat и откройте http://127.0.0.1:8080";
      }
      return;
    }

    setLoading(true);
    if (formSuccess) formSuccess.hidden = true;
    if (formError) formError.hidden = true;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(buildLeadPayload(form)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `Ошибка ${res.status}`);
      }

      window.Analytics?.trackEvent("form_submit", {
        sessionId: getSessionId(),
        commitment: stepAData?.commitment,
      });

      if (formSuccess) formSuccess.hidden = false;
      form.reset();
      stepAData = null;
      setStep("a");
    } catch (err) {
      if (formError) {
        formError.hidden = false;
        formError.textContent =
          err instanceof Error ? err.message : "Не удалось отправить заявку";
      }
    } finally {
      setLoading(false);
    }
  }

  function initCategoryOther() {
    const other = $("#categoryOther");
    const wrap = $("#categoryOtherWrap");
    if (!other || !wrap) return;

    const sync = () => {
      wrap.hidden = !other.checked;
    };
    other.addEventListener("change", sync);
    sync();
  }

  function initScopeSync() {
    document.querySelectorAll(".scope-card[data-category]").forEach((card) => {
      card.addEventListener("click", () => {
        const key = card.getAttribute("data-category");
        const cb = document.querySelector(`input[name="categories"][value="${key}"]`);
        if (cb) {
          cb.checked = !cb.checked;
          card.classList.toggle("scope-card--selected", cb.checked);
          document.getElementById("form")?.scrollIntoView({ behavior: "smooth" });
          window.Analytics?.trackEvent("scope_card_click", {
            sessionId: getSessionId(),
            category: key,
          });
        }
      });
    });

    $$('input[name="categories"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        const card = document.querySelector(`.scope-card[data-category="${cb.value}"]`);
        if (card) card.classList.toggle("scope-card--selected", cb.checked);
      });
    });
  }

  function initUtmHidden() {
    const utm = utmParams();
    const sid = getSessionId();
    const variant = config().LANDING_VARIANT || "v1";
    if ($("#sessionId")) $("#sessionId").value = sid;
    if ($("#utmSource")) $("#utmSource").value = utm.utm_source;
    if ($("#utmMedium")) $("#utmMedium").value = utm.utm_medium;
    if ($("#utmCampaign")) $("#utmCampaign").value = utm.utm_campaign;
    if ($("#landingVariant")) $("#landingVariant").value = variant;
    if ($("#formProduct")) $("#formProduct").value = config().PRODUCT_NAME || "";
  }

  function init() {
    const form = $("#leadForm");
    if (!form) return;

    initUtmHidden();
    initCategoryOther();
    initScopeSync();

    window.Analytics?.trackEvent("form_start", { sessionId: getSessionId() });

    $("#wizardNextA")?.addEventListener("click", async () => {
      if (!validateStepA()) return;
      stepAData = collectStepA();
      setStep("b");
      await window.Analytics?.trackEvent("form_step_a_complete", {
        sessionId: getSessionId(),
        ...stepAData,
      });
      $("#wizardStepB")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("#wizardBackB")?.addEventListener("click", () => {
      setStep("a");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validateStepB()) return;
      await submitLead(form);
    });
  }

  return { init, getSessionId, collectStepA };
})();
