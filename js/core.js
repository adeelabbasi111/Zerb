/* ============================================================================
   ZERB CORE ENGINE (v5.0 — Awwwards Atelier Edition)
   Lenis Inertia + GSAP Sync, Scroll Progress Fallback, Unified Inert Drawer,
   Light-Dismiss Dialog Polyfill, Curtain/Reveal & Media Lifecycle Observers
   ============================================================================ */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;

  // 1. Lenis Smooth Inertia synchronized directly to GSAP ScrollTrigger
  if (typeof Lenis !== 'undefined' && !prefersReduced) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } else if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // 2. Native Scroll Progress Hairline Injection + JS Fallback (when scroll() unsupported)
  let progressBar = document.querySelector('.scroll-progress-bar');
  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);
  }

  if (!prefersReduced && !CSS.supports('animation-timeline', 'scroll()')) {
    const updateProgress = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 3. Fallback Light-Dismiss Polyfill for <dialog closedby="any">
  if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    });
  }

  // 4. Floating Shrinking Navbar + Accessible Inert Mobile Drawer
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileOverlay = document.getElementById('mobile-overlay');
  const mainEl = document.querySelector('main');

  const updateNavbarScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', updateNavbarScroll, { passive: true });
  updateNavbarScroll();

  function setDrawerState(open) {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.toggle('active', open);
    if (mobileOverlay) mobileOverlay.classList.toggle('active', open);
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (mainEl) mainEl.inert = open;

    if (open) {
      if (lenis) lenis.stop();
      const firstLink = mobileMenu.querySelector('a, button');
      if (firstLink) firstLink.focus();
    } else {
      if (lenis) lenis.start();
    }
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      setDrawerState(!mobileMenu.classList.contains('active'));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    if (mobileOverlay) {
      mobileOverlay.addEventListener('click', () => {
        setDrawerState(false);
        navToggle.focus();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
        setDrawerState(false);
        navToggle.focus();
      }
    });
  }

  // 5. Smooth In-Page Anchor Scrolling via Lenis
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { offset: -80 });
    } else {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  });

  // 6. Viewport-Safe Reveal & Clip-Path Curtain Observer
  const revealTargets = Array.from(document.querySelectorAll('.reveal, .reveal-stagger, .curtain-media'));

  const revealVisibleNow = () => {
    const vh = window.innerHeight || 900;
    revealTargets.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > -40) {
        el.classList.add('is-visible');
      }
    });
  };

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -30px 0px' });

    revealTargets.forEach((el) => io.observe(el));
    revealVisibleNow();
    window.addEventListener('scroll', revealVisibleNow, { passive: true });
    setTimeout(revealVisibleNow, 450);
  }

  // 7. Ambient Autoplay Video Lifecycle Pause/Play
  if ('IntersectionObserver' in window) {
    const ambientVideos = document.querySelectorAll('video[autoplay][muted]');
    if (ambientVideos.length) {
      const videoIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            if (!prefersReduced) vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      }, { threshold: 0.05 });
      ambientVideos.forEach((v) => videoIO.observe(v));
    }
  }

  window.ZERB = { lenis, prefersReduced, setDrawerState };
})();
