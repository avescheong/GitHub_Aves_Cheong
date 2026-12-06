// ============================================================================
// MODULE: 3-LAYER UNIFICATION WORKBENCH + UNIFIED 3D ELEMENTAL COSMOS BRIDGE
// Tier 1 (#archStage): Full-width widescreen 3D Elemental Cosmos driven
//   directly by the Hub's central store (zero split-brain, zero duplicate repos,
//   dual-ring 3D orbital auto-scaling, Pillar Quick-Warp, Sync All, Fullscreen).
// Tier 2 (.arch-lower-grid): 4 control cards (Layer 1-3 + Phase-2 & Future
//   Expansion Simulator) aligned beside the Live Spec Ribbon + Code Console.
// ============================================================================

import { BASE_ROUTES, PHASE2_APPS } from '../registry.js?v=a6f70f37';
import {
  escapeHtml,
  extractHostLabel,
  sanitizeUrl,
  buildCosmosPayload
} from '../github-sync.js?v=a6f70f37';

const COSMOS_SRC = './assets/aistudio/avescheong_unified_3d_elemental_cosmos_live_github_sync_5efd3c32.html';

const PILLAR_WARP_TARGETS = [
  { key: 'overview', label: 'All 4 Cores', color: '#67e8f9', match: null, pillarId: null },
  { key: 'kai', label: 'Hero Kai', color: '#10b981', match: 'Hero Kai', pillarId: 'hero-kai' },
  { key: 'aves', label: 'AvEsLution', color: '#f59e0b', match: 'AvEsLution', pillarId: 'aveslution' },
  { key: 'ai', label: 'AI Continuity', color: '#a78bfa', match: 'AI Governance', pillarId: 'ai-os' },
  { key: 'comm', label: 'Community', color: '#38bdf8', match: 'Community', pillarId: 'community' }
];

