# Changelog

All notable releases for the **avescheong Unified Ecosystem Master Hub** are documented here.

## [1.0.1] — 2026-11-30

### Fixes & Improvements
- **Live GitHub Sync & Canonical URLs:** Preserved `https://sanjie26.netlify.app/` for `San_Jie_Guardians_Website` against stale GitHub homepage metadata (`sanjie01.netlify.app`), deduplicated redirect paths in the Architecture Workbench, and kept footer `href`s synced with tooltips.
- **3D Elemental Cosmos Parity & Security:** Updated baseline data and `PATHWAY_CHAINS` to 18 repos (`AvEsLuTioN_Kinoframe` + `San_Jie_Guardians_Website`), fixed the `/17 Repos` health monitor denominator, added HTML escaping / URL sanitization in inspector & directory modals, and hardened standalone GitHub sync.
- **Workbench & Drop-in Switcher:** Fixed `highlightLine()` tokenization in `architecture.js`, added runnable `public/hub-switcher.js` (included in `release/`), synced Cosmos warp chips bidirectionally, raised `Ctrl+K` Quick Switcher above Fullscreen Cosmos (`z-index: 85`), and preserved single-layer `Escape` dismissal.
- **Scroll, Atlas & Build Tooling:** Fixed desktop `#stats` counter scrub-reset in `hero-motion.js`, updated pre-hydration baseline counts in `index.html`, added `data-lenis-prevent` to scrollable modals/console, fixed Atlas `New` filter jump and card text clamping, upgraded `esbuild` to `^0.28.2` + `tsconfig.json` Node types, and made `vite.config.ts` / `build-release.mjs` subpath-safe and cross-platform.
- **GitHub Pages & Ecosystem Sync:** Enabled GitHub Actions Pages deployment (`https://avescheong.github.io/GitHub_Aves_Cheong/`) and synchronized `README.md` Ecosystem Hub links, About descriptions, and `pillar-1`..`pillar-4` topics across all 19 public repositories.

## [1.0.0] — 2026-11-30

### Highlights
- **Custom Penang Tropical Sanctuary Theme & Motion Identity:** Custom highland valley scenery, drifting tropical clouds, rainforest canopy parallax, moonlit Straits lagoon CTA, and animated AvEsLution cobalt brand crest across header, hero, and footer.
- **Unified Single-Source Live GitHub Sync:** Hub and embedded **3D Elemental Cosmos** share one authoritative live GitHub repository store (`github.com/avescheong`), keeping repo totals, planet counts, canonical `AvEsLuTioN_Kinoframe` naming, live URLs, and ⌘K/Ctrl+K directories 100% synchronized.
- **San Jie Guardians Live Integration:** Connected both `San_Jie_Guardians_Website` and `San_Jie_Guardians_Core_Assets_With_Comics` live to `https://sanjie26.netlify.app/`, added the `/sanjie` redirect route, and surfaced live deployment status tooltips across the footer.
- **Future-Proof Scaling Architecture:**
  - Overlap-free dynamic 2D Constellation SVG layout (verified up to 37+ repos).
  - Auto-scaling continuous scrubber slider and `New (N)` / `Latest` filters in the Kinetic 3D Atlas Stage.
  - Dual concentric 3D orbital rings in the 3D Elemental Cosmos for pillars exceeding 6 repositories.
  - Explicit GitHub Topic overrides (`pillar-1`..`pillar-4`) for deterministic placement of future repos.
  - Interactive **Future Expansion Sandbox** (`+ Test Future Repo` / `Reset`) and floating **Sync Telemetry Toast**.
- **Direct Contact & Standalone Packaging:** Added `avescheong@gmail.com` across the CTA, Footer, and `Ctrl+K` Quick Switcher; packaged zero-build subpath-safe GitHub Pages & Netlify release artifacts (`release/avescheong-ecosystem-hub/` and `release/avescheong-ecosystem-hub-v1.0.0.zip`) with GitHub Actions auto-deploy workflow.
