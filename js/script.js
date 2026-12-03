/**
 * Shell interactions — clock, mobile nav, light helpers
 */
(function () {
  "use strict";

  var dateEl = document.getElementById("local-date");
  var clockEl = document.getElementById("local-clock");
  var toggle = document.getElementById("mobile-nav-toggle");
  var scrim = document.getElementById("nav-scrim");

  function updateClock() {
    var now = new Date();
    if (dateEl) {
      dateEl.textContent = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Karachi",
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(now);
    }
    if (clockEl) {
      clockEl.textContent = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Karachi",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(now);
    }
  }

  updateClock();
  setInterval(updateClock, 30000);

  function setNavOpen(open) {
    document.body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    }
    if (scrim) scrim.hidden = !open;
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setNavOpen(!document.body.classList.contains("nav-open"));
    });
  }
  if (scrim) {
    scrim.addEventListener("click", function () {
      setNavOpen(false);
    });
  }

  // Close drawer when any side-nav link is tapped
  document.querySelectorAll("#side-nav a").forEach(function (link) {
    link.addEventListener("click", function () {
      setNavOpen(false);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setNavOpen(false);
  });

  // Legacy mobile header on /work pages
  var legacyToggle = document.getElementById("nav-toggle");
  var legacyMenu = document.getElementById("nav-menu");
  var legacyHeader = document.getElementById("site-header");
  function setLegacyOpen(open) {
    if (!legacyToggle || !legacyMenu) return;
    legacyToggle.setAttribute("aria-expanded", open ? "true" : "false");
    legacyToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    legacyMenu.classList.toggle("is-open", open);
    if (legacyHeader) legacyHeader.classList.toggle("is-open", open);
    document.body.classList.toggle("legacy-nav-open", open);
  }
  if (legacyToggle && legacyMenu) {
    legacyToggle.addEventListener("click", function () {
      setLegacyOpen(legacyToggle.getAttribute("aria-expanded") !== "true");
    });
    legacyMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setLegacyOpen(false);
      });
    });
  }

  // Cover videos on case-study pages (if present)
  document.querySelectorAll(".js-cover-video").forEach(function (video) {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      video.removeAttribute("autoplay");
      video.pause();
      return;
    }
    var play = video.play();
    if (play && typeof play.catch === "function") play.catch(function () {});
  });

  // Footer copy buttons
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy") || "";
      var status = document.getElementById("footer-copy-status");
      function done(ok) {
        if (!status) return;
        status.textContent = ok ? "Copied" : "Copy failed";
        window.setTimeout(function () {
          status.textContent = "";
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { done(true); }).catch(function () { done(false); });
      } else {
        done(false);
      }
    });
  });

  // Case-study long screenshot hover scroll (desktop only — mobile stays static)
  var hoverScrollMobile = window.matchMedia("(max-width: 809px), (hover: none) and (pointer: coarse)");
  document.querySelectorAll(".js-hover-scroll").forEach(function (viewport) {
    var img = viewport.querySelector(".js-hover-scroll__img, img");
    if (!img) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || hoverScrollMobile.matches) {
      viewport.scrollTop = 0;
      return;
    }

    function maxScroll() {
      return Math.max(0, img.scrollHeight - viewport.clientHeight);
    }

    viewport.addEventListener("mousemove", function (e) {
      if (hoverScrollMobile.matches) return;
      var rect = viewport.getBoundingClientRect();
      var ratio = (e.clientY - rect.top) / Math.max(1, rect.height);
      viewport.scrollTop = maxScroll() * Math.min(1, Math.max(0, ratio));
    });
  });
})();
