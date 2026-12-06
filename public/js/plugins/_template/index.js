// ============================================================================
// FEATURE MODULE TEMPLATE (copy this folder to `public/js/plugins/<name>/`)
// Then register it in `public/js/plugins/manifest.js`.
// ============================================================================

export default {
  id: 'example-feature',

  mount({ store }) {
    const host = document.querySelector('main');
    if (!host) return null;

    const section = document.createElement('section');
    section.className = 'plugin-feature-shell';
    section.id = 'plugin-example-feature';
    section.innerHTML = `
      <div class="plugin-feature-card">
        <span class="plugin-feature-kicker">Plug-In Module</span>
        <h2 class="plugin-feature-title">Connected to Live Ecosystem Store</h2>
        <p class="plugin-feature-meta" data-plugin-count>Loading repositories…</p>
      </div>
    `;

    const countEl = section.querySelector('[data-plugin-count]');
    const render = (state) => {
      if (countEl) {
        countEl.textContent = `${state.counts.total} repositories · ${state.counts.live} live web apps`;
      }
    };

    const unsubscribe = store.subscribe((state) => render(state));
    render(store.getState());
    host.appendChild(section);

    // Return cleanup function so `window.AvesEcosystem.unregisterModule(id)` works cleanly
    return () => {
      unsubscribe();
      section.remove();
    };
  }
};
