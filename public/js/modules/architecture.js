// ============================================================================
// MODULE: 3-LAYER UNIFICATION WORKBENCH + FULL-WIDTH 3D ELEMENTAL COSMOS STAGE
// Tier 1 (#archStage): Full-width widescreen 3D Elemental Cosmos with direct
//   Pillar Quick-Warp chips, zero-reload fullscreen theater modal, and toggle
//   to widescreen Layer Spec Preview.
// Tier 2 (.arch-lower-grid): 4 control cards (Layer 1-3 + Phase-2 Simulator)
//   aligned level beside the Live Spec Ribbon + Line-Numbered Code Console.
// ============================================================================

import { BASE_ROUTES, PHASE2_APPS } from '../registry.js';
import { escapeHtml, extractHostLabel, sanitizeUrl } from '../github-sync.js';

const COSMOS_SRC = '/assets/aistudio/avescheong_unified_3d_elemental_cosmos_live_github_sync_5efd3c32.html';

const PILLAR_WARP_TARGETS = [
  { key: 'overview', label: 'All 4 Cores', color: '#67e8f9', match: null },
  { key: 'kai', label: 'Hero Kai', color: '#10b981', match: 'Hero Kai' },
  { key: 'aves', label: 'AvEsLution', color: '#f59e0b', match: 'AvEsLution' },
  { key: 'ai', label: 'AI Continuity', color: '#a78bfa', match: 'AI Governance' },
  { key: 'comm', label: 'Community', color: '#38bdf8', match: 'Community' }
];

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
    const { store, lenis } = ctx;

    const artifactCode = document.getElementById('artifactCode');
    const archStage = document.getElementById('archStage');
    const archLiveRibbon = document.getElementById('archLiveRibbon');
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

    const cosmosModal = document.getElementById('cosmosModal');
    const cosmosModalStage = document.getElementById('cosmosModalStage');
    const cosmosModalClose = document.getElementById('cosmosModalClose');

    if (!artifactCode || !archStage) return;

    const simulatedPhase2 = new Set();
    let currentArtifact = 'netlify';
    let stageMode = 'cosmos'; // 'cosmos' | 'layer'
    let activeWarpKey = 'overview';
    let activeRoutePath = '/kai';
    let activeMiniSiteId = 'kai-adventures';
    let cosmosLoaded = false;
    let cosmosExpanded = false;

    // Build persistent full-width two-pane stage inside #archStage
    archStage.innerHTML = `
      <div class="stage-topbar">
        <div class="stage-mode-tabs" role="tablist" aria-label="Workbench stage view">
          <button class="stage-mode-btn is-active" id="stageModeCosmos" role="tab" aria-selected="true" type="button" data-stage-mode="cosmos">
            <span class="stage-mode-dot" aria-hidden="true"></span>
            3D Elemental Cosmos
          </button>
          <button class="stage-mode-btn" id="stageModeLayer" role="tab" aria-selected="false" type="button" data-stage-mode="layer">
            Layer Spec Preview
          </button>
        </div>

        <div class="stage-warp-bar" id="cosmosWarpBar" role="group" aria-label="Warp 3D camera to ecosystem pillar">
          ${PILLAR_WARP_TARGETS.map((p) => `
            <button class="stage-warp-chip${p.key === 'overview' ? ' is-active' : ''}" type="button" data-warp-key="${p.key}">
              <span class="warp-dot" style="background:${p.color}" aria-hidden="true"></span>
              <span>${p.label}</span>
            </button>
          `).join('')}
        </div>

        <div class="stage-topbar-actions" id="cosmosActions">
          <button class="stage-action-btn" id="cosmosExpandBtn" type="button" aria-label="Expand 3D Elemental Cosmos to fullscreen">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>
            <span>Fullscreen</span>
          </button>
          <a class="stage-action-btn" href="${COSMOS_SRC}" target="_blank" rel="noopener noreferrer" aria-label="Open 3D Elemental Cosmos in new tab">
            <span>New Tab ↗</span>
          </a>
        </div>
      </div>

      <div class="cosmos-pane" id="cosmosPane">
        <div class="cosmos-viewport" id="cosmosViewport">
          <div class="cosmos-placeholder" id="cosmosPlaceholder">
            <div class="cosmos-placeholder-orb" aria-hidden="true"></div>
            <div class="cosmos-placeholder-title">avescheong · Unified 3D Elemental Cosmos</div>
            <p class="cosmos-placeholder-sub">Full-widescreen 4-pillar WebGL nebula with live GitHub repository sync, orbital cores, and mission compass.</p>
            <button class="cosmos-launch-btn" id="cosmosLaunchBtn" type="button">Launch Interactive 3D Cosmos</button>
          </div>
        </div>
        <div class="cosmos-caption">
          <span>Drag 360° to orbit · Scroll to zoom · Click any elemental core or floating 3D repo card</span>
          <span class="cosmos-caption-badge" id="cosmosRepoBadge">4 Pillars · Live GitHub Sync</span>
        </div>
      </div>

      <div class="layer-pane is-hidden" id="layerPane"></div>
    `;

    const stageModeCosmosBtn = document.getElementById('stageModeCosmos');
    const stageModeLayerBtn = document.getElementById('stageModeLayer');
    const cosmosWarpBar = document.getElementById('cosmosWarpBar');
    const cosmosActions = document.getElementById('cosmosActions');
    const cosmosPane = document.getElementById('cosmosPane');
    const cosmosViewport = document.getElementById('cosmosViewport');
    const cosmosPlaceholder = document.getElementById('cosmosPlaceholder');
    const cosmosLaunchBtn = document.getElementById('cosmosLaunchBtn');
    const cosmosExpandBtn = document.getElementById('cosmosExpandBtn');
    const cosmosRepoBadge = document.getElementById('cosmosRepoBadge');
    const layerPane = document.getElementById('layerPane');

    let cosmosIframe = null;

    function syncCosmosEmbedMode() {
      if (!cosmosIframe) return;
      try {
        const doc = cosmosIframe.contentDocument;
        if (!doc || !doc.head || !doc.body) return;
        if (!doc.getElementById('hubWidescreenEmbedStyle')) {
          const style = doc.createElement('style');
          style.id = 'hubWidescreenEmbedStyle';
          style.textContent = `
            /* Widescreen inline mode: remove duplicate nav/hint/telemetry clutter so all 4
               elemental worlds, single-line pathway bar, Mission Compass, and Pillar Dock shine cleanly */
            body.hub-widescreen-embed .brand-pill,
            body.hub-widescreen-embed .orbit-hint,
            body.hub-widescreen-embed #explore-hint,
            body.hub-widescreen-embed .health-pill,
            body.hub-widescreen-embed #btn-gh-sync,
            body.hub-widescreen-embed #btn-chime,
            body.hub-widescreen-embed #btn-calm,
            body.hub-widescreen-embed .top-actions a {
              display: none !important;
            }
            body.hub-widescreen-embed .top-hud {
              padding: 12px 16px !important;
              justify-content: flex-end !important;
            }
            body.hub-widescreen-embed .top-actions {
              gap: 6px !important;
            }
            body.hub-widescreen-embed .top-actions .hud-btn {
              font-size: 11px !important;
              padding: 6px 11px !important;
            }
            body.hub-widescreen-embed [aria-label="3D Ecosystem Pathway Constellations"] {
              top: 12px !important;
              left: 16px !important;
              transform: none !important;
              flex-wrap: nowrap !important;
              white-space: nowrap !important;
              gap: 4px !important;
              padding: 4px 6px !important;
            }
            body.hub-widescreen-embed [aria-label="3D Ecosystem Pathway Constellations"] button {
              font-size: 11px !important;
              padding: 5px 10px !important;
              white-space: nowrap !important;
            }
            body.hub-widescreen-embed #mission-compass {
              bottom: 66px !important;
              left: 16px !important;
              max-width: 248px !important;
              padding: 12px 13px !important;
            }
            body.hub-widescreen-embed .bottom-dock {
              padding: 0 16px 12px !important;
              justify-content: center !important;
              gap: 10px !important;
            }
            body.hub-widescreen-embed #pillar-dock .pillar-chip {
              font-size: 11px !important;
              padding: 5px 10px !important;
              white-space: nowrap !important;
            }
            /* Compact mobile inline embed: hide overlapping internal HUD chrome since parent stage topbar provides Pillar Warp + Fullscreen */
            @media (max-width: 760px) {
              body.hub-widescreen-embed .top-hud,
              body.hub-widescreen-embed #mission-compass,
              body.hub-widescreen-embed .bottom-dock,
              body.hub-widescreen-embed [aria-label="3D Ecosystem Pathway Constellations"] {
                display: none !important;
              }
              body.hub-widescreen-embed #focus-banner {
                top: 10px !important;
                left: 10px !important;
                right: 10px !important;
                transform: none !important;
                width: auto !important;
                padding: 8px 12px !important;
              }
            }
          `;
          doc.head.appendChild(style);
        }
        doc.body.classList.toggle('hub-widescreen-embed', !cosmosExpanded);
        cosmosIframe.contentWindow?.dispatchEvent(new Event('resize'));
      } catch {
        // Ignore if cross-origin
      }
    }

    function warpCosmosToPillar(warpKey) {
      activeWarpKey = warpKey;
      cosmosWarpBar?.querySelectorAll('[data-warp-key]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.warpKey === warpKey);
      });
      if (stageMode !== 'cosmos') {
        setStageMode('cosmos');
      }
      mountCosmosIframe();
      if (!cosmosIframe) return;

      const target = PILLAR_WARP_TARGETS.find((p) => p.key === warpKey);
      try {
        const doc = cosmosIframe.contentDocument;
        if (!doc) return;
        if (!target || !target.match) {
          doc.getElementById('btn-reset-view')?.click();
          return;
        }
        const chips = Array.from(doc.querySelectorAll('#pillar-dock .pillar-chip, #pillar-dock button'));
        const matchedChip = chips.find((el) => (el.textContent || '').toLowerCase().includes(target.match.toLowerCase()));
        if (matchedChip) {
          matchedChip.click();
        }
      } catch {
        // Ignore if iframe not yet ready
      }
    }

    cosmosWarpBar?.querySelectorAll('[data-warp-key]').forEach((btn) => {
      btn.addEventListener('click', () => warpCosmosToPillar(btn.dataset.warpKey));
    });

    function mountCosmosIframe() {
      if (cosmosLoaded || !cosmosViewport) return;
      cosmosLoaded = true;
      const iframe = document.createElement('iframe');
      iframe.className = 'cosmos-frame';
      iframe.src = COSMOS_SRC;
      iframe.title = 'avescheong Unified 3D Elemental Cosmos';
      iframe.loading = 'lazy';
      iframe.setAttribute('allow', 'accelerometer; autoplay; fullscreen');
      iframe.setAttribute('referrerpolicy', 'no-referrer');
      iframe.addEventListener('load', () => {
        syncCosmosEmbedMode();
        iframe.classList.add('is-ready');
        if (cosmosPlaceholder) cosmosPlaceholder.classList.add('is-hidden');
      });
      cosmosViewport.appendChild(iframe);
      cosmosIframe = iframe;
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const archSection = document.getElementById('architecture') || archStage;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            mountCosmosIframe();
            observer.disconnect();
          }
        },
        { rootMargin: '320px 0px' }
      );
      observer.observe(archSection);
    } else {
      mountCosmosIframe();
    }

    cosmosLaunchBtn?.addEventListener('click', () => mountCosmosIframe());

    function openCosmosModal() {
      if (!cosmosModal || !cosmosModalStage || cosmosExpanded) return;
      mountCosmosIframe();
      cosmosExpanded = true;
      if (cosmosIframe) {
        cosmosModalStage.appendChild(cosmosIframe);
      }
      cosmosModal.classList.add('is-open');
      syncCosmosEmbedMode();
      if (lenis) lenis.stop();
      cosmosModalClose?.focus();
    }

    function closeCosmosModal() {
      if (!cosmosModal || !cosmosExpanded) return;
      cosmosExpanded = false;
      cosmosModal.classList.remove('is-open');
      if (cosmosIframe && cosmosViewport) {
        cosmosViewport.appendChild(cosmosIframe);
      }
      syncCosmosEmbedMode();
      if (lenis) lenis.start();
      cosmosExpandBtn?.focus();
    }

    cosmosExpandBtn?.addEventListener('click', openCosmosModal);
    cosmosModalClose?.addEventListener('click', closeCosmosModal);
    cosmosModal?.addEventListener('click', (e) => {
      if (e.target === cosmosModal) closeCosmosModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && cosmosExpanded) {
        closeCosmosModal();
      }
    });

    function setStageMode(mode) {
      stageMode = mode === 'layer' ? 'layer' : 'cosmos';
      const isCosmos = stageMode === 'cosmos';
      archStage.classList.toggle('is-cosmos', isCosmos);
      cosmosPane?.classList.toggle('is-hidden', !isCosmos);
      layerPane?.classList.toggle('is-hidden', isCosmos);
      cosmosActions?.classList.toggle('is-hidden', !isCosmos);
      cosmosWarpBar?.classList.toggle('is-hidden', !isCosmos);

      if (stageModeCosmosBtn) {
        stageModeCosmosBtn.classList.toggle('is-active', isCosmos);
        stageModeCosmosBtn.setAttribute('aria-selected', isCosmos ? 'true' : 'false');
      }
      if (stageModeLayerBtn) {
        stageModeLayerBtn.classList.toggle('is-active', !isCosmos);
        stageModeLayerBtn.setAttribute('aria-selected', !isCosmos ? 'true' : 'false');
      }

      if (isCosmos) {
        mountCosmosIframe();
      } else {
        renderLayerPane(store.getState());
      }
    }

    stageModeCosmosBtn?.addEventListener('click', () => setStageMode('cosmos'));
    stageModeLayerBtn?.addEventListener('click', () => setStageMode('layer'));

    function getLiveBaseSites(state) {
      const baseIds = new Set(BASE_ROUTES.map((r) => r.id));
      const baseLive = BASE_ROUTES.slice(0, 4);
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

    function renderLiveRibbon(state) {
      if (!archLiveRibbon) return;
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
        archLiveRibbon.innerHTML = `
          <div class="ribbon-row">
            <span class="ribbon-tag">Layer 1 · Live Redirect Tester (${routes.length} routes)</span>
            <button class="ribbon-stage-btn" type="button" data-open-stage="true">Preview in Stage ↑</button>
          </div>
          <div class="ribbon-pills">
            ${routes.map((r) => `
              <button class="route-btn${r.path === currentRoute.path ? ' is-active' : ''}${r.simulated ? ' is-sim' : ''}" type="button" data-ribbon-route="${escapeHtml(r.path)}">${escapeHtml(r.path)}</button>
            `).join('')}
          </div>
          <div class="ribbon-trace">
            <span class="ribbon-dest">HTTP ${currentRoute.status} → ${escapeHtml(currentRoute.url)}</span>
            <a class="router-launch" href="${escapeHtml(launchUrl)}" target="_blank" rel="noopener noreferrer">${currentRoute.simulated ? 'Inspect Repo ↗' : 'Test Live ↗'}</a>
          </div>
        `;
        archLiveRibbon.querySelectorAll('[data-ribbon-route]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeRoutePath = btn.dataset.ribbonRoute;
            renderLiveRibbon(store.getState());
            if (stageMode === 'layer') renderLayerPane(store.getState());
          });
        });
      } else if (currentArtifact === 'switcher') {
        const currentSite = sites.find((s) => s.id === activeMiniSiteId) || sites[0];
        const openHref = sanitizeUrl(currentSite.simulated ? currentSite.github : currentSite.url);
        archLiveRibbon.innerHTML = `
          <div class="ribbon-row">
            <span class="ribbon-tag">Layer 2 · Live Cross-App Switcher (${sites.length} connected)</span>
            <button class="ribbon-stage-btn" type="button" data-open-stage="true">Preview in Stage ↑</button>
          </div>
          <div class="ribbon-pills">
            ${sites.map((s) => `
              <button class="mini-app-pill${s.id === currentSite.id ? ' is-current' : ''}${s.simulated ? ' is-sim' : ''}" type="button" data-ribbon-site="${escapeHtml(s.id)}">${escapeHtml(s.label)}</button>
            `).join('')}
          </div>
          <div class="ribbon-trace">
            <span class="ribbon-dest">https://${escapeHtml(currentSite.host)}/ · ${escapeHtml(currentSite.repo)}</span>
            <a class="router-launch" href="${escapeHtml(openHref)}" target="_blank" rel="noopener noreferrer">${currentSite.simulated ? 'View Repo ↗' : 'Launch ↗'}</a>
          </div>
        `;
        archLiveRibbon.querySelectorAll('[data-ribbon-site]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeMiniSiteId = btn.dataset.ribbonSite;
            renderLiveRibbon(store.getState());
            if (stageMode === 'layer') renderLayerPane(store.getState());
          });
        });
      } else {
        archLiveRibbon.innerHTML = `
          <div class="ribbon-row">
            <span class="ribbon-tag">Layer 3 · Steward Single-Source Broadcast</span>
            <button class="ribbon-stage-btn" type="button" data-open-stage="true">Preview in Stage ↑</button>
          </div>
          <div class="ribbon-metrics">
            <div class="ribbon-metric-card"><span>Master Hub</span><strong>${liveTotal} / ${state.counts.total} live</strong></div>
            <div class="ribbon-metric-card"><span>Switcher Bar</span><strong>${sites.length} live sites</strong></div>
            <div class="ribbon-metric-card"><span>Redirects</span><strong>${routes.length} routes</strong></div>
          </div>
        `;
      }

      archLiveRibbon.querySelector('[data-open-stage]')?.addEventListener('click', () => {
        setStageMode('layer');
        if (lenis) lenis.scrollTo('#archStage', { offset: -96, duration: 0.9 });
        else archStage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    function renderLayerPane(state) {
      if (!layerPane) return;
      const routes = getActiveRoutes(state);
      const sites = getActiveSwitcherSites(state);
      const simCount = getActiveSimApps(state).length;
      const liveTotal = state.counts.live + simCount;

      if (cosmosRepoBadge) {
        cosmosRepoBadge.textContent = `4 Pillars · ${state.counts.total} Repos Synced`;
      }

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
        layerPane.innerHTML = `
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
        layerPane.querySelectorAll('[data-route]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeRoutePath = btn.dataset.route;
            renderLayerPane(store.getState());
            renderLiveRibbon(store.getState());
          });
        });
        return;
      }

      if (currentArtifact === 'switcher') {
        const currentSite = sites.find((s) => s.id === activeMiniSiteId) || sites[0];
        const openHref = sanitizeUrl(currentSite.simulated ? currentSite.github : currentSite.url);
        const openLabel = currentSite.simulated ? 'View Repo ↗' : 'Launch Live ↗';
        layerPane.innerHTML = `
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
        layerPane.querySelectorAll('[data-mini-site]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeMiniSiteId = btn.dataset.miniSite;
            renderLayerPane(store.getState());
            renderLiveRibbon(store.getState());
          });
        });
        return;
      }

      layerPane.innerHTML = `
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
      renderLiveRibbon(state);
      renderLayerPane(state);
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
      renderLiveRibbon(state);
      renderLayerPane(state);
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
    setStageMode('cosmos');
  }
};
