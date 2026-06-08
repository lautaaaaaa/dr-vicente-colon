/* ════════════════════════════════════════════════════════════════════════════════
   DR. VICENTE ARTURO COLÓN — JAVASCRIPT
   ════════════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  window.__BRAND__ = {
    name: "Dr. Vicente Colón",
    phone: "17877520080",
    whatsappMsg: "Hola Dr. Vicente, me gustaría agendar una consulta",
  };

  function safe(fn, name) {
    try { fn(); } catch (e) { console.error("[" + name + "]", e); }
  }

  /* ── NAV SOLIDIFY ── */
  function initNavSolidify() {
    var nav = document.getElementById("main-nav");
    if (!nav) return;
    var threshold = window.innerHeight * 0.4;
    window.addEventListener("scroll", function () {
      nav.classList.toggle("is-solid", window.scrollY > threshold);
    }, { passive: true });
  }

  /* ── MOBILE MENU ── */
  function initMobileMenu() {
    var hamburger = document.getElementById("nav-hamburger");
    var navLinks = document.getElementById("nav-links");
    if (!hamburger || !navLinks) return;
    hamburger.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navLinks.classList.remove("is-open");
        hamburger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".nav")) {
        navLinks.classList.remove("is-open");
        hamburger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ── REVEAL ANIMATIONS ── */
  function initReveals() {
    document.documentElement.classList.add("js-ready");
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });
    // Safety: force-reveal after 6s
    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) {
        el.classList.add("is-visible");
      });
    }, 6000);
  }

  /* ── COUNTER ANIMATION ── */
  function initCountUp() {
    var counters = document.querySelectorAll("[data-count-to]");
    if (!counters.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = "true";
          var target = parseInt(entry.target.dataset.countTo, 10);
          var suffix = entry.target.dataset.suffix || "";
          var duration = 2000;
          var start = Date.now();
          (function animate() {
            var progress = Math.min((Date.now() - start) / duration, 1);
            entry.target.textContent = Math.floor(target * progress) + suffix;
            if (progress < 1) requestAnimationFrame(animate);
          })();
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ── BEFORE / AFTER SLIDERS ── */
  function initBeforeAfterSliders() {
    var sliders = document.querySelectorAll(".ba-slider");
    if (!sliders.length) return;

    sliders.forEach(function (slider) {
      var id = slider.dataset.slider;
      var afterEl = document.getElementById("ba-after-" + id);
      var handle = document.getElementById("ba-handle-" + id);
      if (!afterEl || !handle) return;

      var isDragging = false;

      function updatePosition(x) {
        var rect = slider.getBoundingClientRect();
        var pct = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
        afterEl.style.clipPath = "inset(0 0 0 " + (pct * 100) + "%)";
        handle.style.left = (pct * 100) + "%";
      }

      function onDown(e) {
        isDragging = true;
        var x = e.touches ? e.touches[0].clientX : e.clientX;
        updatePosition(x);
        e.preventDefault();
      }

      function onMove(e) {
        if (!isDragging) return;
        var x = e.touches ? e.touches[0].clientX : e.clientX;
        updatePosition(x);
      }

      function onUp() {
        isDragging = false;
      }

      slider.addEventListener("mousedown", onDown);
      slider.addEventListener("touchstart", onDown, { passive: false });
      window.addEventListener("mousemove", onMove);
      window.addEventListener("touchmove", onMove, { passive: true });
      window.addEventListener("mouseup", onUp);
      window.addEventListener("touchend", onUp);
    });
  }

  /* ── BOOKING CALENDAR ── */
  function initBookingCalendar() {
    var daysEl = document.getElementById("booking-days");
    var monthLabel = document.getElementById("booking-month-label");
    var prevBtn = document.getElementById("booking-prev");
    var nextBtn = document.getElementById("booking-next");
    var slotsEl = document.getElementById("booking-slots");
    var formWrap = document.getElementById("booking-form-wrap");
    var form = document.getElementById("booking-form");
    var successEl = document.getElementById("booking-success");

    if (!daysEl || !monthLabel) return;

    var now = new Date();
    var currentMonth = now.getMonth();
    var currentYear = now.getFullYear();
    var selectedDate = null;
    var selectedSlot = null;

    var MONTHS = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    function renderMonth() {
      monthLabel.textContent = MONTHS[currentMonth] + " " + currentYear;
      prevBtn.disabled = (currentMonth === now.getMonth() && currentYear === now.getFullYear());

      var firstDay = new Date(currentYear, currentMonth, 1).getDay();
      var offset = firstDay === 0 ? 6 : firstDay - 1; // Monday start
      var daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

      daysEl.innerHTML = "";

      // Empty cells
      for (var e = 0; e < offset; e++) {
        var empty = document.createElement("button");
        empty.disabled = true;
        empty.setAttribute("aria-hidden", "true");
        daysEl.appendChild(empty);
      }

      var today = now.getDate();

      for (var d = 1; d <= daysInMonth; d++) {
        var btn = document.createElement("button");
        btn.textContent = d;
        btn.dataset.day = d;

        var isCurrentMonth = (currentMonth === now.getMonth() && currentYear === now.getFullYear());
        var isPast = isCurrentMonth && d < today;
        var isSunday = new Date(currentYear, currentMonth, d).getDay() === 0;

        if (isPast || isSunday) {
          btn.disabled = true;
        } else {
          btn.addEventListener("click", selectDay);
        }

        if (isCurrentMonth && d === today) {
          btn.classList.add("is-today");
        }

        if (selectedDate && selectedDate.d === d &&
            selectedDate.m === currentMonth && selectedDate.y === currentYear) {
          btn.classList.add("is-selected");
        }

        daysEl.appendChild(btn);
      }
    }

    function selectDay(e) {
      var day = parseInt(e.target.dataset.day, 10);
      selectedDate = { d: day, m: currentMonth, y: currentYear };
      selectedSlot = null;

      // Clear previous selection
      daysEl.querySelectorAll("button").forEach(function (b) { b.classList.remove("is-selected"); });
      e.target.classList.add("is-selected");

      // Show slots
      if (slotsEl) {
        slotsEl.hidden = false;
        slotsEl.querySelectorAll(".slot").forEach(function (s) { s.classList.remove("is-selected"); });
      }
      if (formWrap) formWrap.hidden = true;
    }

    // Slot selection
    if (slotsEl) {
      slotsEl.addEventListener("click", function (e) {
        var slot = e.target.closest(".slot:not(:disabled)");
        if (!slot) return;
        slotsEl.querySelectorAll(".slot").forEach(function (s) { s.classList.remove("is-selected"); });
        slot.classList.add("is-selected");
        selectedSlot = slot.dataset.time;
        if (formWrap) formWrap.hidden = false;
      });
    }

    // Form submit → WhatsApp
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var inputs = form.querySelectorAll("input");
        var name = inputs[0] ? inputs[0].value.trim() : "";
        var phone = inputs[1] ? inputs[1].value.trim() : "";

        if (!name || !phone) return;

        var dateStr = selectedDate
          ? selectedDate.d + " de " + MONTHS[selectedDate.m] + " " + selectedDate.y
          : "";
        var msg = "Hola Dr. Vicente, soy " + name + ". Me gustaría agendar una consulta";
        if (dateStr) msg += " para el " + dateStr;
        if (selectedSlot) msg += " a las " + selectedSlot;
        msg += ". Mi teléfono es " + phone + ". ¡Gracias!";

        var url = "https://wa.me/17877520080?text=" + encodeURIComponent(msg);

        // Show success briefly then redirect
        if (successEl) {
          form.parentElement.hidden = true;
          successEl.hidden = false;
        }
        setTimeout(function () {
          window.open(url, "_blank");
        }, 800);
      });
    }

    prevBtn.addEventListener("click", function () {
      currentMonth--;
      if (currentMonth < 0) { currentMonth = 11; currentYear--; }
      renderMonth();
    });

    nextBtn.addEventListener("click", function () {
      currentMonth++;
      if (currentMonth > 11) { currentMonth = 0; currentYear++; }
      renderMonth();
    });

    renderMonth();
  }

  /* ── FAQ ACCORDION ── */
  function initFAQ() {
    var items = document.querySelectorAll(".faq-item");
    if (!items.length) return;
    items.forEach(function (item) {
      var summary = item.querySelector("summary");
      if (!summary) return;
      summary.addEventListener("click", function () {
        items.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  /* ── WHATSAPP FLOAT ── */
  function initWAFloat() {
    var btn = document.getElementById("wa-float");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      btn.classList.toggle("is-visible", window.scrollY > 300);
    }, { passive: true });
  }

  /* ── SMOOTH SCROLL ── */
  function initSmoothScroll() {
    document.addEventListener("click", function (e) {
      var link = e.target.closest("a[href^='#']");
      if (!link) return;
      var href = link.getAttribute("href");
      if (href === "#") return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - 80,
        behavior: "smooth",
      });
    });
  }

  /* ── GSAP ── */
  function initGSAP() {
    if (typeof gsap === "undefined") return;
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }
  }

  /* ── INIT ── */
  function init() {
    safe(initNavSolidify, "NavSolidify");
    safe(initMobileMenu, "MobileMenu");
    safe(initReveals, "Reveals");
    safe(initCountUp, "CountUp");
    safe(initBeforeAfterSliders, "BA-Sliders");
    safe(initBookingCalendar, "BookingCalendar");
    safe(initFAQ, "FAQ");
    safe(initWAFloat, "WAFloat");
    safe(initSmoothScroll, "SmoothScroll");
    safe(initGSAP, "GSAP");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
