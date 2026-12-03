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
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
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

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setNavOpen(false);
  });

  // Legacy mobile header on /work pages
  var legacyToggle = document.getElementById("nav-toggle");
  var legacyMenu = document.getElementById("nav-menu");
  var legacyHeader = document.getElementById("site-header");
  if (legacyToggle && legacyMenu) {
    legacyToggle.addEventListener("click", function () {
      var open = legacyToggle.getAttribute("aria-expanded") !== "true";
      legacyToggle.setAttribute("aria-expanded", open ? "true" : "false");
      legacyMenu.classList.toggle("is-open", open);
      if (legacyHeader) legacyHeader.classList.toggle("is-open", open);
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
})();
