/* === js/shaders/elemental-shaders.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  const NOISE_CHUNK = `
    float hash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }

    float vnoise(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
      float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
      float nx00 = mix(n000, n100, f.x);
      float nx10 = mix(n010, n110, f.x);
      float nx01 = mix(n001, n101, f.x);
      float nx11 = mix(n011, n111, f.x);
      float nxy0 = mix(nx00, nx10, f.y);
      float nxy1 = mix(nx01, nx11, f.y);
      return mix(nxy0, nxy1, f.z);
    }

    float fbm4(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * vnoise(p);
        p = p * 2.07 + vec3(17.1, 31.7, 11.3);
        a *= 0.5;
      }
      return v;
    }

    float fbm3(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 3; i++) {
        v += a * vnoise(p);
        p = p * 2.04 + vec3(17.1, 31.7, 11.3);
        a *= 0.5;
      }
      return v;
    }
  `;

  const ORB_VERT = `
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    uniform float uTime;
    uniform float uElement;
    uniform float uHover;

    void main() {
      vLocalPos = position;
      float breathe = 1.0 + sin(uTime * 1.1 + uElement * 1.5) * 0.005 + uHover * 0.025;
      vec3 pos = position * breathe;
      vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `;

  // Photorealistic 3D Elemental Core Shader (Limb darkening + Key/Rim lighting + Specular + Subsurface glow)
  const ORB_FRAG = `
    precision highp float;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    uniform float uTime;
    uniform float uElement;
    uniform float uHover;
    uniform float uFocus;
    ${NOISE_CHUNK}

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(vViewDir);
      vec3 L = normalize(vec3(0.55, 0.72, 0.65)); // Studio cosmic key light
      vec3 H = normalize(L + V);

      float ndv = clamp(dot(N, V), 0.0, 1.0);
      float ndl = clamp(dot(N, L), 0.0, 1.0);
      float limbDark = pow(ndv, 0.42);
      float fresnel = pow(1.0 - ndv, 3.0);
      float specBase = pow(clamp(dot(N, H), 0.0, 1.0), 36.0);

      vec3 dir = normalize(vLocalPos);
      vec3 p = dir * 2.6;
      vec3 col = vec3(0.0);

      if (uElement < 0.5) {
        // 0: Hero Kai — Realistic Obsidian-Emerald Crystal with Subsurface Arcane Plasma
        vec3 q = p + vec3(0.0, uTime * 0.14, uTime * 0.09);
        float n1 = fbm4(q);
        float n2 = fbm4(p * 1.85 + vec3(n1 * 2.2) - vec3(uTime * 0.12));
        float fine = fbm3(p * 5.2 + vec3(n2 * 1.4));
        float vein = pow(clamp(1.0 - abs(n2 * 2.0 - 1.0), 0.0, 1.0), 3.6);
        float subsurface = smoothstep(0.28, 0.82, n1) * (0.45 + 0.55 * limbDark);

        vec3 obsidian = vec3(0.008, 0.045, 0.040);
        vec3 deepJade = vec3(0.02, 0.24, 0.18);
        vec3 emerald  = vec3(0.07, 0.78, 0.54);
        vec3 mintCore = vec3(0.75, 1.00, 0.88);

        // Shaded dark crystal body
        vec3 body = mix(obsidian, deepJade, subsurface * (0.35 + 0.65 * ndl));
        body += vec3(0.04, 0.18, 0.14) * fine * ndl;
        // Self-luminous internal energy veins
        col = mix(body, emerald, vein * 0.92);
        col = mix(col, mintCore, smoothstep(0.66, 0.96, vein));
        // Glossy crystal specular + atmospheric rim
        col += vec3(0.65, 1.0, 0.88) * specBase * (0.55 + 0.45 * fine);
        col += emerald * fresnel * (0.95 + uHover * 0.40);

      } else if (uElement < 1.5) {
        // 1: AvEsLution — Realistic Solar Photosphere / Molten Star Granulation
        vec3 q = p * 1.2 + vec3(uTime * 0.06, -uTime * 0.30, uTime * 0.05);
        float n1 = fbm4(q);
        float n2 = fbm4(p * 2.3 + vec3(n1 * 2.5, -uTime * 0.36, 0.0));
        float gran = fbm3(p * 6.0 + vec3(n2 * 1.8));
        float temp = clamp(n2 * 0.82 + gran * 0.32, 0.0, 1.0);
        // Sunspot / cooling magma crust pockets
        float crust = smoothstep(0.22, 0.42, temp);

        vec3 darkSpot = vec3(0.09, 0.015, 0.005);
        vec3 crimson  = vec3(0.62, 0.12, 0.02);
        vec3 amber    = vec3(0.98, 0.48, 0.04);
        vec3 whiteHot = vec3(1.00, 0.94, 0.72);

        col = mix(darkSpot, crimson, crust);
        col = mix(col, amber, smoothstep(0.38, 0.72, temp));
        col = mix(col, whiteHot, smoothstep(0.74, 0.96, temp));
        // Realistic solar limb darkening (brighter center, deeper orange-red edge)
        col *= mix(vec3(0.55, 0.18, 0.06), vec3(1.12, 1.04, 0.96), limbDark);
        // Chromosphere rim flare
        col += vec3(1.0, 0.56, 0.12) * fresnel * (0.90 + uHover * 0.42);

      } else if (uElement < 2.5) {
        // 2: AI Governance OS — Deep Ionized Storm Nebula & Branching Lightning Core
        vec3 q = p * 1.25 + vec3(uTime * 0.10, -uTime * 0.12, uTime * 0.08);
        float cloud = fbm4(q);
        float swirl = fbm4(q * 2.0 + vec3(cloud * 2.6));
        float bolt = pow(clamp(1.0 - abs(swirl * 2.0 - 1.0), 0.0, 1.0), 5.2);
        float secondaryBolt = pow(clamp(1.0 - abs(fbm3(p * 3.8 + vec3(uTime * 0.25)) * 2.0 - 1.0), 0.0, 1.0), 6.0);
        float flash = 0.65 + 0.35 * sin(uTime * 4.2 + cloud * 11.0);

        vec3 voidViolet = vec3(0.03, 0.012, 0.09);
        vec3 stormCloud = vec3(0.18, 0.08, 0.38);
        vec3 electricV  = vec3(0.58, 0.36, 0.98);
        vec3 cyanArc    = vec3(0.82, 0.94, 1.00);

        // Shaded 3D storm atmosphere
        vec3 body = mix(voidViolet, stormCloud, cloud * (0.40 + 0.60 * ndl) * limbDark);
        // Internal lightning illuminating clouds from within
        col = mix(body, electricV, bolt * 0.95 + secondaryBolt * 0.45);
        col = mix(col, cyanArc, smoothstep(0.68, 0.97, bolt) * flash);
        col += vec3(0.50, 0.72, 1.0) * specBase * 0.25;
        col += vec3(0.54, 0.36, 1.0) * fresnel * (1.0 + uHover * 0.42);

      } else {
        // 3: Community & Practice — Realistic Frozen Glacial Exoplanet / Deep Ice Core
        vec3 q = p * 1.3 + vec3(uTime * 0.05, uTime * 0.04, -uTime * 0.06);
        float iceSheet = fbm4(q);
        float cracks = pow(clamp(1.0 - abs(fbm4(p * 2.4 + vec3(iceSheet * 1.9)) * 2.0 - 1.0), 0.0, 1.0), 4.0);
        float frostGrain = fbm3(p * 6.5);

        vec3 abyssBlue = vec3(0.01, 0.06, 0.14);
        vec3 glacier   = vec3(0.08, 0.54, 0.82);
        vec3 iceWhite  = vec3(0.84, 0.96, 1.00);

        // Deep translucent ocean-ice body with 3D day/night terminator
        vec3 body = mix(abyssBlue, glacier, smoothstep(0.25, 0.78, iceSheet) * (0.38 + 0.62 * ndl));
        // Luminous glacial fracture caustics
        col = mix(body, iceWhite, cracks * 0.72 + frostGrain * 0.12 * ndl);
        // Crisp glassy ice specular reflection
        col += vec3(0.92, 0.98, 1.0) * specBase * (0.85 + 0.35 * cracks);
        // Cold atmospheric Rayleigh rim
        col += vec3(0.25, 0.78, 1.0) * fresnel * (0.95 + uHover * 0.35);
      }

      col *= (1.0 + uFocus * 0.14 + uHover * 0.10);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Volumetric Cosmic Glow Aura (soft feathered, zero hard disc)
  const AURA_VERT = `
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    void main() {
      vLocalPos = position;
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `;

  const AURA_FRAG = `
    precision highp float;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    uniform float uTime;
    uniform float uElement;
    uniform float uHover;
    uniform float uFocus;
    ${NOISE_CHUNK}

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(vViewDir);
      float ndv = clamp(dot(N, V), 0.0, 1.0);

      float outerFade = pow(ndv, 2.8);
      float innerRing = smoothstep(0.08, 0.70, ndv);
      float softMask = outerFade * (0.50 + 0.50 * innerRing);

      vec3 dir = normalize(vLocalPos);
      float breath = 0.88 + 0.12 * sin(uTime * 1.15 + uElement * 1.57);
      vec3 flow = vec3(0.0);
      vec3 tintA = vec3(0.06, 0.72, 0.51);
      vec3 tintB = vec3(0.99, 0.88, 0.28);

      if (uElement < 0.5) {
        flow = dir * 2.2 + vec3(uTime * 0.22, uTime * 0.16, -uTime * 0.18);
        tintA = vec3(0.06, 0.76, 0.52);
        tintB = vec3(0.60, 0.98, 0.82);
      } else if (uElement < 1.5) {
        flow = dir * 2.1 + vec3(uTime * 0.10, -uTime * 0.34, uTime * 0.12);
        tintA = vec3(0.96, 0.56, 0.08);
        tintB = vec3(1.00, 0.86, 0.48);
      } else if (uElement < 2.5) {
        flow = dir * 2.5 + vec3(-uTime * 0.24, uTime * 0.18, uTime * 0.20);
        tintA = vec3(0.56, 0.34, 0.96);
        tintB = vec3(0.45, 0.85, 0.98);
      } else {
        flow = dir * 1.9 + vec3(uTime * 0.14, -uTime * 0.10, uTime * 0.15);
        tintA = vec3(0.06, 0.66, 0.92);
        tintB = vec3(0.76, 0.94, 1.00);
      }

      float wisp = fbm3(flow);
      float ribbon = smoothstep(0.26, 0.82, wisp);
      vec3 color = mix(tintA, tintB, ribbon * 0.65);

      float intensity = (0.26 + ribbon * 0.18) * breath * (1.0 + uHover * 0.35 + uFocus * 0.18);
      float alpha = clamp(softMask * intensity, 0.0, 0.42);

      gl_FragColor = vec4(color * alpha, alpha);
    }
  `;

  // Tapered Luminous 3D Energy Swirl Shader
  const SWIRL_VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const SWIRL_FRAG = `
    precision highp float;
    varying vec2 vUv;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform float uTime;
    uniform float uHover;
    uniform float uPhase;

    void main() {
      float head = smoothstep(0.0, 0.78, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
      float shimmer = 0.78 + 0.22 * sin(vUv.x * 12.0 - uTime * 3.5 + uPhase);
      vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.95, vUv.x));
      col += vec3(0.55) * smoothstep(0.75, 0.92, vUv.x);
      float alpha = head * shimmer * (0.68 + uHover * 0.28);
      gl_FragColor = vec4(col * alpha, alpha);
    }
  `;

  // Realistic Milky Way Twinkling Starfield Shader (crisp circular stars, variable size & brightness)
  const STAR_VERT = `
    attribute float aSize;
    attribute float aPhase;
    attribute vec3 aColor;
    varying vec3 vColor;
    varying float vTwinkle;
    uniform float uTime;
    uniform float uPixelRatio;

    void main() {
      vColor = aColor;
      vTwinkle = 0.62 + 0.38 * sin(uTime * (0.8 + mod(aPhase, 1.9)) + aPhase * 6.2831);
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = clamp(aSize * uPixelRatio * (110.0 / max(10.0, -mvPos.z)), 1.0, 16.0);
      gl_Position = projectionMatrix * mvPos;
    }
  `;

  const STAR_FRAG = `
    precision highp float;
    varying vec3 vColor;
    varying float vTwinkle;

    void main() {
      vec2 d = gl_PointCoord - vec2(0.5);
      float dist = length(d);
      if (dist > 0.5) discard;
      // Sharp bright pinpoint core + soft optical halo
      float core = exp(-dist * dist * 28.0);
      float halo = smoothstep(0.5, 0.05, dist) * 0.45;
      float alpha = clamp((core + halo) * vTwinkle, 0.0, 1.0);
      gl_FragColor = vec4(vColor * (1.15 * core + halo), alpha);
    }
  `;

  global.CosmosApp.SHADERS = {
    ORB_VERT: ORB_VERT,
    ORB_FRAG: ORB_FRAG,
    AURA_VERT: AURA_VERT,
    AURA_FRAG: AURA_FRAG,
    SWIRL_VERT: SWIRL_VERT,
    SWIRL_FRAG: SWIRL_FRAG,
    STAR_VERT: STAR_VERT,
    STAR_FRAG: STAR_FRAG
  };
})(window);


/* === js/engine/health-monitor.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  let errorCount = 0;
  let fpsValue = 60;
  let frameAccum = 0;
  let lastSample = performance.now();
  let webglReady = false;

  const pillText = function () {
    const el = document.getElementById('health-status-text');
    const dot = document.getElementById('health-dot');
    if (!el) return;
    const repoCount = (global.CosmosApp.DATA && global.CosmosApp.DATA.repositories)
      ? global.CosmosApp.DATA.repositories.length : 18;
    const glTag = webglReady ? 'WebGL OK' : 'WebGL Fallback';
    el.textContent = glTag + ' • ' + fpsValue + ' FPS • ' + errorCount + ' Errors • ' + repoCount + ' Repos';
    if (dot) {
      dot.classList.toggle('warn', errorCount > 0 || !webglReady);
    }
  };

  function recordError(err) {
    errorCount += 1;
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('[CosmosHealth]', err);
    }
    pillText();
  }

  function setWebGLStatus(ok) {
    webglReady = !!ok;
    pillText();
  }

  function tickFrame() {
    frameAccum += 1;
    const now = performance.now();
    if (now - lastSample >= 600) {
      fpsValue = Math.round((frameAccum * 1000) / (now - lastSample));
      frameAccum = 0;
      lastSample = now;
      pillText();
    }
  }

  window.addEventListener('error', function (ev) {
    recordError(ev.message || 'Runtime error');
  });
  window.addEventListener('unhandledrejection', function (ev) {
    recordError(ev.reason || 'Unhandled promise rejection');
  });

  function loadCalmMode() {
    try {
      return window.localStorage.getItem('avescheong_calm_mode') === 'true';
    } catch (_) {
      return false;
    }
  }

  function saveCalmMode(enabled) {
    try {
      window.localStorage.setItem('avescheong_calm_mode', enabled ? 'true' : 'false');
    } catch (_) {
      // Safe no-op in sandboxed iframes
    }
  }

  global.CosmosApp.health = {
    recordError: recordError,
    setWebGLStatus: setWebGLStatus,
    tickFrame: tickFrame,
    loadCalmMode: loadCalmMode,
    saveCalmMode: saveCalmMode,
    getSnapshot: function () {
      return { webglReady: webglReady, fps: fpsValue, errors: errorCount };
    }
  };
})(window);


/* === js/engine/repo-card-texture.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  /**
   * Procedural 3D Glass Repo Card Texture Generator
   * Renders a crisp 512x300 holographic glass card canvas for each repository
   * orbiting its Elemental Core. Zero external image dependencies.
   */
  function drawRepoCardCanvas(canvas, repo, pillar) {
    const g = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    g.clearRect(0, 0, w, h);

    const accent = (pillar && pillar.color) || '#10b981';
    const glow = (pillar && pillar.glowColor) || '#6ee7b7';
    const coreIdx = pillar ? (pillar.elementIndex + 1) : 1;
    const roman = ['I', 'II', 'III', 'IV'][coreIdx - 1] || 'I';

    // Deep glass panel background
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, 'rgba(6, 14, 32, 0.94)');
    bg.addColorStop(1, 'rgba(3, 8, 20, 0.88)');
    g.fillStyle = bg;
    g.fillRect(6, 6, w - 12, h - 12);

    // Outer glowing border
    g.strokeStyle = accent;
    g.lineWidth = 4;
    g.strokeRect(8, 8, w - 16, h - 16);

    // Holographic corner brackets
    g.strokeStyle = glow;
    g.lineWidth = 6;
    const br = 26;
    [
      [8, 8, 1, 1],
      [w - 8, 8, -1, 1],
      [8, h - 8, 1, -1],
      [w - 8, h - 8, -1, -1]
    ].forEach(function (pt) {
      g.beginPath();
      g.moveTo(pt[0] + pt[2] * br, pt[1]);
      g.lineTo(pt[0], pt[1]);
      g.lineTo(pt[0], pt[1] + pt[3] * br);
      g.stroke();
    });

    // Top telemetry strip
    g.fillStyle = accent + '33';
    g.fillRect(22, 22, w - 44, 42);
    g.fillStyle = glow;
    g.font = '700 19px monospace';
    const lang = (repo.language || 'Code').toUpperCase();
    g.fillText('CORE ' + roman + ' • ' + lang, 34, 49);

    // Live / Stars badges on top right
    let rightX = w - 34;
    if (repo.liveUrl) {
      g.fillStyle = '#10b981';
      g.fillRect(rightX - 92, 30, 92, 26);
      g.fillStyle = '#020617';
      g.font = '800 15px monospace';
      g.fillText('● LIVE', rightX - 76, 48);
      rightX -= 102;
    }
    if (repo.stars && repo.stars > 0) {
      g.fillStyle = 'rgba(245, 158, 11, 0.28)';
      g.fillRect(rightX - 66, 30, 66, 26);
      g.fillStyle = '#fde68a';
      g.font = '700 15px monospace';
      g.fillText('★ ' + repo.stars, rightX - 54, 48);
    }

    // Wrapped repo title
    g.fillStyle = '#ffffff';
    g.font = '700 26px sans-serif';
    const clean = (repo.name || '').replace(/[_-]+/g, ' ').trim();
    const words = clean.split(/\s+/);
    let line1 = '';
    let line2 = '';
    words.forEach(function (word) {
      if ((line1 + ' ' + word).trim().length <= 23) {
        line1 = (line1 + ' ' + word).trim();
      } else {
        line2 = (line2 + ' ' + word).trim();
      }
    });
    g.fillText(line1, 26, 116);
    if (line2) g.fillText(line2.slice(0, 25), 26, 148);

    // Role / description excerpt
    g.fillStyle = '#cbd5e1';
    g.font = '400 17px sans-serif';
    const summary = repo.role || repo.description || 'Public repository';
    g.fillText(summary.slice(0, 48) + (summary.length > 48 ? '…' : ''), 26, 198);

    // Updated stamp
    g.fillStyle = '#94a3b8';
    g.font = '600 14px monospace';
    g.fillText((repo.updated || 'GitHub Public Repo').slice(0, 34), 26, 232);

    // Procedural waveform signature strip
    g.strokeStyle = glow;
    g.lineWidth = 2.4;
    g.beginPath();
    const seed = (repo.name || '').length * 0.43 + coreIdx;
    for (let x = 26; x <= w - 26; x += 12) {
      const y = 262 + Math.sin(x * 0.045 + seed) * 10;
      if (x === 26) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();

    return canvas;
  }

  function createRepoCardTexture(THREE, repo, pillar) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 300;
    drawRepoCardCanvas(canvas, repo, pillar);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return { texture: tex, canvas: canvas };
  }

  global.CosmosApp.RepoCardTexture = {
    draw: drawRepoCardCanvas,
    create: createRepoCardTexture
  };
})(window);


