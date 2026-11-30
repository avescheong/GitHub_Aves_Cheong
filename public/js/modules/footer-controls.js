// ============================================================================
// MODULE: FOOTER LIVE SYNC CONTROL + DEPLOYMENT STATUS TOOLTIPS
// Wires the footer "Sync" button to live GitHub repository sync and keeps
// deployment status tooltips ('Live', 'Beta', 'Maintenance') synced with store.
// ============================================================================

import { deriveDeploymentStatus } from '../github-sync.js';

export const footerControlsModule = {
  id: 'footer-controls',
  mount(ctx) {
    const { store, syncGitHub } = ctx;

    const syncBtn = document.getElementById('footerSyncBtn');
    const syncLabel = document.getElementById('footerSyncLabel');
    const footerLinks = Array.from(document.querySelectorAll('#footer .f-links a[data-deploy-state]'));

    let resetTimer = null;

    function renderTooltips(state) {
      footerLinks.forEach((link) => {
        const repoId = link.dataset.repoId;
        const fallback = {
          state: link.dataset.defaultState || link.dataset.deployState || 'live',
          label: link.dataset.defaultLabel || link.dataset.deployLabel || 'Live',
          detail: link.dataset.defaultDetail || link.dataset.deployDetail || ''
        };
        const repo = repoId && state.nodeById
          ? (typeof state.nodeById.get === 'function' ? state.nodeById.get(repoId) : state.nodeById[repoId])
          : null;
        const derived = deriveDeploymentStatus(repo, fallback);

        link.dataset.deployState = derived.state;
        const stateEl = link.querySelector('.f-tip-state');
        const detailEl = link.querySelector('.f-tip-meta');
        if (stateEl) stateEl.textContent = derived.label;
        if (detailEl) detailEl.textContent = derived.detail;

        const baseName = link.dataset.linkName || link.firstChild?.textContent?.trim() || 'Project';
        link.setAttribute(
          'aria-label',
          `${baseName} — Status: ${derived.label}${derived.detail ? ` (${derived.detail})` : ''}`
        );
      });
    }

    function renderSyncButton(state) {
      if (!syncBtn || !syncLabel) return;
      const { sync, counts } = state;
      const isSyncing = sync.status === 'syncing';

      syncBtn.disabled = isSyncing;
      syncBtn.classList.toggle('is-syncing', isSyncing);
      syncBtn.setAttribute('aria-busy', isSyncing ? 'true' : 'false');

      if (isSyncing) {
        if (resetTimer) {
          clearTimeout(resetTimer);
          resetTimer = null;
        }
        syncBtn.classList.remove('is-synced');
        syncLabel.textContent = 'Syncing…';
        syncBtn.title = 'Fetching latest repositories from github.com/avescheong';
      } else if (!syncBtn.classList.contains('is-synced')) {
        syncLabel.textContent = 'Sync';
        syncBtn.title = `Sync with github.com/avescheong (${counts.total} repos tracked)`;
      }
    }

    if (syncBtn) {
      syncBtn.addEventListener('click', async () => {
        if (resetTimer) {
          clearTimeout(resetTimer);
          resetTimer = null;
        }
        syncBtn.classList.remove('is-synced');
        const result = await syncGitHub({ force: true });
        if (!syncBtn || !syncLabel) return;

        if (result && result.ok) {
          const total = result.stats?.total ?? store.getState().counts.total;
          syncBtn.classList.add('is-synced');
          syncLabel.textContent = `Synced (${total})`;
          syncBtn.title = `Live synced with github.com/avescheong (${total} repos)`;
          resetTimer = setTimeout(() => {
            syncBtn.classList.remove('is-synced');
            syncLabel.textContent = 'Sync';
            resetTimer = null;
          }, 2600);
        } else {
          syncLabel.textContent = 'Retry Sync';
          resetTimer = setTimeout(() => {
            syncLabel.textContent = 'Sync';
            resetTimer = null;
          }, 2600);
        }
      });
    }

    store.subscribe((state) => {
      renderTooltips(state);
      renderSyncButton(state);
    });

    const initialState = store.getState();
    renderTooltips(initialState);
    renderSyncButton(initialState);
  }
};
