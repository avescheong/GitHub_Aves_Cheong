// ============================================================================
// MODULE: COMPLETE LIVE-SYNCED REPOSITORY ATLAS — CIRCULAR GLIDE DIAL BRIDGE
// Embeds the upgraded AvEsLuTion Circular Glide Dial v6.1 (`./assets/shelf/index.html`)
// inside Section 5 (`#atlas`) and synchronizes it atomically with the Hub's
// single-source-of-truth store, GitHub REST API sync, Fullscreen modal, and
// smooth Lenis page scroll.
// ============================================================================

import { buildShelfPayload } from '../github-sync.js?v=c9a2c481';

export const atlasStageModule = {
  id: 'atlas-stage',
  mount(ctx) {
    const { store, lenis, syncGitHub } = ctx;

    const atlasSection = document.getElementById('atlas');
    const atlasDialViewport = document.getElementById('atlasDialViewport');
    const atlasDialIframe = document.getElementById('atlasDialIframe');
    const repoCountText = document.getElementById('repoCountText');
    const githubSyncStatus = document.getElementById('githubSyncStatus');
    const githubSyncBtn = document.getElementById('githubSyncBtn');
    const atlasExpandBtn = document.getElementById('atlasExpandBtn');
    const atlasDialBadge = document.getElementById('atlasDialBadge');

    const shelfModal = document.getElementById('shelfModal');
    const shelfModalStage = document.getElementById('shelfModalStage');
    const shelfModalClose = document.getElementById('shelfModalClose');

    if (!atlasSection || !atlasDialViewport || !atlasDialIframe) return;

    let isExpanded = false;
    let isInView = true;

    function getShelfApp() {
      try {
        return atlasDialIframe.contentWindow?.ShelfDialApp || null;
      } catch {
        return null;
      }
    }

    function syncHubStateToShelf(state = store.getState()) {
      const app = getShelfApp();
      if (!app) return;
      const payload = buildShelfPayload(state.registry);
      app.setRepositories(payload);
      app.setEmbedded(!isExpanded);
      app.setPaused(!isInView && !isExpanded);
    }

    function renderSummary(state) {
      const total = state.counts?.total ?? state.registry.repos.length;
      const live = state.counts?.live ?? 0;
      if (repoCountText) {
        repoCountText.textContent = `${total} repositories · Circular Glide Dial`;
      }
      if (atlasDialBadge) {
        atlasDialBadge.textContent = `${live} Live Apps · ${total} Repos Synced`;
      }
    }

    function renderSyncBanner(sync) {
      if (githubSyncStatus) {
        githubSyncStatus.textContent = sync.message || '';
        githubSyncStatus.classList.toggle('is-live', sync.status === 'live' || sync.status === 'cached');
        githubSyncStatus.classList.toggle('is-error', sync.status === 'fallback');
      }
      if (githubSyncBtn) {
        const busy = sync.status === 'syncing';
        githubSyncBtn.disabled = busy;
        githubSyncBtn.classList.toggle('is-syncing', busy);
        githubSyncBtn.setAttribute('aria-busy', busy ? 'true' : 'false');
      }
    }

    function openShelfModal() {
      if (!shelfModal || !shelfModalStage || isExpanded) return;
      isExpanded = true;
      shelfModalStage.appendChild(atlasDialIframe);
      shelfModal.classList.add('is-open');
      if (lenis) lenis.stop();
      syncHubStateToShelf();
      shelfModalClose?.focus();
    }

    function closeShelfModal() {
      if (!shelfModal || !isExpanded) return;
      isExpanded = false;
      shelfModal.classList.remove('is-open');
      atlasDialViewport.appendChild(atlasDialIframe);
      if (lenis) lenis.start();
      syncHubStateToShelf();
      atlasExpandBtn?.focus();
    }

    atlasDialIframe.addEventListener('load', () => {
      syncHubStateToShelf();
    });

    // Ensure sync even if the iframe already finished initial parse before mount
    syncHubStateToShelf();

    if (githubSyncBtn && typeof syncGitHub === 'function') {
      githubSyncBtn.addEventListener('click', () => {
        syncGitHub({ force: true });
      });
    }

    atlasExpandBtn?.addEventListener('click', openShelfModal);
    shelfModalClose?.addEventListener('click', closeShelfModal);
    shelfModal?.addEventListener('click', (e) => {
      if (e.target === shelfModal) closeShelfModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isExpanded) {
        if (document.getElementById('switcherModal')?.classList.contains('is-open')) return;
        closeShelfModal();
      }
    });

    window.addEventListener('message', (e) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data;
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'shelf:ready') {
        syncHubStateToShelf();
      } else if (data.type === 'shelf:parent-wheel') {
        if (isExpanded) return;
        const dy = Number(data.deltaY || 0);
        if (!dy) return;
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(window.scrollY + dy, { immediate: true });
        } else {
          window.scrollBy(0, dy);
        }
      } else if (data.type === 'shelf:request-sync' && typeof syncGitHub === 'function') {
        syncGitHub({ force: true });
      } else if (data.type === 'shelf:request-close-modal' && isExpanded) {
        closeShelfModal();
      }
    });

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInView = entry.isIntersecting;
          const app = getShelfApp();
          if (app) app.setPaused(!isInView && !isExpanded);
        },
        { rootMargin: '260px 0px' }
      );
      observer.observe(atlasSection);
    }

    const initialState = store.getState();
    renderSummary(initialState);
    renderSyncBanner(initialState.sync);
    syncHubStateToShelf(initialState);

    store.subscribe((state, eventType) => {
      if (eventType === 'sync') {
        renderSyncBanner(state.sync);
      } else if (eventType === 'registry') {
        renderSummary(state);
        renderSyncBanner(state.sync);
        syncHubStateToShelf(state);
      }
    });
  }
};
