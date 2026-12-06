/* === js/ui/cockpit-inspector.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  function initInspector() {
    const DATA = global.CosmosApp.DATA;
    const events = global.CosmosApp.events;

    const drawer = document.getElementById('inspector-drawer');
    const titleEl = document.getElementById('inspector-title');
    const metaEl = document.getElementById('inspector-meta');
    const descEl = document.getElementById('inspector-desc');
    const roleEl = document.getElementById('inspector-role');
    const theaterEl = document.getElementById('inspector-theater');
    const neighborsEl = document.getElementById('inspector-neighbors');
    const actionsEl = document.getElementById('inspector-actions');
    const closeBtn = document.getElementById('inspector-close');

    if (!drawer) return;

    function close() {
      drawer.classList.remove('open');
      global.CosmosApp.setState({ selectedRepoId: null });
    }

    function openRepo(repoId) {
      const repo = DATA.repositories.find(function (r) { return r.id === repoId; });
      if (!repo) return;
      const pillar = DATA.pillars.find(function (p) { return p.id === repo.pillar; });
      if (pillar) {
        document.documentElement.style.setProperty('--accent-active', pillar.color);
      }

      global.CosmosApp.setState({ selectedRepoId: repo.id });
      const esc = global.CosmosApp.escHtml || function (v) { return String(v == null ? '' : v); };
      const safeUrl = global.CosmosApp.safeUrl || function (u) { return u || ''; };
      const safeLive = safeUrl(repo.liveUrl);
      const safeGithub = safeUrl(repo.githubUrl);

      const liveBadgeText = safeLive
        ? (/netlify\.app/i.test(safeLive) ? 'Live Netlify App' : (/github\.io/i.test(safeLive) ? 'Live GitHub Pages' : 'Live Web App'))
        : 'GitHub Source';
      const isSelfHub = /^github_aves_cheong$/i.test(String(repo.id || repo.name || '')) || /github_aves_cheong/i.test(safeLive);

      titleEl.textContent = repo.name;
      metaEl.innerHTML =
        '<span class="meta-badge">' + esc(repo.language) + '</span>' +
        '<span class="meta-badge">' + esc(pillar ? pillar.name : repo.pillar) + '</span>' +
        (repo.pinned ? '<span class="meta-badge">Pinned Flagship</span>' : '') +
        (safeLive ? '<span class="meta-badge live">' + esc(liveBadgeText) + '</span>' : '<span class="meta-badge">GitHub Source</span>');

      descEl.textContent = repo.description;
      roleEl.textContent = repo.role;

      if (safeLive && !isSelfHub) {
        theaterEl.style.display = 'block';
        theaterEl.innerHTML =
          '<div class="theater-bar"><span>Live App Theater</span><button type="button" id="btn-expand-theater" class="neighbor-chip" style="padding:2px 8px;">Expand ⤢</button></div>' +
          '<iframe class="theater-frame" src="' + esc(safeLive) + '" title="' + esc(repo.name) + ' Live Preview" loading="lazy" referrerpolicy="no-referrer"></iframe>';
        const expBtn = document.getElementById('btn-expand-theater');
        if (expBtn) {
          expBtn.addEventListener('click', function () {
            events.emit('theater:open', repo);
          });
        }
      } else if (safeLive && isSelfHub) {
        theaterEl.style.display = 'block';
        theaterEl.innerHTML =
          '<div class="theater-bar"><span>Master Ecosystem Hub</span></div>' +
          '<div style="padding:12px 14px;font-size:12px;line-height:1.5;color:#cbd5e1;">This repository powers the unified Ecosystem Hub you are currently exploring. Use <strong>Open Live App</strong> below to open it in a new tab.</div>';
      } else {
        theaterEl.style.display = 'none';
        theaterEl.innerHTML = '';
      }

      neighborsEl.innerHTML = '';
      (repo.neighbors || []).forEach(function (nId) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'neighbor-chip';
        chip.textContent = nId;
        chip.addEventListener('click', function () {
          events.emit('repo:select', nId);
        });
        neighborsEl.appendChild(chip);
      });

      actionsEl.innerHTML =
        (safeLive
          ? '<a class="primary-cta" href="' + esc(safeLive) + '" target="_blank" rel="noopener noreferrer">Open Live App</a>'
          : '') +
        (safeGithub
          ? '<a class="' + (safeLive ? 'secondary-cta' : 'primary-cta') + '" href="' + esc(safeGithub) + '" target="_blank" rel="noopener noreferrer">View on GitHub</a>'
          : '');

      drawer.classList.add('open');
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    events.on('repo:select', openRepo);
    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('open')) close();
    });
  }

  global.CosmosApp.initInspector = initInspector;
})(window);


/* === js/ui/directory-modal.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  function initDirectoryModal() {
    const DATA = global.CosmosApp.DATA;
    const state = global.CosmosApp.state;
    const events = global.CosmosApp.events;

    const backdrop = document.getElementById('directory-backdrop');
    const searchInput = document.getElementById('directory-search');
    const pillarSelect = document.getElementById('directory-pillar-select');
    const liveToggle = document.getElementById('directory-live-toggle');
    const pinnedToggle = document.getElementById('directory-pinned-toggle');
    const countLabel = document.getElementById('directory-count');
    const grid = document.getElementById('directory-grid');
    const closeBtn = document.getElementById('directory-close');

    if (!backdrop || !grid) return;

    function renderGrid() {
      const q = (state.searchQuery || '').trim().toLowerCase();
      const filtered = DATA.repositories.filter(function (repo) {
        if (state.pillarFilter !== 'all' && repo.pillar !== state.pillarFilter) return false;
        if (state.liveOnly && !repo.liveUrl) return false;
        if (state.pinnedOnly && !repo.pinned) return false;
        if (q) {
          const hay = (repo.name + ' ' + repo.description + ' ' + repo.language + ' ' + repo.role).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (countLabel) countLabel.textContent = filtered.length + ' / ' + DATA.repositories.length + ' Repositories';
      grid.innerHTML = '';

      const esc = global.CosmosApp.escHtml || function (v) { return String(v == null ? '' : v); };
      filtered.forEach(function (repo) {
        const pillar = DATA.pillars.find(function (p) { return p.id === repo.pillar; });
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'repo-card';
        card.innerHTML =
          '<div class="repo-card-title">' + esc(repo.name) + '</div>' +
          '<div class="repo-card-desc">' + esc(repo.description) + '</div>' +
          '<div class="inspector-meta-row">' +
            '<span class="meta-badge" style="border-color:' + esc(pillar ? pillar.color : '#334155') + '">' + esc(repo.language) + '</span>' +
            (repo.liveUrl ? '<span class="meta-badge live">Live</span>' : '') +
            (repo.pinned ? '<span class="meta-badge">Pinned</span>' : '') +
          '</div>';
        card.addEventListener('click', function () {
          close();
          events.emit('pillar:focus', repo.pillar);
          events.emit('repo:select', repo.id);
        });
        grid.appendChild(card);
      });
    }

    function open() {
      backdrop.classList.add('open');
      global.CosmosApp.setState({ directoryOpen: true });
      renderGrid();
      if (searchInput) searchInput.focus();
    }

    function close() {
      backdrop.classList.remove('open');
      global.CosmosApp.setState({ directoryOpen: false });
    }

    // IME-safe input listener: NEVER re-renders the filter bar, only #directory-grid
    if (searchInput) {
      searchInput.addEventListener('input', function (ev) {
        state.searchQuery = ev.target.value;
        renderGrid();
      });
    }
    if (pillarSelect) {
      pillarSelect.addEventListener('change', function (ev) {
        state.pillarFilter = ev.target.value;
        renderGrid();
      });
    }
    if (liveToggle) {
      liveToggle.addEventListener('click', function () {
        state.liveOnly = !state.liveOnly;
        liveToggle.classList.toggle('active', state.liveOnly);
        renderGrid();
      });
    }
    if (pinnedToggle) {
      pinnedToggle.addEventListener('click', function () {
        state.pinnedOnly = !state.pinnedOnly;
        pinnedToggle.classList.toggle('active', state.pinnedOnly);
        renderGrid();
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) close();
    });

    events.on('directory:open', open);
    events.on('repos:synced', renderGrid);
    window.addEventListener('keydown', function (ev) {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        if (backdrop.classList.contains('open')) close();
        else open();
      } else if (ev.key === 'Escape' && backdrop.classList.contains('open')) {
        close();
      }
    });

    renderGrid();
  }

  global.CosmosApp.initDirectoryModal = initDirectoryModal;
})(window);


/* === js/ui/controls-hud.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  function showToast(msg) {
    const toast = document.getElementById('cosmos-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('visible');
    }, 2400);
  }

  function initControlsHUD() {
    const DATA = global.CosmosApp.DATA;
    const state = global.CosmosApp.state;
    const events = global.CosmosApp.events;

    const pillarDock = document.getElementById('pillar-dock');
    const tourBtn = document.getElementById('btn-tour');
    const calmBtn = document.getElementById('btn-calm');
    const dirBtn = document.getElementById('btn-directory');
    const resetBtn = document.getElementById('btn-reset-view');
    const focusBanner = document.getElementById('focus-banner');
    const focusTitle = document.getElementById('focus-banner-title');
    const focusTag = document.getElementById('focus-banner-tag');
    const focusExit = document.getElementById('focus-exit-btn');

    // Render 4 Pillar Chips
    if (pillarDock) {
      DATA.pillars.forEach(function (pillar) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pillar-chip';
        btn.dataset.pillarId = pillar.id;
        btn.innerHTML = '<span class="chip-swatch" style="background:' + pillar.color + '"></span><span>' + pillar.name + '</span>';
        btn.addEventListener('click', function () {
          events.emit('pillar:focus', pillar.id);
        });
        pillarDock.appendChild(btn);
      });
    }

    // Time-Dilation Buttons (0.4x / 1x / 2x) — scoped to [data-speed] so pathway bar buttons stay unaffected
    document.querySelectorAll('.speed-btn[data-speed]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const speed = parseFloat(btn.dataset.speed || '1');
        global.CosmosApp.setState({ timeScale: speed });
        document.querySelectorAll('.speed-btn[data-speed]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        showToast('Time Dilation: ' + speed + 'x');
      });
    });

    // 3D Space Tour
    if (tourBtn) {
      tourBtn.addEventListener('click', function () {
        const next = !state.tourActive;
        global.CosmosApp.setState({ tourActive: next });
        tourBtn.classList.toggle('active', next);
        document.body.classList.toggle('tour-active', next);
        showToast(next ? '3D Space Tour started' : '3D Space Tour paused');
      });
    }

    // Calm Mode
    function applyCalm(enabled) {
      global.CosmosApp.setState({ calmMode: enabled });
      document.documentElement.setAttribute('data-calm-mode', enabled ? 'true' : 'false');
      if (calmBtn) calmBtn.classList.toggle('active', enabled);
      if (global.CosmosApp.health) global.CosmosApp.health.saveCalmMode(enabled);
    }

    if (calmBtn) {
      applyCalm(global.CosmosApp.health ? global.CosmosApp.health.loadCalmMode() : false);
      calmBtn.addEventListener('click', function () {
        const next = !state.calmMode;
        applyCalm(next);
        showToast(next ? 'Calm Mode enabled (motion paused)' : 'Calm Mode off');
      });
    }

    if (dirBtn) {
      dirBtn.addEventListener('click', function () {
        events.emit('directory:open');
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        events.emit('camera:reset');
        showToast('Overview restored');
      });
    }
    if (focusExit) {
      focusExit.addEventListener('click', function () {
        events.emit('camera:reset');
      });
    }

    // Sync HUD when state changes
    events.on('state:change', function () {
      document.querySelectorAll('.pillar-chip').forEach(function (chip) {
        chip.classList.toggle('active', chip.dataset.pillarId === state.focusedPillarId);
      });
      if (tourBtn) tourBtn.classList.toggle('active', state.tourActive);
      document.body.classList.toggle('tour-active', state.tourActive);

      const focused = DATA.pillars.find(function (p) { return p.id === state.focusedPillarId; });
      if (focusBanner && focused) {
        focusTitle.textContent = focused.name + ' — ' + focused.element;
        focusTag.textContent = focused.tagline;
        document.documentElement.style.setProperty('--accent-active', focused.color);
        focusBanner.classList.add('visible');
      } else if (focusBanner) {
        focusBanner.classList.remove('visible');
      }
    });

    // Live GitHub Sync HUD count updater
    events.on('repos:synced', function (summary) {
      const sub = document.getElementById('brand-repo-sub');
      if (sub && summary) sub.textContent = 'Cheong Hon Loong • Penang • ' + summary.total + ' Public Repos';
      if (dirBtn && summary) dirBtn.textContent = 'All ' + summary.total + ' Repos (⌘K)';
    });

    // Opt-in Web Audio Harmonic Chimes
    let chimeEnabled = false;
    let audioCtx = null;
    const chimeBtn = document.getElementById('btn-chime');
    const CHIME_HZ = { 'hero-kai': 523.25, 'aveslution': 587.33, 'ai-os': 659.25, 'community': 783.99 };

    function playChime(freq) {
      if (!chimeEnabled || state.calmMode) return;
      try {
        if (!audioCtx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq || 523.25, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(now);
        o.stop(now + 0.45);
      } catch (_) {}
    }

    if (chimeBtn) {
      chimeBtn.addEventListener('click', function () {
        chimeEnabled = !chimeEnabled;
        chimeBtn.classList.toggle('active', chimeEnabled);
        chimeBtn.textContent = chimeEnabled ? 'Chime: On' : 'Chime: Off';
        if (chimeEnabled) playChime(523.25);
        showToast(chimeEnabled ? 'Crystalline star chimes enabled' : 'Chimes muted');
      });
    }

    events.on('pillar:focus', function (pid) { playChime(CHIME_HZ[pid] || 523.25); });
    events.on('repo:select', function () { playChime(659.25); });

    // Onboarding Hint Dismiss
    const hintEl = document.getElementById('explore-hint');
    events.on('hint:dismiss', function () {
      if (hintEl) hintEl.classList.add('hidden');
    });

    // Fullscreen Live App Theater Modal
    const thBackdrop = document.getElementById('theater-backdrop');
    const thTitle = document.getElementById('theater-modal-title');
    const thFrame = document.getElementById('theater-modal-frame');
    const thExt = document.getElementById('theater-modal-ext');
    const thClose = document.getElementById('theater-modal-close');

    function closeTheaterModal() {
      if (!thBackdrop) return;
      thBackdrop.classList.remove('open');
      if (thFrame) thFrame.src = 'about:blank';
    }
    if (thClose) thClose.addEventListener('click', closeTheaterModal);
    if (thBackdrop) {
      thBackdrop.addEventListener('click', function (ev) {
        if (ev.target === thBackdrop) closeTheaterModal();
      });
    }
    events.on('theater:open', function (repo) {
      if (!thBackdrop || !repo || !repo.liveUrl) return;
      if (/^github_aves_cheong$/i.test(String(repo.id || repo.name || '')) || /github_aves_cheong/i.test(String(repo.liveUrl))) {
        showToast('Already viewing Ecosystem Hub — use Open Live App for a new tab');
        return;
      }
      if (thTitle) thTitle.textContent = repo.name + ' — Live App Theater';
      if (thFrame) thFrame.src = repo.liveUrl;
      if (thExt) thExt.href = repo.liveUrl;
      thBackdrop.classList.add('open');
    });

    // Power-User Keyboard Shortcuts (1-4 Pillars, 0 Overview, Space Tour)
    window.addEventListener('keydown', function (ev) {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === 'Escape' && thBackdrop && thBackdrop.classList.contains('open')) {
        closeTheaterModal();
        return;
      }
      if (ev.key === '0') {
        events.emit('camera:reset');
        showToast('Overview restored');
      } else if (ev.key >= '1' && ev.key <= '4') {
        const p = DATA.pillars[Number(ev.key) - 1];
        if (p) events.emit('pillar:focus', p.id);
      } else if (ev.code === 'Space' && !state.directoryOpen) {
        ev.preventDefault();
        if (tourBtn) tourBtn.click();
      }
    });
  }

  global.CosmosApp.showToast = showToast;
  global.CosmosApp.initControlsHUD = initControlsHUD;
})(window);


/* === js/modules/github-live-sync.js === */
(function (global) {
  'use strict';
  if (!global.CosmosApp || !global.CosmosApp.registerModule) return;

  /**
   * Drop-In Module: Live GitHub Auto-Sync (github-live-sync.js)
   * Tracks https://github.com/avescheong?tab=repositories via GitHub's public
   * CORS-enabled REST API. Automatically updates existing repo metadata and
   * spawns new 3D Repo Cards on the matching Elemental Core when new repos are pushed.
   */
  const GITHUB_USER = 'avescheong';
  const API_URL = 'https://api.github.com/users/' + GITHUB_USER + '/repos?per_page=100&type=owner&sort=updated';
  const CACHE_KEY = 'avescheong_cosmos_gh_cache_v2';
  const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes (safe under 60 req/hr unauth limit)

  function formatRelativeTime(isoStr) {
    if (!isoStr) return 'Recently updated';
    const diffMs = Date.now() - new Date(isoStr).getTime();
    if (isNaN(diffMs) || diffMs < 0) return 'Updated just now';
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return 'Updated ' + Math.max(1, mins) + 'm ago';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return 'Updated ' + hrs + 'h ago';
    const days = Math.floor(hrs / 24);
    if (days < 30) return 'Updated ' + days + 'd ago';
    return 'Updated ' + new Date(isoStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function cleanDescription(raw) {
    return String(raw || '').replace(/\s*(?:·|\||—|-)?\s*Hub:\s*https?:\/\/\S+\s*$/i, '').trim();
  }

  function classifyPillar(ghRepo) {
    const topics = Array.isArray(ghRepo.topics) ? ghRepo.topics.map(function (t) { return String(t).toLowerCase(); }) : [];
    if (topics.indexOf('pillar-1') !== -1 || topics.indexOf('hero-kai') !== -1) return 'hero-kai';
    if (topics.indexOf('pillar-2') !== -1 || topics.indexOf('aveslution') !== -1) return 'aveslution';
    if (topics.indexOf('pillar-3') !== -1 || topics.indexOf('ai-os') !== -1 || topics.indexOf('ai-continuity') !== -1) return 'ai-os';
    if (topics.indexOf('pillar-4') !== -1 || topics.indexOf('community') !== -1) return 'community';
    const hay = ((ghRepo.name || '') + ' ' + (ghRepo.description || '') + ' ' + (topics.join(' '))).toLowerCase();
    if (/(hero[_-]?kai|python|pygamestudio|san[_-]?jie|capybara|colab|traffic[_-]?light|ice[_-]?cream)/.test(hay)) {
      return 'hero-kai';
    }
    if (/(aveslution|kinoframe|hyperframe|swift[_-]?cut|voice|image[_-]?effects|video|audio|animator|media|chibi|motion|documentary)/.test(hay)) {
      return 'aveslution';
    }
    if (/(steward|continuity|research|intelligence|agent|ai[_-]?os|governance|graft|knowledge)/.test(hay)) {
      return 'ai-os';
    }
    return 'community';
  }

  function readCache() {
    try {
      const raw = global.localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.repos) && (Date.now() - parsed.ts) < CACHE_TTL_MS) {
        return parsed.repos;
      }
    } catch (_) {}
    return null;
  }

  function writeCache(repos) {
    try {
      global.localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), repos: repos }));
    } catch (_) {}
  }

  function mergeGitHubRepos(ghRepos, DATA) {
    let added = 0;
    let updated = 0;
    const byId = {};
    DATA.repositories.forEach(function (r) { byId[r.id.toLowerCase()] = r; });

    ghRepos.forEach(function (gh) {
      if (!gh || !gh.name || gh.fork || gh.archived) return;
      if (gh.name.toLowerCase() === GITHUB_USER.toLowerCase()) return;
      const rawKey = gh.name.toLowerCase();
      const key = rawKey === 'image_effects_animator' ? 'aveslution_kinoframe' : rawKey;
      let liveHomepage = (gh.homepage && /^https?:\/\//i.test(gh.homepage.trim())) ? gh.homepage.trim() : '';
      if (liveHomepage && /sanjie01\.netlify\.app/i.test(liveHomepage)) {
        liveHomepage = 'https://sanjie26.netlify.app/';
      }
      const pagesUrl = (!liveHomepage && gh.has_pages)
        ? ('https://' + GITHUB_USER + '.github.io/' + encodeURIComponent(gh.name) + '/')
        : '';
      const resolvedLive = liveHomepage || pagesUrl;
      const cleanedDesc = cleanDescription(gh.description);
      const relUpdated = formatRelativeTime(gh.pushed_at || gh.updated_at);

      if (byId[key]) {
        const ex = byId[key];
        ex.updated = relUpdated;
        ex.stars = gh.stargazers_count || 0;
        if (gh.language) ex.language = gh.language;
        if (cleanedDesc && cleanedDesc.length >= 24) ex.description = cleanedDesc;
        if (liveHomepage && !/sanjie01\.netlify\.app/i.test(liveHomepage)) {
          ex.liveUrl = liveHomepage;
        } else if (resolvedLive && !ex.liveUrl) {
          ex.liveUrl = resolvedLive;
        }
        if (gh.html_url && rawKey !== 'image_effects_animator') ex.githubUrl = gh.html_url;
        updated++;
      } else {
        const pillarId = classifyPillar(gh);
        const newRepo = {
          id: gh.name,
          name: gh.name,
          pillar: pillarId,
          language: gh.language || 'Code',
          liveUrl: resolvedLive,
          githubUrl: gh.html_url || ('https://github.com/' + GITHUB_USER + '/' + gh.name),
          pinned: false,
          stars: gh.stargazers_count || 0,
          updated: relUpdated,
          description: cleanedDesc || 'Public repository synced live from GitHub.',
          role: cleanedDesc || ('Auto-synced GitHub repository in ' + pillarId + '.'),
          neighbors: []
        };
        DATA.repositories.push(newRepo);
        byId[key] = newRepo;
        added++;
      }
    });

    // Recompute pillar repo counts
    DATA.pillars.forEach(function (p) {
      p.repoCount = DATA.repositories.filter(function (r) { return r.pillar === p.id; }).length;
    });

    return { total: DATA.repositories.length, added: added, updated: updated };
  }

  global.CosmosApp.registerModule({
    id: 'github-live-sync',
    name: 'Live GitHub Repository Auto-Sync',

    init: function (ctx) {
      const syncBtn = document.getElementById('btn-gh-sync');

      function setBtnState(text, active) {
        if (!syncBtn) return;
        syncBtn.textContent = text;
        syncBtn.classList.toggle('active', Boolean(active));
      }

      function applySync(ghRepos, fromCache) {
        const summary = mergeGitHubRepos(ghRepos, ctx.data);
        if (ctx.engine && typeof ctx.engine.syncRepositories === 'function') {
          ctx.engine.syncRepositories();
        }
        ctx.events.emit('repos:synced', summary);
        setBtnState(fromCache ? 'GitHub: Cached ✓' : 'GitHub: Live ✓', true);
        if (!fromCache && ctx.showToast) {
          const msg = summary.added > 0
            ? 'GitHub Synced: +' + summary.added + ' new repo(s) (' + summary.total + ' total)'
            : 'GitHub Live Sync complete (' + summary.total + ' repos up to date)';
          ctx.showToast(msg);
        }
      }

      function fetchLive(forceRefresh) {
        if (!forceRefresh) {
          const cached = readCache();
          if (cached) {
            applySync(cached, true);
            return;
          }
        }
        setBtnState('Syncing GitHub…', false);
        fetch(API_URL, { headers: { Accept: 'application/vnd.github+json' } })
          .then(function (res) {
            if (!res.ok) throw new Error('GitHub API HTTP ' + res.status);
            return res.json();
          })
          .then(function (repos) {
            if (!Array.isArray(repos)) throw new Error('Unexpected GitHub API payload');
            writeCache(repos);
            applySync(repos, false);
          })
          .catch(function () {
            setBtnState('GitHub: Snapshot', false);
            if (forceRefresh && ctx.showToast) {
              ctx.showToast('GitHub offline/rate-limited — showing verified local snapshot');
            }
          });
      }

      if (syncBtn) {
        syncBtn.addEventListener('click', function () {
          fetchLive(true);
        });
      }

      // Non-blocking background sync on startup
      setTimeout(function () { fetchLive(false); }, 650);
    }
  });
})(window);


