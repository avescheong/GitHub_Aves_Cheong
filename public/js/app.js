// ============================================================================
// AVESCHEONG MASTER ECOSYSTEM HUB — EXTENSIBLE MODULE ORCHESTRATOR
//
// How to add a new module in the future:
//   Option A: Create `/public/js/modules/your-module.js` exporting
//             `{ id: 'your-module', mount(ctx) { ... } }` and add it to
//             `CORE_MODULES` below.
//   Option B: Load any external `<script type="module">` after `app.js` and
//             call `window.AvesEcosystem.registerModule({ id, mount })`.
//             It immediately receives `{ store, lenis, syncGitHub, focusNode }`.
// ============================================================================

import { BASELINE_REGISTRY, GITHUB_USERNAME } from './registry.js';
import { fetchLiveGitHubRepos, mergeGitHubRepos } from './github-sync.js';
import { createEcosystemStore } from './store.js';

import { constellationModule } from './modules/constellation.js';
import { atlasStageModule } from './modules/atlas-stage.js';
import { architectureModule } from './modules/architecture.js';
import { switcherModule } from './modules/switcher.js';
import { heroMotionModule } from './modules/hero-motion.js';
import { footerControlsModule } from './modules/footer-controls.js';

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
const mountedModules = new Map();

async function syncGitHub({ force = false } = {}) {
  store.setSyncState({
    status: 'syncing',
    message: force ? 'Syncing live from github.com/avescheong…' : 'Checking github.com/avescheong for updates…'
  });

  const result = await fetchLiveGitHubRepos({ username: GITHUB_USERNAME, force });
  if (!result.ok) {
    store.setSyncState({
      status: 'fallback',
      message: result.reason || 'Using verified local snapshot'
    });
    return { ok: false, reason: result.reason };
  }

  const { registry, stats } = mergeGitHubRepos(BASELINE_REGISTRY, result.repos, {
    syncedAt: result.fetchedAt
  });

  const timeLabel = new Date(result.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const discoveryNote = stats.discoveredCount > 0 ? ` · +${stats.discoveredCount} new` : '';
  const sourceLabel = result.source === 'cache' ? 'GitHub synced (cached)' : 'GitHub live synced';

  store.setRegistry(registry, {
    status: result.source === 'cache' ? 'cached' : 'live',
    message: `${sourceLabel} · ${stats.total} repos${discoveryNote} · ${timeLabel}`,
    syncedAt: result.fetchedAt,
    discoveredCount: stats.discoveredCount,
    updatedCount: stats.updatedCount
  });

  return { ok: true, stats, source: result.source };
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
  focusNode
};

function registerModule(mod) {
  if (!mod || !mod.id || typeof mod.mount !== 'function') {
    throw new Error('Module must provide { id: string, mount(ctx): void }');
  }
  if (mountedModules.has(mod.id)) {
    return mountedModules.get(mod.id);
  }
  const instance = mod.mount(moduleContext) || true;
  mountedModules.set(mod.id, instance);
  return instance;
}

// Expose stable public extension API for plugging in future modules
window.AvesEcosystem = {
  version: '2.0.0',
  registerModule,
  listModules: () => Array.from(mountedModules.keys()),
  getStore: () => store,
  syncGitHub,
  focusNode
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

CORE_MODULES.forEach((mod) => registerModule(mod));

// Automatically pull live updates from https://github.com/avescheong?tab=repositories
syncGitHub({ force: false });
