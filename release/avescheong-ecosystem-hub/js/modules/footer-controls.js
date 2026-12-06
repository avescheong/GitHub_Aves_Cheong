// ============================================================================
// MODULE: FOOTER LIVE SYNC CONTROL + DYNAMIC LIVE LINKS & STATUS TOOLTIPS
// Wires the footer "Sync" button to live GitHub repository sync, keeps
// deployment status tooltips ('Live', 'Beta', 'Maintenance') synced with store,
// and automatically appends newly promoted live web apps from GitHub.
// ============================================================================

import { deriveDeploymentStatus, escapeHtml, sanitizeUrl } from '../github-sync.js?v=4c0f0031';

export const footerControlsModule = {
  id: 'footer-controls',
  mount(ctx) {
    const { store, syncGitHub } = ctx;

    const syncBtn = document.getElementById('footerSyncBtn');
    const syncLabel = document.getElementById('footerSyncLabel');
    const footerNav = document.querySelector('#footer .f-links');

    let resetTimer = null;

    function syncDynamicFooterLiveLinks(state) {
      if (!footerNav) return;
      footerNav.querySelectorAll('[data-dynamic-footer-link="true"]').forEach((el) => el.remove());

      const existingIds = new Set(
        Array.from(footerNav.querySelectorAll('a[data-repo-id]')).map((a) => a.dataset.repoId)
      );
      const existingHrefs = new Set(
        Array.from(footerNav.querySelectorAll('a[href]')).map((a) => sanitizeUrl(a.getAttribute('href') || ''))
      );
      const anchorBefore = footerNav.querySelector('a[data-link-name="TGL Environmental"]');

      const extraLiveRepos = [];
      state.registry.repos.forEach((r) => {
        if (r.id === 'ecosystem-hub') return;
        const href = sanitizeUrl(r.liveUrl);
        if (!href || existingIds.has(r.id) || existingHrefs.has(href)) return;
        existingHrefs.add(href);
        extraLiveRepos.push(r);
      });

      extraLiveRepos.slice(0, 8).forEach((repo) => {
        const href = sanitizeUrl(repo.liveUrl);
        if (!href) return;
        const displayName = String(repo.short || repo.name).replace(/^Stage\s+\d+\s*·\s*/i, '').trim();
        const derived = deriveDeploymentStatus(repo, { state: 'live', label: 'Live', detail: repo.liveLabel });
        const a = document.createElement('a');
        a.className = 'f-link-item';
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.dataset.repoId = repo.id;
        a.dataset.linkName = displayName;
        a.dataset.deployState = derived.state;
        a.dataset.defaultState = derived.state;
        a.dataset.defaultLabel = derived.label;
        a.dataset.defaultDetail = derived.detail;
        a.dataset.dynamicFooterLink = 'true';
        a.innerHTML = `
          ${escapeHtml(displayName)}
          <span class="f-link-tooltip" role="tooltip">
            <span class="f-tip-dot" aria-hidden="true"></span>
            <strong class="f-tip-state">${escapeHtml(derived.label)}</strong>
            <span class="f-tip-meta">${escapeHtml(derived.detail)}</span>
          </span>
        `;
        if (anchorBefore) footerNav.insertBefore(a, anchorBefore);
        else footerNav.appendChild(a);
      });
    }

    function renderTooltips(state) {
      if (!footerNav) return;
      const footerLinks = Array.from(footerNav.querySelectorAll('a[data-deploy-state]'));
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

        if (repo) {
          const cleanRepoUrl = sanitizeUrl(repo.liveUrl);
          if (cleanRepoUrl) {
            link.href = cleanRepoUrl;
          }
        }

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
        syncBtn.title = `Sync Hub & 3D Cosmos with github.com/avescheong (${counts.total} repos tracked)`;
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
          syncBtn.title = `Hub & 3D Cosmos live synced (${total} repos)`;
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

    store.subscribe((state, eventType) => {
      if (eventType === 'registry') {
        syncDynamicFooterLiveLinks(state);
      }
      renderTooltips(state);
      renderSyncButton(state);
    });

    const initialState = store.getState();
    syncDynamicFooterLiveLinks(initialState);
    renderTooltips(initialState);
    renderSyncButton(initialState);
  }
};
