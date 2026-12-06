// ============================================================================
// AVESCHEONG MASTER ECOSYSTEM HUB — EXTENSIBLE MODULE ORCHESTRATOR
//
// Single-source-of-truth sync bus driving every 2D section + 3D Elemental Cosmos,
// plus interactive Sync Telemetry Toast & Future Expansion Sandbox.
//
// How to add a new module in the future:
//   Option A: Create `/public/js/modules/your-module.js` exporting
//             `{ id: 'your-module', mount(ctx) { ... } }` and add it to
//             `CORE_MODULES` below.
//   Option B: Load any external `<script type="module">` after `app.js` and
//             call `window.AvesEcosystem.registerModule({ id, mount })`.
// ============================================================================

import { BASELINE_REGISTRY, GITHUB_USERNAME } from './registry.js?v=a6f70f37';
import { fetchLiveGitHubRepos, mergeGitHubRepos, escapeHtml } from './github-sync.js?v=a6f70f37';
import { createEcosystemStore } from './store.js?v=a6f70f37';
import { createModuleLoader, extractAssetVersion } from './module-loader.js?v=a6f70f37';
import { PLUGINS } from './plugins/manifest.js?v=a6f70f37';

import { constellationModule } from './modules/constellation.js?v=a6f70f37';
import { atlasStageModule } from './modules/atlas-stage.js?v=a6f70f37';
import { architectureModule } from './modules/architecture.js?v=a6f70f37';
import { switcherModule } from './modules/switcher.js?v=a6f70f37';
import { heroMotionModule } from './modules/hero-motion.js?v=a6f70f37';
import { footerControlsModule } from './modules/footer-controls.js?v=a6f70f37';

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
  window.gsap.registerPlugin(window.ScrollTrigger);
}

// Smooth scroll shared across all modules
let lenis = null;
if (typeof window.Lenis !== 'undefined') {
  lenis = new window.Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });
  if (typeof window.ScrollTrigger !== 'undefined') {
    lenis.on('scroll', window.ScrollTrigger.update);
  }
  if (typeof window.gsap !== 'undefined') {
    window.gsap.ticker.add((t) => lenis.raf(t * 1000));
    window.gsap.ticker.lagSmoothing(0);
  }
}

const store = createEcosystemStore(BASELINE_REGISTRY);
const assetVersion = extractAssetVersion(import.meta.url);

let lastRawGhRepos = [];
let lastSyncedAt = null;
let lastSource = 'baseline';
let simulatedFutureRepos = [];
let simFutureCounter = 0;
let toastTimer = null;

const FUTURE_REPO_TEMPLATES = [
  {
    namePrefix: 'Hero_Kai_Robotics_Lab',
    language: 'Python',
    description: 'Future classroom robotics & sensor logic quest for Hero Kai Pythonia students.',
    topics: ['pillar-1', 'hero-kai', 'education'],
    homepage: 'https://kai-robotics-preview.netlify.app'
  },
  {
    namePrefix: 'AvEsLution_StoryBoard_Studio',
    language: 'TypeScript',
    description: 'Future AI-assisted storyboard & shot planner for the AvEsLution Media Suite.',
    topics: ['pillar-2', 'aveslution', 'media'],
    homepage: 'https://aves-storyboard-preview.netlify.app'
  },
  {
    namePrefix: 'Agent_Memory_Graph_CLI',
    language: 'Python',
    description: 'Future cross-repo semantic memory vault extending Agent_Continuity_Steward.',
    topics: ['pillar-3', 'ai-continuity', 'steward'],
    homepage: ''
  },
  {
    namePrefix: 'Penang_Mangrove_Pulse',
    language: 'HTML',
    description: 'Future Penang youth environmental telemetry map anchored with TGL Environmental.',
    topics: ['pillar-4', 'community', 'penang'],
    homepage: 'https://penang-mangrove-preview.netlify.app'
  }
];

