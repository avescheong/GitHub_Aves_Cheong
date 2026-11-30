// ============================================================================
// REACTIVE ECOSYSTEM STORE
// Single shared state container so every standalone module (Hero counts,
// Constellation Map, 3D Atlas Stage, Architecture Workbench, Quick Switcher,
// and any future plugin module) stays automatically in sync.
// ============================================================================

export function createEcosystemStore(initialRegistry) {
  let state = {
    registry: initialRegistry,
    selectedNodeId: initialRegistry.repos[0]?.id || 'kai-adventures',
    activePathway: 'all',
    sync: {
      status: 'baseline', // 'baseline' | 'syncing' | 'live' | 'cached' | 'fallback'
      message: 'Verified baseline · auto-syncing GitHub…',
      syncedAt: null,
      discoveredCount: 0,
      updatedCount: 0
    }
  };

  const listeners = new Set();

  function notify(eventType = 'update') {
    const snapshot = getState();
    listeners.forEach((fn) => {
      try {
        fn(snapshot, eventType);
      } catch (err) {
        console.error('[AvesEcosystem] Store subscriber error:', err);
      }
    });
  }

  function getState() {
    const allNodes = [...state.registry.repos, state.registry.anchorNode];
    const nodeById = Object.fromEntries(allNodes.map((n) => [n.id, n]));
    const totalRepos = state.registry.repos.length;
    const liveRepos = state.registry.repos.filter((r) => Boolean(r.liveUrl));
    const pinnedRepos = state.registry.repos.filter((r) => Boolean(r.pinned));
    const pillarCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    state.registry.repos.forEach((r) => {
      if (pillarCounts[r.pillar] !== undefined) pillarCounts[r.pillar] += 1;
    });

    return {
      ...state,
      allNodes,
      nodeById,
      counts: {
        total: totalRepos,
        live: liveRepos.length,
        pinned: pinnedRepos.length,
        pathways: Object.keys(state.registry.pathways).length,
        pillars: pillarCounts
      }
    };
  }

  return {
    getState,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setSyncState(partialSync) {
      state = {
        ...state,
        sync: { ...state.sync, ...partialSync }
      };
      notify('sync');
    },
    setRegistry(nextRegistry, syncMeta = {}) {
      const exists = nextRegistry.repos.some((r) => r.id === state.selectedNodeId)
        || nextRegistry.anchorNode?.id === state.selectedNodeId;
      state = {
        ...state,
        registry: nextRegistry,
        selectedNodeId: exists ? state.selectedNodeId : (nextRegistry.repos[0]?.id || 'kai-adventures'),
        sync: { ...state.sync, ...syncMeta }
      };
      notify('registry');
    },
    selectNode(nodeId, options = {}) {
      state = {
        ...state,
        selectedNodeId: nodeId,
        activePathway: options.resetPathway ? 'all' : state.activePathway
      };
      notify('selection');
    },
    setPathway(pathwayCode) {
      const next = { ...state, activePathway: pathwayCode };
      if (pathwayCode !== 'all') {
        const allNodes = [...state.registry.repos, state.registry.anchorNode];
        const firstInPath = allNodes.find((n) => (n.pathway || []).includes(pathwayCode));
        if (firstInPath) next.selectedNodeId = firstInPath.id;
      }
      state = next;
      notify('pathway');
    }
  };
}
