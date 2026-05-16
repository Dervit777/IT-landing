(function () {
  "use strict";

  const config = window.LANDING_CONFIG || {};

  function initHeader() {
    const header = document.getElementById("header");
    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");

    function onScroll() {
      if (!header) return;
      header.classList.toggle("header--scrolled", window.scrollY > 20);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (burger && nav) {
      burger.addEventListener("click", () => {
        const open = burger.classList.toggle("burger--open");
        nav.classList.toggle("nav--open", open);
        burger.setAttribute("aria-expanded", String(open));
      });
      nav.querySelectorAll(".nav__link").forEach((link) => {
        link.addEventListener("click", () => {
          burger.classList.remove("burger--open");
          nav.classList.remove("nav--open");
          burger.setAttribute("aria-expanded", "false");
        });
      });
    }

    document.querySelectorAll("[data-goal]").forEach((el) => {
      el.addEventListener("click", () => {
        const goal = el.getAttribute("data-goal");
        if (goal) window.Analytics?.reachGoal(goal);
      });
    });
  }

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal--visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => observer.observe(el));
  }

  function initTelegram() {
    const url = (config.TELEGRAM_URL || "").trim();
    const fab = document.getElementById("telegramFab");
    const footerLink = document.getElementById("footerTelegram");
    if (!url || url === "https://t.me/") {
      fab?.classList.add("telegram-fab--hidden");
      return;
    }
    if (fab) fab.href = url;
    if (footerLink) footerLink.href = url;
  }

  function initYear() {
    const el = document.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.Analytics?.initMetrika();
    initHeader();
    initReveal();
    initTelegram();
    initYear();
    window.Wizard?.init();
  });
})();
