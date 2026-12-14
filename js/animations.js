/* ============================================================================
   ZERB KINETIC MOTION & INTERACTION ENGINE (v5.0 — Awwwards Atelier Edition)
   Contextual Magnetic Cursor Badges, Magnetic Buttons, GSAP Parallax Layers,
   Interactive Editorial Capabilities Preview Stage & Animated Process Spine
   ============================================================================ */

(function () {
  'use strict';

  const prefersReduced = window.ZERB?.prefersReduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Non-Blocking Hero Choreography
  function initHeroEntrance() {
    if (prefersReduced || typeof gsap === 'undefined') return;
    const lines = document.querySelectorAll('.hero-title .line-inner');
    const fades = document.querySelectorAll('.hero-fade');
    const monolith = document.querySelector('.hero-monolith-visual');

    if (lines.length) {
      gsap.from(lines, {
        y: 28,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power4.out',
        clearProps: 'transform'
      });
    }

    if (fades.length) {
      gsap.from(fades, {
        y: 16,
        duration: 0.7,
        stagger: 0.07,
        delay: 0.16,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    }

    if (monolith) {
      gsap.from(monolith, {
        scale: 1.05,
        duration: 1.25,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    }
  }

  // 2. Contextual Magnetic Cursor with Floating Action Pill Labels
  function initContextualCursor() {
    if (window.innerWidth <= 1024 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) {
      return;
    }

    let cursor = document.querySelector('.custom-cursor');
    let follower = document.querySelector('.custom-cursor-follower');

    if (!cursor) {
      cursor = document.createElement('div');
      cursor.className = 'custom-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cursor);
    }

    if (!follower) {
      follower = document.createElement('div');
      follower.className = 'custom-cursor-follower';
      follower.setAttribute('aria-hidden', 'true');
      const labelSpan = document.createElement('span');
      labelSpan.className = 'cursor-label-text';
      follower.appendChild(labelSpan);
      document.body.appendChild(follower);
    }

    let labelEl = follower.querySelector('.cursor-label-text');
    if (!labelEl) {
      labelEl = document.createElement('span');
      labelEl.className = 'cursor-label-text';
      follower.appendChild(labelEl);
    }

    let mouseX = -120;
    let mouseY = -120;
    let followerX = -120;
    let followerY = -120;
    let isVisible = false;

    const tick = () => {
      if (!isVisible) return;
      followerX += (mouseX - followerX) * 0.18;
      followerY += (mouseY - followerY) * 0.18;
      cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0) translate(-50%, -50%)`;
    };

    if (typeof gsap !== 'undefined' && gsap.ticker) {
      gsap.ticker.add(tick);
    } else {
      const loop = () => { tick(); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        followerX = mouseX;
        followerY = mouseY;
        cursor.classList.add('visible');
        follower.classList.add('visible');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      isVisible = false;
      cursor.classList.remove('visible');
      follower.classList.remove('visible');
    });

    document.addEventListener('mouseenter', () => {
      isVisible = true;
      cursor.classList.add('visible');
      follower.classList.add('visible');
    });

    const interactiveSel = 'a, button, summary, [role="button"], [role="tab"], .btn, .cap-row, .cap-card, .project-card, .service-nav-btn, .editorial-bento-card, .nav-toggle, .terminal-cmd-chip';

    document.addEventListener('mouseover', (e) => {
      const target = e.target;
      if (!target) return;

      if (target.closest('input, textarea, select')) {
        cursor.classList.add('text-mode');
        follower.classList.add('text-mode');
        cursor.classList.remove('has-label');
        follower.classList.remove('has-label', 'hovering');
        return;
      }

      const labeled = target.closest('[data-cursor]');
      if (labeled) {
        const text = labeled.getAttribute('data-cursor');
        if (text) {
          labelEl.textContent = text;
          cursor.classList.add('has-label');
          follower.classList.add('has-label');
          follower.classList.remove('hovering');
          return;
        }
      }

      if (target.closest(interactiveSel)) {
        cursor.classList.remove('has-label');
        follower.classList.remove('has-label');
        follower.classList.add('hovering');
      }
    });

    document.addEventListener('mouseout', (e) => {
      const target = e.target;
      const related = e.relatedTarget;
      if (!target) return;

      if (target.closest('input, textarea, select')) {
        cursor.classList.remove('text-mode');
        follower.classList.remove('text-mode');
      }

      if (!related || !related.closest('[data-cursor]')) {
        cursor.classList.remove('has-label');
        follower.classList.remove('has-label');
      }

      if (!related || !related.closest(interactiveSel)) {
        follower.classList.remove('hovering');
      }
    });
  }

  // 3. Magnetic Physical Pull on Primary Interactive Controls
  function initMagneticButtons() {
    if (prefersReduced || window.innerWidth <= 1024) return;
    const magnets = document.querySelectorAll('[data-magnetic], .btn-primary');

    magnets.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const relY = (e.clientY - rect.top - rect.height / 2) * 0.22;
        el.style.transform = `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0)`;
      }, { passive: true });

      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // 4. GSAP Multi-Layer Parallax, Ghost Kinetic Watermark & Process Progress Spine
  function initScrollChoreography() {
    if (prefersReduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Multi-layer GPU Parallax
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax')) || 0.15;
      const travel = Math.round(speed * 110);
      gsap.fromTo(
        el,
        { y: -travel },
        {
          y: travel,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el.parentElement || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });

    // Horizontal Ghost Kinetic Typography Scrub
    document.querySelectorAll('[data-kinetic-marquee]').forEach((track) => {
      const dir = track.getAttribute('data-kinetic-marquee') === 'right' ? 1 : -1;
      gsap.fromTo(
        track,
        { xPercent: dir === -1 ? 0 : -14 },
        {
          xPercent: dir === -1 ? -14 : 0,
          ease: 'none',
          scrollTrigger: {
            trigger: track.closest('section') || track,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );
    });

    // Engineering Process Vertical Gold Progress Spine
    const spineFill = document.querySelector('.process-spine-fill');
    const processTrack = document.querySelector('.process-timeline');
    if (spineFill && processTrack) {
      gsap.fromTo(
        spineFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: processTrack,
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: true
          }
        }
      );
    }
  }

  // 5. Interactive Editorial Capabilities Preview Stage (Homepage Matrix)
  function initCapabilitiesStage() {
    const rows = Array.from(document.querySelectorAll('.cap-index-row'));
    const stageImg = document.getElementById('cap-stage-img');
    const stageKicker = document.getElementById('cap-stage-kicker');
    const stageMetric = document.getElementById('cap-stage-metric');
    const stageStack = document.getElementById('cap-stage-stack');
    if (!rows.length || !stageImg) return;

    const activateRow = (row) => {
      rows.forEach((r) => r.classList.toggle('is-active', r === row));
      const imgSrc = row.getAttribute('data-preview-img');
      const imgAlt = row.getAttribute('data-preview-alt') || '';
      const kicker = row.getAttribute('data-preview-kicker') || '';
      const metric = row.getAttribute('data-preview-metric') || '';
      const stack = row.getAttribute('data-preview-stack') || '';

      if (imgSrc && stageImg.getAttribute('src') !== imgSrc) {
        stageImg.style.opacity = '0.25';
        stageImg.style.transform = 'scale(1.04)';
        setTimeout(() => {
          stageImg.src = imgSrc;
          stageImg.alt = imgAlt;
          stageImg.style.opacity = '1';
          stageImg.style.transform = 'scale(1)';
        }, 120);
      }

      if (stageKicker) stageKicker.textContent = kicker;
      if (stageMetric) stageMetric.textContent = metric;
      if (stageStack) stageStack.textContent = stack;
    };

    rows.forEach((row) => {
      row.addEventListener('mouseenter', () => activateRow(row));
      row.addEventListener('focusin', () => activateRow(row));
    });
  }

  // 6. Subtle Pointer Spotlight Tracking
  function initSpotlightCards() {
    if (prefersReduced || window.innerWidth <= 1024) return;
    const cards = document.querySelectorAll('.card-spotlight, .editorial-bento-card, .engagement-card, .approach-step');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  const initAll = () => {
    initHeroEntrance();
    initContextualCursor();
    initMagneticButtons();
    initScrollChoreography();
    initCapabilitiesStage();
    initSpotlightCards();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
