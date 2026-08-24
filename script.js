/* Vatan One Restaurant — interactions
   1. EN/RU language toggle (persisted)
   2. Nav scroll state + mobile menu
   3. Menu tabs (ARIA)
   4. GSAP reveals + hero parallax (skipped under reduced motion)
*/

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. language ---------- */

  var LANG_KEY = "vatan-lang";

  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach(function (el) {
      var text = el.getAttribute("data-" + lang);
      if (text !== null) el.textContent = text;
    });
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
  }

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"));
    });
  });

  var savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch (e) { /* private mode */ }
  if (savedLang === "ru" || savedLang === "en") {
    if (savedLang !== "en") applyLang(savedLang);
  } else if (/^ru\b/i.test(navigator.language || "")) {
    applyLang("ru");
  }

  /* ---------- 2. nav ---------- */

  var nav = document.getElementById("nav");
  var mobileMenu = document.getElementById("mobile-menu");
  var burger = document.querySelector(".nav-burger");

  /* sentinel + IntersectionObserver instead of a scroll listener */
  var sentinel = document.createElement("div");
  sentinel.style.cssText = "position:absolute;top:24px;left:0;width:1px;height:1px;pointer-events:none;";
  document.body.prepend(sentinel);
  new IntersectionObserver(function (entries) {
    nav.classList.toggle("is-scrolled", !entries[0].isIntersecting);
  }).observe(sentinel);

  function closeMobileMenu() {
    mobileMenu.hidden = true;
    burger.setAttribute("aria-expanded", "false");
  }

  burger.addEventListener("click", function () {
    var open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
  });

  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !mobileMenu.hidden) closeMobileMenu();
  });

  /* ---------- 3. menu tabs ---------- */

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".menu-tab"));

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
      if (active && !reduceMotion && window.gsap) {
        window.gsap.fromTo(
          panel.querySelectorAll("li"),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.025, ease: "power2.out", overwrite: true }
        );
      }
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ---------- 4. motion ---------- */

  if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  /* hero: slow settle-in, communicates arrival */
  gsap.from(".hero-media img", { scale: 1.07, duration: 2.2, ease: "power2.out" });
  gsap.from(".hero-inner > *", {
    opacity: 0,
    y: 26,
    duration: 0.9,
    stagger: 0.12,
    delay: 0.25,
    ease: "power3.out"
  });

  /* hero parallax: image drifts as you leave */
  gsap.to(".hero-media img", {
    yPercent: 12,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });

  /* section reveals: hierarchy, one family of motion for the whole page */
  var revealTargets = [
    ".story-text", ".story-media",
    ".menu-head", ".menu-tabs", ".menu-panel.is-active .menu-list", ".menu-note",
    ".atmosphere-inner > *",
    ".catering-inner > *",
    ".visit-info", ".visit-map"
  ];
  revealTargets.forEach(function (sel) {
    gsap.utils.toArray(sel).forEach(function (el) {
      gsap.from(el, {
        opacity: 0,
        y: 34,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%", once: true }
      });
    });
  });

  /* atmosphere backdrop parallax */
  gsap.to(".atmosphere-media img", {
    yPercent: -10,
    ease: "none",
    scrollTrigger: { trigger: ".atmosphere", start: "top bottom", end: "bottom top", scrub: true }
  });
})();
