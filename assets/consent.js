/* Consent-gated tracking controller. Zero third-party scripts load before explicit Accept. */
(function () {
  'use strict';
  var STORAGE_KEY = 'riva-eco-consent';
  var MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

  function gpcEnabled() { return navigator.globalPrivacyControl === true; }
  function readChoice() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || (data.choice !== 'accept' && data.choice !== 'decline') || typeof data.expires !== 'number') return null;
      if (Date.now() > data.expires) { localStorage.removeItem(STORAGE_KEY); return null; }
      return data.choice;
    } catch (e) { return null; }
  }
  function writeChoice(choice) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice: choice, expires: Date.now() + MAX_AGE_MS })); } catch (e) {}
  }

  function showBanner() {
    if (document.getElementById('riva-consent-banner')) return;
    var el = document.createElement('div');
    el.id = 'riva-consent-banner';
    el.className = 'riva-consent-banner';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Cookie Preferences');
    el.innerHTML =
      '<p>This website uses no analytics or marketing scripts until you choose Accept. You can change or withdraw your choice at any time via Privacy Preferences in the footer.</p>' +
      '<div class="riva-consent-actions">' +
        '<button type="button" class="btn btn-primary" data-consent="accept">Accept Analytics</button>' +
        '<button type="button" class="btn btn-ghost-dark" data-consent="decline">Decline</button>' +
      '</div>';
    el.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-consent]');
      if (!btn) return;
      writeChoice(btn.getAttribute('data-consent'));
      el.remove();
    });
    document.body.appendChild(el);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!gpcEnabled() && !readChoice()) showBanner();
    document.querySelectorAll('[data-open-consent]').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
    });

    // Mobile drawer toggle
    var toggle = document.querySelector('[data-menu-toggle]');
    var drawer = document.querySelector('[data-mobile-drawer]');
    if (toggle && drawer) {
      toggle.addEventListener('click', function () {
        var open = drawer.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    // Subtle single living hero moment (scroll-depth parallax, prefers-reduced-motion safe)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var heroImg = document.querySelector('.hero-media img');
      if (heroImg) {
        var ticking = false;
        window.addEventListener('scroll', function () {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(function () {
            var y = Math.min(window.scrollY, 800);
            heroImg.style.transform = 'scale(' + (1.04 + y * 0.00008).toFixed(4) + ') translateY(' + (y * 0.08).toFixed(1) + 'px)';
            ticking = false;
          });
        }, { passive: true });
      }
    }
  });
})();
