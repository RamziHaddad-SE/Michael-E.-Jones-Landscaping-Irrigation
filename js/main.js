/* =====================================================================
   Michael E. Jones Landscaping & Irrigation
   Main JavaScript — vanilla JS only
   Handles: mobile nav, sticky header, active nav, project filters,
   scroll reveal (IntersectionObserver), smooth scroll, form validation,
   success modal, FAQ accordion, back-to-top.
   ===================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    setYear();
    initMobileNav();
    initStickyHeader();
    initActiveNav();
    initProjectFilters();
    initScrollReveal();
    initSmoothScroll();
    initContactForm();
    initFaqAccordion();
    initBackToTop();
  });

  /* ------------------------------------------------------------------
     Footer year
  ------------------------------------------------------------------ */
  function setYear() {
    var el = document.querySelectorAll("[data-year]");
    var y = new Date().getFullYear();
    el.forEach(function (node) { node.textContent = y; });
  }

  /* ------------------------------------------------------------------
     Mobile navigation toggle
  ------------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.style.overflow = isOpen && window.innerWidth <= 920 ? "hidden" : "";
    });

    // Close menu when a link is clicked
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });

    // Reset on resize back to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  }

  /* ------------------------------------------------------------------
     Sticky header shadow on scroll
  ------------------------------------------------------------------ */
  function initStickyHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;

    var onScroll = function () {
      if (window.scrollY > 20) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------
     Active navigation highlighting (by current file)
  ------------------------------------------------------------------ */
  function initActiveNav() {
    var path = window.location.pathname.split("/").pop() || "index.html";
    if (path === "") path = "index.html";

    document.querySelectorAll(".nav-list a").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href) return;
      var target = href.split("/").pop();
      if (target === path) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /* ------------------------------------------------------------------
     Project gallery filtering
  ------------------------------------------------------------------ */
  function initProjectFilters() {
    var buttons = document.querySelectorAll(".filter-btn");
    var cards = document.querySelectorAll("[data-category]");
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");

        buttons.forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        cards.forEach(function (card) {
          var cats = card.getAttribute("data-category");
          var match = filter === "all" || (cats && cats.indexOf(filter) !== -1);
          if (match) {
            card.classList.remove("is-hidden");
            // re-trigger reveal
            card.classList.add("visible");
          } else {
            card.classList.add("is-hidden");
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     Scroll reveal animations using IntersectionObserver
  ------------------------------------------------------------------ */
  function initScrollReveal() {
    var revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    if (!("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------
     Smooth scrolling for in-page anchor links
  ------------------------------------------------------------------ */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var id = link.getAttribute("href");
        if (id === "#" || id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        // move focus for accessibility
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    });
  }

  /* ------------------------------------------------------------------
     Contact / Estimate form validation + success modal
  ------------------------------------------------------------------ */
  function initContactForm() {
    var form = document.getElementById("estimate-form");
    if (!form) return;

    var modal = document.getElementById("success-modal");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      // Required text/select fields
      form.querySelectorAll("[data-required]").forEach(function (field) {
        if (!validateField(field)) valid = false;
      });

      if (valid) {
        form.reset();
        openModal(modal);
      } else {
        var firstError = form.querySelector(".form-control.invalid");
        if (firstError) firstError.focus();
      }
    });

    // Live validation: clear error as the user corrects
    form.querySelectorAll("[data-required]").forEach(function (field) {
      var ev = field.tagName === "SELECT" ? "change" : "input";
      field.addEventListener(ev, function () {
        if (field.classList.contains("invalid")) validateField(field);
      });
      field.addEventListener("blur", function () { validateField(field); });
    });

    function validateField(field) {
      var value = (field.value || "").trim();
      var ok = value !== "";

      if (ok && field.type === "email") {
        ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }
      if (ok && field.type === "tel") {
        var digits = value.replace(/\D/g, "");
        ok = digits.length >= 7;
      }

      var errorEl = document.getElementById(field.id + "-error");
      if (ok) {
        field.classList.remove("invalid");
        if (errorEl) errorEl.classList.remove("show");
      } else {
        field.classList.add("invalid");
        if (errorEl) errorEl.classList.add("show");
      }
      return ok;
    }
  }

  /* ------------------------------------------------------------------
     Modal helpers
  ------------------------------------------------------------------ */
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("show");
    document.body.style.overflow = "hidden";

    var closers = modal.querySelectorAll("[data-close-modal]");
    closers.forEach(function (btn) {
      btn.addEventListener("click", function () { closeModal(modal); });
    });

    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal(modal);
    });

    document.addEventListener("keydown", function escHandler(e) {
      if (e.key === "Escape") {
        closeModal(modal);
        document.removeEventListener("keydown", escHandler);
      }
    });

    var focusBtn = modal.querySelector(".btn");
    if (focusBtn) focusBtn.focus();
  }

  function closeModal(modal) {
    modal.classList.remove("show");
    document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------------
     FAQ accordion
  ------------------------------------------------------------------ */
  function initFaqAccordion() {
    var items = document.querySelectorAll(".faq-item");
    if (!items.length) return;

    items.forEach(function (item) {
      var question = item.querySelector(".faq-question");
      var answer = item.querySelector(".faq-answer");
      if (!question || !answer) return;

      question.setAttribute("aria-expanded", "false");

      question.addEventListener("click", function () {
        var isOpen = item.classList.contains("open");

        // close others (single-open accordion)
        items.forEach(function (other) {
          if (other !== item) {
            other.classList.remove("open");
            var oa = other.querySelector(".faq-answer");
            var oq = other.querySelector(".faq-question");
            if (oa) oa.style.maxHeight = null;
            if (oq) oq.setAttribute("aria-expanded", "false");
          }
        });

        if (isOpen) {
          item.classList.remove("open");
          answer.style.maxHeight = null;
          question.setAttribute("aria-expanded", "false");
        } else {
          item.classList.add("open");
          answer.style.maxHeight = answer.scrollHeight + "px";
          question.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     Back-to-top button
  ------------------------------------------------------------------ */
  function initBackToTop() {
    var btn = document.querySelector(".back-to-top");
    if (!btn) return;

    var onScroll = function () {
      if (window.scrollY > 500) {
        btn.classList.add("show");
      } else {
        btn.classList.remove("show");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
