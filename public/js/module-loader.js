// ============================================================================
// EXTENSIBLE FEATURE-MODULE LOADER (module-loader.js)
// Supports standalone CSS + JS feature modules with lifecycle cleanup,
// idempotent stylesheet injection, cache-busting preservation, and fault
// isolation so future plugins can be added without modifying app.js.
// ============================================================================

/**
 * Extracts `?v=<rev>` cache-busting query token from an ES module URL if present.
 * @param {string} [metaUrl]
 * @returns {string}
 */
export function extractAssetVersion(metaUrl = '') {
  try {
    if (!metaUrl) return '';
    const parsed = new URL(metaUrl);
    return parsed.searchParams.get('v') || '';
  } catch {
    const match = String(metaUrl).match(/[?&]v=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : '';
  }
}

/**
 * Appends `?v=<version>` to a relative asset path when a build revision exists
 * and the URL is not already versioned.
 * @param {string} url
 * @param {string} [version]
 * @returns {string}
 */
export function withAssetVersion(url, version = '') {
  const raw = String(url || '').trim();
  if (!raw || !version) return raw;
  if (/^(?:javascript|data):/i.test(raw)) return '';
  if (/[?&]v=/.test(raw)) return raw;
  return `${raw}${raw.includes('?') ? '&' : '?'}v=${encodeURIComponent(version)}`;
}

function normalizeStyleList(styles) {
  if (!styles) return [];
  const list = Array.isArray(styles) ? styles : [styles];
  return list
    .map((s) => String(s || '').trim())
    .filter((s) => Boolean(s) && !/^(?:javascript|data):/i.test(s));
}

function resolveUnmount(instance) {
  if (typeof instance === 'function') return instance;
  if (instance && typeof instance.unmount === 'function') return () => instance.unmount();
  if (instance && typeof instance.destroy === 'function') return () => instance.destroy();
  return null;
}

/**
 * Creates a clean, testable module registry and plug-in loader.
 * @param {object} context Shared Hub context (`{ store, lenis, syncGitHub, ... }`)
 * @param {object} [options]
 */
export function createModuleLoader(context, options = {}) {
  const doc = options.doc !== undefined ? options.doc : (typeof document !== 'undefined' ? document : null);
  const assetVersion = options.assetVersion !== undefined ? options.assetVersion : '';
  const importer = options.importer || ((specifier) => import(/* @vite-ignore */ specifier));
  const onError = options.onError || ((id, err) => {
    if (typeof console !== 'undefined' && typeof console.error === 'function') {
      console.error(`[AvesEcosystem] Plugin "${id}" failed:`, err);
    }
  });

  const registry = new Map();

  function injectStyles(moduleId, styleUrls) {
    const urls = normalizeStyleList(styleUrls);
    if (!urls.length || !doc || !doc.head) return [];

    const injected = [];
    for (const rawUrl of urls) {
      const href = withAssetVersion(rawUrl, assetVersion);
      if (!href) continue;

      const existing = typeof doc.head.querySelector === 'function'
        ? doc.head.querySelector(`link[rel="stylesheet"][data-module-href="${rawUrl}"]`)
        : null;
      if (existing) {
        injected.push(existing);
        continue;
      }

      const link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.setAttribute('data-module-style', moduleId);
      link.setAttribute('data-module-href', rawUrl);
      doc.head.appendChild(link);
      injected.push(link);
    }
    return injected;
  }

  function register(mod) {
    if (!mod || typeof mod.id !== 'string' || !mod.id.trim() || typeof mod.mount !== 'function') {
      throw new Error('Module must provide { id: string, mount(ctx): void | (() => void) | { unmount() } }');
    }

    const id = mod.id.trim();
    if (registry.has(id)) {
      return registry.get(id).instance;
    }

    const styleLinks = injectStyles(id, mod.styles);
    let instance;
    try {
      instance = mod.mount(context) ?? true;
    } catch (err) {
      // Roll back injected stylesheets if mounting fails
      styleLinks.forEach((el) => {
        if (el && el.getAttribute && el.getAttribute('data-module-style') === id && typeof el.remove === 'function') {
          el.remove();
        }
      });
      throw err;
    }

    registry.set(id, {
      id,
      instance,
      styleLinks,
      unmount: resolveUnmount(instance)
    });

    return instance;
  }

  function unregister(id) {
    const key = String(id || '').trim();
    const record = registry.get(key);
    if (!record) return false;

    try {
      if (typeof record.unmount === 'function') {
        record.unmount();
      }
    } finally {
      record.styleLinks.forEach((el) => {
        if (el && el.getAttribute && el.getAttribute('data-module-style') === key && typeof el.remove === 'function') {
          el.remove();
        }
      });
      registry.delete(key);
    }
    return true;
  }

  async function loadPlugin(descriptor) {
    if (!descriptor || descriptor.enabled === false) {
      return { ok: true, skipped: true, id: descriptor?.id || '' };
    }

    const id = String(descriptor.id || descriptor.entry || 'anonymous-plugin').trim();
    if (registry.has(id)) {
      return { ok: true, id, instance: registry.get(id).instance };
    }

    try {
      const specifier = withAssetVersion(descriptor.entry, assetVersion);
      if (!specifier) {
        throw new Error(`Invalid plugin entry path for "${id}"`);
      }

      const ns = await importer(specifier);
      const candidate =
        (ns && ns.default && typeof ns.default.mount === 'function' ? ns.default : null) ||
        (ns && ns.plugin && typeof ns.plugin.mount === 'function' ? ns.plugin : null) ||
        (ns && typeof ns.mount === 'function' ? ns : null) ||
        Object.values(ns || {}).find((val) => val && typeof val === 'object' && typeof val.mount === 'function');

      if (!candidate) {
        throw new Error(`Plugin "${id}" did not export an object with mount(ctx)`);
      }

      const mergedStyles = [
        ...normalizeStyleList(descriptor.styles),
        ...normalizeStyleList(candidate.styles)
      ];

      const instance = register({
        ...candidate,
        id: candidate.id || id,
        styles: mergedStyles
      });

      return { ok: true, id: candidate.id || id, instance };
    } catch (error) {
      onError(id, error);
      return { ok: false, id, error };
    }
  }

  async function loadManifest(entries = []) {
    const list = Array.isArray(entries) ? entries : [];
    const loaded = [];
    const failed = [];

    for (const entry of list) {
      const res = await loadPlugin(entry);
      if (res.skipped) continue;
      if (res.ok) loaded.push(res.id);
      else failed.push({ id: res.id, error: res.error });
    }

    return { loaded, failed };
  }

  return {
    register,
    unregister,
    loadPlugin,
    loadManifest,
    has: (id) => registry.has(String(id || '').trim()),
    get: (id) => registry.get(String(id || '').trim())?.instance ?? null,
    list: () => Array.from(registry.keys())
  };
}