function ensureSyncToastEl() {
  let el = document.getElementById('syncToast');
  if (!el) {
    el = document.createElement('aside');
    el.id = 'syncToast';
    el.className = 'sync-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  return el;
}

function showSyncToast({ title, detail, jumpTarget = '#atlas', jumpLabel = 'Inspect Atlas →', isPreview = false }) {
  const toast = ensureSyncToastEl();
  clearTimeout(toastTimer);
  toast.classList.toggle('is-preview', Boolean(isPreview));
  toast.innerHTML = `
    <div class="sync-toast-dot" aria-hidden="true"></div>
    <div class="sync-toast-body">
      <div class="sync-toast-title">${escapeHtml(title)}</div>
      <div class="sync-toast-detail">${escapeHtml(detail)}</div>
    </div>
    <div class="sync-toast-actions">
      <button class="sync-toast-jump" type="button" data-toast-jump="${escapeHtml(jumpTarget)}">${escapeHtml(jumpLabel)}</button>
      <button class="sync-toast-close" type="button" aria-label="Dismiss notification">✕</button>
    </div>
  `;
  toast.querySelector('[data-toast-jump]')?.addEventListener('click', (e) => {
    const target = e.currentTarget.dataset.toastJump;
    toast.classList.remove('is-open');
    if (target) {
      if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.0 });
      else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  });
  toast.querySelector('.sync-toast-close')?.addEventListener('click', () => {
    toast.classList.remove('is-open');
  });

  requestAnimationFrame(() => toast.classList.add('is-open'));
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-open');
  }, 5600);
}

