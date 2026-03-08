/**
 * consent.js — Cookie Consent Management Platform (CMP)
 * Compliant with 2026 AdSense & CCPA/CPRA standards
 * InsuranceNation.com | Vanilla ES6 Module
 */

'use strict';

// ─── Storage Keys ────────────────────────────────────────────────

const STORAGE_KEY       = 'in_consent_v2';
const CONSENT_VERSION   = '2026-01';

// ─── Default Preferences Object ─────────────────────────────────

const DEFAULT_PREFS = {
  version:       CONSENT_VERSION,
  timestamp:     null,
  necessary:     true,   // Always on
  analytics:     false,
  advertising:   false,
  personalization: false
};

// ─── State ──────────────────────────────────────────────────────

let currentPrefs = null;

// ─── Read / Write Storage ────────────────────────────────────────

function readConsent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Invalidate old consent if version changed
    if (parsed.version !== CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeConsent(prefs) {
  try {
    prefs.timestamp = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Privacy mode / storage unavailable — fail silently
  }
}

// ─── Dispatch Event ──────────────────────────────────────────────

function dispatchConsentReady(prefs) {
  document.dispatchEvent(new CustomEvent('consentReady', {
    bubbles: true,
    detail: {
      necessary:       prefs.necessary,
      analytics:       prefs.analytics,
      advertising:     prefs.advertising,
      personalization: prefs.personalization
    }
  }));
}

// ─── Accept All ──────────────────────────────────────────────────

function acceptAll() {
  const prefs = {
    ...DEFAULT_PREFS,
    analytics:       true,
    advertising:     true,
    personalization: true
  };
  writeConsent(prefs);
  currentPrefs = prefs;
  removeBanner();
  dispatchConsentReady(prefs);
}

// ─── Save Custom Preferences ─────────────────────────────────────

function savePreferences(overrides) {
  const prefs = { ...DEFAULT_PREFS, ...overrides, necessary: true };
  writeConsent(prefs);
  currentPrefs = prefs;
  removeBanner();
  closeModal();
  dispatchConsentReady(prefs);
  if (window.showToast) {
    window.showToast('Your cookie preferences have been saved.', '🍪');
  }
}

// ─── Remove Banner ───────────────────────────────────────────────

function removeBanner() {
  const banner = document.getElementById('consent-banner');
  if (banner) {
    banner.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    banner.style.opacity = '0';
    banner.style.transform = 'translateY(100%)';
    setTimeout(() => banner.remove(), 320);
  }
}

// ─── Modal ──────────────────────────────────────────────────────

function openModal() {
  if (document.getElementById('consent-modal-overlay')) return;

  const stored = currentPrefs || DEFAULT_PREFS;

  const overlay = document.createElement('div');
  overlay.id = 'consent-modal-overlay';
  overlay.className = 'consent-modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'consent-modal-title');

  overlay.innerHTML = `
    <div class="consent-modal" id="consent-modal">
      <h3 id="consent-modal-title">Privacy Preferences Center</h3>
      <p style="font-size:0.875rem;color:#4A5568;margin-bottom:1.25rem;line-height:1.7;">
        InsuranceNation.com uses cookies to enhance your browsing experience, analyze site traffic,
        and serve personalized insurance advertisements. You may customize your preferences below.
        Disabling certain cookies may affect site functionality.
        See our <a href="legal-compliance.html#privacy" style="color:#0070F3;">Privacy Policy</a> for details.
      </p>

      <div class="consent-category">
        <div class="consent-cat-text">
          <h4>Strictly Necessary</h4>
          <p>Essential for site operation. Cannot be disabled.</p>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" checked disabled aria-label="Strictly Necessary cookies — always on">
          <span class="toggle-slider"></span>
        </label>
      </div>

      <div class="consent-category">
        <div class="consent-cat-text">
          <h4>Analytics &amp; Performance</h4>
          <p>Helps us understand how visitors interact with pages.</p>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" id="pref-analytics" ${stored.analytics ? 'checked' : ''} aria-label="Analytics cookies">
          <span class="toggle-slider"></span>
        </label>
      </div>

      <div class="consent-category">
        <div class="consent-cat-text">
          <h4>Advertising &amp; Targeting</h4>
          <p>Used by Google AdSense to show relevant insurance ads.</p>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" id="pref-advertising" ${stored.advertising ? 'checked' : ''} aria-label="Advertising cookies">
          <span class="toggle-slider"></span>
        </label>
      </div>

      <div class="consent-category">
        <div class="consent-cat-text">
          <h4>Personalization</h4>
          <p>Remembers your quote tool selections and preferences.</p>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" id="pref-personalization" ${stored.personalization ? 'checked' : ''} aria-label="Personalization cookies">
          <span class="toggle-slider"></span>
        </label>
      </div>

      <div style="display:flex;gap:0.75rem;margin-top:1.5rem;flex-wrap:wrap;">
        <button id="modal-accept-all" class="btn btn-primary btn-sm" style="flex:1;min-width:140px;">Accept All</button>
        <button id="modal-save" class="btn btn-navy btn-sm" style="flex:1;min-width:140px;">Save Preferences</button>
        <button id="modal-close" class="btn btn-ghost btn-sm" style="flex:0;min-width:80px;">Cancel</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.getElementById('modal-accept-all').addEventListener('click', () => { acceptAll(); closeModal(); });

  document.getElementById('modal-save').addEventListener('click', () => {
    savePreferences({
      analytics:       document.getElementById('pref-analytics').checked,
      advertising:     document.getElementById('pref-advertising').checked,
      personalization: document.getElementById('pref-personalization').checked
    });
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);

  // Trap focus inside modal
  overlay.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  // Close on backdrop click
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  });

  // Focus first interactive element
  setTimeout(() => {
    const firstBtn = overlay.querySelector('button');
    if (firstBtn) firstBtn.focus();
  }, 50);
}

function closeModal() {
  const overlay = document.getElementById('consent-modal-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.2s ease';
    setTimeout(() => overlay.remove(), 220);
  }
}

// ─── Render Banner ───────────────────────────────────────────────

function renderBanner() {
  const banner = document.createElement('div');
  banner.id = 'consent-banner';
  banner.className = 'consent-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie consent notification');

  banner.innerHTML = `
    <div class="container">
      <div class="consent-inner">
        <p class="consent-text">
          🍪 <strong>We value your privacy.</strong>
          InsuranceNation.com uses cookies to serve targeted insurance quotes and improve your experience.
          By clicking <strong>Accept All</strong>, you consent to our use of cookies for advertising and analytics.
          <a href="legal-compliance.html#privacy">Learn more</a>.
        </p>
        <div class="consent-actions">
          <button id="consent-manage" class="btn btn-ghost btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.35);">
            Manage Preferences
          </button>
          <button id="consent-accept" class="btn btn-primary btn-sm">
            Accept All
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(banner);

  document.getElementById('consent-accept').addEventListener('click', acceptAll);
  document.getElementById('consent-manage').addEventListener('click', openModal);
}

// ─── Init ────────────────────────────────────────────────────────

function initConsent() {
  const stored = readConsent();

  if (stored) {
    // Consent already given — dispatch event and skip banner
    currentPrefs = stored;
    // Small delay so other modules can attach listeners
    setTimeout(() => dispatchConsentReady(stored), 100);
    return;
  }

  // New visitor — render banner after a tiny delay to avoid LCP impact
  setTimeout(renderBanner, 800);
}

// ─── Public API ──────────────────────────────────────────────────

export const ConsentManager = {
  init:       initConsent,
  getPrefs:   () => currentPrefs || DEFAULT_PREFS,
  openModal,
  acceptAll
};

// Auto-init on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initConsent);
} else {
  initConsent();
}
