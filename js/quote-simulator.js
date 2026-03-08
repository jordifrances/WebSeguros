/**
 * quote-simulator.js — 3-Step Insurance Quote Simulator
 * Increases dwell time for AdSense RPM optimization
 * InsuranceNation.com | Vanilla ES6 Class
 */

'use strict';

class QuoteSimulator {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.state = {
      step:        1,
      type:        null,  // 'auto' | 'home' | 'life' | 'business'
      zip:         '',
      vehicleMake: '',
      revenue:     '',
      animDone:    false
    };

    this.INSURANCE_TYPES = [
      { id: 'auto',     label: 'Auto Insurance',     icon: '🚗', desc: 'Cars, trucks, motorcycles' },
      { id: 'home',     label: 'Home Insurance',     icon: '🏠', desc: 'Home, condo, renters' },
      { id: 'life',     label: 'Life Insurance',     icon: '💼', desc: 'Term, whole, universal' },
      { id: 'business', label: 'Business Insurance', icon: '🏢', desc: 'BOP, liability, workers\' comp' }
    ];

    this.VEHICLE_MAKES = ['Toyota','Honda','Ford','Chevrolet','BMW','Mercedes-Benz',
      'Audi','Nissan','Hyundai','Tesla','Ram','GMC','Dodge','Jeep','Volkswagen','Other'];

    this.REVENUE_RANGES = [
      'Under $100,000','$100K – $500K','$500K – $1M','$1M – $5M','$5M – $25M','$25M+'];

    this.CARRIERS = [
      { name: 'State Farm',      baseRate: 127 },
      { name: 'Geico',           baseRate: 112 },
      { name: 'Progressive',     baseRate: 134 },
      { name: 'Allstate',        baseRate: 148 },
      { name: 'USAA',            baseRate: 99  },
      { name: 'Nationwide',      baseRate: 141 },
      { name: 'Liberty Mutual',  baseRate: 156 },
      { name: 'Farmers',         baseRate: 138 }
    ];

    this.SCAN_MESSAGES = [
      'Verifying ZIP code coverage area…',
      'Connecting to 200+ insurance carriers…',
      'Analyzing your risk profile…',
      'Comparing deductible tiers…',
      'Fetching real-time rate data…',
      'Calculating personalized discounts…',
      'Finalizing policy matches…'
    ];

