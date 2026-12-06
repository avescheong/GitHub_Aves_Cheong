// ============================================================================
// MODULE: LIVE LAYER-2 CROSS-APP SWITCHER MODAL (Ctrl+K)
// Subscribed to ecosystemStore so newly discovered GitHub repos & live URLs
// appear immediately in instant search.
// ============================================================================

import { CONTACT_EMAIL, GITHUB_REPOS_URL } from '../registry.js?v=a6f70f37';
import { escapeHtml, sanitizeUrl } from '../github-sync.js?v=a6f70f37';

export const switcherModule = {
  id: 'switcher',
  mount(ctx) {
    const { store } = ctx;

    const switcherFab = document.getElementById('switcherFab');
    const switcherModal = document.getElementById('switcherModal');
    const switcherInput = document.getElementById('switcherInput');
    const switcherClose = document.getElementById('switcherClose');
    const switcherBody = document.getElementById('switcherBody');

    if (!switcherFab || !switcherModal || !switcherInput || !switcherBody) return;

    function renderSwitcherList(query = '') {
      const state = store.getState();
      const { registry, counts } = state;
      const q = query.trim().toLowerCase();
      const liveApps = registry.repos.filter((r) => Boolean(r.liveUrl));
      const contactEmail = registry.contactEmail || CONTACT_EMAIL;
      const anchors = [
        { name: `GitHub Profile (All ${counts.total} Repos)`, sub: 'github.com/avescheong', url: GITHUB_REPOS_URL, dest: 'GitHub ↗' },
        { name: `Email · ${contactEmail}`, sub: 'Direct contact with Cheong Hon Loong', mailto: `mailto:${contactEmail}`, dest: 'Email ✉' },
        { name: 'TGL Environmental Sdn. Bhd.', sub: 'Environmental practice anchor', url: 'https://tglenvironment.com/', dest: 'Visit ↗' },
        { name: 'ORCID 0000-0002-2785-7384', sub: 'Research & publication record', url: 'https://orcid.org/0000-0002-2785-7384', dest: 'ORCID ↗' },
        { name: 'Google Drive Workspace', sub: 'GitHub_Landing_Page folder', url: registry.driveWorkspace, dest: 'Drive ↗' }
      ];

      const match = (str) => !q || String(str || '').toLowerCase().includes(q);
      const fLive = liveApps.filter((r) => match(`${r.name} ${r.role} ${r.liveLabel}`));
      const fOther = registry.repos.filter((r) => !r.liveUrl && match(`${r.name} ${r.role} ${r.language}`));
      const fAnchors = anchors.filter((a) => match(`${a.name} ${a.sub}`));

      let html = '';
      if (fLive.length) {
        html += `<div class="switcher-group-label">Live Web Deployments (${fLive.length})</div>`;
        html += fLive.map((r) => `
          <a class="switcher-row" href="${escapeHtml(sanitizeUrl(r.liveUrl))}" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="switcher-row-name">${escapeHtml(r.name)}</div>
              <div class="switcher-row-sub">${escapeHtml(r.role)}</div>
            </div>
            <span class="switcher-row-dest">${escapeHtml(r.liveLabel)} ↗</span>
          </a>
        `).join('');
      }
      if (fAnchors.length) {
        html += `<div class="switcher-group-label">Profile, Contact &amp; Real-World Anchors</div>`;
        html += fAnchors.map((a) => {
          const href = a.mailto ? a.mailto : sanitizeUrl(a.url);
          const targetAttrs = a.mailto ? '' : ' target="_blank" rel="noopener noreferrer"';
          return `
            <a class="switcher-row" href="${escapeHtml(href)}"${targetAttrs}>
              <div>
                <div class="switcher-row-name">${escapeHtml(a.name)}</div>
                <div class="switcher-row-sub">${escapeHtml(a.sub)}</div>
              </div>
              <span class="switcher-row-dest">${escapeHtml(a.dest)}</span>
            </a>
          `;
        }).join('');
      }
      if (fOther.length) {
        html += `<div class="switcher-group-label">GitHub Repositories (${fOther.length})</div>`;
        html += fOther.map((r) => `
          <a class="switcher-row" href="${escapeHtml(sanitizeUrl(r.github))}" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="switcher-row-name">${escapeHtml(r.name)}</div>
              <div class="switcher-row-sub">${escapeHtml(r.language)} · ${escapeHtml(r.status)}${r.isNewFromGitHub ? ' · Auto-Synced' : ''}</div>
            </div>
            <span class="switcher-row-dest">GitHub ↗</span>
          </a>
        `).join('');
      }
      if (!html) {
        html = `<div style="padding:24px;text-align:center;color:var(--ink-muted);font-size:13.5px">No matching apps or repositories found.</div>`;
      }
      switcherBody.innerHTML = html;
    }

    function openSwitcher() {
      switcherModal.classList.add('is-open');
      switcherInput.value = '';
      renderSwitcherList('');
      setTimeout(() => switcherInput.focus(), 20);
    }

    function closeSwitcher() {
      switcherModal.classList.remove('is-open');
    }

    switcherFab.addEventListener('click', openSwitcher);
    if (switcherClose) switcherClose.addEventListener('click', closeSwitcher);
    switcherModal.addEventListener('click', (e) => {
      if (e.target === switcherModal) closeSwitcher();
    });
    switcherInput.addEventListener('input', (e) => renderSwitcherList(e.target.value));
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (switcherModal.classList.contains('is-open')) closeSwitcher();
        else openSwitcher();
      } else if (e.key === 'Escape' && switcherModal.classList.contains('is-open')) {
        closeSwitcher();
      }
    });

    store.subscribe((state, eventType) => {
      if (eventType === 'registry' && switcherModal.classList.contains('is-open')) {
        renderSwitcherList(switcherInput.value);
      }
    });
  }
};