/* === js/engine/cosmos-scene.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  function createGlowTexture(hexA, hexB) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.22, hexA);
    grad.addColorStop(0.55, hexB);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new global.THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createCosmosEngine(container) {
    const THREE = global.THREE;
    const DATA = global.CosmosApp.DATA;
    const SHADERS = global.CosmosApp.SHADERS;
    const state = global.CosmosApp.state;
    const events = global.CosmosApp.events;

    if (!THREE || !container) {
      if (global.CosmosApp.health) global.CosmosApp.health.setWebGLStatus(false);
      return null;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      if (global.CosmosApp.health) {
        global.CosmosApp.health.setWebGLStatus(false);
        global.CosmosApp.health.recordError(err);
      }
      return null;
    }

    if (global.CosmosApp.health) global.CosmosApp.health.setWebGLStatus(true);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03060f, 0.011);

    const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 260);

    // True 3D Spherical Camera Rig (Orbit + Zoom + Pull/Pan + Warp Boost)
    const camRig = {
      target: new THREE.Vector3(0, 0, 0),
      desiredTarget: new THREE.Vector3(0, 0, 0),
      spherical: new THREE.Spherical(28.5, Math.PI * 0.45, 0.12),
      desiredSpherical: new THREE.Spherical(28.5, Math.PI * 0.45, 0.12),
      minRadius: 4.5,
      maxRadius: 48.0,
      minPhi: 0.22,
      maxPhi: Math.PI - 0.22,
      warpPulse: 0
    };

    function syncCameraImmediate() {
      const offset = new THREE.Vector3().setFromSpherical(camRig.spherical);
      camera.position.copy(camRig.target).add(offset);
      camera.lookAt(camRig.target);
    }
    syncCameraImmediate();

    // =========================================================================
    // DEEP SPACE MILKY WAY GALAXY BAND + TWINKLING STARFIELD (3,200 Stars)
    // =========================================================================
    const milkyWayGroup = new THREE.Group();
    // Tilt the Milky Way galactic plane diagonally across the deep sky
    milkyWayGroup.rotation.set(0.42, 0.25, -0.54);
    scene.add(milkyWayGroup);

    const starCount = 3200;
    const starPos = new Float32Array(starCount * 3);
    const starCols = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);

    const colCoreWarm = new THREE.Color('#ffedd5');
    const colGold     = new THREE.Color('#fde68a');
    const colBlueHot  = new THREE.Color('#bae6fd');
    const colViolet   = new THREE.Color('#ddd6fe');
    const colWhite    = new THREE.Color('#f8fafc');
    const tmpCol      = new THREE.Color();

    function randGauss() {
      return ((Math.random() + Math.random() + Math.random()) / 3 - 0.5) * 2.0;
    }

    for (let i = 0; i < starCount; i++) {
      const isBandStar = i < 2350; // 73% concentrated in the Milky Way band
      let x, y, z, size;

      if (isBandStar) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 58 + Math.random() * 68;
        // Tight Gaussian spread around galactic equator -> authentic Milky Way band
        const bandSpread = randGauss() * (11.0 + Math.abs(Math.sin(angle * 2.0)) * 7.5);
        x = Math.cos(angle) * radius;
        y = bandSpread;
        z = Math.sin(angle) * radius;

        // Denser warmer core on one side of the sky, cooler blue/violet arms opposite
        const coreBias = Math.max(0, Math.cos(angle - 0.6));
        if (Math.random() < coreBias * 0.65) {
          tmpCol.copy(colCoreWarm).lerp(colGold, Math.random() * 0.6);
        } else if (Math.random() < 0.5) {
          tmpCol.copy(colBlueHot).lerp(colWhite, Math.random() * 0.6);
        } else {
          tmpCol.copy(colViolet).lerp(colWhite, Math.random() * 0.7);
        }
        size = 0.75 + Math.pow(Math.random(), 3.2) * 3.4;
      } else {
        // Deep-sky all-around background stars
        const r = 46 + Math.random() * 84;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
        tmpCol.copy(Math.random() < 0.5 ? colWhite : colBlueHot);
        size = 0.85 + Math.pow(Math.random(), 2.8) * 3.8;
      }

      starPos[i * 3] = x;
      starPos[i * 3 + 1] = y;
      starPos[i * 3 + 2] = z;
      starCols[i * 3] = tmpCol.r;
      starCols[i * 3 + 1] = tmpCol.g;
      starCols[i * 3 + 2] = tmpCol.b;
      starSizes[i] = size;
      starPhases[i] = Math.random() * 10.0;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starCols, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

    const starUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) }
    };
    const starMat = new THREE.ShaderMaterial({
      vertexShader: SHADERS.STAR_VERT,
      fragmentShader: SHADERS.STAR_FRAG,
      uniforms: starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const stars = new THREE.Points(starGeo, starMat);
    milkyWayGroup.add(stars);

    // Volumetric Milky Way Dust & Galactic Core Clouds along the tilted plane
    const mwClouds = [
      { ang: 0.6,  r: 72, y: 0,    colA: 'rgba(253,230,138,0.16)', colB: 'rgba(245,158,11,0.03)', scale: 52 },
      { ang: 1.25, r: 78, y: 2.5,  colA: 'rgba(139,92,246,0.15)',  colB: 'rgba(56,189,248,0.03)', scale: 48 },
      { ang: 2.35, r: 76, y: -2.0, colA: 'rgba(14,165,233,0.14)',  colB: 'rgba(16,185,129,0.03)', scale: 50 },
      { ang: 3.65, r: 80, y: 1.5,  colA: 'rgba(99,102,241,0.14)',  colB: 'rgba(139,92,246,0.02)', scale: 54 },
      { ang: 4.95, r: 74, y: -1.5, colA: 'rgba(16,185,129,0.13)',  colB: 'rgba(14,165,233,0.02)', scale: 46 },
      { ang: 5.85, r: 70, y: 0.8,  colA: 'rgba(251,191,36,0.14)',  colB: 'rgba(139,92,246,0.03)', scale: 50 }
    ];
    mwClouds.forEach(function (mc) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createGlowTexture(mc.colA, mc.colB),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.62
      }));
      sp.position.set(Math.cos(mc.ang) * mc.r, mc.y, Math.sin(mc.ang) * mc.r);
      sp.scale.set(mc.scale, mc.scale * 0.58, 1);
      milkyWayGroup.add(sp);
    });

    // Subtle Lighting
    scene.add(new THREE.AmbientLight(0x94a3b8, 0.65));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(12, 16, 14);
    scene.add(keyLight);

    // =========================================================================
    // CENTRAL UNIVERSE CORE / SINGULARITY (0, 0, 0)
    // =========================================================================
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x0b1224 })
    );
    coreSphere.userData = { type: 'center' };
    coreGroup.add(coreSphere);
    const clickableMeshes = [coreSphere];

    const coreHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(56,189,248,0.65)', 'rgba(16,185,129,0.18)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    coreHalo.scale.set(4.6, 4.6, 1);
    coreGroup.add(coreHalo);

    const coreRing1 = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.00, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false })
    );
    coreRing1.rotation.x = Math.PI * 0.42;
    coreGroup.add(coreRing1);

    const coreRing2 = new THREE.Mesh(
      new THREE.RingGeometry(1.22, 1.26, 64),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
    );
    coreRing2.rotation.x = -Math.PI * 0.35;
    coreRing2.rotation.y = Math.PI * 0.25;
    coreGroup.add(coreRing2);

    // =========================================================================
    // 3D DEPTH-STAGGERED PILLAR PLACEMENT (Matching image_1cc1dd.jpg)
    // Foreground right: Hero Kai & AI OS | Mid-background left: AvEsLution & Community
    // =========================================================================
    const pillarBaseCoords = [
      new THREE.Vector3(4.9, 2.7, 4.4),    // 0: Hero Kai (foreground upper-right)
      new THREE.Vector3(-6.6, 1.6, -3.8),  // 1: AvEsLution (mid-back upper-left)
      new THREE.Vector3(3.8, -3.0, 3.2),   // 2: AI OS (foreground lower-right)
      new THREE.Vector3(-5.6, -3.1, -4.4)  // 3: Community (mid-back lower-left)
    ];

    // Complementary dual colors for the video_1.mp4-style 3D energy swirls
    const swirlPalettes = [
      ['#10b981', '#fde047'], // Hero Kai: Emerald + Warm Gold
      ['#f59e0b', '#fb7185'], // AvEsLution: Amber + Rose-Gold
      ['#8b5cf6', '#22d3ee'], // AI OS: Violet + Electric Cyan
      ['#0ea5e9', '#e0f2fe']  // Community: Sky Cyan + Frost White
    ];

    const labelsLayer = document.getElementById('labels-layer');
    const pillarEntries = [];
    const moonById = {};
    const leyPhotons = [];
    const dummyObj = new THREE.Object3D();

    // Central Singularity Label
    const centerLabel = document.createElement('button');
    centerLabel.type = 'button';
    centerLabel.className = 'pillar-label';
    centerLabel.innerHTML =
      '<span class="pillar-label-title" style="color:#f8fafc">' + DATA.repositories.length + ' REPOS</span>' +
      '<span class="pillar-label-meta">COSMOS CORE</span>';
    centerLabel.addEventListener('click', function () {
      events.emit('camera:reset');
    });
    if (labelsLayer) labelsLayer.appendChild(centerLabel);

    DATA.pillars.forEach(function (pillar, idx) {
      const group = new THREE.Group();
      group.position.copy(pillarBaseCoords[idx]);
      scene.add(group);

      // 1. Crisp 3D Spherical Core
      const orbGeo = new THREE.SphereGeometry(1.72, 64, 64);
      const orbUniforms = {
        uTime: { value: 0 },
        uElement: { value: pillar.elementIndex },
        uHover: { value: 0 },
        uFocus: { value: 0 }
      };
      const orbMat = new THREE.ShaderMaterial({
        vertexShader: SHADERS.ORB_VERT,
        fragmentShader: SHADERS.ORB_FRAG,
        uniforms: orbUniforms
      });
      const orbMesh = new THREE.Mesh(orbGeo, orbMat);
      orbMesh.userData = { type: 'pillar', pillarId: pillar.id };
      group.add(orbMesh);
      clickableMeshes.push(orbMesh);

      // 2. Soft Animated Elemental Light Aura
      const auraGeo = new THREE.SphereGeometry(2.28, 48, 48);
      const auraUniforms = {
        uTime: { value: 0 },
        uElement: { value: pillar.elementIndex },
        uHover: { value: 0 },
        uFocus: { value: 0 }
      };
      const auraMat = new THREE.ShaderMaterial({
        vertexShader: SHADERS.AURA_VERT,
        fragmentShader: SHADERS.AURA_FRAG,
        uniforms: auraUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });
      const auraMesh = new THREE.Mesh(auraGeo, auraMat);
      auraMesh.renderOrder = 2;
      group.add(auraMesh);

      // 3. Volumetric Radial Glow Sprite (from gemini-code reference)
      const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createGlowTexture(pillar.glowColor, pillar.color),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.42
      }));
      glowSprite.scale.set(7.6, 7.6, 1);
      group.add(glowSprite);

      // 4. 3 Intersecting 3D Energy Swirl Arcs (from video_1.mp4)
      const swirlGroup = new THREE.Group();
      group.add(swirlGroup);
      const swirlUniformsList = [];
      const swirlArcs = [];
      const [colHexA, colHexB] = swirlPalettes[idx];
      const swirlConfigs = [
        { rx: 2.38, ry: 1.88, tiltX: 0.65, tiltY: 0.35, tiltZ: 0.25, speed: 0.62, span: Math.PI * 1.45, colorIdx: 0 },
        { rx: 2.52, ry: 2.02, tiltX: -0.78, tiltY: 0.55, tiltZ: -0.45, speed: -0.52, span: Math.PI * 1.35, colorIdx: 1 },
        { rx: 2.18, ry: 2.28, tiltX: 0.28, tiltY: -0.82, tiltZ: 0.72, speed: 0.44, span: Math.PI * 1.25, colorIdx: 0 }
      ];

      swirlConfigs.forEach(function (sc, sIdx) {
        const pts = [];
        const segs = 48;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * sc.span;
          pts.push(new THREE.Vector3(Math.cos(a) * sc.rx, Math.sin(a) * sc.ry, Math.sin(a * 2.0) * 0.16));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.032, 6, false);
        const uSwirl = {
          uColorA: { value: new THREE.Color(sc.colorIdx === 0 ? colHexA : colHexB) },
          uColorB: { value: new THREE.Color(sc.colorIdx === 0 ? colHexB : colHexA) },
          uTime: { value: 0 },
          uHover: { value: 0 },
          uPhase: { value: idx * 2.1 + sIdx * 1.7 }
        };
        const tubeMat = new THREE.ShaderMaterial({
          vertexShader: SHADERS.SWIRL_VERT,
          fragmentShader: SHADERS.SWIRL_FRAG,
          uniforms: uSwirl,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const pivot = new THREE.Group();
        pivot.rotation.set(sc.tiltX, sc.tiltY, sc.tiltZ);
        const arcMesh = new THREE.Mesh(tubeGeo, tubeMat);
        pivot.add(arcMesh);

        // Glowing leading energy mote at the tip of the swirl arc
        const tipPt = pts[pts.length - 4];
        const mote = new THREE.Sprite(new THREE.SpriteMaterial({
          map: createGlowTexture('#ffffff', sc.colorIdx === 0 ? colHexB : colHexA),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        }));
        mote.position.copy(tipPt);
        mote.scale.set(0.42, 0.42, 1);
        pivot.add(mote);

        swirlGroup.add(pivot);
        swirlUniformsList.push(uSwirl);
        swirlArcs.push({ pivot: pivot, speed: sc.speed });
      });

      // 5. InstancedMesh Orbiting Elemental Shards (1 draw call per pillar)
      const shardCount = 32;
      const shardGeo = idx % 2 === 0
        ? new THREE.OctahedronGeometry(0.095, 0)
        : new THREE.TetrahedronGeometry(0.105, 0);
      const shardMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pillar.glowColor),
        emissive: new THREE.Color(pillar.color),
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.2
      });
      const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
      const shardSeeds = [];
      for (let s = 0; s < shardCount; s++) {
        shardSeeds.push({
          radius: 2.35 + Math.random() * 1.15,
          speed: (0.16 + Math.random() * 0.22) * (s % 2 === 0 ? 1 : -1),
          angle: Math.random() * Math.PI * 2,
          tilt: (Math.random() - 0.5) * 1.1,
          scale: 0.65 + Math.random() * 0.72
        });
      }
      group.add(shards);

      // 6. Glowing 3D Curved Interconnection Ley-Line from Core (0,0,0) -> Pillar
      const midPt = pillarBaseCoords[idx].clone().multiplyScalar(0.5);
      midPt.y += (idx % 2 === 0 ? 1.4 : -1.2);
      const leyCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0),
        midPt,
        pillarBaseCoords[idx].clone()
      );
      const leyGeo = new THREE.BufferGeometry().setFromPoints(leyCurve.getPoints(40));
      const leyMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(pillar.color),
        transparent: true,
        opacity: 0.34
      });
      const leyLine = new THREE.Line(leyGeo, leyMat);
      scene.add(leyLine);

      // Two traveling luminous photons per Ley-Line
      for (let p = 0; p < 2; p++) {
        const phSprite = new THREE.Sprite(new THREE.SpriteMaterial({
          map: createGlowTexture('#ffffff', pillar.color),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        }));
        phSprite.scale.set(0.65, 0.65, 1);
        scene.add(phSprite);
        leyPhotons.push({
          pillarId: pillar.id,
          curve: leyCurve,
          sprite: phSprite,
          t: (idx * 0.23 + p * 0.5) % 1,
          speed: 0.16
        });
      }

      // 7. 3D Procedural Glass Repo Cards + Energy Tether Lines (maintains v12.5 3D card design)
      const moons = [];
      function attachRepoCard(repo, rIdx, totalCount) {
        const cardTexObj = global.CosmosApp.RepoCardTexture
          ? global.CosmosApp.RepoCardTexture.create(THREE, repo, pillar)
          : null;
        const mGeo = new THREE.PlaneGeometry(1.78, 1.04);
        const mMat = new THREE.MeshBasicMaterial({
          map: cardTexObj ? cardTexObj.texture : null,
          color: cardTexObj ? 0xffffff : new THREE.Color(pillar.color),
          transparent: true,
          opacity: 0.94,
          side: THREE.DoubleSide
        });
        const mMesh = new THREE.Mesh(mGeo, mMat);
        mMesh.userData = { type: 'repo', repoId: repo.id, pillarId: pillar.id };
        group.add(mMesh);
        clickableMeshes.push(mMesh);

        const tetherGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(3.4, 0, 0)
        ]);
        const tetherMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(pillar.color),
          transparent: true,
          opacity: 0.24
        });
        const tether = new THREE.Line(tetherGeo, tetherMat);
        group.add(tether);

        const moonEntry = {
          repo: repo,
          pillar: pillar,
          pillarId: pillar.id,
          mesh: mMesh,
          cardTexObj: cardTexObj,
          tether: tether,
          angleOffset: (rIdx / Math.max(1, totalCount)) * Math.PI * 2,
          orbitRadius: 3.35 + (rIdx % 2) * 0.85,
          yAmp: 0.72 + (rIdx % 3) * 0.36
        };
        moons.push(moonEntry);
        moonById[repo.id] = moonEntry;
      }

      const repos = DATA.repositories.filter(function (r) { return r.pillar === pillar.id; });
      repos.forEach(function (repo, rIdx) {
        attachRepoCard(repo, rIdx, repos.length);
      });

      const pLabel = document.createElement('button');
      pLabel.type = 'button';
      pLabel.className = 'pillar-label';
      pLabel.innerHTML =
        '<span class="pillar-label-title" style="color:' + pillar.glowColor + '">' + pillar.name + '</span>' +
        '<span class="pillar-label-meta">' + pillar.element + ' • ' + pillar.repoCount + ' Repos</span>';
      pLabel.addEventListener('click', function () {
        events.emit('pillar:focus', pillar.id);
      });
      if (labelsLayer) labelsLayer.appendChild(pLabel);

      pillarEntries.push({
        pillar: pillar,
        group: group,
        basePos: pillarBaseCoords[idx].clone(),
        orbUniforms: orbUniforms,
        auraUniforms: auraUniforms,
        glowSprite: glowSprite,
        swirlUniformsList: swirlUniformsList,
        swirlArcs: swirlArcs,
        leyLine: leyLine,
        shards: shards,
        shardSeeds: shardSeeds,
        moons: moons,
        attachRepoCard: attachRepoCard,
        label: pLabel,
        hoverVal: 0,
        focusVal: 0,
        moonPhase: 0
      });
    });

    // Cross-Pillar 3D Wormhole Lines Group (dynamically tracks orbiting moons every frame)
    const wormholeGroup = new THREE.Group();
    scene.add(wormholeGroup);
    let activeWormholes = [];

    function rebuildWormholes(repoId) {
      while (wormholeGroup.children.length > 0) {
        const ch = wormholeGroup.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
      }
      activeWormholes = [];
      if (!repoId || !moonById[repoId]) return;
      const src = moonById[repoId];
      const srcPillar = DATA.pillars.find(function (p) { return p.id === src.pillarId; });
      const col = new THREE.Color(srcPillar ? srcPillar.glowColor : '#38bdf8');

      (src.repo.neighbors || []).forEach(function (nId) {
        const dst = moonById[nId];
        if (!dst) return;
        const segs = 28;
        const positions = new Float32Array((segs + 1) * 3);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.68 });
        const line = new THREE.Line(geo, mat);
        wormholeGroup.add(line);
        activeWormholes.push({ src: src, dst: dst, geo: geo, segs: segs });
      });
    }

    const whA = new THREE.Vector3();
    const whB = new THREE.Vector3();
    const whMid = new THREE.Vector3();
    function updateActiveWormholes() {
      for (let i = 0; i < activeWormholes.length; i++) {
        const w = activeWormholes[i];
        w.src.mesh.getWorldPosition(whA);
        w.dst.mesh.getWorldPosition(whB);
        whMid.copy(whA).add(whB).multiplyScalar(0.5);
        whMid.y += 2.2;
        const attr = w.geo.attributes.position;
        for (let s = 0; s <= w.segs; s++) {
          const t = s / w.segs;
          const inv = 1 - t;
          const x = inv * inv * whA.x + 2 * inv * t * whMid.x + t * t * whB.x;
          const y = inv * inv * whA.y + 2 * inv * t * whMid.y + t * t * whB.y;
          const z = inv * inv * whA.z + 2 * inv * t * whMid.z + t * t * whB.z;
          attr.setXYZ(s, x, y, z);
        }
        attr.needsUpdate = true;
      }
    }

    events.on('repo:select', function (repoId) {
      rebuildWormholes(repoId);
    });

    // =========================================================================
    // TRUE 3D INTERACTION: Left-Drag = 360° Orbit | Right/Shift-Drag = Pull/Pan | Wheel/Pinch = Zoom
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const domEl = renderer.domElement;

    let pointerMode = null;
    let dragStart = { x: 0, y: 0 };
    let movedDistance = 0;
    const activeTouches = new Map();
    let lastPinchDist = 0;

    function updatePointer(clientX, clientY) {
      const rect = domEl.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    domEl.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });

    domEl.addEventListener('pointerdown', function (ev) {
      events.emit('hint:dismiss');
      domEl.setPointerCapture(ev.pointerId);
      activeTouches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (activeTouches.size === 2) {
        const pts = Array.from(activeTouches.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        pointerMode = 'pinch';
        return;
      }

      pointerMode = (ev.button === 2 || ev.shiftKey) ? 'pan' : 'orbit';
      dragStart.x = ev.clientX;
      dragStart.y = ev.clientY;
      movedDistance = 0;
      domEl.style.cursor = 'grabbing';
    });

    domEl.addEventListener('pointermove', function (ev) {
      updatePointer(ev.clientX, ev.clientY);

      if (activeTouches.has(ev.pointerId)) {
        activeTouches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      }

      if (pointerMode === 'pinch' && activeTouches.size === 2) {
        const pts = Array.from(activeTouches.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist > 0) {
          const delta = (lastPinchDist - dist) * 0.045;
          camRig.desiredSpherical.radius = Math.max(
            camRig.minRadius,
            Math.min(camRig.maxRadius, camRig.desiredSpherical.radius + delta)
          );
        }
        lastPinchDist = dist;
        return;
      }

      if (pointerMode === 'orbit') {
        const dx = ev.clientX - dragStart.x;
        const dy = ev.clientY - dragStart.y;
        movedDistance += Math.hypot(dx, dy);
        dragStart.x = ev.clientX;
        dragStart.y = ev.clientY;

        camRig.desiredSpherical.theta -= dx * 0.0075;
        camRig.desiredSpherical.phi = Math.max(
          camRig.minPhi,
          Math.min(camRig.maxPhi, camRig.desiredSpherical.phi - dy * 0.0065)
        );
        return;
      }

      if (pointerMode === 'pan') {
        const dx = ev.clientX - dragStart.x;
        const dy = ev.clientY - dragStart.y;
        movedDistance += Math.hypot(dx, dy);
        dragStart.x = ev.clientX;
        dragStart.y = ev.clientY;

        const panScale = camRig.desiredSpherical.radius * 0.0014;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
        camRig.desiredTarget.addScaledVector(right, -dx * panScale);
        camRig.desiredTarget.addScaledVector(up, dy * panScale);
        camRig.desiredTarget.clampLength(0, 20);
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        state.hoveredPillarId = ud.pillarId || null;
        state.hoveredRepoId = ud.type === 'repo' ? ud.repoId : null;
        domEl.style.cursor = 'pointer';
      } else {
        state.hoveredPillarId = null;
        state.hoveredRepoId = null;
        domEl.style.cursor = 'grab';
      }
    });

    function endPointer(ev) {
      activeTouches.delete(ev.pointerId);
      if (activeTouches.size < 2 && pointerMode === 'pinch') {
        pointerMode = null;
        lastPinchDist = 0;
      }
      if (activeTouches.size === 0) {
        pointerMode = null;
        domEl.style.cursor = state.hoveredPillarId ? 'pointer' : 'grab';
      }
    }

    domEl.addEventListener('pointerup', endPointer);
    domEl.addEventListener('pointercancel', endPointer);

    domEl.addEventListener('wheel', function (ev) {
      events.emit('hint:dismiss');
      ev.preventDefault();
      const zoomFactor = 1 + Math.sign(ev.deltaY) * Math.min(0.18, Math.abs(ev.deltaY) * 0.0012);
      camRig.desiredSpherical.radius = Math.max(
        camRig.minRadius,
        Math.min(camRig.maxRadius, camRig.desiredSpherical.radius * zoomFactor)
      );
    }, { passive: false });

    domEl.addEventListener('click', function (ev) {
      if (movedDistance > 6) return;
      updatePointer(ev.clientX, ev.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length === 0) return;
      const ud = hits[0].object.userData;
      if (ud.type === 'repo') {
        events.emit('repo:select', ud.repoId);
      } else if (ud.type === 'pillar') {
        events.emit('pillar:focus', ud.pillarId);
      } else if (ud.type === 'center') {
        events.emit('camera:reset');
      }
    });

    // Camera Focus & Hyperdrive Warp Pulse
    function focusPillar(pillarId) {
      camRig.warpPulse = 1.0;
      if (!pillarId) {
        camRig.desiredTarget.set(0, 0, 0);
        camRig.desiredSpherical.set(28.5, Math.PI * 0.45, 0.12);
        rebuildWormholes(null);
        return;
      }
      const entry = pillarEntries.find(function (e) { return e.pillar.id === pillarId; });
      if (!entry) return;
      camRig.desiredTarget.copy(entry.basePos);
      camRig.desiredSpherical.radius = 9.4;
      camRig.desiredSpherical.phi = Math.PI * 0.46;
    }

    events.on('pillar:focus', function (pillarId) {
      const nextId = state.focusedPillarId === pillarId ? null : pillarId;
      global.CosmosApp.setState({ focusedPillarId: nextId, tourActive: false });
      focusPillar(nextId);
      updateActiveWormholes();

      if (global.CosmosApp.moduleLoader) {
        global.CosmosApp.moduleLoader.notifyPillarFocus(nextId);
      }
    });

    events.on('camera:reset', function () {
      global.CosmosApp.setState({ focusedPillarId: null, tourActive: false });
      focusPillar(null);
    });

    function onResize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.fov = w < 720 ? 52 : 38;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);
    onResize();

    // Animation Loop
    let elapsed = 0;
    let lastTime = performance.now();
    let tourTimer = 0;
    let tourIndex = 0;
    const projVec = new THREE.Vector3();

    function projectToScreen(worldPos) {
      projVec.copy(worldPos).project(camera);
      return {
        x: (projVec.x * 0.5 + 0.5) * container.clientWidth,
        y: (-projVec.y * 0.5 + 0.5) * container.clientHeight,
        visible: projVec.z < 1
      };
    }

    function animate(now) {
      requestAnimationFrame(animate);
      if (document.visibilityState === 'hidden') {
        lastTime = now;
        return;
      }
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const dt = state.calmMode ? 0 : rawDt * state.timeScale;
      elapsed += dt;

      if (global.CosmosApp.health) global.CosmosApp.health.tickFrame();

      if (state.tourActive && !state.calmMode) {
        tourTimer += rawDt;
        camRig.desiredSpherical.theta += rawDt * 0.16;
        if (tourTimer >= 5.5) {
          tourTimer = 0;
          tourIndex = (tourIndex + 1) % DATA.pillars.length;
          const pid = DATA.pillars[tourIndex].id;
          global.CosmosApp.setState({ focusedPillarId: pid });
          focusPillar(pid);
        }
      }

      // Smooth Damped 3D Camera
      const damp = state.calmMode ? 0.25 : 0.085;
      camRig.target.lerp(camRig.desiredTarget, damp);
      camRig.spherical.radius += (camRig.desiredSpherical.radius - camRig.spherical.radius) * damp;
      camRig.spherical.phi += (camRig.desiredSpherical.phi - camRig.spherical.phi) * damp;
      camRig.spherical.theta += (camRig.desiredSpherical.theta - camRig.spherical.theta) * damp;
      camRig.warpPulse = Math.max(0, camRig.warpPulse - rawDt * 2.2);
      syncCameraImmediate();

      // Rotate deep space & central singularity rings
      starUniforms.uTime.value = elapsed;
      milkyWayGroup.rotation.y += dt * 0.008;
      coreRing1.rotation.z += dt * 0.35;
      coreRing2.rotation.z -= dt * 0.28;

      const screenCenter = projectToScreen(new THREE.Vector3(0, -1.35, 0));
      if (screenCenter.visible) {
        centerLabel.style.opacity = state.focusedPillarId ? '0.28' : '0.92';
        centerLabel.style.left = screenCenter.x + 'px';
        centerLabel.style.top = screenCenter.y + 'px';
      } else {
        centerLabel.style.opacity = '0';
      }

      // Update Ley-Line Photons
      leyPhotons.forEach(function (ph) {
        const active = state.hoveredPillarId === ph.pillarId || state.focusedPillarId === ph.pillarId;
        ph.t = (ph.t + dt * ph.speed * (active ? 2.2 : 1.0)) % 1;
        ph.curve.getPoint(ph.t, ph.sprite.position);
        const sc = active ? 0.92 : 0.58;
        ph.sprite.scale.set(sc, sc, 1);
      });

      // Update 4 Elemental Pillars
      pillarEntries.forEach(function (entry, idx) {
        const isHovered = state.hoveredPillarId === entry.pillar.id;
        const isFocused = state.focusedPillarId === entry.pillar.id;

        entry.hoverVal += ((isHovered ? 1 : 0) - entry.hoverVal) * 0.09;
        entry.focusVal += ((isFocused ? 1 : 0) - entry.focusVal) * 0.08;

        entry.orbUniforms.uTime.value = elapsed;
        entry.orbUniforms.uHover.value = entry.hoverVal;
        entry.orbUniforms.uFocus.value = entry.focusVal;

        entry.auraUniforms.uTime.value = elapsed;
        entry.auraUniforms.uHover.value = entry.hoverVal;
        entry.auraUniforms.uFocus.value = entry.focusVal;

        entry.glowSprite.material.opacity = 0.38 + entry.hoverVal * 0.25 + entry.focusVal * 0.16;
        entry.leyLine.material.opacity = (isHovered || isFocused) ? 0.68 : 0.28;

        // Animate 3 intersecting 3D Energy Swirl Arcs
        entry.swirlUniformsList.forEach(function (u) {
          u.uTime.value = elapsed;
          u.uHover.value = entry.hoverVal;
        });
        entry.swirlArcs.forEach(function (sa) {
          sa.pivot.rotation.z += dt * sa.speed * (1 + entry.hoverVal * 0.55);
        });

        // Gentle vertical bobbing
        entry.group.position.y = entry.basePos.y + Math.sin(elapsed * 0.7 + idx * 1.4) * 0.14;

        // Update InstancedMesh Shards
        for (let s = 0; s < entry.shardSeeds.length; s++) {
          const seed = entry.shardSeeds[s];
          const a = seed.angle + elapsed * seed.speed;
          const r = seed.radius * (1 + entry.hoverVal * 0.12 + entry.focusVal * 0.1);
          dummyObj.position.set(
            Math.cos(a) * r,
            Math.sin(a * 0.7) * seed.tilt * 1.3,
            Math.sin(a) * r
          );
          dummyObj.rotation.set(a * 0.8, a * 1.1, seed.tilt);
          const sc = seed.scale * (1 + entry.hoverVal * 0.2);
          dummyObj.scale.set(sc, sc, sc);
          dummyObj.updateMatrix();
          entry.shards.setMatrixAt(s, dummyObj.matrix);
        }
        entry.shards.instanceMatrix.needsUpdate = true;

        // Update 3D Glass Repo Cards & Tether Lines (slows to 10% speed when hovered/focused for easy clicking)
        const moonSpeedScale = (isHovered || isFocused) ? 0.10 : 1.0;
        entry.moonPhase += dt * 0.20 * moonSpeedScale;
        entry.moons.forEach(function (m) {
          const angle = m.angleOffset + entry.moonPhase;
          const radius = isFocused ? m.orbitRadius * 1.14 : m.orbitRadius * 0.96;
          const mx = Math.cos(angle) * radius;
          const my = Math.sin(angle * 0.75) * (m.yAmp || 1.05);
          const mz = Math.sin(angle) * radius * 0.78;
          m.mesh.position.set(mx, my, mz);
          m.mesh.lookAt(camera.position);

          const isCardHov = state.hoveredRepoId === m.repo.id;
          const isCardSel = state.selectedRepoId === m.repo.id;
          const targetSc = isCardHov ? 1.38 : (isCardSel ? 1.30 : (isFocused ? 1.14 : 0.92));
          m.mesh.scale.x += (targetSc - m.mesh.scale.x) * 0.14;
          m.mesh.scale.y += (targetSc - m.mesh.scale.y) * 0.14;

          const posAttr = m.tether.geometry.attributes.position;
          posAttr.setXYZ(1, mx, my, mz);
          posAttr.needsUpdate = true;
          m.tether.material.opacity = (isCardHov || isCardSel) ? 0.65 : (isFocused ? 0.34 : 0.16);
        });

        // Project Pillar Label
        const worldPillar = entry.group.position.clone();
        worldPillar.y -= 2.45;
        const screenP = projectToScreen(worldPillar);
        if (screenP.visible) {
          entry.label.style.opacity = (state.focusedPillarId && !isFocused) ? '0.35' : '1';
          entry.label.style.left = screenP.x + 'px';
          entry.label.style.top = screenP.y + 'px';
        } else {
          entry.label.style.opacity = '0';
        }
      });

      updateActiveWormholes();

      if (global.CosmosApp.moduleLoader) {
        global.CosmosApp.moduleLoader.tick(dt, elapsed);
      }

      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);

    // Live GitHub Auto-Sync bridge: refreshes card textures & spawns newly discovered repos
    function syncRepositories() {
      pillarEntries.forEach(function (entry) {
        const pillarRepos = DATA.repositories.filter(function (r) { return r.pillar === entry.pillar.id; });
        entry.pillar.repoCount = pillarRepos.length;

        // Refresh existing card textures & add any newly pushed repos
        pillarRepos.forEach(function (repo) {
          const existing = moonById[repo.id];
          if (existing) {
            existing.repo = repo;
            if (existing.cardTexObj && global.CosmosApp.RepoCardTexture) {
              global.CosmosApp.RepoCardTexture.draw(existing.cardTexObj.canvas, repo, entry.pillar);
              existing.cardTexObj.texture.needsUpdate = true;
            }
          } else {
            entry.attachRepoCard(repo, entry.moons.length, pillarRepos.length);
          }
        });

        // Re-space orbital angles evenly if new repos were added
        entry.moons.forEach(function (m, idx) {
          m.angleOffset = (idx / Math.max(1, entry.moons.length)) * Math.PI * 2;
        });

        if (entry.label) {
          var esc = global.CosmosApp.escHtml || function (v) { return String(v == null ? '' : v); };
          entry.label.innerHTML =
            '<span class="pillar-label-title" style="color:' + esc(entry.pillar.glowColor) + '">' + esc(entry.pillar.name) + '</span>' +
            '<span class="pillar-label-meta">' + esc(entry.pillar.element) + ' • ' + pillarRepos.length + ' Repos</span>';
        }
      });

      if (centerLabel) {
        centerLabel.innerHTML =
          '<span class="pillar-label-title" style="color:#f8fafc">' + DATA.repositories.length + ' REPOS</span>' +
          '<span class="pillar-label-meta">COSMOS CORE</span>';
      }
    }

    return {
      scene: scene,
      syncRepositories: syncRepositories,
      camera: camera,
      renderer: renderer,
      camRig: camRig,
      pillars: pillarEntries,
      moonById: moonById,
      focusPillar: focusPillar,
      createGlowTexture: createGlowTexture
    };
  }

  global.CosmosApp.createCosmosEngine = createCosmosEngine;
})(window);