    this._render();
    this._bindEvents();
  }

  // ─── Render Shell ─────────────────────────────────────────────

  _render() {
    this.container.innerHTML = `
      <div class="quote-widget" id="qs-widget">
        <div class="quote-widget-header">
          <h3>Free Insurance Quote Comparison</h3>
          <p>Compare rates from top carriers in under 60 seconds — no personal info required</p>
        </div>

        <!-- Step indicators -->
        <div class="step-indicators" id="qs-steps" aria-label="Quote progress">
          <div class="step-indicator">
            <span class="step-dot active" id="sd-1" aria-current="step">1</span>
            <span class="step-label active" id="sl-1">Coverage Type</span>
          </div>
          <span class="step-connector" id="sc-1" aria-hidden="true"></span>
          <div class="step-indicator">
            <span class="step-dot" id="sd-2">2</span>
            <span class="step-label" id="sl-2">Your Details</span>
          </div>
          <span class="step-connector" id="sc-2" aria-hidden="true"></span>
          <div class="step-indicator">
            <span class="step-dot" id="sd-3">3</span>
            <span class="step-label" id="sl-3">Your Quotes</span>
          </div>
        </div>

        <!-- Step body -->
        <div class="quote-widget-body" id="qs-body" role="main" aria-live="polite">
          ${this._step1HTML()}
        </div>
      </div>
    `;
  }

  // ─── Step 1: Insurance Type ────────────────────────────────────

  _step1HTML() {
    return `
      <div class="qs-step" id="qs-step-1">
        <p style="margin-bottom:1.25rem;font-weight:600;color:#0A2540;font-size:1.05rem;">
          What type of insurance are you looking for?
        </p>
        <div class="types-grid stagger">
          ${this.INSURANCE_TYPES.map(t => `
            <button
              class="type-card${this.state.type === t.id ? ' selected' : ''}"
              data-type="${t.id}"
              aria-pressed="${this.state.type === t.id}"
              id="type-${t.id}">
              <span class="type-card-icon">${t.icon}</span>
              <span class="type-card-label">${t.label}</span>
              <span style="font-size:0.75rem;color:#718096;">${t.desc}</span>
            </button>
          `).join('')}
        </div>
        <button
          class="btn btn-primary btn-full btn-lg btn-animated"
          id="qs-next-1"
          ${!this.state.type ? 'disabled' : ''}
          style="margin-top:1.5rem;">
          Continue →
        </button>
      </div>
    `;
  }

  // ─── Step 2: Details ──────────────────────────────────────────

  _step2HTML() {
    const isAuto = this.state.type === 'auto';
    const isHome = this.state.type === 'home';
    const isLife = this.state.type === 'life';
    const isBiz  = this.state.type === 'business';

    const iconMap = { auto: '🚗', home: '🏠', life: '💼', business: '🏢' };

    return `
      <div class="qs-step" id="qs-step-2">
        <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:1.5rem;">
          <span style="font-size:1.5rem;">${iconMap[this.state.type]}</span>
          <div>
            <p style="font-weight:700;color:#0A2540;margin-bottom:0;font-size:1.05rem;">
              ${this.INSURANCE_TYPES.find(t => t.id === this.state.type)?.label}
            </p>
            <p style="font-size:0.8rem;color:#718096;margin-bottom:0;">
              Tell us a bit more to find your best rates
            </p>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="qs-zip">ZIP Code <span>*</span></label>
          <input
            type="text" id="qs-zip" class="form-input"
            placeholder="e.g. 60601"
            value="${this.state.zip}"
            inputmode="numeric"
            maxlength="5"
            autocomplete="postal-code"
            aria-required="true" />
          <span class="form-hint">We use your ZIP to find local insurance rates</span>
          <span class="form-error" id="qs-zip-err">Please enter a valid 5-digit ZIP code</span>
        </div>

        ${isAuto || isHome || isLife ? `
          ${isAuto ? `
            <div class="form-group">
              <label class="form-label" for="qs-vehicle">Vehicle Make <span>*</span></label>
              <select id="qs-vehicle" class="form-select" aria-required="true">
                <option value="">Select your vehicle make</option>
                ${this.VEHICLE_MAKES.map(m => `<option value="${m}" ${this.state.vehicleMake === m ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
              <span class="form-error" id="qs-vehicle-err">Please select your vehicle make</span>
            </div>
          ` : ''}
          ${isHome ? `
            <div class="form-group">
              <label class="form-label" for="qs-home-type">Property Type <span>*</span></label>
              <select id="qs-home-type" class="form-select">
                <option value="">Select property type</option>
                <option value="single">Single-Family Home</option>
                <option value="condo">Condo</option>
                <option value="townhouse">Townhouse</option>
                <option value="renters">Renter / Apartment</option>
              </select>
            </div>
          ` : ''}
          ${isLife ? `
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="qs-age">Your Age <span>*</span></label>
                <input type="number" id="qs-age" class="form-input" placeholder="e.g. 35" min="18" max="85">
              </div>
              <div class="form-group">
                <label class="form-label" for="qs-coverage">Coverage Amount</label>
                <select id="qs-coverage" class="form-select">
                  <option value="">Select amount</option>
                  <option>$100,000</option>
                  <option>$250,000</option>
                  <option>$500,000</option>
                  <option>$1,000,000</option>
                  <option>$2,000,000+</option>
                </select>
              </div>
            </div>
          ` : ''}
        ` : ''}

        ${isBiz ? `
          <div class="form-group">
            <label class="form-label" for="qs-industry">Industry <span>*</span></label>
            <select id="qs-industry" class="form-select" aria-required="true">
              <option value="">Select your industry</option>
              <option>Retail</option>
              <option>Construction &amp; Contractors</option>
              <option>Healthcare / Medical</option>
              <option>Technology / IT</option>
              <option>Restaurant / Food Service</option>
              <option>Professional Services</option>
              <option>Manufacturing</option>
              <option>Real Estate</option>
              <option>Transportation / Logistics</option>
              <option>Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="qs-revenue">Annual Revenue</label>
            <select id="qs-revenue" class="form-select">
              <option value="">Select range</option>
              ${this.REVENUE_RANGES.map(r => `<option value="${r}">${r}</option>`).join('')}
            </select>
          </div>
        ` : ''}

        <div style="display:flex;gap:0.75rem;margin-top:1.5rem;">
          <button class="btn btn-ghost btn-sm" id="qs-back-2">← Back</button>
          <button class="btn btn-primary btn-lg btn-animated btn-full" id="qs-next-2">
            Compare My Rates →
          </button>
        </div>
      </div>
    `;
  }

  // ─── Step 3: Loading → Results ────────────────────────────────

  _step3LoadingHTML() {
    return `
      <div class="qs-step progress-ring-container" id="qs-step-3-loading">
        <div class="progress-ring-wrap">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#E2E8F0" stroke-width="8"/>
            <circle
              class="progress-ring-circle"
              id="qs-ring"
              cx="60" cy="60" r="52"
              fill="none"
              stroke="#00C49A"
              stroke-width="8"
              stroke-linecap="round"/>
          </svg>
          <div class="progress-ring-label">
            <span class="progress-ring-pct" id="qs-pct">0%</span>
            <span class="progress-ring-sub">Analyzed</span>
          </div>
        </div>

        <div>
          <p style="font-family:'Outfit',sans-serif;font-size:1.25rem;font-weight:700;color:#0A2540;margin-bottom:0.5rem;">
            Finding Your Best Rates
          </p>
          <p class="scanning-text" style="font-size:0.875rem;color:#718096;margin-bottom:1rem;">
            Analyzing 200+ carrier databases…
          </p>
        </div>

        <div class="scanning-messages" id="qs-scan-msgs">
          ${this.SCAN_MESSAGES.map((msg, i) => `
            <div class="scan-item" data-idx="${i}" id="scan-${i}">
              <span class="scan-dot"></span>
              <span>${msg}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  _step3ResultHTML() {
    const type     = this.state.type;
    const typeObj  = this.INSURANCE_TYPES.find(t => t.id === type);
    const count    = Math.floor(Math.random() * 8) + 14; // 14–21

    // Generate 3 random carrier rates based on type
    const multiplier = { auto: 1.0, home: 0.85, life: 0.60, business: 1.4 };
    const mult = multiplier[type] || 1;
    const carriers = [...this.CARRIERS]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(c => ({
        name: c.name,
        rate: Math.round(c.baseRate * mult * (0.9 + Math.random() * 0.25))
      }))
      .sort((a, b) => a.rate - b.rate);

    return `
      <div class="qs-step qs-result qs-result-panel" id="qs-step-3-result">
        <span class="qs-result-icon">🎉</span>
        <h4 class="qs-result-headline">
          <span>${count} Policies Found</span> in Your Area!
        </h4>
        <p class="qs-result-sub">
          Great news! We found <strong>${count} ${typeObj?.label} policies</strong> matching
          your profile in ZIP code <strong>${this.state.zip || 'your area'}</strong>.
          Rates start as low as <strong>$${carriers[0].rate}/mo</strong>.
        </p>

        <div class="qs-matches">
          ${carriers.map(c => `
            <div class="qs-match-item">
              <span class="qs-match-carrier">🛡️ ${c.name}</span>
              <span class="qs-match-price">from $${c.rate}/mo</span>
            </div>
          `).join('')}
          <p style="font-size:0.75rem;color:#718096;text-align:center;margin:0.5rem 0 0;">
            + ${count - 3} more carrier quotes available — rates are estimates
          </p>
        </div>

        <div style="display:flex;flex-direction:column;gap:0.75rem;max-width:400px;margin:0 auto;">
          <a href="auto-insurance-2026.html" class="btn btn-primary btn-lg btn-animated btn-full">
            View Detailed Quote Comparison →
          </a>
          <a href="contact.html" class="btn btn-ghost btn-full">
            Speak with a Licensed Advisor
          </a>
        </div>

        <p style="font-size:0.7rem;color:#A0AEC0;margin-top:1rem;margin-bottom:0;">
          InsuranceNation.com is an independent comparison platform. Displayed rates are estimates
          based on aggregated carrier data for illustrative purposes only.
          Actual rates depend on individual underwriting criteria.
          <a href="legal-compliance.html#disclaimer" style="color:#0070F3;">Full disclaimer</a>.
        </p>

        <button class="btn btn-ghost btn-sm" id="qs-restart" style="margin-top:1rem;color:#718096;">
          ↩ Start Over
        </button>
      </div>
    `;
  }

  // ─── Step Navigation ──────────────────────────────────────────

  _goToStep(n) {
    this.state.step = n;
    this._updateStepIndicators();

    const body = document.getElementById('qs-body');
    if (!body) return;

    if (n === 1) body.innerHTML = this._step1HTML();
    if (n === 2) body.innerHTML = this._step2HTML();
    if (n === 3) {
      body.innerHTML = this._step3LoadingHTML();
      this._startScanAnimation();
    }

    this._bindEvents();
  }

  _updateStepIndicators() {
    const n = this.state.step;

    for (let i = 1; i <= 3; i++) {
      const dot   = document.getElementById(`sd-${i}`);
      const label = document.getElementById(`sl-${i}`);
      const conn  = document.getElementById(`sc-${i}`);

      if (!dot) continue;

      dot.classList.toggle('active', i === n);
      dot.classList.toggle('done',   i < n);
      if (label) {
        label.classList.toggle('active', i === n);
      }
      if (conn && i < 3) {
        conn.classList.toggle('done', i < n);
      }

      if (i < n) {
        dot.innerHTML = '✓';
        dot.setAttribute('aria-current', '');
      } else if (i === n) {
        dot.innerHTML = String(i);
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.innerHTML = String(i);
      }
    }
  }

  // ─── Scan Animation (Step 3) ──────────────────────────────────

  _startScanAnimation() {
    // Animate progress ring
    requestAnimationFrame(() => {
      const ring = document.getElementById('qs-ring');
      if (ring) ring.classList.add('animating');
    });

    // Increment percentage counter
    const pctEl = document.getElementById('qs-pct');
    let pct = 0;
    const totalDuration = 4200; // ms
    const interval = 60;
    const steps = totalDuration / interval;
    const increment = 100 / steps;

    const pctTimer = setInterval(() => {
      pct = Math.min(pct + increment, 100);
      if (pctEl) pctEl.textContent = Math.round(pct) + '%';
      if (pct >= 100) clearInterval(pctTimer);
    }, interval);

    // Reveal scan message items progressively
    const msgs = document.querySelectorAll('.scan-item');
    let i = 0;
    const msgReveal = setInterval(() => {
      if (i < msgs.length) {
        msgs[i].classList.add('visible');
        if (i > 0) msgs[i - 1].classList.add('done');
        i++;
      } else {
        clearInterval(msgReveal);
      }
    }, totalDuration / (msgs.length + 1));

    // Show results after animation completes
    setTimeout(() => {
      const body = document.getElementById('qs-body');
      if (body) {
        body.innerHTML = this._step3ResultHTML();
        this._bindEvents();
        this.state.animDone = true;
      }
    }, totalDuration + 400);
  }

  // ─── Validation ───────────────────────────────────────────────

  _validateStep2() {
    const zip = document.getElementById('qs-zip');
    const zipErr = document.getElementById('qs-zip-err');
    let valid = true;

    if (zip) {
      const val = zip.value.replace(/\D/g, '');
      this.state.zip = val;
      if (val.length !== 5) {
        if (zipErr) zipErr.classList.add('visible');
        zip.style.borderColor = 'var(--color-error)';
        valid = false;
      } else {
        if (zipErr) zipErr.classList.remove('visible');
        zip.style.borderColor = '';
      }
    }

    const vehicle = document.getElementById('qs-vehicle');
    const vehicleErr = document.getElementById('qs-vehicle-err');
    if (vehicle) {
      this.state.vehicleMake = vehicle.value;
      if (!vehicle.value) {
        if (vehicleErr) vehicleErr.classList.add('visible');
        vehicle.style.borderColor = 'var(--color-error)';
        valid = false;
      } else {
        if (vehicleErr) vehicleErr.classList.remove('visible');
        vehicle.style.borderColor = '';
      }
    }

    return valid;
  }

  // ─── Event Binding ────────────────────────────────────────────

  _bindEvents() {
    const body = document.getElementById('qs-body');
    if (!body) return;

    // Step 1: type card selection
    body.querySelectorAll('.type-card').forEach(card => {
      card.addEventListener('click', () => {
        const type = card.dataset.type;
        this.state.type = type;

        // Update selection state
        body.querySelectorAll('.type-card').forEach(c => {
          c.classList.remove('selected');
          c.setAttribute('aria-pressed', 'false');
        });
        card.classList.add('selected');
        card.setAttribute('aria-pressed', 'true');

        // Enable next button
        const next = document.getElementById('qs-next-1');
        if (next) next.disabled = false;
      });
    });

    // Step 1: Next
    const next1 = document.getElementById('qs-next-1');
    if (next1) {
      next1.addEventListener('click', () => {
        if (this.state.type) this._goToStep(2);
      });
    }

    // ZIP format enforcement
    const zipInput = document.getElementById('qs-zip');
    if (zipInput) {
      zipInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 5);
      });
    }

    // Step 2: Back
    const back2 = document.getElementById('qs-back-2');
    if (back2) back2.addEventListener('click', () => this._goToStep(1));

    // Step 2: Next
    const next2 = document.getElementById('qs-next-2');
    if (next2) {
      next2.addEventListener('click', () => {
        if (this._validateStep2()) this._goToStep(3);
      });
    }

    // Step 3: Restart
    const restart = document.getElementById('qs-restart');
    if (restart) {
      restart.addEventListener('click', () => {
        this.state = { step: 1, type: null, zip: '', vehicleMake: '', revenue: '', animDone: false };
        this._goToStep(1);
      });
    }
  }
}

// ─── Auto-init ──────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('quote-simulator');
  if (el) {
    window._quoteSimulator = new QuoteSimulator('quote-simulator');
  }
});

export { QuoteSimulator };
