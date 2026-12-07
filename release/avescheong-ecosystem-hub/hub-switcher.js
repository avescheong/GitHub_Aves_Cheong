// ============================================================================
// LAYER 2 — DROP-IN SHARED CROSS-APP SWITCHER (hub-switcher.js)
// Lightweight, dependency-free widget for external ecosystem sites.
// Resolves ecosystem-registry.json relative to this script's URL with a safe
// built-in fallback, and skips mounting when loaded on the Master Hub itself.
// ============================================================================

(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('switcherFab') || document.getElementById('aves-hub-switcher')) return;

  const FALLBACK_SITES = [
    { short: 'Master Hub', url: 'https://avescheong.github.io/GitHub_Aves_Cheong/' },
    { short: 'Hero Kai', url: 'https://kaipy.netlify.app/' },
    { short: 'PYGameStudio', url: 'https://kaipystudio.netlify.app/' },
    { short: 'Dashboard', url: 'https://kaidash1.netlify.app/' },
    { short: 'San Jie', url: 'https://sanjie26.netlify.app/' },
    { short: 'AvEsLution Voice', url: 'https://avescheong.github.io/AvEsLution_Voice/' },
    { short: 'Hyperframe', url: 'https://avescheong.github.io/AvESLuTion_Hyperframe/' },
    { short: 'Motion Studio', url: 'https://avescheong.github.io/AvEsLuTion_Motion_Studio/' },
    { short: 'Documentary Studio', url: 'https://avescheong.github.io/AvEsLuTion_Documentary_Video_Automation/' },
    { short: 'Chibi Studio', url: 'https://avescheong.github.io/AvEsLution_Chibi_Studio/' },
    { short: 'Suite Showcase', url: 'https://avescheong.github.io/AvEsLuTion_Suite_Showcase/' },
    { short: 'Stock Research', url: 'https://avescheong.github.io/Stock_Specialist_Research/' },
    { short: 'Kindness City', url: 'https://kindnesscity.netlify.app/' },
    { short: 'All Repos', url: 'https://github.com/avescheong?tab=repositories' }
  ];

  const scriptEl = document.currentScript;
  const registryUrl = (() => {
    try {
      if (scriptEl && scriptEl.src) {
        return new URL('./ecosystem-registry.json', scriptEl.src).href;
      }
    } catch {
      // ignore invalid URL
    }
    return './ecosystem-registry.json';
  })();

  function safeHttpUrl(raw) {
    try {
      const parsed = new URL(String(raw || '').trim());
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function mountWidget(sites) {
    if (!document.body || document.getElementById('aves-hub-switcher')) return;
    const root = document.createElement('div');
    root.id = 'aves-hub-switcher';
    root.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;font-family:system-ui,-apple-system,sans-serif;';

    const menu = document.createElement('div');
    menu.hidden = true;
    menu.style.cssText = 'margin-bottom:8px;padding:8px;border-radius:14px;background:rgba(13,27,24,.96);border:1px solid rgba(125,223,200,.28);box-shadow:0 16px 40px rgba(0,0,0,.32);display:flex;flex-direction:column;gap:4px;min-width:190px;';

    sites.forEach((site) => {
      const href = safeHttpUrl(site.url);
      if (!href) return;
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = site.short || site.label || site.repo || href;
      a.style.cssText = 'color:#ecfdf5;text-decoration:none;font-size:12.5px;font-weight:500;padding:7px 10px;border-radius:8px;display:block;';
      a.addEventListener('mouseenter', () => { a.style.background = 'rgba(16,185,129,.22)'; });
      a.addEventListener('mouseleave', () => { a.style.background = 'transparent'; });
      menu.appendChild(a);
    });

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = 'avescheong Hub';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.style.cssText = 'height:36px;padding:0 14px;border-radius:999px;border:1px solid rgba(247,202,126,.36);background:rgba(13,27,24,.94);color:#ecfdf5;font:600 12px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.25);';
    toggle.addEventListener('click', () => {
      const next = menu.hidden;
      menu.hidden = !next;
      toggle.setAttribute('aria-expanded', next ? 'true' : 'false');
    });

    root.appendChild(menu);
    root.appendChild(toggle);
    document.body.appendChild(root);
  }

  async function init() {
    try {
      const res = await fetch(registryUrl, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Registry unavailable');
      const data = await res.json();
      const liveApps = Array.isArray(data?.liveApps) ? data.liveApps : [];
      const seen = new Set();
      const deduped = [];
      liveApps.forEach((app) => {
        const u = safeHttpUrl(app.url);
        if (!u || seen.has(u)) return;
        seen.add(u);
        deduped.push({ short: app.short || app.repo, url: u });
      });
      if (deduped.length) {
        deduped.push({ short: 'All GitHub Repos', url: 'https://github.com/avescheong?tab=repositories' });
        mountWidget(deduped);
        return;
      }
    } catch {
      // Fallback to curated baseline list
    }
    mountWidget(FALLBACK_SITES);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