function highlightLine(rawLine) {
  const tokenRe = /(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^\s*(?:\/\/|#)[^\n]*|\s+#[^\n]*)|("(?:[^"\\]|\\.)*")(\s*:)|("(?:[^"\\]|\\.)*")|\b(\d+)\b/g;
  let out = '';
  let lastIndex = 0;
  let m;
  while ((m = tokenRe.exec(rawLine)) !== null) {
    if (m.index > lastIndex) {
      out += escapeHtml(rawLine.slice(lastIndex, m.index));
    }
    if (m[1]) {
      out += `<span class="tok-com">${escapeHtml(m[1])}</span>`;
    } else if (m[2]) {
      out += `<span class="tok-key">${escapeHtml(m[2])}</span>${escapeHtml(m[3])}`;
    } else if (m[4]) {
      out += `<span class="tok-str">${escapeHtml(m[4])}</span>`;
    } else if (m[5]) {
      out += `<span class="tok-num">${escapeHtml(m[5])}</span>`;
    }
    lastIndex = tokenRe.lastIndex;
  }
  if (lastIndex < rawLine.length) {
    out += escapeHtml(rawLine.slice(lastIndex));
  }
  return out;
}

export const architectureModule = {
  id: 'architecture',
  mount(ctx) {
    const { store, lenis, syncGitHub, simulateFutureRepo, clearSimulatedRepos } = ctx;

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
    const phase2Title = phase2Card?.querySelector('h4');
    const phase2Desc = phase2Card?.querySelector('p');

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
    let cosmosReady = false;
    let isPushingToCosmos = false;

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
          <button class="stage-action-btn stage-sync-btn" id="cosmosSyncAllBtn" type="button" aria-label="Sync GitHub across Hub and 3D Cosmos">
            <span class="stage-sync-icon" aria-hidden="true">↻</span>
            <span>Sync All</span>
          </button>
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
            <p class="cosmos-placeholder-sub">Full-widescreen 4-pillar WebGL nebula synchronized directly with the Hub&rsquo;s live GitHub store.</p>
            <button class="cosmos-launch-btn" id="cosmosLaunchBtn" type="button">Launch Interactive 3D Cosmos</button>
          </div>
        </div>
        <div class="cosmos-caption">
          <span>Drag 360° to orbit · Scroll to zoom · Click any elemental core or floating 3D repo card</span>
          <span class="cosmos-caption-badge" id="cosmosRepoBadge">4 Pillars · Unified Hub Sync</span>
        </div>
      </div>

      <div class="layer-pane is-hidden" id="layerPane"></div>
    `;

    // Append Future Expansion Sandbox control bar inside .sim-deck
    const simDeck = document.querySelector('.sim-deck');
    if (simDeck && !document.getElementById('futureExpansionRow')) {
      const expansionRow = document.createElement('div');
      expansionRow.className = 'sim-expansion-row';
      expansionRow.id = 'futureExpansionRow';
      expansionRow.innerHTML = `
        <div class="sim-expansion-copy">
          <span class="sim-expansion-label">Future Expansion Sandbox</span>
          <span class="sim-expansion-hint" id="futureExpansionStatus">Auto-scales 2D Map, Atlas &amp; 3D Cosmos for new repos</span>
        </div>
        <div class="sim-expansion-actions">
          <button class="sim-future-btn" id="simAddFutureRepoBtn" type="button">+ Test Future Repo</button>
          <button class="sim-reset-future-btn is-hidden" id="simClearFutureBtn" type="button">Reset</button>
        </div>
      `;
      simDeck.appendChild(expansionRow);
    }

    const stageModeCosmosBtn = document.getElementById('stageModeCosmos');
    const stageModeLayerBtn = document.getElementById('stageModeLayer');
    const cosmosWarpBar = document.getElementById('cosmosWarpBar');
    const cosmosActions = document.getElementById('cosmosActions');
    const cosmosSyncAllBtn = document.getElementById('cosmosSyncAllBtn');
    const cosmosPane = document.getElementById('cosmosPane');
    const cosmosViewport = document.getElementById('cosmosViewport');
    const cosmosPlaceholder = document.getElementById('cosmosPlaceholder');
    const cosmosLaunchBtn = document.getElementById('cosmosLaunchBtn');
    const cosmosExpandBtn = document.getElementById('cosmosExpandBtn');
    const cosmosRepoBadge = document.getElementById('cosmosRepoBadge');
    const layerPane = document.getElementById('layerPane');
    const simAddFutureRepoBtn = document.getElementById('simAddFutureRepoBtn');
    const simClearFutureBtn = document.getElementById('simClearFutureBtn');
    const futureExpansionStatus = document.getElementById('futureExpansionStatus');

    let cosmosIframe = null;
    let cosmosEngineRef = null;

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

    /**
     * UNIFIED HUB -> 3D COSMOS SYNC BRIDGE
     * Replaces the Cosmos's standalone repo snapshot with the Hub's authoritative
     * live store so counts (`All N Repos (⌘K)`, `N REPOS COSMOS CORE`), pillar
     * totals, `AvEsLuTioN_Kinoframe` naming, live URLs, and newly added/simulated
     * repos are 100% identical across both 2D Hub and 3D Elemental Cosmos.
     */
    function syncHubStateToCosmos(state) {
      if (!cosmosIframe || !cosmosReady) return;
      try {
        const win = cosmosIframe.contentWindow;
        const doc = cosmosIframe.contentDocument;
        const app = win?.CosmosApp;
        if (!app || !app.DATA || !doc) return;

        const payload = buildCosmosPayload(state.registry);
        const validIds = new Set(payload.repositories.map((r) => r.id));

        isPushingToCosmos = true;

        // 1) Replace DATA.repositories atomically from Hub's authoritative list
        app.DATA.repositories.length = 0;
        payload.repositories.forEach((r) => app.DATA.repositories.push(r));

        // 2) Update pillar repoCount metadata
        if (Array.isArray(app.DATA.pillars)) {
          app.DATA.pillars.forEach((p) => {
            p.repoCount = payload.pillarCounts[p.id] ?? 0;
          });
        }

        // 3) Remove any stale/duplicate 3D moons (e.g. legacy Image_Effects_Animator or cleared simulations)
        const engine = cosmosEngineRef || app.engine;
        if (engine && Array.isArray(engine.pillars) && engine.moonById) {
          engine.pillars.forEach((entry) => {
            if (!Array.isArray(entry.moons)) return;
            for (let i = entry.moons.length - 1; i >= 0; i--) {
              const m = entry.moons[i];
              const mId = m?.repo?.id;
              if (!mId || !validIds.has(mId) || m?.repo?.pillar !== entry.pillar.id) {
                if (m.mesh) {
                  m.mesh.visible = false;
                  m.mesh.raycast = () => {};
                  m.mesh.userData = {};
                  if (m.mesh.parent) m.mesh.parent.remove(m.mesh);
                  m.mesh.geometry?.dispose?.();
                  m.mesh.material?.dispose?.();
                }
                if (m.tether) {
                  if (m.tether.parent) m.tether.parent.remove(m.tether);
                  m.tether.geometry?.dispose?.();
                  m.tether.material?.dispose?.();
                }
                m.cardTexObj?.texture?.dispose?.();
                if (mId && engine.moonById[mId] === m) {
                  delete engine.moonById[mId];
                }
                entry.moons.splice(i, 1);
              }
            }
          });

          // 4) Run engine.syncRepositories() to refresh textures, spawn new 3D repo cards, & update planet/core labels
          if (typeof engine.syncRepositories === 'function') {
            engine.syncRepositories();
          }

          // 5) Future-proof 3D spacing: if any pillar grows past 6 moons, stagger onto dual concentric rings
          engine.pillars.forEach((entry) => {
            if (!Array.isArray(entry.moons) || entry.moons.length === 0) return;
            const totalMoons = entry.moons.length;
            if (totalMoons <= 6) {
              entry.moons.forEach((m, idx) => {
                m.angleOffset = (idx / Math.max(1, totalMoons)) * Math.PI * 2;
                m.orbitRadius = 3.35 + (idx % 2) * 0.85;
                m.yAmp = 0.72 + (idx % 3) * 0.36;
              });
              return;
            }
            const innerCount = Math.ceil(totalMoons / 2);
            const outerCount = totalMoons - innerCount;
            entry.moons.forEach((m, idx) => {
              const isOuter = idx >= innerCount;
              const ringIdx = isOuter ? (idx - innerCount) : idx;
              const ringLen = isOuter ? outerCount : innerCount;
              m.angleOffset = (ringIdx / Math.max(1, ringLen)) * Math.PI * 2 + (isOuter ? 0.35 : 0);
              m.orbitRadius = isOuter ? (4.85 + (ringIdx % 2) * 0.55) : (3.15 + (ringIdx % 2) * 0.45);
              m.yAmp = isOuter ? (1.25 + (ringIdx % 3) * 0.32) : (0.68 + (ringIdx % 2) * 0.34);
            });
          });
        }

        // 6) Keep Cosmos HUD buttons & subtitles 100% locked to Hub counts
        const dirBtn = doc.getElementById('btn-directory');
        if (dirBtn) dirBtn.textContent = `All ${payload.total} Repos (⌘K)`;

        const sub = doc.getElementById('brand-repo-sub');
        if (sub) sub.textContent = `Cheong Hon Loong • Penang • ${payload.total} Public Repos`;

        const ghSyncBtn = doc.getElementById('btn-gh-sync');
        if (ghSyncBtn) {
          ghSyncBtn.textContent = state.sync.status === 'syncing' ? 'Syncing Hub…' : 'Hub Synced ✓';
          ghSyncBtn.classList.toggle('active', state.sync.status === 'live' || state.sync.status === 'cached');
        }

        // 7) Emit repos:synced so Cosmos's internal ⌘K Directory Modal & Pathway Constellations refresh too
        if (app.events && typeof app.events.emit === 'function') {
          app.events.emit('repos:synced', {
            total: payload.total,
            added: 0,
            updated: payload.total,
            fromHub: true
          });
        }
      } catch {
        // Ignore if iframe is cross-origin or still initializing
      } finally {
        isPushingToCosmos = false;
      }
    }

    function wireCosmosBridgeListeners() {
      if (!cosmosIframe) return;
      try {
        const win = cosmosIframe.contentWindow;
        const doc = cosmosIframe.contentDocument;
        const app = win?.CosmosApp;
        if (!app || win.__hubBridgeWired) return;
        win.__hubBridgeWired = true;

        // Register a tiny official Cosmos plugin module to capture the live Three.js engine reference
        if (typeof app.registerModule === 'function') {
          app.registerModule({
            id: 'hub-master-sync-bridge',
            name: 'Master Hub Live Sync Bridge',
            init(cosmosCtx) {
              if (cosmosCtx && cosmosCtx.engine) {
                cosmosEngineRef = cosmosCtx.engine;
                app.engine = cosmosCtx.engine;
              }
              syncHubStateToCosmos(store.getState());
            }
          });
        }

        // If the Cosmos's internal startup background fetch fires 650ms later,
        // immediately reconcile back to the Hub's authoritative registry so counts
        // and canonical names (e.g. AvEsLuTioN_Kinoframe) NEVER drift out of sync!
        if (app.events && typeof app.events.on === 'function') {
          app.events.on('repos:synced', (summary) => {
            if (isPushingToCosmos || summary?.fromHub) return;
            syncHubStateToCosmos(store.getState());
          });
          app.events.on('state:change', () => {
            const focusedId = app.state?.focusedPillarId || null;
            const matched = PILLAR_WARP_TARGETS.find((p) => p.pillarId === focusedId);
            if (matched) {
              activeWarpKey = matched.key;
              cosmosWarpBar?.querySelectorAll('[data-warp-key]').forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.warpKey === matched.key);
              });
            }
          });
        }

        // In fullscreen mode, route the Cosmos's own "Sync GitHub" button straight to the Hub's unified syncGitHub()
        const internalSyncBtn = doc?.getElementById('btn-gh-sync');
        if (internalSyncBtn && !internalSyncBtn.dataset.hubBound) {
          internalSyncBtn.dataset.hubBound = 'true';
          internalSyncBtn.addEventListener('click', (ev) => {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            syncGitHub({ force: true });
          }, true);
        }
      } catch {
        // Ignore cross-origin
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
      if (!cosmosIframe || !cosmosReady) return;

      const target = PILLAR_WARP_TARGETS.find((p) => p.key === warpKey);
      try {
        const win = cosmosIframe.contentWindow;
        const app = win?.CosmosApp;
        if (!target || !target.pillarId) {
          app?.events?.emit('camera:reset');
          return;
        }
        if (app?.events && app?.state?.focusedPillarId !== target.pillarId) {
          app.events.emit('pillar:focus', target.pillarId);
        }
      } catch {
        // Ignore if iframe not yet ready
      }
    }

    cosmosWarpBar?.querySelectorAll('[data-warp-key]').forEach((btn) => {
      btn.addEventListener('click', () => warpCosmosToPillar(btn.dataset.warpKey));
    });

    cosmosSyncAllBtn?.addEventListener('click', () => {
      syncGitHub({ force: true });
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
        cosmosReady = true;
        syncCosmosEmbedMode();
        wireCosmosBridgeListeners();
        syncHubStateToCosmos(store.getState());
        if (activeWarpKey !== 'overview') {
          warpCosmosToPillar(activeWarpKey);
        }
        // Re-assert Hub truth after the Cosmos's internal 650ms startup fetch settles
        setTimeout(() => {
          wireCosmosBridgeListeners();
          syncHubStateToCosmos(store.getState());
        }, 900);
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
      syncHubStateToCosmos(store.getState());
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
        if (document.getElementById('switcherModal')?.classList.contains('is-open')) return;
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
      const baseLive = BASE_ROUTES.filter((r) => !r.isAnchor).map((route) => {
        const liveRepo = state.nodeById?.[route.id];
        if (!liveRepo) return route;
        const url = sanitizeUrl(liveRepo.liveUrl) || route.url;
        return {
          ...route,
          repo: liveRepo.name || route.repo,
          url,
          host: extractHostLabel(url) || route.host,
          role: liveRepo.role || route.role
        };
      });
      const seenUrls = new Set(baseLive.map((s) => sanitizeUrl(s.url)));
      const seenPaths = new Set(BASE_ROUTES.map((r) => r.path));
      const extraLive = [];
      state.registry.repos.forEach((r) => {
        if (r.id === 'ecosystem-hub') return;
        const cleanUrl = sanitizeUrl(r.liveUrl);
        if (!cleanUrl || baseIds.has(r.id) || seenUrls.has(cleanUrl)) return;
        seenUrls.add(cleanUrl);
        const candidatePath = seenPaths.has(`/${r.id}`) ? `/${r.id}-live` : `/${r.id}`;
        seenPaths.add(candidatePath);
        extraLive.push({
          id: r.id,
          path: candidatePath,
          label: r.short,
          repo: r.name,
          url: cleanUrl,
          host: extractHostLabel(cleanUrl) || r.liveLabel,
          github: r.github,
          role: r.role,
          status: 301,
          live: true
        });
      });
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
      const anchorBase = BASE_ROUTES.find((r) => r.isAnchor) || BASE_ROUTES[BASE_ROUTES.length - 1];
      const githubAnchor = {
        ...anchorBase,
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
        const siteEntries = sites
          .map((s) => `    { label: ${JSON.stringify(s.label)}, url: ${JSON.stringify(s.url)} }`)
          .join(',\n');
        return `// Layer 2 — Shared Cross-App Switcher (hub-switcher.js)\n// Embed in any live web app: <script src="https://avescheong.github.io/hub-switcher.js" defer></script>\n(() => {\n  const SITES = [\n${siteEntries},\n    { label: ${JSON.stringify(`All ${counts.total} Repos`)}, url: "https://github.com/avescheong?tab=repositories" }\n  ];\n  if (document.getElementById("aves-hub-switcher")) return;\n  const bar = document.createElement("nav");\n  bar.id = "aves-hub-switcher";\n  bar.setAttribute("aria-label", "avescheong Ecosystem Switcher");\n  bar.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:9999;display:flex;gap:6px;flex-wrap:wrap;padding:6px 10px;border-radius:999px;background:rgba(13,27,24,.92);color:#ecfdf5;font:600 12px/1 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.22)";\n  SITES.forEach((s) => {\n    const a = document.createElement("a");\n    a.href = s.url;\n    a.textContent = s.label;\n    a.style.cssText = "color:#d1fae5;text-decoration:none;padding:4px 8px;border-radius:999px";\n    bar.appendChild(a);\n  });\n  document.body.appendChild(bar);\n})();`;
      }

      const liveApps = [
        ...registry.repos.filter((r) => Boolean(r.liveUrl)).map((r) => ({
          repo: r.name,
          url: r.liveUrl,
          phase: r.isSimulatedFuture
            ? 'Future · Expansion Preview'
            : r.isNewFromGitHub
              ? 'Live · GitHub Auto-Synced'
              : 'Phase 1 · Live'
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
        pillarCounts: counts.pillars,
        liveAppCount: liveApps.length,
        liveApps,
        topicRoutingOverrides: ['pillar-1', 'pillar-2', 'pillar-3', 'pillar-4'],
        governedBy: 'Agent_Continuity_Steward'
      }, null, 2);
    }

    function renderArtifactCode(state) {
      const raw = buildArtifactContent(currentArtifact, state);
      const activeSims = getActiveSimApps(state);
      const simFutureNames = state.registry.repos.filter((r) => r.isSimulatedFuture).map((r) => r.name);
      const simMarkers = activeSims
        .map((a) => a.path)
        .concat(activeSims.map((a) => a.host), simFutureNames, ['Phase 2', 'Expansion Preview']);
      const lines = raw.split('\n');
      artifactCode.innerHTML = lines.map((line, i) => {
        const isAdded = (activeSims.length > 0 || simFutureNames.length > 0) && simMarkers.some((m) => line.includes(m));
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
            <span class="ribbon-tag">Layer 3 · Unified Hub + 3D Cosmos Broadcast</span>
            <button class="ribbon-stage-btn" type="button" data-open-stage="true">Preview in Stage ↑</button>
          </div>
          <div class="ribbon-metrics">
            <div class="ribbon-metric-card"><span>Hub &amp; 3D Cosmos</span><strong>${liveTotal} / ${state.counts.total} live</strong></div>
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
      const futureSimCount = state.registry.repos.filter((r) => r.isSimulatedFuture).length;

      if (cosmosRepoBadge) {
        const previewSuffix = futureSimCount > 0 ? ` (+${futureSimCount} preview)` : '';
        cosmosRepoBadge.textContent = `4 Pillars · ${state.counts.total} Repos Synced${previewSuffix}`;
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
                  <img src="./assets/aistudio/aveslution-logo-cobalt_dd8bafcc.svg" alt="" width="16" height="16" referrerpolicy="no-referrer">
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
          <span class="stage-label">Layer 3 · Unified Hub + 3D Cosmos Broadcast</span>
          <span class="stage-count">${liveTotal} / ${state.counts.total} live · ${simCount} simulated</span>
        </div>
        <div class="steward-flow">
          <div class="steward-source">
            <code>ecosystem-registry.json</code>
            <span>One live GitHub sync feeds every 2D surface AND the 3D Elemental Cosmos. Tag any future GitHub repo with <code>pillar-1</code>..<code>pillar-4</code> to pin its cluster.</span>
          </div>
          <div class="steward-arrow" aria-hidden="true">→</div>
          <div class="steward-targets">
            <div class="steward-target"><span>Hub + 3D Cosmos</span><strong>${state.counts.total} synced repos</strong></div>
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
      const futureSimCount = state.registry.repos.filter((r) => r.isSimulatedFuture).length;

      if (simCountLabel) simCountLabel.textContent = `${count} / ${available.length} added`;
      if (simToggleAllBtn) {
        simToggleAllBtn.textContent = count === available.length && available.length > 0
          ? `Reset to live ${state.counts.live}`
          : `Simulate all ${available.length}`;
        simToggleAllBtn.disabled = available.length === 0;
      }

      if (layer1Metric) layer1Metric.textContent = `${routes.length} routes`;
      if (layer2Metric) layer2Metric.textContent = `${sites.length} live sites`;
      if (layer3Metric) layer3Metric.textContent = `${state.counts.live + count} / ${state.counts.total} live`;

      if (phase2Card && phase2Meta) {
        phase2Card.classList.toggle('is-synced', count > 0 || available.length === 0);
        if (available.length === 0) {
          phase2Meta.textContent = 'Phase 2 · Complete ✓';
          if (phase2Title) phase2Title.textContent = 'All Phase-2 web tools live';
          if (phase2Desc) phase2Desc.textContent = 'Every AvEsLution & classroom web tool has a verified live URL registered on GitHub and is connected to the Master Hub.';
        } else {
          phase2Meta.textContent = count > 0
            ? `Phase 2 · ${count} of ${available.length} tools simulated in workbench`
            : 'Phase 2 · AvEsLution & Classroom Deploys';
          if (phase2Title) phase2Title.textContent = `Ship the next ${available.length} live web tool${available.length === 1 ? '' : 's'}`;
          if (phase2Desc) {
            const names = available.map((a) => a.repo).join(', ');
            phase2Desc.textContent = `Deploy ${names} and register their live homepage URLs on GitHub to auto-promote them across all views.`;
          }
        }
      }

      if (futureExpansionStatus) {
        futureExpansionStatus.textContent = futureSimCount > 0
          ? `+${futureSimCount} future repo${futureSimCount === 1 ? '' : 's'} live across Map, Atlas & 3D Cosmos (${state.counts.total} total)`
          : 'Auto-scales 2D Map, Atlas & 3D Cosmos for new repos';
      }
      if (simClearFutureBtn) {
        simClearFutureBtn.classList.toggle('is-hidden', futureSimCount === 0);
      }

      if (cosmosSyncAllBtn) {
        const busy = state.sync.status === 'syncing';
        cosmosSyncAllBtn.disabled = busy;
        cosmosSyncAllBtn.classList.toggle('is-syncing', busy);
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
      syncHubStateToCosmos(state);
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

    if (simAddFutureRepoBtn && typeof simulateFutureRepo === 'function') {
      simAddFutureRepoBtn.addEventListener('click', () => {
        simulateFutureRepo();
      });
    }

    if (simClearFutureBtn && typeof clearSimulatedRepos === 'function') {
      simClearFutureBtn.addEventListener('click', () => {
        clearSimulatedRepos();
      });
    }

    if (simToggleAllBtn) {
      simToggleAllBtn.addEventListener('click', () => {
        const state = store.getState();
        const available = getAvailableSimApps(state);
        const activeCount = getActiveSimApps(state).length;
        if (activeCount === available.length) {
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
          switcher: 'hub-switcher.js',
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
      if (eventType === 'registry') {
        renderWorkbench();
      } else if (eventType === 'sync') {
        renderSimControls(state);
        syncHubStateToCosmos(state);
      }
    });

    renderSimControls(store.getState());
    setArtifact('netlify');
    setStageMode('cosmos');
  }
};
