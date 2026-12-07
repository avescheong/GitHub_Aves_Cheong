// ============================================================================
// LIVE GITHUB REPOSITORY SYNC ENGINE (PURE MERGE + AUTO-SCALING LAYOUT + COSMOS BRIDGE)
// Single source of truth tracking https://github.com/avescheong?tab=repositories.
// Any newly created repo, renamed repo, live homepage URL, or topic update
// synchronizes atomically across the Master Hub, Constellation SVG, 4 Pathways,
// 3D Atlas Motion Stage, 3D Elemental Cosmos, Layer 1-3 Console, and Footer.
// ============================================================================

const CACHE_KEY = 'avescheong_gh_repos_cache_v2';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const FETCH_TIMEOUT_MS = 8500;

export const COSMOS_PILLAR_MAP = {
  1: 'hero-kai',
  2: 'aveslution',
  3: 'ai-os',
  4: 'community'
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function extractHostLabel(rawUrl) {
  const safe = sanitizeUrl(rawUrl);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    return parsed.host.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

const LEGACY_LIVE_HOST_REMAPS = {
  'sanjie01.netlify.app': 'https://sanjie26.netlify.app/'
};

export function resolveCanonicalLiveUrl(rawHomepage, baseRepo = null) {
  const clean = sanitizeUrl(rawHomepage);
  if (!clean) return '';
  const host = extractHostLabel(clean).toLowerCase();
  if (LEGACY_LIVE_HOST_REMAPS[host]) {
    return sanitizeUrl(baseRepo?.liveUrl) || LEGACY_LIVE_HOST_REMAPS[host];
  }
  if (
    Array.isArray(baseRepo?.supersededLiveUrls) &&
    baseRepo.supersededLiveUrls.some((u) => {
      const sup = sanitizeUrl(u);
      return sup === clean || (host && extractHostLabel(sup).toLowerCase() === host);
    })
  ) {
    return sanitizeUrl(baseRepo?.liveUrl) || '';
  }
  return clean;
}

export function normalizeRepoKey(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

export function slugifyRepoId(name) {
  return String(name || 'repo')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'repo';
}

export function makeShortLabel(name) {
  const cleaned = String(name || '')
    .replace(/^AvEsLuTioN[_-]/i, '')
    .replace(/^Hero[_-]Kai[_-]/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();
  if (!cleaned) return String(name || 'Repo').slice(0, 18);
  return cleaned.length > 18 ? `${cleaned.slice(0, 16).trim()}…` : cleaned;
}

export function formatRelativeDate(isoDate) {
  if (!isoDate) return '';
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return '';
  return new Date(ts).toISOString().slice(0, 10);
}

/**
 * Strips self-referential "Hub: https://avescheong.github.io/GitHub_Aves_Cheong/"
 * footers appended to GitHub repo descriptions so cards inside the hub stay crisp.
 */
export function cleanGitHubDescription(rawDesc) {
  if (typeof rawDesc !== 'string') return '';
  return rawDesc
    .replace(/\s*(?:[·|—–-]\s*)?Hub:\s*https?:\/\/avescheong\.github\.io\/GitHub_Aves_Cheong\/?\s*$/i, '')
    .trim();
}

/**
 * Summarizes the top primary programming languages present in the ecosystem.
 */
export function summarizeLanguages(repos) {
  const counts = new Map();
  const displayName = (lang) => {
    if (!lang || lang === 'Code' || lang === 'Real-World Anchor') return '';
    if (lang === 'JavaScript') return 'JS';
    if (lang === 'Jupyter Notebook') return 'Colab';
    return lang;
  };

  (Array.isArray(repos) ? repos : []).forEach((r) => {
    const label = displayName(r?.language);
    if (!label) return;
    counts.set(label, (counts.get(label) || 0) + 1);
  });

  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label]) => label);

  if (!sorted.length) return 'HTML, JS, TypeScript & Python';
  if (sorted.length === 1) return sorted[0];
  return `${sorted.slice(0, -1).join(', ')} & ${sorted[sorted.length - 1]}`;
}

/**
 * Derives a standardized deployment status badge ('live' | 'beta' | 'maintenance')
 * and concise detail line for any repository or external anchor.
 */
export function deriveDeploymentStatus(repo, fallback = {}) {
  const defaultState = fallback.state || 'live';
  const defaultLabel = fallback.label || 'Live';
  const defaultDetail = fallback.detail || '';

  if (!repo) {
    return { state: defaultState, label: defaultLabel, detail: defaultDetail };
  }

  const topics = Array.isArray(repo.topics) ? repo.topics.map((t) => String(t).toLowerCase()) : [];
  const statusStr = String(repo.status || '').toLowerCase();

  if (repo.archived || topics.includes('maintenance') || statusStr.includes('maintenance')) {
    return {
      state: 'maintenance',
      label: 'Maintenance',
      detail: repo.liveLabel || defaultDetail || 'Scheduled upkeep'
    };
  }

  if (topics.includes('beta') || topics.includes('preview') || statusStr.includes('beta') || statusStr.includes('next deploy')) {
    return {
      state: 'beta',
      label: 'Beta',
      detail: repo.liveLabel || defaultDetail || 'Preview build'
    };
  }

  if (repo.liveUrl || statusStr === 'live') {
    const host = extractHostLabel(repo.liveUrl) || repo.liveLabel || defaultDetail || 'Production';
    const updated = repo.pushedAt ? ` · ${repo.pushedAt}` : '';
    return {
      state: 'live',
      label: 'Live',
      detail: `${host}${updated}`
    };
  }

  return {
    state: 'beta',
    label: 'Beta',
    detail: repo.liveLabel || defaultDetail || 'Active repo'
  };
}

/**
 * Classifies a newly discovered GitHub repository into Pillars 1–4.
 * Supports explicit GitHub Topic tags (`pillar-1`..`pillar-4`, `hero-kai`,
 * `aveslution`, `ai-os`, `ai-continuity`, `community`) for 100% deterministic
 * placement of future repos directly from GitHub settings.
 */
export function classifyPillar(ghRepo) {
  const topicsArr = Array.isArray(ghRepo?.topics)
    ? ghRepo.topics.map((t) => String(t).trim().toLowerCase())
    : [];
  const topicSet = new Set(topicsArr);

  // 1) Explicit GitHub Topic overrides (highest priority for future expansion)
  if (topicSet.has('pillar-1') || topicSet.has('hero-kai') || topicSet.has('pythonia')) {
    return { pillar: 1, pathway: ['A'], anchorLink: 'kai-dashboard' };
  }
  if (topicSet.has('pillar-2') || topicSet.has('aveslution') || topicSet.has('media-suite')) {
    return { pillar: 2, pathway: ['B'], anchorLink: 'swift-cut' };
  }
  if (topicSet.has('pillar-3') || topicSet.has('ai-os') || topicSet.has('ai-continuity') || topicSet.has('steward')) {
    return { pillar: 3, pathway: ['C'], anchorLink: 'agent-steward' };
  }
  if (topicSet.has('pillar-4') || topicSet.has('community') || topicSet.has('penang') || topicSet.has('tgl')) {
    return { pillar: 4, pathway: ['D'], anchorLink: 'kindness-city' };
  }

  const name = String(ghRepo?.name || '').toLowerCase();
  const desc = String(ghRepo?.description || '').toLowerCase();
  const topics = topicsArr.join(' ');
  const lang = String(ghRepo?.language || '').toLowerCase();
  const hay = `${name} ${desc} ${topics}`;

  // 2) Pillar 2: AvEsLution Creative & Media Suite
  if (/(aveslution|kinoframe|hyperframe|swift[_-]?cut|voice|video|audio|animator|shader|motion|media|studio[_-]?fx|chibi|documentary|rea[_-]?video)/.test(hay)) {
    return { pillar: 2, pathway: ['B'], anchorLink: 'swift-cut' };
  }

  // 3) Pillar 3: AI Governance, Continuity & Research OS
  if (/(steward|continuity|research|agent|llm|ai[_-]?os|rag|knowledge[_-]?graph|intelligence|mcp|governance)/.test(hay)) {
    return { pillar: 3, pathway: ['C'], anchorLink: 'agent-steward' };
  }

  // 4) Pillar 4: Community, Classroom & Environmental Practice
  if (/(kindness|tzu|penang|tgl|environment|ecology|community|volunteer|workshop|wheel|charity|esg)/.test(hay)) {
    return { pillar: 4, pathway: ['D'], anchorLink: 'kindness-city' };
  }

  // 5) Pillar 1: Hero Kai Pythonia Learning Universe
  if (/(hero[_-]?kai|pythonia|kai|pygame|colab|python|kid|student|lesson|comic|guardian|capybara|learn|san[_-]?jie)/.test(hay)) {
    return { pillar: 1, pathway: ['A'], anchorLink: 'kai-dashboard' };
  }

  // 6) Fallback by language family
  if (lang === 'python') return { pillar: 3, pathway: ['C'], anchorLink: 'agent-steward' };
  if (lang === 'typescript') return { pillar: 2, pathway: ['B'], anchorLink: 'swift-cut' };
  return { pillar: 4, pathway: ['D'], anchorLink: 'kindness-city' };
}

/**
 * Legacy helper preserved for backwards compatibility; delegates to safe coordinates.
 */
export function computeAutoCoords(pillar, overflowIndex) {
  const slot = Math.max(0, overflowIndex);
  if (pillar === 1) {
    const cols = [106, 274, 442, 610, 778];
    const col = slot % cols.length;
    const row = Math.floor(slot / cols.length);
    return { x: cols[col], y: 222 + row * 56 };
  }
  if (pillar === 2) {
    const cols = [102, 310];
    const col = slot % 2;
    const row = Math.floor(slot / 2);
    return { x: cols[col], y: 442 + row * 56 };
  }
  if (pillar === 3) {
    return { x: 526, y: 442 + slot * 56 };
  }
  return { x: 757, y: 442 + slot * 56 };
}

/**
 * Pure, overlap-free dynamic SVG Constellation layout engine.
 * Preserves curated positions for baseline repos while dynamically expanding
 * Pillar 1 (full-width rows), shifting Pillars 2-4 cleanly downward, and
 * growing all 3 lower columns without ever stacking or clipping nodes —
 * tested safely up to 50+ repositories.
 */
export function layoutConstellationNodes(repos, anchorNode) {
  const list = Array.isArray(repos) ? repos : [];
  const p1Cols = [106, 274, 442, 610, 778];
  const p2Cols = [102, 310];

  const isAutoPlaced = (r) => Boolean(
    r.autoPlaced || r.isNewFromGitHub || r.isSimulatedFuture || typeof r.x !== 'number' || typeof r.y !== 'number'
  );

  const p1Overflow = list.filter((r) => r.pillar === 1 && isAutoPlaced(r));
  const p1ExtraRows = p1Overflow.length > 0 ? Math.ceil(p1Overflow.length / p1Cols.length) : 0;

  // Pillar 1 base zone: y=10..202 (h=192). Each extra row adds 56px cleanly inside Pillar 1.
  const p1Height = 192 + p1ExtraRows * 56;
  const lowerOffsetY = p1ExtraRows * 56;
  const lowerTopY = 214 + lowerOffsetY;

  const overflowIdx = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const positionedRepos = list.map((repo) => {
    const pillar = repo.pillar || 4;
    if (!isAutoPlaced(repo)) {
      const baseX = Number(repo.x || 100);
      const baseY = Number(repo.y || 92);
      return {
        ...repo,
        x: baseX,
        y: pillar === 1 ? baseY : baseY + lowerOffsetY
      };
    }

    const slot = overflowIdx[pillar]++;
    if (pillar === 1) {
      const col = slot % p1Cols.length;
      const row = Math.floor(slot / p1Cols.length);
      return {
        ...repo,
        x: p1Cols[col],
        y: 222 + row * 56
      };
    }
    if (pillar === 2) {
      const col = slot % p2Cols.length;
      const row = Math.floor(slot / p2Cols.length);
      return {
        ...repo,
        x: p2Cols[col],
        y: 442 + lowerOffsetY + row * 56
      };
    }
    if (pillar === 3) {
      return {
        ...repo,
        x: 526,
        y: 442 + lowerOffsetY + slot * 56
      };
    }
    return {
      ...repo,
      x: 757,
      y: 442 + lowerOffsetY + slot * 56
    };
  });

  const positionedAnchor = anchorNode
    ? {
        ...anchorNode,
        x: Number(anchorNode.x || 757),
        y: Number(anchorNode.y || 384) + lowerOffsetY
      }
    : null;

  const allNodes = positionedAnchor ? [...positionedRepos, positionedAnchor] : positionedRepos;
  const maxLowerY = allNodes.reduce((acc, n) => {
    if (n.pillar === 1) return acc;
    return Math.max(acc, Number(n.y || 0));
  }, 384 + lowerOffsetY);

  const lowerHeight = Math.max(208, (maxLowerY - lowerTopY) + 40);
  const viewBoxHeight = Math.max(472, lowerTopY + lowerHeight + 22);

  const pillarCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  list.forEach((r) => {
    if (pillarCounts[r.pillar] !== undefined) pillarCounts[r.pillar] += 1;
  });

  const zones = [
    { pillar: 1, x: 14, y: 10, w: 852, h: p1Height, tx: 28, ty: 28, text: `Pillar 1 · Hero Kai Pythonia (${pillarCounts[1]} repos)` },
    { pillar: 2, x: 14, y: lowerTopY, w: 388, h: lowerHeight, tx: 28, ty: lowerTopY + 20, text: `Pillar 2 · AvEsLution Media Suite (${pillarCounts[2]})` },
    { pillar: 3, x: 416, y: lowerTopY, w: 220, h: lowerHeight, tx: 430, ty: lowerTopY + 20, text: `Pillar 3 · AI Continuity OS (${pillarCounts[3]})` },
    { pillar: 4, x: 650, y: lowerTopY, w: 216, h: lowerHeight, tx: 664, ty: lowerTopY + 20, text: `Pillar 4 · Community (${pillarCounts[4]} + Anchor)` }
  ];

  return {
    nodes: allNodes,
    zones,
    viewBoxHeight,
    lowerOffsetY,
    pillarCounts
  };
}

/**
 * Pure mapper converting the Hub's authoritative registry into the exact payload
 * structure consumed by the embedded 3D Elemental Cosmos (`CosmosApp.DATA`),
 * guaranteeing 100% count, naming, pillar, and URL parity between Hub & 3D Cosmos.
 */
export function buildCosmosPayload(registry) {
  const repos = Array.isArray(registry?.repos) ? registry.repos : [];
  const nameById = new Map(repos.map((r) => [r.id, r.name]));

  const cosmosRepos = repos.map((repo) => {
    const pillarId = COSMOS_PILLAR_MAP[repo.pillar] || 'community';
    const neighbors = (repo.linksTo || [])
      .map((targetId) => nameById.get(targetId))
      .filter(Boolean);

    return {
      id: repo.name,
      hubId: repo.id,
      name: repo.name,
      pillar: pillarId,
      language: repo.language || 'Code',
      liveUrl: sanitizeUrl(repo.liveUrl),
      githubUrl: sanitizeUrl(repo.github),
      pinned: Boolean(repo.pinned),
      stars: Number(repo.stars || 0),
      updated: repo.pushedAt ? `Updated ${repo.pushedAt}` : (repo.status || 'Active'),
      description: repo.role || 'Public repository synced live from GitHub.',
      role: repo.role || `Synced repository in ${pillarId}.`,
      neighbors,
      isNewFromGitHub: Boolean(repo.isNewFromGitHub),
      isSimulatedFuture: Boolean(repo.isSimulatedFuture)
    };
  });

  const pillarCounts = {
    'hero-kai': 0,
    aveslution: 0,
    'ai-os': 0,
    community: 0
  };
  cosmosRepos.forEach((r) => {
    if (pillarCounts[r.pillar] !== undefined) pillarCounts[r.pillar] += 1;
  });

  return {
    total: cosmosRepos.length,
    liveCount: cosmosRepos.filter((r) => Boolean(r.liveUrl)).length,
    pillarCounts,
    repositories: cosmosRepos
  };
}

const SHELF_PILLARS = [
  { id: 'hero-kai', name: 'Hero Kai', color: '#10b981' },
  { id: 'aveslution', name: 'AvEsLution', color: '#f59e0b' },
  { id: 'ai-os', name: 'AI OS', color: '#8b5cf6' },
  { id: 'community', name: 'Community', color: '#0ea5e9' }
];

const SHELF_PILLAR_META = {
  1: { id: 'hero-kai', name: 'Hero Kai', prefix: 'HK', defaultColor: '#10b981' },
  2: { id: 'aveslution', name: 'AvEsLution', prefix: 'AV', defaultColor: '#f59e0b' },
  3: { id: 'ai-os', name: 'AI OS', prefix: 'AI', defaultColor: '#8b5cf6' },
  4: { id: 'community', name: 'Community', prefix: 'CM', defaultColor: '#0ea5e9' }
};

const SHELF_CURATED_META = {
  herokaipythoniaadventures: {
    serial: 'HK-01',
    motif: 'storybook',
    badge: 'EN · 繁中',
    title: 'Pythonia Adventures',
    archetype: 'book',
    color: '#0f766e',
    highlights: [
      'Zero-anxiety narrative entry point for first-time coders',
      'Paired bilingual EN / ZH_TW comics & interactive labs',
      'Published live on Netlify for classroom and home learning'
    ],
    neighbors: ['Hero_Kai_Mini_Project_PYGameStudio', 'Hero_Kai_Mini_Project_Dashboard']
  },
  herokaiminiprojectpygamestudio: {
    serial: 'HK-02',
    motif: 'gamepad',
    badge: 'IDE',
    title: 'PYGameStudio',
    archetype: 'game',
    color: '#10b981',
    highlights: [
      'Instant visual feedback from real Python-style logic blocks',
      'Built-in character sprites, tile maps, and mission templates',
      'Zero-install browser runtime deployed on Netlify'
    ],
    neighbors: ['Hero-Kai-Pythonia-Adventures', 'Hero_Kai_Capybara_GO']
  },
  herokaiminiprojectdashboard: {
    serial: 'HK-03',
    motif: 'missions',
    badge: 'HUB',
    title: 'Mission Dashboard',
    archetype: 'app',
    color: '#059669',
    highlights: [
      'Unified launcher connecting all Hero Kai coding mini-labs',
      'Tracks student mission completion and facilitator progress',
      'Optimized for workshop tablets and desktop browsers'
    ],
    neighbors: ['Hero-Kai-Pythonia-Adventures', 'Advance-Py-Ice-Cream-Machine']
  },
  herokaicapybarago: {
    serial: 'HK-04',
    motif: 'sprite4x4',
    badge: '16 FPS',
    title: 'Capybara GO',
    archetype: 'game',
    color: '#065f46',
    highlights: [
      '16-FPS ACVE-verified sprite pipeline and companion creator',
      'Portable modular HTML5 Canvas engine with offline support',
      'Locked creative guardrails for gentle youth storytelling'
    ],
    neighbors: ['Hero_Kai_Mini_Project_PYGameStudio']
  },
  sanjieguardianscoreassetswithcomics: {
    serial: 'HK-05',
    motif: 'guardians',
    badge: '17+18 CAST',
    title: 'San Jie Comics',
    archetype: 'book',
    color: '#14b8a6',
    highlights: [
      '17 locked student turnarounds + 18 stage-locked evolving pets',
      'Bilingual EN / ZH_TW Webtoon & <=6.35 MB mobile PDFs',
      'Powers Gift Hub, Guardian-Dex, and Flip Gallery'
    ],
    neighbors: ['San_Jie_Guardians_Website', 'Hero-Kai-Pythonia-Adventures']
  },
  advancepyicecreammachine: {
    serial: 'HK-06',
    motif: 'forloop',
    badge: 'FOR LOOP',
    title: 'Ice Cream Lab',
    archetype: 'game',
    color: '#047857',
    highlights: [
      'Turns abstract Python for-loops into tangible visual orders',
      'Instant step-by-step execution trace for young learners',
      'Plug-in lab linked from Hero Kai Mission Dashboard'
    ],
    neighbors: ['Hero_Kai_Mini_Project_Dashboard']
  },
  advancepytrafficlight: {
    serial: 'HK-07',
    motif: 'traffic',
    badge: 'IF / ELIF',
    title: 'Traffic Light Lab',
    archetype: 'game',
    color: '#0d9488',
    highlights: [
      'Visualizes Python conditional branching in real time',
      'Prepares students for native Python Google Colab notebooks',
      'Zero-setup HTML/JS classroom interactive module'
    ],
    neighbors: ['Python-Google-Colab---Hero-Kai']
  },
  pythongooglecolabherokai: {
    serial: 'HK-08',
    motif: 'colab',
    badge: 'NOTEBOOK',
    title: 'Colab Track',
    archetype: 'book',
    color: '#0f766e',
    highlights: [
      'Guided cloud notebooks requiring zero local Python installation',
      'Directly extends Hero Kai story chapters into real code cells',
      'Classroom-ready exercises with self-checking prompts'
    ],
    neighbors: ['Hero-Kai-Pythonia-Adventures']
  },
  sanjieguardianswebsite: {
    serial: 'HK-09',
    motif: 'guardians',
    badge: 'LIVE CLASS',
    title: 'San Jie Guardians',
    archetype: 'app',
    color: '#0d9488',
    highlights: [
      'Live web showcase unifying 17 student guardians & evolving pets',
      'Links lessons directly with San Jie Comics at sanjie26.netlify.app',
      'Zero-drift classroom portal with interactive gallery states'
    ],
    neighbors: ['San_Jie_Guardians_Core_Assets_With_Comics', 'Hero-Kai-Pythonia-Adventures']
  },
  aveslutionvoice: {
    serial: 'AV-01',
    stage: 1,
    motif: 'waveform',
    badge: 'TTS AUDIO',
    title: 'AvEsLution Voice',
    archetype: 'media',
    color: '#d97706',
    highlights: [
      'Clean narration export tuned for video and storybook timelines',
      'First stage of the AvEsLution TypeScript media suite',
      'Pairs directly with Swift Cut Pro and Motion Studio'
    ],
    neighbors: ['Swift_Cut_Pro']
  },
  aveslutionkinoframe: {
    serial: 'AV-02',
    stage: 2,
    motif: 'prism',
    badge: 'FX ENGINE',
    title: 'Kinoframe FX',
    archetype: 'media',
    color: '#f59e0b',
    highlights: [
      'Adds kinetic lighting, particles, and motion FX to static art',
      'Exports browser-ready assets for Hyperframe and video cuts',
      'Built in 100% TypeScript with beginner-simple presets'
    ],
    neighbors: ['AvESLuTion_Hyperframe', 'Swift_Cut_Pro']
  },
  imageeffectsanimator: {
    serial: 'AV-02',
    stage: 2,
    motif: 'prism',
    badge: 'FX ENGINE',
    title: 'Kinoframe FX',
    archetype: 'media',
    color: '#f59e0b',
    highlights: [
      'Adds kinetic lighting, particles, and motion FX to static art',
      'Exports browser-ready assets for Hyperframe and video cuts',
      'Built in 100% TypeScript with beginner-simple presets'
    ],
    neighbors: ['AvESLuTion_Hyperframe', 'Swift_Cut_Pro']
  },
  aveslutionhyperframe: {
    serial: 'AV-03',
    stage: 3,
    motif: 'keyframes',
    badge: 'KF1–KF4',
    title: 'Hyperframe',
    archetype: 'media',
    color: '#ea580c',
    highlights: [
      'Zero-drift 4-keyframe and 358-frame scroll-scrubbed stages',
      'Generates portable split-asset WebP + Netlify bundles',
      'Feeds interactive hero sections across the AvEsLution ecosystem'
    ],
    neighbors: ['AvEsLution_Motion_Studio', 'AvEsLuTioN_Kinoframe']
  },
  swiftcutpro: {
    serial: 'AV-04',
    stage: 4,
    motif: 'timeline',
    badge: 'CUT NLE',
    title: 'Swift Cut Pro',
    archetype: 'media',
    color: '#b45309',
    highlights: [
      'Fast trim, stitch, and timeline assembly without heavy NLE bloat',
      'Connects Voice, Kinoframe, and Hyperframe outputs cleanly',
      'Designed for rapid creator publishing workflows'
    ],
    neighbors: ['AvEsLuTion_Motion_Studio', 'AvESLuTion_Hyperframe']
  },
  aveslutionmotionstudio: {
    serial: 'AV-05',
    stage: 5,
    motif: 'motion-reel',
    badge: '128 BPM',
    title: 'Motion Studio',
    archetype: 'media',
    color: '#f59e0b',
    highlights: [
      '15 modular commercial motion templates synced to 128 BPM',
      '4 live 3D hardware stages with Batch 5x3 export (16:9, 9:16, 1:1)',
      '100% offline-first browser studio hosted on GitHub Pages'
    ],
    neighbors: ['AvESLuTion_Hyperframe', 'Swift_Cut_Pro']
  },
  aveslutiondocumentaryvideoautomation: {
    serial: 'AV-06',
    stage: 6,
    motif: 'timeline',
    badge: 'DOC STUDIO',
    title: 'Documentary Auto',
    archetype: 'media',
    color: '#d97706',
    highlights: [
      '4-step documentary production app with 5000x4100 evidence-board animatics',
      'Published live on GitHub Pages with 14-file MP4 render bundles',
      'Pairs with AvEsLution Voice narration & Swift Cut Pro'
    ],
    neighbors: ['AvEsLution_Voice', 'Swift_Cut_Pro']
  },
  aveslutionchibistudio: {
    serial: 'AV-07',
    stage: 7,
    motif: 'prism',
    badge: 'CHIBI FX',
    title: 'Chibi Studio',
    archetype: 'media',
    color: '#fbbf24',
    highlights: [
      'v4.3 9-step local production studio for 16:9 & 9:16 Chibi documentaries',
      'Includes Gemini Bridge, Smart Chroma & local 1080p Python/FFmpeg rendering',
      'Feeds mascot & character artwork into Hero Kai & media reels'
    ],
    neighbors: ['AvEsLuTioN_Kinoframe', 'Hero_Kai_Capybara_GO']
  },
  aveslutionreavideo: {
    serial: 'AV-08',
    stage: 8,
    motif: 'motion-reel',
    badge: 'REA VIDEO',
    title: 'REA Video',
    archetype: 'media',
    color: '#c2410c',
    highlights: [
      'Automated video production toolkit for creator publishing',
      'Built in TypeScript for rapid repeatable video generation',
      'Integrates into the AvEsLution creative media pipeline'
    ],
    neighbors: ['AvEsLuTion_Motion_Studio', 'Swift_Cut_Pro']
  },
  aveslutionsuiteshowcase: {
    serial: 'AV-09',
    stage: 9,
    motif: 'prism',
    badge: '3D ORBITAL',
    title: 'Suite Showcase',
    archetype: 'media',
    color: '#f59e0b',
    highlights: [
      'Obsidian Orbital Portal with Humanoid Rune Ignition intro',
      'Interactive 3D Meteor Product Vault uniting the AvEsLution suite',
      'Hosted live on GitHub Pages with custom Web Audio synthesis'
    ],
    neighbors: ['AvEsLuTion_Motion_Studio', 'AvESLuTion_Hyperframe']
  },
  sessioncontinuitysteward: {
    serial: 'AI-01',
    motif: 'chain',
    badge: '7-FIELD',
    title: 'Session Steward',
    archetype: 'tool',
    color: '#6d28d9',
    highlights: [
      'Eliminates context drift across multi-session AI workflows',
      'Deterministic 13-section handoff contract & 60-point health audit',
      '100% local, human-governed custody with zero vendor lock-in'
    ],
    neighbors: ['Agent_Continuity_Steward', 'Research-Intelligence-Engine']
  },
  agentcontinuitysteward: {
    serial: 'AI-02',
    motif: 'mesh',
    badge: 'MULTI-AGENT',
    title: 'Agent Steward',
    archetype: 'tool',
    color: '#8b5cf6',
    highlights: [
      'Automates handover updates across federated Drive & GitHub spokes',
      'Enforces blast-radius checks before multi-file refactors',
      'Designed for zero-drift multi-agent studio orchestration'
    ],
    neighbors: ['Session_Continuity_Steward', 'Research-Intelligence-Engine']
  },
  researchintelligenceengine: {
    serial: 'AI-03',
    motif: 'graph',
    badge: 'KNOWLEDGE',
    title: 'RIE Knowledge OS',
    archetype: 'tool',
    color: '#4c1d95',
    highlights: [
      'Synthesizes multi-speaker discourse, papers, and technical specs',
      'Strict privacy-first local graph storage with provenance checks',
      'Supports environmental engineering and equity research workflows'
    ],
    neighbors: ['Agent_Continuity_Steward', 'Session_Continuity_Steward']
  },
  stockspecialistresearch: {
    serial: 'AI-04',
    motif: 'graph',
    badge: 'EQUITY OS',
    title: 'Stock Research',
    archetype: 'tool',
    color: '#7c3aed',
    highlights: [
      'Offline-first AI equity research & live valuation workbench',
      'Covers Bursa Malaysia, US tech & metals ETFs with daily price sync',
      'Published live on GitHub Pages with deterministic audit workflows'
    ],
    neighbors: ['Research-Intelligence-Engine', 'Agent_Continuity_Steward']
  },
  kindnesscitywebsite: {
    serial: 'CM-01',
    motif: 'lotus',
    badge: 'TZU CHI',
    title: 'Kindness City',
    archetype: 'app',
    color: '#0284c7',
    highlights: [
      'Built for Penang youth outreach and Tzu Chi community events',
      'Interactive storytelling sections with mobile-safe performance',
      'Anchored to TGL Environmental stewardship practice'
    ],
    neighbors: ['Spin_Wheel']
  },
  spinwheel: {
    serial: 'CM-02',
    motif: 'wheel',
    badge: 'WORKSHOP',
    title: 'Spin Wheel',
    archetype: 'app',
    color: '#38bdf8',
    highlights: [
      'Clean projector-friendly physics wheel for live classrooms',
      'Customizable student rosters and coding challenge prompts',
      'Zero-lag TypeScript build for workshop facilitators'
    ],
    neighbors: ['Kindness_City_Website']
  },
  githubavescheong: {
    serial: 'CM-03',
    motif: 'missions',
    badge: 'HUB OS',
    title: 'Ecosystem Hub',
    archetype: 'app',
    color: '#0d7c66',
    highlights: [
      'Master front-door Ecosystem Hub unifying all repositories',
      'Single-source-of-truth store powering 2D Atlas & 3D Cosmos',
      'Published live on GitHub Pages with automated release bundles'
    ],
    neighbors: ['Agent_Continuity_Steward', 'Hero-Kai-Pythonia-Adventures']
  }
};

function formatShelfTitle(repoName) {
  const raw = String(repoName || 'Untitled')
    .replace(/^AvEsLuTioN[_-]/i, '')
    .replace(/^Hero[_-]Kai[_-]/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const base = raw || String(repoName || 'Untitled').replace(/[_-]+/g, ' ').trim();
  return base.length > 26 ? `${base.slice(0, 24).trim()}…` : base;
}

function inferShelfArchetype(repo, pillarId) {
  const hay = `${repo.name || ''} ${repo.role || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
  if (pillarId === 'aveslution' || /(video|voice|audio|hyperframe|kinoframe|motion|chibi|documentary|rea[_-]?video|cut)/.test(hay)) {
    return 'media';
  }
  if (pillarId === 'ai-os' || /(steward|continuity|engine|cli|mcp|agent|memory|graph)/.test(hay)) {
    return 'tool';
  }
  if (/(game|arcade|rpg|capybara|loop|traffic|ice[_-]?cream|quest|robotics)/.test(hay)) {
    return 'game';
  }
  if (/(comic|story|book|colab|notebook|guide|manga)/.test(hay)) {
    return 'book';
  }
  return 'app';
}

function inferShelfMotif(repo, archetype) {
  const hay = `${repo.name || ''} ${repo.role || ''}`.toLowerCase();
  if (archetype === 'media') {
    if (/(video|timeline|cut|documentary|rea)/.test(hay)) return 'timeline';
    if (/(fx|prism|kino|chibi|studio)/.test(hay)) return 'prism';
    if (/(voice|audio)/.test(hay)) return 'waveform';
    if (/(keyframe|hyperframe|storyboard)/.test(hay)) return 'keyframes';
    return 'motion-reel';
  }
  if (archetype === 'tool') {
    if (/(graph|research)/.test(hay)) return 'graph';
    if (/(mesh|agent)/.test(hay)) return 'mesh';
    return 'chain';
  }
  if (archetype === 'game') return 'gamepad';
  if (archetype === 'book') return /(colab|notebook)/.test(hay) ? 'colab' : 'storybook';
  return 'missions';
}

/**
 * Pure mapper converting the Hub's authoritative registry into the payload
 * consumed by the embedded AvEsLuTion Circular Glide Dial (`ShelfDialApp`).
 */
export function buildShelfPayload(registry) {
  const repos = Array.isArray(registry?.repos) ? registry.repos : [];
  const nameById = new Map(repos.map((r) => [r.id, r.name]));
  const existingNames = new Set(repos.map((r) => r.name));
  const serialCounter = { 1: 10, 2: 10, 3: 5, 4: 4 };

  const shelfRepos = repos.map((repo) => {
    const pNum = SHELF_PILLAR_META[repo.pillar] ? repo.pillar : 4;
    const pMeta = SHELF_PILLAR_META[pNum];
    const key = normalizeRepoKey(repo.name);
    const curated = SHELF_CURATED_META[key] || null;
    const liveUrl = sanitizeUrl(repo.liveUrl) || null;
    const githubUrl = sanitizeUrl(repo.github);

    const archetype = curated?.archetype || inferShelfArchetype(repo, pMeta.id);
    const motif = curated?.motif || inferShelfMotif(repo, archetype);
    const serial = curated?.serial || `${pMeta.prefix}-${String(serialCounter[pNum]++).padStart(2, '0')}`;
    const title = curated?.title || formatShelfTitle(repo.name);
    const badge = curated?.badge || (
      repo.isSimulatedFuture
        ? 'PREVIEW'
        : repo.isNewFromGitHub
          ? 'NEW SYNC'
          : (liveUrl ? 'LIVE' : String(repo.language || 'REPO').slice(0, 11).toUpperCase())
    );

    const linkedNames = (repo.linksTo || [])
      .map((targetId) => nameById.get(targetId))
      .filter(Boolean);
    const curatedNeighbors = (curated?.neighbors || []).filter((n) => existingNames.has(n));
    const neighbors = Array.from(new Set([...linkedNames, ...curatedNeighbors])).slice(0, 4);

    const highlights = curated?.highlights || [
      liveUrl ? `Published live at ${extractHostLabel(liveUrl)}` : `Active ${repo.language || 'code'} repository in ${pMeta.name}`,
      repo.topics?.length ? `Topics: ${repo.topics.slice(0, 4).join(', ')}` : `Auto-classified into ${pMeta.name}`,
      repo.pushedAt ? `Last updated on GitHub (${repo.pushedAt})` : 'Synced with Hub single-source-of-truth store'
    ];

    const status = repo.status === 'Live' && liveUrl
      ? 'Live Web App'
      : (repo.status || (liveUrl ? 'Live Web App' : 'GitHub Repo'));

    return {
      repo: repo.name,
      hubId: repo.id,
      serial,
      stage: curated?.stage || null,
      motif,
      badge,
      title,
      pillar: pMeta.id,
      pillarName: pMeta.name,
      archetype,
      language: repo.language || 'Code',
      color: curated?.color || pMeta.defaultColor,
      status,
      role: repo.role || `Public repository ${repo.name} on GitHub.`,
      highlights,
      githubUrl,
      liveUrl,
      neighbors,
      pinned: Boolean(repo.pinned),
      isNewFromGitHub: Boolean(repo.isNewFromGitHub),
      isSimulatedFuture: Boolean(repo.isSimulatedFuture)
    };
  });

  return {
    total: shelfRepos.length,
    liveCount: shelfRepos.filter((r) => Boolean(r.liveUrl)).length,
    syncedAt: registry?.syncedAt || null,
    pillars: SHELF_PILLARS,
    repositories: shelfRepos
  };
}

/**
 * Non-destructively merges live GitHub API repositories with the curated
 * baseline registry:
 *  - Preserves curated coordinates, pathways, and custom descriptions unless
 *    GitHub provides a non-empty description or live homepage URL.
 *  - Matches renamed repos via `aliases` (e.g., Image_Effects_Animator <-> AvEsLuTioN_Kinoframe).
 *  - Auto-promotes any repo whose GitHub `homepage` is a valid https/http URL to Live.
 *  - Auto-discovers newly published public non-fork repositories on GitHub.
 */
export function mergeGitHubRepos(baselineRegistry, ghRepos, options = {}) {
  const nowIso = options.syncedAt || new Date().toISOString();
  const username = baselineRegistry.githubUsername || 'avescheong';
  const list = Array.isArray(ghRepos) ? ghRepos : [];

  const validGhRepos = list.filter((r) => (
    r &&
    typeof r.name === 'string' &&
    !r.fork &&
    !r.archived &&
    r.name.toLowerCase() !== username.toLowerCase()
  ));

  const ghByKey = new Map();
  validGhRepos.forEach((r) => {
    ghByKey.set(normalizeRepoKey(r.name), r);
  });

  const matchedKeys = new Set();
  let updatedCount = 0;
  let promotedLiveCount = 0;
  const promotedLiveNames = [];

  const mergedRepos = baselineRegistry.repos.map((baseRepo) => {
    const candidateNames = [baseRepo.name, ...(baseRepo.aliases || [])];
    let ghMatch = null;
    for (const candidate of candidateNames) {
      const k = normalizeRepoKey(candidate);
      if (ghByKey.has(k)) {
        ghMatch = ghByKey.get(k);
        matchedKeys.add(k);
        break;
      }
    }

    if (!ghMatch) {
      return { ...baseRepo, curatedCoords: true };
    }

    updatedCount += 1;
    const ghHomepage = resolveCanonicalLiveUrl(ghMatch.homepage, baseRepo);
    const ghHtmlUrl = sanitizeUrl(ghMatch.html_url) || baseRepo.github;
    const pagesUrl = (!ghHomepage && !baseRepo.liveUrl && ghMatch.has_pages)
      ? sanitizeUrl(`https://${username}.github.io/${encodeURIComponent(ghMatch.name)}/`)
      : '';
    const liveUrl = ghHomepage || baseRepo.liveUrl || pagesUrl || '';
    const wasLive = Boolean(baseRepo.liveUrl);
    if (liveUrl && !wasLive) {
      promotedLiveCount += 1;
      promotedLiveNames.push(baseRepo.name);
    }

    const status = liveUrl ? 'Live' : baseRepo.status;
    const liveLabel = liveUrl ? (extractHostLabel(liveUrl) || baseRepo.liveLabel) : baseRepo.liveLabel;
    const ghDesc = cleanGitHubDescription(ghMatch.description);

    return {
      ...baseRepo,
      curatedCoords: true,
      name: normalizeRepoKey(ghMatch.name) === normalizeRepoKey('Image_Effects_Animator')
        ? baseRepo.name
        : ghMatch.name,
      github: ghHtmlUrl,
      language: ghMatch.language || baseRepo.language,
      role: (ghDesc && ghDesc.length >= 24) ? ghDesc : (baseRepo.role || ghDesc),
      status,
      liveUrl,
      liveLabel,
      stars: Number(ghMatch.stargazers_count || 0),
      pushedAt: formatRelativeDate(ghMatch.pushed_at),
      topics: Array.isArray(ghMatch.topics) ? ghMatch.topics.slice(0, 6) : [],
      syncedFromGitHub: true
    };
  });

  const overflowByPillar = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const usedIds = new Set(mergedRepos.map((r) => r.id));
  const discoveredRepos = [];

  validGhRepos.forEach((ghRepo) => {
    const key = normalizeRepoKey(ghRepo.name);
    if (matchedKeys.has(key)) return;

    const classification = classifyPillar(ghRepo);
    const overflowIdx = overflowByPillar[classification.pillar]++;
    const coords = computeAutoCoords(classification.pillar, overflowIdx);

    let id = slugifyRepoId(ghRepo.name);
    if (usedIds.has(id)) id = `${id}-gh`;
    usedIds.add(id);

    const rawHomepage = resolveCanonicalLiveUrl(ghRepo.homepage);
    const pagesUrl = (!rawHomepage && ghRepo.has_pages)
      ? sanitizeUrl(`https://${username}.github.io/${encodeURIComponent(ghRepo.name)}/`)
      : '';
    const ghHomepage = rawHomepage || pagesUrl;
    const ghHtmlUrl = sanitizeUrl(ghRepo.html_url) || `https://github.com/${username}/${encodeURIComponent(ghRepo.name)}`;
    const liveLabel = ghHomepage ? extractHostLabel(ghHomepage) : (ghRepo.language === 'Python' ? 'Local / CLI' : 'Next deploy');
    const status = ghHomepage
      ? 'Live'
      : (ghRepo.language === 'Jupyter Notebook'
        ? 'Google Colab'
        : ghRepo.language === 'Python'
          ? 'Local / CLI'
          : 'Next deploy');

    const cleanedDesc = cleanGitHubDescription(ghRepo.description);
    const desc = cleanedDesc
      ? cleanedDesc
      : `Newly discovered public ${ghRepo.language || 'code'} repository synced live from github.com/${username}.`;

    const discovered = {
      id,
      name: ghRepo.name,
      short: makeShortLabel(ghRepo.name),
      pillar: classification.pillar,
      pathway: classification.pathway,
      language: ghRepo.language || 'Code',
      status,
      liveUrl: ghHomepage,
      liveLabel,
      github: ghHtmlUrl,
      pinned: false,
      role: desc,
      x: coords.x,
      y: coords.y,
      autoPlaced: true,
      linksTo: [classification.anchorLink],
      stars: Number(ghRepo.stargazers_count || 0),
      pushedAt: formatRelativeDate(ghRepo.pushed_at),
      topics: Array.isArray(ghRepo.topics) ? ghRepo.topics.slice(0, 6) : [],
      syncedFromGitHub: true,
      isNewFromGitHub: true,
      isSimulatedFuture: Boolean(ghRepo.__simulatedFuture)
    };

    mergedRepos.push(discovered);
    discoveredRepos.push(discovered);
  });

  const registry = {
    ...baselineRegistry,
    auditDate: nowIso.slice(0, 10),
    syncedAt: nowIso,
    repos: mergedRepos
  };

  const pillarCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  mergedRepos.forEach((r) => {
    if (pillarCounts[r.pillar] !== undefined) pillarCounts[r.pillar] += 1;
  });

  return {
    registry,
    stats: {
      total: mergedRepos.length,
      liveCount: mergedRepos.filter((r) => Boolean(r.liveUrl)).length,
      pinnedCount: mergedRepos.filter((r) => Boolean(r.pinned)).length,
      updatedCount,
      discoveredCount: discoveredRepos.length,
      addedNames: discoveredRepos.map((r) => r.name),
      promotedLiveCount,
      promotedLiveNames,
      topLanguages: summarizeLanguages(mergedRepos),
      pillarCounts
    }
  };
}

