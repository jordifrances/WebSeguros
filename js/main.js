/**
 * main.js — Shared Utilities & Site-Wide Behavior
 * InsuranceNation.com | Vanilla ES6 Module
 */

'use strict';

// ─── Utility Functions ──────────────────────────────────────────

/**
 * Debounce function execution
 * @param {Function} fn
 * @param {number} delay ms
 */
function debounce(fn, delay = 200) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Format US ZIP code input (5-digit only)
 */
function formatZip(value) {
  return value.replace(/\D/g, '').slice(0, 5);
}

/**
 * Get element safely
 */
function $(selector, context = document) {
  return context.querySelector(selector);
}

function $$(selector, context = document) {
  return [...context.querySelectorAll(selector)];
}

// ─── Sticky Header ──────────────────────────────────────────────

function initStickyHeader() {
  const header = $('.site-header');
  if (!header) return;

  const toggleScrolled = debounce(() => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }, 50);

  window.addEventListener('scroll', toggleScrolled, { passive: true });
  toggleScrolled();
}

// ─── Mobile Navigation ──────────────────────────────────────────

function initMobileNav() {
  const toggle = $('#nav-toggle');
  const nav    = $('#primary-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close nav when a link is clicked
  $$('a', nav).forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggle.focus();
    }
  });
}

// ─── Active Nav Link ────────────────────────────────────────────

function initActiveNav() {
  const links = $$('.primary-nav a');
  const current = window.location.pathname.split('/').pop() || 'index.html';

  links.forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ─── Scroll Reveal (Intersection Observer) ──────────────────────

function initScrollReveal() {
  const targets = $$('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(el => observer.observe(el));
}

// ─── FAQ Accordion ──────────────────────────────────────────────

function initFAQ() {
  const questions = $$('.faq-question');

  questions.forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');

    btn.addEventListener('click', () => {
      const answer  = btn.nextElementSibling;
      const isOpen  = btn.getAttribute('aria-expanded') === 'true';

      // Close all others
      questions.forEach(q => {
        if (q !== btn) {
          q.setAttribute('aria-expanded', 'false');
          const a = q.nextElementSibling;
          if (a) a.classList.remove('open');
        }
      });

      btn.setAttribute('aria-expanded', String(!isOpen));
      if (answer) answer.classList.toggle('open', !isOpen);
    });
  });
}

// ─── Smooth Back-to-Top ─────────────────────────────────────────

function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', debounce(() => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, 100), { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ─── Counter Animation ──────────────────────────────────────────

function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const start = performance.now();

  function frame(now) {
    const elapsed = Math.min((now - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - elapsed, 3);
    const current = Math.round(eased * target);
    el.textContent = current.toLocaleString('en-US') + suffix;
    if (elapsed < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => observer.observe(c));
}

// ─── Toast Notification ─────────────────────────────────────────

function showToast(message, icon = '✅', duration = 4000) {
  // Remove existing toasts
  $$('.toast').forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = 'toast toast-enter';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s ease';
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// Expose globally for use by other modules
window.showToast = showToast;

// ─── Lazy Image Observer ────────────────────────────────────────

function initLazyImages() {
  const images = $$('img[loading="lazy"]');
  images.forEach(img => {
    if (!img.hasAttribute('decoding')) {
      img.setAttribute('decoding', 'async');
    }
  });
}

// ─── Current Year in Footer ─────────────────────────────────────

function initCurrentYear() {
  $$('.current-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

// ─── Consent-aware AdSense Init ─────────────────────────────────

function initAdSense() {
  // Listen for the custom consentReady event fired by consent.js
  document.addEventListener('consentReady', (e) => {
    if (e.detail && e.detail.advertising) {
      // Replace placeholder classes with real ins tags when AdSense pub-id is configured
      // In production: push window.adsbygoogle commands here
      console.info('[AdSense] Consent granted — advertising enabled');
    }
  });
}

// ─── Preload Critical Fonts ─────────────────────────────────────

function injectFontPreloads() {
  const fontUrls = [
    'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2',
    'https://fonts.gstatic.com/s/outfit/v11/QGYWz_MVcBeNP4NjuGObqx1XmO1I4TC1C4G-EiAou6Y.woff2'
  ];

  fontUrls.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = url;
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
}

// ─── Boot ───────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNav();
  initActiveNav();
  initScrollReveal();
  initFAQ();
  initBackToTop();
  initCounters();
  initLazyImages();
  initCurrentYear();
  initAdSense();
  injectFontPreloads();

  // Page entrance animation
  document.body.classList.add('page-fade-in');
});

// Export for module use
export { debounce, formatZip, $, $$, showToast };
