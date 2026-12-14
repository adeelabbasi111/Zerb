/* ============================================================================
   ZERB SERVICE DETAIL TABS CONTROLLER (v4.0)
   WAI-ARIA Tablist, Roving Tabindex, hidden="until-found" & beforematch Sync
   ============================================================================ */

(function () {
  'use strict';

  function initServiceDetailTabs() {
    const tabLists = document.querySelectorAll('.service-tabs-nav');
    if (!tabLists.length) return;

    tabLists.forEach((tabList) => {
      const tabs = Array.from(tabList.querySelectorAll('[role="tab"], .service-tab-btn'));
      const section = tabList.closest('section') || document;
      const panels = Array.from(section.querySelectorAll('[role="tabpanel"], .service-tab-panel'));
      if (!tabs.length || !panels.length) return;

      const activate = (targetTab, shouldFocus = false) => {
        const panelId = targetTab.getAttribute('aria-controls') || targetTab.getAttribute('data-target');
        tabs.forEach((t) => {
          const isMatch = t === targetTab;
          t.classList.toggle('active', isMatch);
          t.setAttribute('aria-selected', isMatch ? 'true' : 'false');
          t.setAttribute('tabindex', isMatch ? '0' : '-1');
        });

        panels.forEach((panel) => {
          const isMatch = panel.id === panelId;
          panel.classList.toggle('active', isMatch);
          if (isMatch) {
            panel.removeAttribute('hidden');
            panel.setAttribute('tabindex', '0');
          } else {
            panel.setAttribute('hidden', 'until-found');
            panel.removeAttribute('tabindex');
          }
        });

        if (shouldFocus) targetTab.focus();

        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
          window.ScrollTrigger.refresh();
        }
      };

      tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activate(tab, false));

        tab.addEventListener('keydown', (e) => {
          let nextIdx = -1;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = tabs.length - 1;

          if (nextIdx !== -1) {
            e.preventDefault();
            activate(tabs[nextIdx], true);
          }
        });
      });

      // Automatically reveal tab content matched via Chrome/Edge Find-in-Page
      section.addEventListener('beforematch', (e) => {
        const matchedPanel = e.target.closest('.service-tab-panel');
        if (matchedPanel && matchedPanel.id) {
          const matchingTab = tabs.find(
            (t) => t.getAttribute('aria-controls') === matchedPanel.id || t.getAttribute('data-target') === matchedPanel.id
          );
          if (matchingTab) activate(matchingTab, false);
        }
      });

      // Ensure initial inactive panels receive until-found cleanly
      panels.forEach((panel) => {
        if (!panel.classList.contains('active') && !panel.hasAttribute('hidden')) {
          panel.setAttribute('hidden', 'until-found');
        }
      });
    });
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const mins = Math.floor(sec / 60);
    const rem = Math.floor(sec % 60);
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function initZerbVideoPlayers() {
    const players = document.querySelectorAll('.zerb-video-player');
    if (!players.length) return;

    const PLAY_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
    const PAUSE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
    const MUTE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';
    const VOL_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';

    players.forEach((wrap) => {
      const video = wrap.querySelector('video');
      const centerBtn = wrap.querySelector('.zerb-video-center-btn');
      const toggleBtn = wrap.querySelector('[data-video-toggle]');
      const muteBtn = wrap.querySelector('[data-video-mute]');
      const track = wrap.querySelector('.zerb-video-track');
      const fill = wrap.querySelector('.zerb-video-fill');
      const timeLabel = wrap.querySelector('.zerb-video-time');
      if (!video) return;

      const syncUI = () => {
        const playing = !video.paused && !video.ended;
        wrap.classList.toggle('is-playing', playing);
        if (centerBtn) centerBtn.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
        if (toggleBtn) {
          toggleBtn.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
          toggleBtn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
        }
        if (muteBtn) {
          muteBtn.innerHTML = video.muted ? MUTE_SVG : VOL_SVG;
          muteBtn.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
        }
        if (fill && video.duration) {
          fill.style.width = `${Math.min(100, (video.currentTime / video.duration) * 100)}%`;
        }
        if (timeLabel) {
          const total = video.duration || parseFloat(wrap.dataset.duration || '10');
          timeLabel.textContent = `${formatTime(video.currentTime)} / ${formatTime(total)}`;
        }
      };

      const togglePlay = () => {
        if (video.paused || video.ended) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      };

      if (centerBtn) centerBtn.addEventListener('click', togglePlay);
      if (toggleBtn) toggleBtn.addEventListener('click', togglePlay);
      video.addEventListener('click', togglePlay);

      if (muteBtn) {
        muteBtn.addEventListener('click', () => {
          video.muted = !video.muted;
          syncUI();
        });
      }

      if (track) {
        track.addEventListener('click', (e) => {
          if (!video.duration) return;
          const rect = track.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          video.currentTime = ratio * video.duration;
          syncUI();
        });
      }

      ['play', 'pause', 'timeupdate', 'loadedmetadata', 'volumechange'].forEach((evt) => {
        video.addEventListener(evt, syncUI);
      });

      syncUI();
    });
  }

  function initAll() {
    initServiceDetailTabs();
    initZerbVideoPlayers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
