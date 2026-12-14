/* ============================================================================
   ZERB CONTACT PAGE CONTROLLER (v4.0)
   Query-param prefill, Engagement Model Quick-Select, Accessible Validation,
   Direct WhatsApp / Email Dispatch Summary
   ============================================================================ */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contact-form');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const companyInput = document.getElementById('company');
    const modelSelect = document.getElementById('engagement-model');
    const typeSelect = document.getElementById('project-type');
    const budgetSelect = document.getElementById('budget');
    const descInput = document.getElementById('description');
    const banner = document.getElementById('contact-status-banner');

    if (!form) return;

    // 1. Pre-populate Discipline from URL parameter (?service=web|app|game|uiux|graphic|video)
    try {
      const params = new URLSearchParams(window.location.search);
      const serviceParam = params.get('service');
      if (serviceParam && typeSelect) {
        const optionExists = Array.from(typeSelect.options).some((opt) => opt.value === serviceParam);
        if (optionExists) typeSelect.value = serviceParam;
      }
    } catch (_) {
      // Ignore malformed search query
    }

    // 2. Engagement Card "Select Model ->" quick selector
    document.querySelectorAll('[data-select-model]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const selectedModel = btn.getAttribute('data-select-model');
        if (modelSelect && selectedModel) {
          Array.from(modelSelect.options).forEach((opt) => {
            if (opt.value.toLowerCase() === selectedModel.toLowerCase() || opt.text.toLowerCase().includes(selectedModel.toLowerCase())) {
              modelSelect.value = opt.value;
            }
          });
        }
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          if (nameInput && !nameInput.value.trim()) nameInput.focus();
          else if (typeSelect && !typeSelect.value) typeSelect.focus();
          else if (descInput) descInput.focus();
        }, 380);
      });
    });

    // 3. Inline Blur Validation (:user-invalid + safe fallback class)
    const requiredFields = [nameInput, emailInput, typeSelect, descInput].filter(Boolean);
    requiredFields.forEach((field) => {
      field.addEventListener('blur', () => {
        field.classList.toggle('user-invalid-fallback', !field.checkValidity());
      });
      field.addEventListener('input', () => {
        if (field.checkValidity()) {
          field.classList.remove('user-invalid-fallback', 'error');
        }
      });
      field.addEventListener('change', () => {
        if (field.checkValidity()) {
          field.classList.remove('user-invalid-fallback', 'error');
        }
      });
    });

    // 4. Accessible Submit -> Prepared Direct Dispatch Links
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let firstInvalid = null;
      requiredFields.forEach((field) => {
        const invalid = !field.checkValidity();
        field.classList.toggle('user-invalid-fallback', invalid);
        if (invalid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        if (banner) {
          banner.hidden = false;
          banner.className = 'contact-status-banner is-error';
          banner.textContent = 'Please complete all highlighted required fields before preparing your brief.';
        }
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const company = companyInput ? companyInput.value.trim() : '';
      const model = modelSelect ? modelSelect.value : 'Fixed-Scope Sprint';
      const disciplineLabel = typeSelect.options[typeSelect.selectedIndex]?.text || typeSelect.value;
      const budget = budgetSelect ? budgetSelect.value : 'Custom';
      const description = descInput.value.trim();

      const briefLines = [
        `*ZERB Architectural Project Brief*`,
        `*Name:* ${name}${company ? ` (${company})` : ''}`,
        `*Email:* ${email}`,
        `*Track:* ${model}`,
        `*Discipline:* ${disciplineLabel}`,
        `*Budget:* ${budget}`,
        `*Details:* ${description}`
      ].join('\n');

      const waHref = `https://wa.me/923215773211?text=${encodeURIComponent(briefLines)}`;
      const mailHref = `mailto:adeelabbasipersonal@gmail.com?subject=${encodeURIComponent(`Project Inquiry: ${disciplineLabel} — ${name}`)}&body=${encodeURIComponent(briefLines.replace(/\*/g, ''))}`;

      if (banner) {
        banner.hidden = false;
        banner.className = 'contact-status-banner is-success';
        banner.innerHTML = `
          <strong style="color: var(--accent-emerald); display: block; margin-bottom: 6px;">&#10003; Brief Verified &amp; Formatted</strong>
          Dispatch directly via your preferred channel with one click:
          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px;">
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Send via WhatsApp &rarr;</a>
            <a href="${mailHref}" class="btn btn-outline btn-sm">Send via Email Client</a>
          </div>
        `;
      }
    });
  });
})();