/* === js/modules/warp-navigator.js === */
(function (global) {
  'use strict';

  const PATHWAY_CHAINS = {
    student: {
      color: '#10b981',
      repos: [
        'Hero-Kai-Pythonia-Adventures',
        'Advance-Py-Ice-Cream-Machine',
        'Advance-Py-Traffic-Light',
        'Hero_Kai_Mini_Project_PYGameStudio',
        'Hero_Kai_Mini_Project_Dashboard',
        'San_Jie_Guardians_Website',
        'Kindness_City_Website'
      ]
    },
    creator: {
      color: '#f59e0b',
      repos: [
        'AvEsLution_Voice',
        'AvEsLuTioN_Kinoframe',
        'AvESLuTion_Hyperframe',
        'Swift_Cut_Pro',
        'Hero-Kai-Pythonia-Adventures'
      ]
    },
    'ai-os': {
      color: '#8b5cf6',
      repos: [
        'Session_Continuity_Steward',
        'Agent_Continuity_Steward',
        'Research-Intelligence-Engine',
        'Hero_Kai_Mini_Project_PYGameStudio'
      ]
    },
    community: {
      color: '#0ea5e9',
      repos: [
        'Kindness_City_Website',
        'Spin_Wheel',
        'Hero_Kai_Mini_Project_Dashboard'
      ]
    }
  };

  global.CosmosApp.registerModule({
    id: 'warp-pathway-constellations',
    name: '3D Pathway Constellations (Live-Tracking)',
    init: function (ctx) {
      const THREE = global.THREE;
      if (!THREE || !ctx.engine) return;

      this.group = new THREE.Group();
      ctx.engine.scene.add(this.group);
      this.activeKey = 'all';
      this.links = [];
      this.vA = new THREE.Vector3();
      this.vB = new THREE.Vector3();
      this.vMid = new THREE.Vector3();

      const bar = document.createElement('div');
      bar.id = 'pathway-constellation-bar';
      bar.className = 'dock-group glass-panel';
      bar.style.cssText = 'position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:25;gap:4px;';
      bar.setAttribute('aria-label', '3D Ecosystem Pathway Constellations');

      const items = [
        { id: 'all', label: 'Cosmos View' },
        { id: 'student', label: '1. Student Loop' },
        { id: 'creator', label: '2. Creator Pipeline' },
        { id: 'ai-os', label: '3. AI Continuity' },
        { id: 'community', label: '4. Community' }
      ];

      const self = this;
      this.bar = bar;
      items.forEach(function (it) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'speed-btn' + (it.id === 'all' ? ' active' : '');
        btn.dataset.pathway = it.id;
        btn.style.padding = '0 10px';
        btn.textContent = it.label;
        btn.addEventListener('click', function () {
          self.activatePathway(it.id, ctx);
        });
        bar.appendChild(btn);
      });
      document.body.appendChild(bar);

      ctx.events.on('pathway:activate', function (key) {
        self.activatePathway(key, ctx);
      });

      ctx.events.on('state:change', function () {
        bar.style.opacity = ctx.state.focusedPillarId ? '0' : '1';
        bar.style.pointerEvents = ctx.state.focusedPillarId ? 'none' : 'auto';
      });
    },

    clearConstellation: function () {
      while (this.group.children.length > 0) {
        const ch = this.group.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
      }
      this.links = [];
    },

    activatePathway: function (key, ctx) {
      const THREE = global.THREE;
      this.activeKey = key;
      if (this.bar) {
        this.bar.querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('active', b.dataset.pathway === key);
        });
      }
      this.clearConstellation();

      if (key === 'all' || !PATHWAY_CHAINS[key]) {
        if (ctx.showToast) ctx.showToast('Showing full 4-Pillar Universe');
        return;
      }

      const cfg = PATHWAY_CHAINS[key];
      const col = new THREE.Color(cfg.color);
      const moons = [];
      cfg.repos.forEach(function (rid) {
        const m = ctx.engine.moonById[rid];
        if (m) moons.push(m);
      });

      const segs = 28;
      for (let i = 0; i < moons.length - 1; i++) {
        const positions = new Float32Array((segs + 1) * 3);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.78 });
        this.group.add(new THREE.Line(geo, mat));

        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: ctx.engine.createGlowTexture('#ffffff', cfg.color),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        }));
        sp.scale.set(0.85, 0.85, 1);
        this.group.add(sp);

        this.links.push({
          src: moons[i],
          dst: moons[i + 1],
          geo: geo,
          segs: segs,
          sprite: sp,
          t: (i * 0.22) % 1
        });
      }

      if (ctx.showToast) ctx.showToast('3D Pathway Active: ' + key.toUpperCase());
    },

    onTick: function (dt) {
      if (!this.links || this.links.length === 0) return;
      for (let i = 0; i < this.links.length; i++) {
        const lk = this.links[i];
        lk.src.mesh.getWorldPosition(this.vA);
        lk.dst.mesh.getWorldPosition(this.vB);
        this.vMid.copy(this.vA).add(this.vB).multiplyScalar(0.5);
        this.vMid.y += 1.8;

        const attr = lk.geo.attributes.position;
        for (let s = 0; s <= lk.segs; s++) {
          const t = s / lk.segs;
          const inv = 1 - t;
          attr.setXYZ(
            s,
            inv * inv * this.vA.x + 2 * inv * t * this.vMid.x + t * t * this.vB.x,
            inv * inv * this.vA.y + 2 * inv * t * this.vMid.y + t * t * this.vB.y,
            inv * inv * this.vA.z + 2 * inv * t * this.vMid.z + t * t * this.vB.z
          );
        }
        attr.needsUpdate = true;

        lk.t = (lk.t + dt * 0.38) % 1;
        const p = lk.t;
        const ip = 1 - p;
        lk.sprite.position.set(
          ip * ip * this.vA.x + 2 * ip * p * this.vMid.x + p * p * this.vB.x,
          ip * ip * this.vA.y + 2 * ip * p * this.vMid.y + p * p * this.vB.y,
          ip * ip * this.vA.z + 2 * ip * p * this.vMid.z + p * p * this.vB.z
        );
      }
    }
  });
})(window);


