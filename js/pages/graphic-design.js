/* ============================================================================
   ZERB GRAPHIC DESIGN PORTFOLIO CONTROLLER (v4.0)
   Category Tabbing with hidden="until-found", Roving Tabindex & Arrow Keys
   ============================================================================ */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const navBtns = Array.from(document.querySelectorAll('.portfolio-nav .nav-btn'));
    const sections = Array.from(document.querySelectorAll('.portfolio-section'));
    const prevBtn = document.getElementById('prev-section-btn');
    const nextBtn = document.getElementById('next-section-btn');
    const grid = document.getElementById('portfolio-grid');

    if (!navBtns.length || !sections.length) return;

    function getActiveIndex() {
      const idx = sections.findIndex((sec) => sec.classList.contains('active'));
      return idx >= 0 ? idx : 0;
    }

    function activateSection(index, shouldFocus = false) {
      if (index < 0 || index >= navBtns.length) return;
      const targetId = navBtns[index].getAttribute('data-target');

      navBtns.forEach((btn, i) => {
        const isMatch = i === index;
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        btn.setAttribute('tabindex', isMatch ? '0' : '-1');
      });

      sections.forEach((section) => {
        const isMatch = section.id === targetId;
        section.classList.toggle('active', isMatch);
        if (isMatch) {
          section.removeAttribute('hidden');
          section.setAttribute('tabindex', '0');
        } else {
          section.setAttribute('hidden', 'until-found');
          section.removeAttribute('tabindex');
        }
      });

      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === sections.length - 1;
      if (shouldFocus) navBtns[index].focus();

      if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
        window.ScrollTrigger.refresh();
      }
    }

    navBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        activateSection(idx, false);
      });

      btn.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % navBtns.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + navBtns.length) % navBtns.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = navBtns.length - 1;
        if (nextIdx !== -1) {
          e.preventDefault();
          activateSection(nextIdx, true);
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const currentIdx = getActiveIndex();
        if (currentIdx > 0) {
          activateSection(currentIdx - 1, false);
          if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const currentIdx = getActiveIndex();
        if (currentIdx < sections.length - 1) {
          activateSection(currentIdx + 1, false);
          if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    if (grid) {
      grid.addEventListener('beforematch', (e) => {
        const matched = e.target.closest('.portfolio-section');
        if (matched && matched.id) {
          const matchIdx = navBtns.findIndex((b) => b.getAttribute('data-target') === matched.id);
          if (matchIdx !== -1) activateSection(matchIdx, false);
        }
      });
    }

    activateSection(getActiveIndex(), false);
  });
})();
