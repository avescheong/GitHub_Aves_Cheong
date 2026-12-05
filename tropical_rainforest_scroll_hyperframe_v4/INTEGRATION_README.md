# Tropical Rainforest Living Sanctuary Hyperframe v4.0 (Dawn → Noon → Ray → Gold)

Interactive WebGL liquid-mirror lake + 10-point studio visual polish pass, ready to drop at the top of your website.

## What's New in v4.0
- **Interactive Liquid-Mirror Lake Ripples (`uRipples[8]`):** Moving your cursor or tapping the central lake radiates physically foreshortened concentric ripple rings that bend cloud/tree reflections and stop cleanly at the eroded shoreline moat. Falling canopy leaves landing on the lake also trigger soft splash rings.
- **Dynamic Solar Glitter Path + Perspective Water Waves:** Horizon waves tighten with distance while foreground swells broaden, catching a scroll-driven sun-glitter path from Dawn to Gold.
- **Drifting Horizon Mist + 3-Octave Organic Grass Wind + Hovering Dragonflies + Filled Aerodynamic Birds + 2-Tone Painterly Clouds.**
- **Public API:** `window.RainforestHyperframe.triggerRipple(nx, ny, strength)`, `getProgress()`, `getStage()`, `onStageChange(cb)`.

## Quick Website Integration
1. Unzip `tropical_rainforest_scroll_hyperframe_v4.zip` and copy `assets/`, `hyperframe.css`, and `hyperframe.js` into your site.
2. Place `<section id="rf-hyperframe-runway" data-show-indicator="false">` at the top of your `<body>` and add your website navbar/hero copy inside `#hero-slot`.
3. Never set `overflow-x: hidden` on `html` or `body` (use `overflow-x: clip` if needed) so `position: sticky` stays pinned while scrolling.