/* === js/modules/mission-compass.js === */
(function (global) {
  'use strict';

  const MISSIONS = {
    student: {
      label: 'Student / Parent',
      pillar: 'hero-kai',
      pathway: 'student',
      repo: 'Hero-Kai-Pythonia-Adventures',
      brief: 'Start with the calming Pythonia Storybook, practice loops, then build playable games in PYGameStudio.',
      ctaLabel: 'Launch Storybook ↗',
      ctaUrl: 'https://kaipy.netlify.app/'
    },
    creator: {
      label: 'Media Creator',
      pillar: 'aveslution',
      pathway: 'creator',
      repo: 'AvESLuTion_Hyperframe',
      brief: 'Explore the 8-tool AvEsLution creative suite: Voice, Kinoframe, Hyperframe, Swift Cut Pro, Motion Studio, Chibi Studio & Documentary Automation.',
      ctaLabel: 'Launch Hyperframe ↗',
      ctaUrl: 'https://avescheong.github.io/AvESLuTion_Hyperframe/'
    },
    ai: {
      label: 'AI Builder',
      pillar: 'ai-os',
      pathway: 'ai-os',
      repo: 'Research-Intelligence-Engine',
      brief: 'Audit human-governed Session & Agent Continuity Stewards and the local Research Intelligence Engine.',
      ctaLabel: 'Inspect RIE OS',
      ctaUrl: ''
    },
    partner: {
      label: 'Community / TGL',
      pillar: 'community',
      pathway: 'community',
      repo: 'Kindness_City_Website',
      brief: 'Visit Tzu Chi Kindness City, Penang youth workshops, and TGL Environmental consultancy practice.',
      ctaLabel: 'TGL Environmental ↗',
      ctaUrl: 'https://tglenvironment.com/'
    }
  };

  global.CosmosApp.registerModule({
    id: 'mission-compass',
    name: 'Visitor Mission Compass',
    init: function (ctx) {
      const box = document.createElement('section');
      box.id = 'mission-compass';
      box.className = 'glass-panel-strong';
      box.setAttribute('aria-label', 'Visitor Mission Compass');

      box.innerHTML =
        '<div class="compass-header">' +
          '<span class="compass-title">✦ Mission Compass</span>' +
          '<button type="button" id="compass-toggle" class="speed-btn" style="min-width:28px;">−</button>' +
        '</div>' +
        '<div id="compass-body" style="display:flex;flex-direction:column;gap:10px;">' +
          '<div class="compass-brief" id="compass-brief">Choose your lens to warp directly to the right pillar & live apps:</div>' +
          '<div class="compass-roles" id="compass-roles"></div>' +
          '<div class="compass-cta-row" id="compass-cta-row" style="display:none;"></div>' +
        '</div>';

      document.body.appendChild(box);

      const rolesEl = document.getElementById('compass-roles');
      const briefEl = document.getElementById('compass-brief');
      const ctaRow = document.getElementById('compass-cta-row');
      const toggleBtn = document.getElementById('compass-toggle');
      const bodyEl = document.getElementById('compass-body');

      let collapsed = false;
      toggleBtn.addEventListener('click', function () {
        collapsed = !collapsed;
        box.classList.toggle('collapsed', collapsed);
        bodyEl.style.display = collapsed ? 'none' : 'flex';
        toggleBtn.textContent = collapsed ? '+' : '−';
      });

      Object.keys(MISSIONS).forEach(function (key) {
        const m = MISSIONS[key];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'compass-role-btn';
        btn.textContent = m.label;
        btn.addEventListener('click', function () {
          rolesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b === btn); });
          briefEl.textContent = m.brief;
          ctx.events.emit('hint:dismiss');
          ctx.events.emit('pathway:activate', m.pathway);
          ctx.events.emit('pillar:focus', m.pillar);

          ctaRow.style.display = 'flex';
          ctaRow.innerHTML = '';
          const inspectBtn = document.createElement('button');
          inspectBtn.type = 'button';
          inspectBtn.className = 'secondary-cta';
          inspectBtn.style.minHeight = '34px';
          inspectBtn.textContent = m.ctaUrl ? 'Inspect Core Repo' : m.ctaLabel;
          inspectBtn.addEventListener('click', function () {
            ctx.events.emit('repo:select', m.repo);
          });
          ctaRow.appendChild(inspectBtn);

          if (m.ctaUrl) {
            const ext = document.createElement('a');
            ext.className = 'primary-cta';
            ext.style.minHeight = '34px';
            ext.href = m.ctaUrl;
            ext.target = '_blank';
            ext.rel = 'noopener noreferrer';
            ext.textContent = m.ctaLabel;
            ctaRow.appendChild(ext);
          }
        });
        rolesEl.appendChild(btn);
      });
    }
  });
})(window);


/* === js/main.js === */
(function (global) {
  'use strict';

  function bootstrap() {
    const App = global.CosmosApp;
    if (!App) return;

    const stage = document.getElementById('cosmos-stage');
    const engine = App.createCosmosEngine ? App.createCosmosEngine(stage) : null;

    if (App.initControlsHUD) App.initControlsHUD();
    if (App.initInspector) App.initInspector();
    if (App.initDirectoryModal) App.initDirectoryModal();

    if (App.moduleLoader) {
      App.moduleLoader.boot({
        engine: engine,
        state: App.state,
        events: App.events,
        data: App.DATA,
        showToast: App.showToast
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
