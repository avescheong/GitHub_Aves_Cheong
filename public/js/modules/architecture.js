// ============================================================================
// MODULE: 3-LAYER UNIFICATION WORKBENCH + PHASE-2 DEPLOY SIMULATOR
// Subscribed to ecosystemStore so live GitHub sync updates repo totals,
// promoted live apps, and generated netlify.toml / hub-switcher.js / JSON.
// ============================================================================

import { BASE_ROUTES, PHASE2_APPS } from '../registry.js';
import { escapeHtml, extractHostLabel, sanitizeUrl } from '../github-sync.js';

function highlightLine(rawLine) {
  const esc = escapeHtml(rawLine);
  const tokenRe = /(&lt;!--[\s\S]*?--&gt;|\/\*[\s\S]*?\*\/|^\s*#[^\n]*|#[^\n]*$)|(&quot;[^&quot;\n]*&quot;)(\s*:)|(&quot;[^&quot;\n]*&quot;)|\b(301|302|\d+)\b/g;
  return esc.replace(tokenRe, (m, com, key, colon, str, num) => {
    if (com) return `<span class="tok-com">${com}</span>`;
    if (key) return `<span class="tok-key">${key}</span>${colon}`;
    if (str) return `<span class="tok-str">${str}</span>`;
    if (num) return `<span class="tok-num">${num}</span>`;
    return m;
  });
}

export const architectureModule = {
  id: 'architecture',
  mount(ctx) {
    const { store } = ctx;

    const artifactCode = document.getElementById('artifactCode');
    const archStage = document.getElementById('archStage');
    const simChips = document.getElementById('simChips');
    const simCountLabel = document.getElementById('simCountLabel');
    const simToggleAllBtn = document.getElementById('simToggleAllBtn');
    const copyArtifactBtn = document.getElementById('copyArtifactBtn');
    const downloadArtifactBtn = document.getElementById('downloadArtifactBtn');
    const layer1Metric = document.getElementById('layer1Metric');
    const layer2Metric = document.getElementById('layer2Metric');
    const layer3Metric = document.getElementById('layer3Metric');
    const phase2Card = document.getElementById('phase2Card');
    const phase2Meta = document.getElementById('phase2Meta');

    if (!artifactCode || !archStage) return;

    const simulatedPhase2 = new Set();
    let currentArtifact = 'netlify';
    let activeRoutePath = '/kai';
    let activeMiniSiteId = 'kai-adventures';

    function getLiveBaseSites(state) {
      const baseIds = new Set(BASE_ROUTES.map((r) => r.id));
      const baseLive = BASE_ROUTES.slice(0, 4);
      // Automatically append any newly promoted live repo discovered via GitHub sync
      const extraLive = state.registry.repos
        .filter((r) => Boolean(r.liveUrl) && !baseIds.has(r.id))
        .map((r) => ({
          id: r.id,
          path: `/${r.id}`,
          label: r.short,
          repo: r.name,
          url: r.liveUrl,
          host: extractHostLabel(r.liveUrl) || r.liveLabel,
          github: r.github,
          role: r.role,
          status: 301,
          live: true
        }));
      return [...baseLive, ...extraLive];
    }

    function getAvailableSimApps(state) {
      const liveIds = new Set(state.registry.repos.filter((r) => Boolean(r.liveUrl)).map((r) => r.id));
      return PHASE2_APPS.filter((a) => !liveIds.has(a.id));
    }

    function getActiveSimApps(state) {
      return getAvailableSimApps(state).filter((a) => simulatedPhase2.has(a.id));
    }

    function getActiveRoutes(state) {
      const liveSites = getLiveBaseSites(state);
      const simRoutes = getActiveSimApps(state).map((a) => ({
        ...a,
        status: 301,
        live: false,
        simulated: true
      }));
      const githubAnchor = {
        ...BASE_ROUTES[4],
        label: `All ${state.counts.total} Repos`
      };
      return [...liveSites, ...simRoutes, githubAnchor];
    }

    function getActiveSwitcherSites(state) {
      const liveSites = getLiveBaseSites(state);
      const simSites = getActiveSimApps(state).map((a) => ({ ...a, simulated: true }));
      return [...liveSites, ...simSites];
    }

    function buildArtifactContent(key, state) {
      const simApps = getActiveSimApps(state);
      const routes = getActiveRoutes(state);
      const { registry, counts } = state;

      if (key === 'netlify') {
        const blocks = routes.map((r) => {
          const simTag = r.simulated ? '  # Phase-2 simulated deploy' : '';
          return `[[redirects]]${simTag}\n  from = "${r.path}"\n  to = "${r.url}"\n  status = ${r.status}`;
        });
        return `# Layer 1 — Pretty Ecosystem Redirects (netlify.toml)\n# Active routes: ${routes.length} (${simApps.length} Phase-2 simulated)\n\n${blocks.join('\n\n')}`;
      }

      if (key === 'switcher') {
        const sites = getActiveSwitcherSites(state);
        const lines = sites.map((s) => `   - ${s.label} (${s.host})${s.simulated ? ' [Phase 2]' : ''}`).join('\n');
        return `<!-- Layer 2 — Embed in any live Netlify app -->\n<script src="https://avescheong.github.io/hub-switcher.js" defer></script>\n\n/* hub-switcher.js reads ecosystem-registry.json and mounts\n   a 1-click AvEsLution bar connecting ${sites.length} live web apps:\n${lines}\n   - All ${counts.total} GitHub Repositories (github.com/avescheong) */`;
      }

      const liveApps = [
        ...registry.repos.filter((r) => Boolean(r.liveUrl)).map((r) => ({
          repo: r.name,
          url: r.liveUrl,
          phase: r.isNewFromGitHub ? 'Live · GitHub Auto-Synced' : 'Phase 1 · Live'
        })),
        ...simApps.map((a) => ({
          repo: a.repo,
          url: a.url,
          phase: 'Phase 2 · Simulated'
        }))
      ];

      return JSON.stringify({
        owner: registry.owner,
        githubSource: `https://api.github.com/users/${registry.githubUsername || 'avescheong'}/repos`,
        auditDate: registry.auditDate,
        totalRepositories: counts.total,
        liveAppCount: liveApps.length,
        liveApps,
        governedBy: 'Agent_Continuity_Steward'
      }, null, 2);
    }

    function renderArtifactCode(state) {
      const raw = buildArtifactContent(currentArtifact, state);
      const activeSims = getActiveSimApps(state);
      const simMarkers = activeSims.map((a) => a.path).concat(activeSims.map((a) => a.host), ['Phase 2']);
      const lines = raw.split('\n');
      artifactCode.innerHTML = lines.map((line, i) => {
        const isAdded = activeSims.length > 0 && simMarkers.some((m) => line.includes(m));
        return `<span class="code-line${isAdded ? ' is-added' : ''}"><span class="code-ln">${i + 1}</span>${highlightLine(line)}</span>`;
      }).join('');
    }

    function renderArchStage(state) {
      const routes = getActiveRoutes(state);
      const sites = getActiveSwitcherSites(state);
      const simCount = getActiveSimApps(state).length;
      const liveTotal = state.counts.live + simCount;

      if (!routes.some((r) => r.path === activeRoutePath)) {
        activeRoutePath = '/kai';
      }
      if (!sites.some((s) => s.id === activeMiniSiteId)) {
        activeMiniSiteId = 'kai-adventures';
      }

      if (currentArtifact === 'netlify') {
        const currentRoute = routes.find((r) => r.path === activeRoutePath) || routes[0];
        const launchUrl = sanitizeUrl(currentRoute.simulated ? currentRoute.github : currentRoute.url);
        const launchLabel = currentRoute.simulated ? 'Inspect Repo on GitHub ↗' : 'Test Live Redirect ↗';
        archStage.innerHTML = `
          <div class="stage-header">
            <span class="stage-label">Layer 1 · Interactive Redirect Router</span>
            <span class="stage-count">${routes.length} active routes</span>
          </div>
          <div class="router-routes">
            ${routes.map((r) => `
              <button class="route-btn${r.path === currentRoute.path ? ' is-active' : ''}${r.simulated ? ' is-sim' : ''}" type="button" data-route="${escapeHtml(r.path)}">${escapeHtml(r.path)}</button>
            `).join('')}
          </div>
          <div class="router-trace">
            <div class="router-hop">
              <span class="router-from">https://avescheong.github.io<strong>${escapeHtml(currentRoute.path)}</strong></span>
              <span class="router-status">HTTP ${currentRoute.status}${currentRoute.simulated ? ' · Phase 2 Preview' : ''}</span>
            </div>
            <div class="router-dest-row">
              <span class="router-dest">→ ${escapeHtml(currentRoute.url)}</span>
              <a class="router-launch" href="${escapeHtml(launchUrl)}" target="_blank" rel="noopener noreferrer">${launchLabel}</a>
            </div>
          </div>
        `;
        archStage.querySelectorAll('[data-route]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeRoutePath = btn.dataset.route;
            renderArchStage(store.getState());
          });
        });
        return;
      }

      if (currentArtifact === 'switcher') {
        const currentSite = sites.find((s) => s.id === activeMiniSiteId) || sites[0];
        const openHref = sanitizeUrl(currentSite.simulated ? currentSite.github : currentSite.url);
        const openLabel = currentSite.simulated ? 'View Repo ↗' : 'Launch Live ↗';
        archStage.innerHTML = `
          <div class="stage-header">
            <span class="stage-label">Layer 2 · Live Embedded Switcher Preview</span>
            <span class="stage-count">${sites.length} connected apps</span>
          </div>
          <div class="mini-browser">
            <div class="mini-chrome">
              <span class="mini-url">https://${escapeHtml(currentSite.host)}/</span>
              <span>hub-switcher.js mounted</span>
            </div>
            <div class="mini-body">
              <div class="mini-app-info">
                <div>
                  <div class="mini-app-title">${escapeHtml(currentSite.repo)}</div>
                  <div class="mini-app-role">${escapeHtml(currentSite.role)}</div>
                </div>
                <a class="router-launch" href="${escapeHtml(openHref)}" target="_blank" rel="noopener noreferrer">${openLabel}</a>
              </div>
              <div class="mini-switcher-bar" role="group" aria-label="Simulated cross-app switcher bar">
                <span class="mini-switcher-brand">
                  <img src="/assets/aistudio/aveslution-logo-cobalt_dd8bafcc.svg" alt="" width="16" height="16" referrerpolicy="no-referrer">
                  avescheong
                </span>
                ${sites.map((s) => `
                  <button class="mini-app-pill${s.id === currentSite.id ? ' is-current' : ''}${s.simulated ? ' is-sim' : ''}" type="button" data-mini-site="${escapeHtml(s.id)}">${escapeHtml(s.label)}</button>
                `).join('')}
              </div>
            </div>
          </div>
        `;
        archStage.querySelectorAll('[data-mini-site]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeMiniSiteId = btn.dataset.miniSite;
            renderArchStage(store.getState());
          });
        });
        return;
      }

      archStage.innerHTML = `
        <div class="stage-header">
          <span class="stage-label">Layer 3 · Steward Single-Source Sync</span>
          <span class="stage-count">${liveTotal} / ${state.counts.total} live · ${simCount} simulated</span>
        </div>
        <div class="steward-flow">
          <div class="steward-source">
            <code>ecosystem-registry.json</code>
            <span>Governed by Agent_Continuity_Steward + live GitHub API tracking. Updating 1 repo broadcasts to all three surfaces.</span>
          </div>
          <div class="steward-arrow" aria-hidden="true">→</div>
          <div class="steward-targets">
            <div class="steward-target"><span>Master Hub (index.html)</span><strong>${liveTotal} live cards</strong></div>
            <div class="steward-target"><span>Switcher (hub-switcher.js)</span><strong>${sites.length} live sites</strong></div>
            <div class="steward-target"><span>Pretty Redirects (netlify.toml)</span><strong>${routes.length} routes</strong></div>
          </div>
        </div>
      `;
    }

    function renderSimControls(state) {
      const available = getAvailableSimApps(state);
      const activeSims = getActiveSimApps(state);
      const count = activeSims.length;
      const routes = getActiveRoutes(state);
      const sites = getActiveSwitcherSites(state);

      if (simCountLabel) simCountLabel.textContent = `${count} / ${available.length} added`;
      if (simToggleAllBtn) {
        simToggleAllBtn.textContent = count === available.length && available.length > 0
          ? `Reset to live ${state.counts.live}`
          : `Simulate all ${available.length}`;
      }

      if (layer1Metric) layer1Metric.textContent = `${routes.length} routes`;
      if (layer2Metric) layer2Metric.textContent = `${sites.length} live sites`;
      if (layer3Metric) layer3Metric.textContent = `${state.counts.live + count} / ${state.counts.total} live`;

      if (phase2Card && phase2Meta) {
        phase2Card.classList.toggle('is-synced', count > 0);
        phase2Meta.textContent = count > 0
          ? `Phase 2 · ${count} of ${available.length} tools simulated in workbench`
          : 'Phase 2 · AvEsLution & Classroom Deploys';
      }

      if (simChips) {
        simChips.innerHTML = available.map((app) => {
          const active = simulatedPhase2.has(app.id);
          return `
            <button class="sim-chip${active ? ' is-deployed' : ''}" type="button" data-sim-id="${escapeHtml(app.id)}" aria-pressed="${active ? 'true' : 'false'}">
              <span class="sim-chip-mark">${active ? '✓' : '+'}</span>
              <span>${escapeHtml(app.label)}</span>
            </button>
          `;
        }).join('');

        simChips.querySelectorAll('[data-sim-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.simId;
            const app = available.find((a) => a.id === id);
            if (simulatedPhase2.has(id)) {
              simulatedPhase2.delete(id);
            } else {
              simulatedPhase2.add(id);
              if (app) {
                activeRoutePath = app.path;
                activeMiniSiteId = app.id;
              }
            }
            renderWorkbench();
          });
        });
      }
    }

    function renderWorkbench() {
      const state = store.getState();
      renderSimControls(state);
      renderArchStage(state);
      renderArtifactCode(state);
    }

    function setArtifact(key) {
      currentArtifact = key;
      document.querySelectorAll('[data-artifact]').forEach((el) => {
        const active = el.dataset.artifact === key;
        el.classList.toggle('is-active', active);
        if (el.getAttribute('role') === 'tab') {
          el.setAttribute('aria-selected', active ? 'true' : 'false');
        }
      });
      const state = store.getState();
      renderArchStage(state);
      renderArtifactCode(state);
    }

    document.querySelectorAll('[data-artifact]').forEach((el) => {
      el.addEventListener('click', () => setArtifact(el.dataset.artifact));
    });

    if (simToggleAllBtn) {
      simToggleAllBtn.addEventListener('click', () => {
        const available = getAvailableSimApps(store.getState());
        if (simulatedPhase2.size === available.length) {
          simulatedPhase2.clear();
          activeRoutePath = '/kai';
          activeMiniSiteId = 'kai-adventures';
        } else {
          available.forEach((a) => simulatedPhase2.add(a.id));
          if (available[0]) {
            activeRoutePath = available[0].path;
            activeMiniSiteId = available[0].id;
          }
        }
        renderWorkbench();
      });
    }

    if (copyArtifactBtn) {
      copyArtifactBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(buildArtifactContent(currentArtifact, store.getState()));
          copyArtifactBtn.textContent = 'Copied!';
        } catch {
          copyArtifactBtn.textContent = 'Selected';
        }
        setTimeout(() => {
          copyArtifactBtn.textContent = 'Copy';
        }, 1600);
      });
    }

    if (downloadArtifactBtn) {
      downloadArtifactBtn.addEventListener('click', () => {
        const names = {
          netlify: 'netlify.toml',
          switcher: 'hub-switcher.html',
          registry: 'ecosystem-registry.json'
        };
        const content = buildArtifactContent(currentArtifact, store.getState());
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = names[currentArtifact] || 'artifact.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        downloadArtifactBtn.textContent = 'Saved!';
        setTimeout(() => {
          downloadArtifactBtn.textContent = 'Download';
        }, 1600);
      });
    }

    store.subscribe((state, eventType) => {
      if (eventType === 'registry') renderWorkbench();
    });

    renderSimControls(store.getState());
    setArtifact('netlify');
  }
};
