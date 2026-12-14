/* ============================================================================
   ZERB - PORTFOLIO INTERACTIVE MODULE (v4.0)
   Interactive Terminal, Filter Tabs, Native <dialog> Inspector, PKT Live Clock
   ============================================================================ */

(function () {
  'use strict';

  // ========================================================================
  // 1. PROJECT FILTER TABS
  // ========================================================================
  function initProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.featured-project-card, .work-card');
    if (!filterBtns.length || !projectCards.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        projectCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const matches = filter === 'all' || category === filter;
          card.hidden = !matches;
          if (matches) {
            card.style.opacity = '1';
            card.style.transform = 'none';
          }
        });

        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
          window.ScrollTrigger.refresh();
        }
      });
    });
  }

  // ========================================================================
  // 2. ARCHITECTURE INSPECTOR NATIVE <dialog>
  // ========================================================================
  const ARCHITECTURES = {
    beatgrid: {
      title: 'BeatGrid — Web Audio Sampler & 16-Step Looper',
      subtitle: 'Low-Latency DSP Engine & Polyphonic Step Sequencer (FED-02)',
      diagram: `+-------------------------------------------------------------------------+
|                          Web Audio DSP Graph                            |
|                                                                         |
|  [Hardware Input] ---+                                                  |
|  [Step Sequencer] ---+--> [AudioBufferSource] --> [Pad GainNode]        |
|  (100ms Lookahead)                                      |               |
|                                                         v               |
|                                               [Master Gain / Analyser]  |
|                                                         |               |
|                                                         v               |
|                                               [audioCtx.destination]    |
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        "Sample-Accurate Timing: Replaced drift-prone setInterval timers with Chris Wilson's dual-timer lookahead scheduler (100ms lookahead, 25ms tick) locked to AudioContext.currentTime.",
        'Zero-Latency Procedural Synthesis: Generated 808 sub-kicks, snares, and metallic hats via OfflineAudioContext with zero network sample wait.',
        'Roger Linn Groove Engine: Variable 0-50% 16th-note swing offsets preserving locked master BPM clock.',
        'Polyphonic 16x16 Memory Matrix: Tracks velocity, step state, mute/solo, and waveform feedback across all channels.'
      ],
      stack: ['Web Audio API', 'Vanilla ES6+', 'Vite', 'OfflineAudioContext', 'HTML5 Canvas', 'WCAG 2.1 AA'],
      repo: 'https://github.com/adeelabbasi111/Beat-Grid'
    },
    newsscraper: {
      title: 'AI News Research & Content Generator',
      subtitle: 'Token-Optimized Intelligence & Automated Brief Synthesis Platform',
      diagram: `+-------------------------------------------------------------------------+
|                        Autonomous Synthesis Pipeline                    |
|                                                                         |
|  [Topic Query] --> [Google Custom Search JSON] --> [Async Crawlers]     |
|                                                           |             |
|  [Trafilatura + BeautifulSoup Local Cleaner] (-65% Tokens)              |
|                                |                                        |
|                                v                                        |
|                     [Google Gemini 2.5 Flash]                           |
|                                |                                        |
|           +--------------------+--------------------+                   |
|           v                                         v                   |
|  [Short-Form Hooks]                       [Long-Form Dossiers]          |
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        'Python-First Boilerplate Stripping: Local Trafilatura sanitization removes 65% of ads/nav bloat BEFORE sending payloads to LLM context windows.',
        'Dual-Mode Prompt Pipelines: Distinct analytical synthesis graphs for rapid short-form scripts vs structured long-form editorial dossiers.',
        'Idempotent Credit Ledger: SQLAlchemy transactional accounting with automatic balance rollback if an upstream AI call fails.'
      ],
      stack: ['FastAPI', 'Gemini 2.5 Flash', 'Google Search API', 'Trafilatura', 'SQLAlchemy', 'Uvicorn'],
      repo: 'https://github.com/adeelabbasi111/News-Scraper'
    },
    xlovebeatz: {
      title: 'XLoveBeats — Audio Storefront & DRM',
      subtitle: 'Modular Flask Commerce & Automated ReportLab PDF Licensing Engine',
      diagram: `+-------------------------------------------------------------------------+
|                    Commerce & DRM Licensing Architecture                |
|                                                                         |
|  [Storefront UI] --> [Flask Factory / Modular Blueprints]               |
|                             |                                           |
|        +--------------------+--------------------+                      |
|        v                    v                    v                      |
|   [Catalog & Stream]   [Scoped Auth]    [Razorpay Checkout]             |
|                                                  |                      |
|                                                  v                      |
|                                      [ReportLab Dynamic PDF Engine]     |
|                                                  |                      |
|                                                  v                      |
|                                     [Signed Buyer License + Stems]      |
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        'Blueprint Architecture: Cleanly decoupled domain modules for Storefront, User Vault, Admin CMS, Audio Streamer, and Razorpay Webhooks.',
        'Automated ReportLab DRM Certificates: Dynamically renders custom buyer-stamped PDF license contracts on successful payment settlement.',
        'Tokenized Asset Separation: Separates compressed public previews from authenticated full-resolution WAV stems.'
      ],
      stack: ['Python Flask', 'SQLAlchemy', 'Razorpay API', 'ReportLab PDF DRM', 'Jinja2'],
      repo: 'https://github.com/adeelabbasi111/XloveBeatz'
    },
    whatsapp: {
      title: 'WhatsApp Automater Campaign System',
      subtitle: 'Human Kinematic Trajectory & Resilient Desktop Dispatch Engine',
      diagram: `+-------------------------------------------------------------------------+
|                     Kinematics & Atomic Dispatch Loop                   |
|                                                                         |
|  [CSV Roster] --> [PK Phone Normalizer (+92)] --> [SQLite WAL Journal]  |
|                                                           |             |
|          +------------------------------------------------+             |
|          v                                                              |
|  [Cubic Bezier Mouse Curve + Micro-Tremor] --> [Gaussian Typing Engine] |
|                                                           |             |
|                                                           v             |
|                                             [Target Desktop Client]     |
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        'Biometric Cursor Simulation: Cubic Bezier splines combined with physiological micro-tremor jitter bypass static bot telemetry detectors.',
        'Gaussian Keystroke Cadence: Randomized key intervals with occasional authentic corrections maintain realistic dispatch cadence.',
        'Atomic Crash Checkpointing: Persists dispatched/failed state per row in SQLite so interrupted batches resume with zero duplicate messages.'
      ],
      stack: ['Python 3.10+', 'PyAutoGUI', 'pywin32', 'Pillow', 'Bezier Kinematics', 'SQLite'],
      repo: 'https://github.com/adeelabbasi111/Whatsapp-Automater'
    },
    custportal: {
      title: 'CUST Portal 2.0 — Academic Visualizer',
      subtitle: 'Selenium 4 Headless Extraction & Standalone Windows Analytics App',
      diagram: `+-------------------------------------------------------------------------+
|                    Portal Extraction & Local Analytics                  |
|                                                                         |
|  [Tkinter Launcher] --> [Selenium 4 Edge WebDriver] --> [University SSO]|
|                                                                 |       |
|                     +-------------------------------------------+       |
|                     v                                                   |
|        [Gradebook & Attendance HTML Parser] --> [Normalized JSON]       |
|                                                        |                |
|                                                        v                |
|                                          [Flask Local GPA Analytics UI] |
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        'Resilient DOM Scraping: Headless Microsoft Edge WebDriver handles multi-step ASP.NET postbacks and viewstate extraction cleanly.',
        'Zero-Install Windows Packaging: Bundles Python interpreter, Flask UI, and Edge drivers cleanly via PyInstaller.',
        'Actionable GPA Projection: Transforms dense university tables into clean semester trend visualizations.'
      ],
      stack: ['Python', 'Selenium 4', 'Flask UI', 'Tkinter', 'PyInstaller EXE'],
      repo: 'https://github.com/adeelabbasi111/CUST-PORTAL-2.0'
    },
    chitchat: {
      title: 'Chit-Chat CLI — Encrypted Terminal Messenger',
      subtitle: 'Zero-Dependency C++11 Systems Architecture & Win32 Console UI',
      diagram: `+-------------------------------------------------------------------------+
|                      Chit-Chat C++11 System Layers                      |
|                                                                         |
|  [Win32 Console UI] (SetConsoleTextAttribute + Custom Box Geometry)     |
|           |                                                             |
|           v                                                             |
|  [OOP Session & Auth Manager] --> [Multi-Stage Cryptographic Cipher]    |
|                                                  |                      |
|                                                  v                      |
|                                  [File Streams + Vault Persistence]     |
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        'Pure Zero-Dependency C++11: Engineered cleanly against Win32 Console API and C++ STL without external packages.',
        'Encrypted Vault Persistence: All user credential vaults and chat logs stored encrypted on disk via multi-pass cipher logic.',
        'Modular OOP Design: Clean separation between Session, Crypto, File Persistence, and Console Rendering classes.'
      ],
      stack: ['C++11', 'Windows Console API', 'Custom Cipher', 'File I/O Streams', 'OOP'],
      repo: 'https://github.com/adeelabbasi111/Chit-Chat-CLI'
    },
    breakout: {
      title: 'Neon Breakout — Arcade Physics Engine',
      subtitle: 'Deterministic 60FPS Collision Solver & Procedural Audio',
      diagram: `+-------------------------------------------------------------------------+
|                       Real-Time Canvas Loop                             |
|                                                                         |
|  [requestAnimationFrame] --> [Delta Clamp <= 16.6ms] --> [AABB Physics] |
|                                                                |        |
|        +-------------------------------------------------------+        |
|        v                                                       v        |
|  [Brick Particle Bursts]                             [Web Audio Synth]  |
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        'Sub-Frame Delta Clamping: Prevents tunneling artifacts on rapid paddle deflections across high-refresh displays.',
        'Procedural Particle Buffers: Pooled particle arrays eliminate garbage-collection stutters during brick shatter cascades.',
        'Web Audio Impact Synthesis: Synthesizes crisp pitch-stepped arcade impacts dynamically without external WAV requests.'
      ],
      stack: ['HTML5 Canvas', 'Deterministic Physics', 'ES6 Classes', 'Web Audio API'],
      repo: 'https://github.com/adeelabbasi111/Break-out-Game'
    },
    mosquitobusters: {
      title: 'mosquitobusters.pk — Commercial Platform',
      subtitle: 'Lead Conversion Web Architecture & Regional SEO Funnel',
      diagram: `+-------------------------------------------------------------------------+
|                     Service Conversion Pipeline                         |
|                                                                         |
|  [Semantic Landing] --> [Regional Service Matrix] --> [Instant Quote]   |
|                                                                |        |
|                                                                v        |
|                                                  [WhatsApp / CRM Routing]|
+-------------------------------------------------------------------------+`,
      keyDecisions: [
        'Zero-Bloated Asset Delivery: Crisp responsive imagery and semantic headings achieve near-instant mobile paint over 3G/4G connections.',
        'Frictionless Lead Routing: Pre-populated scope parameters connect prospective residential and commercial clients directly to dispatch.'
      ],
      stack: ['HTML5 Semantic', 'Modern CSS', 'Conversion CRO', 'Responsive UI'],
      repo: 'https://github.com/adeelabbasi111/mosquitobusters.pk'
    }
  };

  window.openArchModal = function (projectId) {
    const data = ARCHITECTURES[projectId];
    const dialog = document.getElementById('arch-modal');
    const body = document.getElementById('arch-modal-body');
    if (!data || !dialog || !body) return;

    body.innerHTML = `
      <div class="arch-dialog-header">
        <div>
          <span class="t-label">System Architecture &bull; Technical Specification</span>
          <h1 class="t-h2" id="modal-arch-title" style="margin-top: 6px;">${data.title}</h1>
          <p class="t-body" style="margin-top: 4px;">${data.subtitle}</p>
        </div>
        <button type="button" class="arch-modal-close" id="close-arch-btn" aria-label="Close architecture modal">&times;</button>
      </div>

      <div class="arch-diagram-box" role="region" aria-label="System Architecture Diagram" tabindex="0">
        <pre style="margin: 0; font-family: var(--font-mono); font-size: 0.78rem; line-height: 1.45;"><code>${data.diagram}</code></pre>
      </div>

      <div class="mt-4">
        <h2 class="t-h4" style="margin-bottom: 10px;">Key Engineering Decisions</h2>
        <ul style="list-style: disc; padding-left: 20px; color: var(--text-secondary); font-size: 0.9375rem; line-height: 1.65;">
          ${data.keyDecisions.map(d => `<li style="margin-bottom: 8px;">${d}</li>`).join('')}
        </ul>
      </div>

      <div class="mt-4">
        <h2 class="t-h4" style="margin-bottom: 10px;">Core Technology Stack</h2>
        <div class="tech-tags">
          ${data.stack.map(s => `<span class="tech-tag">${s}</span>`).join('')}
        </div>
      </div>

      <div style="margin-top: var(--space-6); padding-top: var(--space-4); border-top: 1px solid var(--border-subtle); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;">
        <a href="${data.repo}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
          Inspect Source on GitHub <span class="arrow">&rarr;</span>
        </a>
        <button type="button" class="btn btn-outline" id="footer-close-arch-btn">Close Specification</button>
      </div>
    `;

    const closeBtn = document.getElementById('close-arch-btn');
    const footerCloseBtn = document.getElementById('footer-close-arch-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
    if (footerCloseBtn) footerCloseBtn.addEventListener('click', () => dialog.close());

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  window.closeArchModal = function () {
    const dialog = document.getElementById('arch-modal');
    if (dialog && typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    }
  };

  // Delegate clicks on architecture buttons cleanly
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-arch-id]');
    if (trigger) {
      e.preventDefault();
      window.openArchModal(trigger.getAttribute('data-arch-id'));
    }
  });

  // ========================================================================
  // 3. INTERACTIVE DEVELOPER CLI SHELL (with clickable quick-run commands)
  // ========================================================================
  function initTerminal() {
    const input = document.getElementById('terminal-input');
    const output = document.getElementById('terminal-output');
    const body = document.getElementById('terminal-body');
    const chips = document.querySelectorAll('.terminal-cmd-chip');
    if (!input || !output || !body) return;

    const COMMANDS = {
      help: `Available ZERB CLI Commands:
  help            - Show command reference
  whoami          - Studio overview & technical leadership
  services        - Capabilities catalog across 6 engineering disciplines
  projects        - Production systems index (github.com/adeelabbasi111)
  cat beatgrid    - Inspect BeatGrid DSP Lookahead Architecture
  cat newsscraper - Inspect Gemini 2.5 Flash AI Research Pipeline
  cat whatsapp    - Inspect Bezier Kinematic Automation Engine
  contact         - Communication channels & inquiry dispatch
  clear           - Clear console buffer`,
      whoami: `ZERB — Software House & Product Studio (Est. 2024)
Headquarters: Islamabad / Rawalpindi, Pakistan (UTC+5 Worldwide)
Leadership:   Adeel Abbasi (Principal Systems & AI Engineer, Adobe Certified)
Academic:     CUST Artificial Intelligence '29 (GPA 3.74/4.00)
Mission:      Strategy, design tokens, and first-principles engineering under one roof.`,
      services: `Core Engineering Disciplines:
  [01] Web Development       - Next.js 15, React, FastAPI, Headless Commerce, WebSockets
  [02] App Development       - Flutter, React Native, Swift, Kotlin, Desktop Systems
  [03] Game Development      - Custom Physics Loops, Procedural Worlds, WebGL & Canvas
  [04] Graphic Design        - Adobe Certified Retouching, Restoration, Brand Systems
  [05] Video & Motion        - 4K Commercials, Product UI Reels, DaVinci HDR Grading
  [06] UI/UX Architecture    - Token Systems, High-Density SaaS Dashboards, CRO`,
      projects: `Production Repositories (21+ Shipped Systems):
  01. BeatGrid           - 16-Pad Web Audio Sampler & Step Sequencer (FED-02)
  02. News-Scraper        - AI News Research & Token-Optimized Engine (FastAPI + Gemini 2.5)
  03. XLoveBeats          - Audio Storefront & ReportLab PDF DRM Licensing
  04. WhatsApp Automater  - Cubic Bezier Kinematics & Atomic SQLite Outreach Engine
  05. CUST Portal 2.0     - Selenium 4 Academic Scraper & Analytics App (.exe)
  06. Chit-Chat CLI       - Zero-Dependency C++11 Encrypted Terminal Messenger
  07. mosquitobusters.pk  - Commercial Lead Conversion Web Platform`,
      contact: `Direct ZERB Dispatch Channels:
  Email:    adeelabbasipersonal@gmail.com
  WhatsApp: +92 321 5773211 (Direct Technical Discovery)
  GitHub:   https://github.com/adeelabbasi111
  LinkedIn: https://www.linkedin.com/in/adeelabbasi111/`
    };

    const runCommand = (rawCmd) => {
      const clean = rawCmd.trim();
      if (!clean) return;
      const cmd = clean.toLowerCase();

      if (cmd === 'clear') {
        output.textContent = 'ZERB Developer Shell v4.0\nBuffer cleared. Type "help" or click any command chip above.';
        return;
      }

      let response = COMMANDS[cmd];
      if (!response && cmd.startsWith('cat ')) {
        const target = cmd.slice(4).trim();
        if (target === 'beatgrid' || target === 'beat-grid') {
          response = `[BeatGrid DSP Architecture]\nDual-timer lookahead scheduler (100ms ahead / 25ms tick) + OfflineAudioContext synth.\nRepo: https://github.com/adeelabbasi111/Beat-Grid`;
        } else if (target === 'newsscraper' || target === 'news-scraper') {
          response = `[AI News Research Pipeline]\nLocal Trafilatura sanitization removes 65% HTML boilerplate prior to Gemini 2.5 Flash ingest.\nRepo: https://github.com/adeelabbasi111/News-Scraper`;
        } else if (target === 'whatsapp' || target === 'whatsapp-automater') {
          response = `[WhatsApp Kinematic Engine]\nCubic Bezier cursor splines + micro-tremor noise + SQLite crash checkpointing.\nRepo: https://github.com/adeelabbasi111/Whatsapp-Automater`;
        } else {
          response = `Repository "${target}" not indexed in preview. Try "cat beatgrid", "cat newsscraper", or "projects".`;
        }
      } else if (!response) {
        response = `Unknown command "${clean}". Type "help" or click a quick command chip.`;
      }

      output.textContent += `\n\nzerb@studio:~$ ${clean}\n${response}`;
      body.scrollTop = body.scrollHeight;
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        const val = input.value;
        input.value = '';
        runCommand(val);
      }
    });

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const cmd = chip.getAttribute('data-cmd');
        if (cmd) {
          runCommand(cmd);
          input.focus();
        }
      });
    });
  }

  // ========================================================================
  // 4. LIVE PKT CLOCK
  // ========================================================================
  function initLiveClock() {
    const timeEl = document.getElementById('current-local-time');
    if (!timeEl) return;

    const update = () => {
      timeEl.textContent =
        new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Karachi',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        }).format(new Date()) + ' PKT (UTC+5)';
    };

    update();
    setInterval(update, 1000);
  }

  // ========================================================================
  // 5. HOMEPAGE CONTACT DISPATCH FORM
  // ========================================================================
  window.handleContactSubmit = function (e) {
    e.preventDefault();
    const form = e.target;
    const nameEl = document.getElementById('contact-name');
    const emailEl = document.getElementById('contact-email');
    const subjectEl = document.getElementById('contact-subject');
    const msgEl = document.getElementById('contact-message');
    const feedback = document.getElementById('contact-status-feedback');

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      if (feedback) {
        feedback.hidden = false;
        feedback.style.display = 'block';
        feedback.style.color = 'var(--danger)';
        feedback.textContent = 'Please complete all required fields with a valid email before dispatching.';
      }
      return;
    }

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const subject = subjectEl.value.trim();
    const message = msgEl.value.trim();

    const waText = encodeURIComponent(
      `*New Project Inquiry for ZERB*\n*From:* ${name} (${email})\n*Scope:* ${subject}\n*Message:* ${message}`
    );
    const waUrl = `https://wa.me/923215773211?text=${waText}`;
    const mailUrl = `mailto:adeelabbasipersonal@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

    if (feedback) {
      feedback.hidden = false;
      feedback.style.display = 'block';
      feedback.style.color = 'var(--accent-emerald)';
      feedback.innerHTML = `Inquiry ready for dispatch. <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-hover); text-decoration: underline;">Open in WhatsApp &rarr;</a> or <a href="${mailUrl}" style="color: var(--accent-hover); text-decoration: underline;">Send via Email</a>.`;
    }
  };

  // ========================================================================
  // 6. INTERACTIVE SERVICES INSPECTOR DECK (WAI-ARIA + hidden="until-found")
  // ========================================================================
  function initServicesInteractivePanel() {
    const decks = document.querySelectorAll('.services-interactive-deck');
    if (!decks.length) return;

    decks.forEach((deck) => {
      const navButtons = Array.from(deck.querySelectorAll('.service-nav-btn'));
      const servicePanes = Array.from(deck.querySelectorAll('.service-pane'));

      const activate = (btn, shouldFocus = false) => {
        const targetId = btn.getAttribute('data-service-target');
        navButtons.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
          b.setAttribute('tabindex', isMatch ? '0' : '-1');
        });

        servicePanes.forEach((pane) => {
          const isMatch = pane.id === targetId;
          pane.classList.toggle('active', isMatch);
          if (isMatch) {
            pane.removeAttribute('hidden');
            pane.setAttribute('tabindex', '0');
          } else {
            pane.setAttribute('hidden', 'until-found');
            pane.removeAttribute('tabindex');
          }
        });

        if (shouldFocus) btn.focus();
        btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });

        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
          window.ScrollTrigger.refresh();
        }
      };

      navButtons.forEach((btn, idx) => {
        btn.addEventListener('click', () => activate(btn, false));
        btn.addEventListener('keydown', (e) => {
          let nextIdx = -1;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % navButtons.length;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + navButtons.length) % navButtons.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = navButtons.length - 1;
          if (nextIdx !== -1) {
            e.preventDefault();
            activate(navButtons[nextIdx], true);
          }
        });
      });

      // Reveal pane automatically if browser Find-in-Page matches hidden content
      deck.addEventListener('beforematch', (e) => {
        const matchedPane = e.target.closest('.service-pane');
        if (matchedPane) {
          const matchingBtn = navButtons.find((b) => b.getAttribute('data-service-target') === matchedPane.id);
          if (matchingBtn) activate(matchingBtn, false);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initProjectFilters();
    initTerminal();
    initLiveClock();
    initServicesInteractivePanel();
    const homeContactForm = document.getElementById('contact-form');
    if (homeContactForm && typeof window.handleContactSubmit === 'function') {
      homeContactForm.addEventListener('submit', window.handleContactSubmit);
    }
  });
})();
