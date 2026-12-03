/**
 * Motion — Lenis + GSAP ScrollTrigger for Isak-style shell
 */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("js-motion");

    var isCoarse = window.matchMedia("(max-width: 809px), (hover: none) and (pointer: coarse)").matches;

    // Native touch scroll on phones — smoother than Lenis on mobile
    var lenis = null;
    if (!prefersReduced && !isCoarse && typeof Lenis !== "undefined") {
      lenis = new Lenis({
        duration: 1.1,
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    initReveals();
    initCounters();
    initTechBars();
    initTimeline();
    initWorkStack();
    initActiveNav(lenis);
    initProfileRotate();
    initBgVideo();

    // Work/case pages: refresh after layout + media so reveals aren't stuck invisible
    requestAnimationFrame(function () {
      ScrollTrigger.refresh();
    });
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
    window.addEventListener("orientationchange", function () {
      window.setTimeout(function () { ScrollTrigger.refresh(); }, 250);
    });

    // Safety: never leave content permanently invisible / counters stuck at 0
    window.setTimeout(function () {
      document.querySelectorAll("[data-reveal]").forEach(function (el) {
        if (parseFloat(window.getComputedStyle(el).opacity) < 0.05) {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.35, overwrite: true });
        }
      });
      document.querySelectorAll(".js-count").forEach(function (el) {
        if (el.textContent.trim() === "0") {
          el.textContent = String(parseFloat(el.getAttribute("data-to") || "0") || 0);
        }
      });
    }, 1800);
  });

  function initReveals() {
    var nodes = gsap.utils.toArray("[data-reveal]");
    if (!nodes.length) return;

    if (prefersReduced) {
      nodes.forEach(function (el) {
        gsap.set(el, { clearProps: "opacity,transform" });
      });
      return;
    }

    nodes.forEach(function (el, i) {
      var delayAttr = parseFloat(el.getAttribute("data-reveal-delay") || "");
      var delay = !isNaN(delayAttr) ? delayAttr : Math.min(i * 0.02, 0.12);
      gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          delay: delay,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            once: true,
            toggleActions: "play none none none",
          },
        }
      );
    });
  }

  function initCounters() {
    document.querySelectorAll(".js-count").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-to") || "0") || 0;
      if (prefersReduced) {
        el.textContent = String(target);
        return;
      }
      var obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
          // Mobile: fire even if already in view after layout settle
          invalidateOnRefresh: true,
        },
        onUpdate: function () {
          el.textContent = String(Math.round(obj.val));
        },
        onComplete: function () {
          el.textContent = String(target);
        },
      });
    });
  }

  function initTechBars() {
    document.querySelectorAll(".tech").forEach(function (el) {
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: function () {
          el.classList.add("is-inview");
        },
      });
      if (prefersReduced) el.classList.add("is-inview");
    });
  }

  function initTimeline() {
    var line = document.querySelector(".timeline__progress");
    var timeline = document.querySelector(".timeline");
    if (!line || !timeline) return;
    if (prefersReduced) {
      line.style.height = "100%";
      return;
    }
    gsap.to(line, {
      height: "100%",
      ease: "none",
      scrollTrigger: {
        trigger: timeline,
        start: "top 70%",
        end: "bottom 40%",
        scrub: true,
      },
    });
  }

  function initActiveNav(lenis) {
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
    if (!links.length) return;

    var map = links.map(function (link) {
      var id = (link.getAttribute("href") || "").replace("#", "");
      return { link: link, section: document.getElementById(id) };
    }).filter(function (item) { return item.section; });

    function setActive(id) {
      links.forEach(function (link) {
        var match = (link.getAttribute("href") || "") === "#" + id;
        link.classList.toggle("is-active", match);
      });
    }

    map.forEach(function (item) {
      ScrollTrigger.create({
        trigger: item.section,
        start: "top 40%",
        end: "bottom 40%",
        onEnter: function () { setActive(item.section.id); },
        onEnterBack: function () { setActive(item.section.id); },
      });
    });

    links.forEach(function (link) {
      link.addEventListener("click", function (e) {
        var href = link.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        document.body.classList.remove("nav-open");
        var toggle = document.getElementById("mobile-nav-toggle");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
        if (lenis) {
          lenis.scrollTo(target, { offset: -20 });
        } else {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function initWorkStack() {
    var cards = gsap.utils.toArray("[data-work-card]");
    if (!cards.length) return;

    if (prefersReduced || window.matchMedia("(max-width: 809px)").matches) {
      cards.forEach(function (card) {
        card.classList.add("is-inview");
      });
      return;
    }

    cards.forEach(function (card, index) {
      gsap.fromTo(
        card,
        { opacity: 0.35, y: 72, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            end: "top 35%",
            scrub: true,
          },
        }
      );

      if (index < cards.length - 1) {
        gsap.to(card, {
          opacity: 0.45,
          scale: 0.94,
          ease: "none",
          scrollTrigger: {
            trigger: cards[index + 1],
            start: "top 80%",
            end: "top 35%",
            scrub: true,
          },
        });
      }
    });
  }

  function initProfileRotate() {
    var el = document.getElementById("profile-rotate");
    if (!el) return;
    var words = ["Bilawal", "Developer", "Builder"];
    var i = 0;
    if (prefersReduced) {
      el.textContent = words[0];
      return;
    }
    setInterval(function () {
      i = (i + 1) % words.length;
      gsap.fromTo(
        el,
        { y: 8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
          onStart: function () {
            el.textContent = words[i];
          },
        }
      );
    }, 2600);
  }

  function initBgVideo() {
    var video = document.querySelector(".js-bg-video");
    if (!video) return;
    if (prefersReduced || (navigator.connection && navigator.connection.saveData)) {
      video.removeAttribute("autoplay");
      try { video.pause(); } catch (e) {}
      video.style.display = "none";
      var fallback = document.querySelector(".body-background .bg-item");
      if (fallback) fallback.style.display = "block";
      return;
    }
    video.muted = true;
    var play = video.play();
    if (play && typeof play.catch === "function") {
      play.catch(function () {});
    }
  }
})();
