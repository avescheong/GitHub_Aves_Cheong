// ============================================================================
// LIVE GITHUB REPOSITORY SYNC ENGINE (PURE MERGE LOGIC + BROWSER FETCH CACHE)
// Automatically tracks https://github.com/avescheong?tab=repositories so any
// newly created repo, renamed repo, live homepage URL, or description update
// appears automatically across the hub without editing code.
// ============================================================================

const CACHE_KEY = 'avescheong_gh_repos_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const FETCH_TIMEOUT_MS = 8500;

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
 * Classifies a newly discovered GitHub repository into Pillars 1–4 using its
 * name, topics, description, and primary language.
 */
export function classifyPillar(ghRepo) {
  const name = String(ghRepo?.name || '').toLowerCase();
  const desc = String(ghRepo?.description || '').toLowerCase();
  const topics = Array.isArray(ghRepo?.topics) ? ghRepo.topics.join(' ').toLowerCase() : '';
  const lang = String(ghRepo?.language || '').toLowerCase();
  const hay = `${name} ${desc} ${topics}`;

  // Pillar 2: AvEsLution Creative & Media Suite
  if (/(aveslution|kinoframe|hyperframe|swift[_-]?cut|voice|video|audio|animator|shader|motion|media|studio[_-]?fx)/.test(hay)) {
    return { pillar: 2, pathway: ['B'], anchorLink: 'swift-cut' };
  }

  // Pillar 3: AI Governance, Continuity & Research OS
  if (/(steward|continuity|research|agent|llm|ai[_-]?os|rag|knowledge[_-]?graph|intelligence|mcp|governance)/.test(hay)) {
    return { pillar: 3, pathway: ['C'], anchorLink: 'agent-steward' };
  }

  // Pillar 4: Community, Classroom & Environmental Practice
  if (/(kindness|tzu|penang|tgl|environment|ecology|community|volunteer|workshop|wheel|charity|esg)/.test(hay)) {
    return { pillar: 4, pathway: ['D'], anchorLink: 'kindness-city' };
  }

  // Pillar 1: Hero Kai Pythonia Learning Universe
  if (/(hero[_-]?kai|pythonia|kai|pygame|colab|python|kid|student|lesson|comic|guardian|capybara|learn)/.test(hay)) {
    return { pillar: 1, pathway: ['A'], anchorLink: 'kai-dashboard' };
  }

  // Fallback by language family
  if (lang === 'python') return { pillar: 3, pathway: ['C'], anchorLink: 'agent-steward' };
  if (lang === 'typescript') return { pillar: 2, pathway: ['B'], anchorLink: 'swift-cut' };
  return { pillar: 4, pathway: ['D'], anchorLink: 'kindness-city' };
}

/**
 * Computes non-overlapping Constellation SVG coordinates inside each pillar's
 * zone for newly discovered repositories.
 */