function applyMergedRegistry(sourceLabelOverride = null) {
  const nowIso = lastSyncedAt || new Date().toISOString();
  const combinedRaw = [...lastRawGhRepos, ...simulatedFutureRepos];
  const { registry, stats } = mergeGitHubRepos(BASELINE_REGISTRY, combinedRaw, {
    syncedAt: nowIso
  });

  const timeLabel = new Date(nowIso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const simCount = simulatedFutureRepos.length;
  const realDiscovered = Math.max(0, stats.discoveredCount - simCount);
  const discoveryNote = realDiscovered > 0 ? ` · +${realDiscovered} new` : '';
  const simNote = simCount > 0 ? ` · +${simCount} preview` : '';
  const sourceLabel = sourceLabelOverride || (lastSource === 'cache' ? 'Hub + 3D synced (cached)' : 'Hub + 3D live synced');

  store.setRegistry(registry, {
    status: lastSource === 'cache' ? 'cached' : (lastSource === 'live' ? 'live' : 'baseline'),
    message: `${sourceLabel} · ${stats.total} repos${discoveryNote}${simNote} · ${timeLabel}`,
    syncedAt: nowIso,
    discoveredCount: stats.discoveredCount,
    updatedCount: stats.updatedCount
  });

  return { registry, stats };
}

async function syncGitHub({ force = false } = {}) {
  store.setSyncState({
    status: 'syncing',
    message: force ? 'Syncing Hub & 3D Cosmos from github.com/avescheong…' : 'Checking github.com/avescheong for updates…'
  });

  const result = await fetchLiveGitHubRepos({ username: GITHUB_USERNAME, force });
  if (!result.ok) {
    store.setSyncState({
      status: 'fallback',
      message: result.reason || 'Using verified local snapshot'
    });
    if (force) {
      showSyncToast({
        title: 'GitHub sync paused (offline / rate limit)',
        detail: result.reason || 'Hub & 3D Cosmos remain synced on verified local snapshot.',
        jumpTarget: '#architecture',
        jumpLabel: 'View 3D Cosmos →'
      });
    }
    return { ok: false, reason: result.reason };
  }

  lastRawGhRepos = result.repos;
  lastSyncedAt = result.fetchedAt;
  lastSource = result.source;

  const { stats } = applyMergedRegistry();

  if (force) {
    const addedText = stats.discoveredCount > 0
      ? `+${stats.discoveredCount} auto-discovered`
      : 'all baseline repos verified';
    showSyncToast({
      title: `Unified Sync Complete · ${stats.total} Repos`,
      detail: `Hub, Constellation, Atlas & 3D Cosmos locked in sync (${stats.liveCount} live apps · ${addedText}).`,
      jumpTarget: '#atlas',
      jumpLabel: 'Browse Atlas →'
    });
  }

  return { ok: true, stats, source: result.source };
}

function simulateFutureRepo(pillarOverride = null) {
  const templateIdx = pillarOverride ? Math.max(0, Math.min(3, pillarOverride - 1)) : (simFutureCounter % FUTURE_REPO_TEMPLATES.length);
  const tpl = FUTURE_REPO_TEMPLATES[templateIdx];
  simFutureCounter += 1;
  const suffix = simFutureCounter > 4 ? `_v${Math.ceil(simFutureCounter / 4)}` : '';
  const name = `${tpl.namePrefix}${suffix}`;
  const nowIso = new Date().toISOString();

  simulatedFutureRepos.push({
    name,
    html_url: `https://github.com/${GITHUB_USERNAME}/${name}`,
    homepage: tpl.homepage,
    description: tpl.description,
    language: tpl.language,
    stargazers_count: 1,
    pushed_at: nowIso,
    topics: tpl.topics,
    fork: false,
    archived: false,
    __simulatedFuture: true
  });

  const { stats } = applyMergedRegistry('Expansion preview active');
  showSyncToast({
    title: `Added Future Repo: ${name}`,
    detail: `Scaled to ${stats.total} repos across 2D Map, Pathways, Atlas & 3D Cosmos with 0 collisions (${tpl.topics[0]}).`,
    jumpTarget: '#constellation',
    jumpLabel: 'See Auto-Scaled Map →',
    isPreview: true
  });
  return { name, total: stats.total };
}

function clearSimulatedRepos() {
  if (!simulatedFutureRepos.length) return;
  simulatedFutureRepos = [];
  simFutureCounter = 0;
  const { stats } = applyMergedRegistry();
  showSyncToast({
    title: `Expansion Preview Reset · ${stats.total} Live Repos`,
    detail: 'All 2D views and the 3D Elemental Cosmos restored to live GitHub state.',
    jumpTarget: '#architecture',
    jumpLabel: 'View 3D Cosmos →'
  });
}

function focusNode(nodeId) {
  store.selectNode(nodeId, { resetPathway: true });
  if (lenis) lenis.scrollTo('#constellation', { duration: 1.2 });
  else document.getElementById('constellation')?.scrollIntoView({ behavior: 'smooth' });
}

const moduleContext = {
  store,
  lenis,
  syncGitHub,
  focusNode,
  simulateFutureRepo,
  clearSimulatedRepos
};

const moduleLoader = createModuleLoader(moduleContext, { assetVersion });

// Expose stable public extension API for plugging in future standalone modules
window.AvesEcosystem = {
  version: '2.2.0',
  registerModule: (mod) => moduleLoader.register(mod),
  unregisterModule: (id) => moduleLoader.unregister(id),
  getModule: (id) => moduleLoader.get(id),
  listModules: () => moduleLoader.list(),
  loadPlugin: (entry) => moduleLoader.loadPlugin(entry),
  getStore: () => store,
  syncGitHub,
  focusNode,
  simulateFutureRepo,
  clearSimulatedRepos
};

// Mount core ecosystem modules immediately with curated baseline (zero flash)
const CORE_MODULES = [
  constellationModule,
  atlasStageModule,
  architectureModule,
  switcherModule,
  heroMotionModule,
  footerControlsModule
];

CORE_MODULES.forEach((mod) => moduleLoader.register(mod));

// Auto-load any optional standalone feature plugins declared in js/plugins/manifest.js
if (Array.isArray(PLUGINS) && PLUGINS.length > 0) {
  moduleLoader.loadManifest(PLUGINS);
}

// Automatically pull live updates from https://github.com/avescheong?tab=repositories
syncGitHub({ force: false });