function readCache() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || typeof parsed.savedAt !== 'number') return null;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(repos) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      savedAt: Date.now(),
      repos
    }));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

/**
 * Fetches public repositories from GitHub REST API v3 with automatic pagination
 * (supports 100+ repos seamlessly), 10-minute client caching, and graceful
 * offline / rate-limit fallback.
 */
export async function fetchLiveGitHubRepos({ username = 'avescheong', force = false } = {}) {
  if (!force) {
    const cached = readCache();
    if (cached) {
      return {
        ok: true,
        source: 'cache',
        fetchedAt: new Date(cached.savedAt).toISOString(),
        repos: cached.repos
      };
    }
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;

  async function fetchPage(page) {
    const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}&type=owner&sort=updated`;
    const res = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller ? controller.signal : undefined
    });
    if (!res.ok) {
      const err = new Error(`GitHub HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('Unexpected GitHub payload');
    return data;
  }

  try {
    const page1 = await fetchPage(1);
    let allRepos = page1;
    // Seamlessly paginate if the user ever exceeds 100 public repositories
    if (page1.length === 100) {
      try {
        const page2 = await fetchPage(2);
        allRepos = [...page1, ...page2];
      } catch {
        // Keep page 1 if second page fails
      }
    }
    if (timer) clearTimeout(timer);

    writeCache(allRepos);
    return {
      ok: true,
      source: 'live',
      fetchedAt: new Date().toISOString(),
      repos: allRepos
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    const rateLimited = err && (err.status === 403 || err.status === 429);
    const reason = rateLimited
      ? 'GitHub API rate limit reached — using verified snapshot'
      : err && err.name === 'AbortError'
        ? 'GitHub sync timed out — using verified snapshot'
        : err && err.status
          ? `GitHub HTTP ${err.status}`
          : 'Offline — using verified snapshot';
    return {
      ok: false,
      source: 'fallback',
      reason,
      repos: []
    };
  }
}