export function computeAutoCoords(pillar, overflowIndex) {
  const slot = Math.max(0, overflowIndex);
  if (pillar === 1) {
    const col = slot % 4;
    const row = Math.floor(slot / 4);
    return { x: 140 + col * 190, y: 170 + row * 54 };
  }
  if (pillar === 2) {
    const col = slot % 2;
    const row = Math.floor(slot / 2);
    return { x: 310 - col * 104, y: 268 + ((row + 1) % 3) * 58 };
  }
  if (pillar === 3) {
    return { x: 526, y: 442 + slot * 56 };
  }
  return { x: 757, y: 442 + slot * 56 };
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
    r.name.toLowerCase() !== username.toLowerCase() // skip profile README repo if present
  ));

  const ghByKey = new Map();
  validGhRepos.forEach((r) => {
    ghByKey.set(normalizeRepoKey(r.name), r);
  });

  const matchedKeys = new Set();
  let updatedCount = 0;
  let promotedLiveCount = 0;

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
      return { ...baseRepo };
    }

    updatedCount += 1;
    const ghHomepage = sanitizeUrl(ghMatch.homepage);
    const ghHtmlUrl = sanitizeUrl(ghMatch.html_url) || baseRepo.github;
    const liveUrl = ghHomepage || baseRepo.liveUrl || '';
    const wasLive = Boolean(baseRepo.liveUrl);
    if (liveUrl && !wasLive) promotedLiveCount += 1;

    const status = liveUrl ? 'Live' : baseRepo.status;
    const liveLabel = liveUrl ? (extractHostLabel(liveUrl) || baseRepo.liveLabel) : baseRepo.liveLabel;
    const ghDesc = typeof ghMatch.description === 'string' ? ghMatch.description.trim() : '';

    return {
      ...baseRepo,
      // Prefer the current live repo name from GitHub only if it isn't the legacy alias we intentionally renamed
      name: normalizeRepoKey(ghMatch.name) === normalizeRepoKey('Image_Effects_Animator')
        ? baseRepo.name
        : ghMatch.name,
      github: ghHtmlUrl,
      language: ghMatch.language || baseRepo.language,
      role: ghDesc || baseRepo.role,
      status,
      liveUrl,
      liveLabel,
      stars: Number(ghMatch.stargazers_count || 0),
      pushedAt: formatRelativeDate(ghMatch.pushed_at),
      topics: Array.isArray(ghMatch.topics) ? ghMatch.topics.slice(0, 6) : [],
      syncedFromGitHub: true
    };
  });

  // Track overflow counts per pillar for placing newly discovered repos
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

    const ghHomepage = sanitizeUrl(ghRepo.homepage);
    const ghHtmlUrl = sanitizeUrl(ghRepo.html_url) || `https://github.com/${username}/${encodeURIComponent(ghRepo.name)}`;
    const liveLabel = ghHomepage ? extractHostLabel(ghHomepage) : (ghRepo.language === 'Python' ? 'Local / CLI' : 'Next deploy');
    const status = ghHomepage
      ? 'Live'
      : (ghRepo.language === 'Jupyter Notebook'
        ? 'Google Colab'
        : ghRepo.language === 'Python'
          ? 'Local / CLI'
          : 'Next deploy');

    const desc = (typeof ghRepo.description === 'string' && ghRepo.description.trim())
      ? ghRepo.description.trim()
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
      linksTo: [classification.anchorLink],
      stars: Number(ghRepo.stargazers_count || 0),
      pushedAt: formatRelativeDate(ghRepo.pushed_at),
      topics: Array.isArray(ghRepo.topics) ? ghRepo.topics.slice(0, 6) : [],
      syncedFromGitHub: true,
      isNewFromGitHub: true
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

  return {
    registry,
    stats: {
      total: mergedRepos.length,
      liveCount: mergedRepos.filter((r) => Boolean(r.liveUrl)).length,
      pinnedCount: mergedRepos.filter((r) => Boolean(r.pinned)).length,
      updatedCount,
      discoveredCount: discoveredRepos.length,
      promotedLiveCount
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
 * Fetches public repositories from GitHub REST API v3 with 10-minute client
 * caching and graceful offline / rate-limit fallback.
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

  const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&type=owner&sort=updated`;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;

  try {
    const res = await fetch(endpoint, {
      headers: {
        Accept: 'application/vnd.github+json'
      },
      signal: controller ? controller.signal : undefined
    });
    if (timer) clearTimeout(timer);

    if (!res.ok) {
      const rateLimited = res.status === 403 || res.status === 429;
      return {
        ok: false,
        source: 'fallback',
        reason: rateLimited ? 'GitHub API rate limit reached — using verified snapshot' : `GitHub HTTP ${res.status}`,
        repos: []
      };
    }

    const data = await res.json();
    if (!Array.isArray(data)) {
      return { ok: false, source: 'fallback', reason: 'Unexpected GitHub payload', repos: [] };
    }

    writeCache(data);
    return {
      ok: true,
      source: 'live',
      fetchedAt: new Date().toISOString(),
      repos: data
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    return {
      ok: false,
      source: 'fallback',
      reason: err && err.name === 'AbortError' ? 'GitHub sync timed out — using verified snapshot' : 'Offline — using verified snapshot',
      repos: []
    };
  }
}
