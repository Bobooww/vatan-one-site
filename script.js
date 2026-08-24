/* Vatan One Restaurant — interactions
   1. EN/RU language toggle (persisted)
   2. Nav scroll state + mobile menu
   3. Menu tabs (ARIA)
   4. GSAP reveals + hero parallax (skipped under reduced motion)
*/

(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = motionQuery.matches;

  /* ---------- 1. language ---------- */

  var LANG_KEY = "vatan-lang";

  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach(function (el) {
      var text = el.getAttribute("data-" + lang);
      if (text !== null) el.textContent = text;
    });
    /* accessible names follow the language too */
    document.querySelectorAll("[data-aria-en]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute("data-aria-" + lang));
    });
    document.querySelectorAll("[data-alt-en]").forEach(function (el) {
      el.setAttribute("alt", el.getAttribute("data-alt-" + lang));
    });
    document.querySelectorAll("[data-title-en]").forEach(function (el) {
      el.setAttribute("title", el.getAttribute("data-title-" + lang));
    });
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lang = btn.getAttribute("data-lang");
      applyLang(lang);
      /* persist only explicit choices, not the locale auto-detect */
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
    });
  });

  var savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch (e) { /* private mode */ }
  if (savedLang === "ru" || (savedLang !== "en" && /^ru\b/i.test(navigator.language || ""))) {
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
    var latest = entries[entries.length - 1];
    nav.classList.toggle("is-scrolled", !latest.isIntersecting);
  }).observe(sentinel);

  function closeMobileMenu(restoreFocus) {
    var hadFocus = mobileMenu.contains(document.activeElement);
    mobileMenu.hidden = true;
    burger.setAttribute("aria-expanded", "false");
    if (restoreFocus && hadFocus) burger.focus();
  }

  burger.addEventListener("click", function () {
    var open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
  });

  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { closeMobileMenu(false); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !mobileMenu.hidden) closeMobileMenu(true);
  });

  /* ---------- 3. menu tabs ---------- */

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".menu-tab"));

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
      t.setAttribute("tabindex", active ? "0" : "-1");
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !active;
      if (active && !reduceMotion && window.gsap) {
        window.gsap.fromTo(
          panel.querySelectorAll("li"),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.025, ease: "power2.out", overwrite: true }
        );
      }
    });
  }

  /* roving tabindex: one tab stop for the whole tablist */
  tabs.forEach(function (t) {
    t.setAttribute("tabindex", t.classList.contains("is-active") ? "0" : "-1");
  });

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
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
    ".menu-head", ".menu-tabs", ".menu-note",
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

  /* initial menu panel: li-level reveal, so a tab switch (overwrite: true)
     always wins over a not-yet-fired trigger */
  gsap.from("#panel-kebabs .menu-list li", {
    opacity: 0,
    y: 18,
    duration: 0.6,
    stagger: 0.03,
    ease: "power2.out",
    scrollTrigger: { trigger: "#panel-kebabs", start: "top 86%", once: true }
  });

  /* atmosphere backdrop parallax */
  gsap.to(".atmosphere-media img", {
    yPercent: -10,
    ease: "none",
    scrollTrigger: { trigger: ".atmosphere", start: "top bottom", end: "bottom top", scrub: true }
  });

  /* if the user enables Reduce Motion mid-session, stop everything */
  function onMotionPrefChange(e) {
    if (!e.matches) return;
    reduceMotion = true;
    window.ScrollTrigger.getAll().forEach(function (st) { st.kill(); });
    gsap.globalTimeline.clear();
    gsap.set(
      [".hero-media img", ".hero-inner > *", ".atmosphere-media img", ".menu-list li"].concat(revealTargets),
      { clearProps: "all" }
    );
  }
  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", onMotionPrefChange);
  } else if (motionQuery.addListener) {
    motionQuery.addListener(onMotionPrefChange);
  }
})();
