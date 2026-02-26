/**
 * Legacy/fallback nav logic – only runs if .header .nav exists.
 * Primary nav is handled by script.js (navbar, mobile-menu-btn).
 */
(function () {
  var nav = document.querySelector(".header .nav");
  var hamburger = document.querySelector(".hamburger-btn");
  if (nav && hamburger) {
    function toggleNav() {
      nav.style.display = nav.style.display === "block" ? "none" : "block";
    }
    hamburger.addEventListener("click", toggleNav);
    document.querySelectorAll(".header .nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth < 782) toggleNav();
      });
    });
  }

  var header = document.querySelector("header");
  if (header) {
    var headerTicking = false;
    var headerFixed = false;
    window.addEventListener("scroll", function () {
      if (headerTicking) return;
      headerTicking = true;
      requestAnimationFrame(function () {
        var now = window.scrollY > 20;
        if (now !== headerFixed) {
          headerFixed = now;
          header.classList.toggle("fixed", now);
        }
        headerTicking = false;
      });
    }, { passive: true });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var href = this.getAttribute("href");
      if (href === "#") return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
})();

