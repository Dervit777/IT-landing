/**
 * Яндекс.Метрика + journey.jsonl
 */
window.Analytics = (function () {
  "use strict";

  const config = () => window.LANDING_CONFIG || {};

  function getMetrikaId() {
    const meta = document.querySelector('meta[name="yandex-metrika-id"]');
    const fromMeta = meta && meta.getAttribute("content");
    return String(fromMeta || config().YANDEX_METRIKA_ID || "").trim();
  }

  function initMetrika() {
    const id = getMetrikaId();
    if (!id || !/^\d+$/.test(id)) return;

    (function (m, e, t, r, i, k, a) {
      m[i] =
        m[i] ||
        function () {
          (m[i].a = m[i].a || []).push(arguments);
        };
      m[i].l = 1 * new Date();
      for (let j = 0; j < document.scripts.length; j++) {
        if (document.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

    ym(id, "init", {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true,
    });
  }

  function reachGoal(name) {
    const id = getMetrikaId();
    if (id && typeof ym === "function") {
      try {
        ym(id, "reachGoal", name);
      } catch (e) {
        console.warn("[Metrika]", e);
      }
    }
  }

  async function trackEvent(eventName, payload) {
    reachGoal(eventName);

    const endpoint = (config().JOURNEY_ENDPOINT || "/api/journey").trim();
    if (!endpoint || window.location.protocol === "file:") return;

    try {
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          type: "event",
          event: eventName,
          received_at_client: new Date().toISOString(),
          ...payload,
        }),
      });
    } catch {
      /* ignore */
    }
  }

  return { initMetrika, reachGoal, trackEvent, getMetrikaId };
})();
