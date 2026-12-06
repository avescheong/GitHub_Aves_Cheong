/**
 * Tropical Rainforest Lake — Living Sanctuary Motion Hyperframe Engine (v4.0)
 * Scroll Progression: Dawn (0.00) -> Noon (0.33) -> Ray (0.67) -> Gold (1.00)
 *
 * Interactive Liquid-Mirror Lake Ripple Physics (touch/cursor + falling-leaf
 * splash rings in GLSL) + Dynamic Solar Glitter Path + Perspective Water Waves + Horizon Mist
 * + 3-Octave Organic Painted-Grass Wind + Aerodynamic Bird Silhouettes + Hovering Dragonflies.
 */
(function () {
  'use strict';

  const STAGES = ['dawn', 'noon', 'ray', 'gold'];
  const KEYFRAME_SOURCES = window.__RF_HYPERFRAME_KEYFRAMES__ || [
    './assets/hyperframe/kf1_dawn.webp',
    './assets/hyperframe/kf2_noon.webp',
    './assets/hyperframe/kf3_ray.webp',
    './assets/hyperframe/kf4_gold.webp'
  ];
  const MASK_SOURCE = window.__RF_MOTION_MASK__ || './assets/hyperframe/motion_mask.png';

  const glCanvas = document.getElementById('rf-gl-canvas');
  const fxCanvas = document.getElementById('rf-fx-canvas');
  const runway = document.getElementById('rf-hyperframe-runway');
  if (!glCanvas || !fxCanvas || !runway) return;

  const stageEl = document.querySelector('.rf-hyperframe-stage') || runway;
  const fxCtx = fxCanvas.getContext('2d');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hudButtons = Array.from(document.querySelectorAll('.rf-stage-dot'));
  const progressFill = document.getElementById('rf-progress-fill');
  const scrollCue = document.getElementById('rf-scroll-cue');

  const MAX_RIPPLES = 8;
  const ripplePool = Array.from({ length: MAX_RIPPLES }, () => ({ x: 0.5, y: 0.72, start: -99, strength: 0 }));
  let rippleCursor = 0;

  const state = {
    images: [],
    maskImg: null,
    useWebGL: false,
    isSoftwareGl: false,
    gl: null,
    glProg: null,
    glLocs: {},
    glTextures: [],
    maskTex: null,
    fallbackCtx: null,
    cover: { dx: 0, dy: 0, dw: 1280, dh: 720, scaleX: 1, scaleY: 1, offX: 0, offY: 0 },
    targetProgress: 0.0,
    currentProgress: 0.0,
    manualLockUntil: 0,
    lastStageIdx: -1,
    rafId: 0,
    lastDrawMs: 0,
    dirty: true,
    inView: true,
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    lastPointerRippleTime: 0,
    nextAmbientRippleTime: 2.2,
    stageListeners: []
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => t * t * (3 - 2 * t);

  function lerpColor(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function ax(nx) { return state.cover.dx + nx * state.cover.dw; }
  function ay(ny) { return state.cover.dy + ny * state.cover.dh; }
  function ascale(s) { return s * (state.cover.dw / 1280); }

  function screenToArtUv(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    const sx = (clientX - rect.left) / Math.max(1, rect.width);
    const sy = (clientY - rect.top) / Math.max(1, rect.height);
    return {
      nx: clamp((sx - state.cover.offX) / state.cover.scaleX, 0, 1),
      ny: clamp((sy - state.cover.offY) / state.cover.scaleY, 0, 1)
    };
  }

  function spawnRipple(nx, ny, strength, nowSec) {
    if (nx < 0.25 || nx > 0.77 || ny < 0.63 || ny > 0.85) return;
    ripplePool[rippleCursor] = { x: nx, y: ny, start: nowSec, strength: clamp(strength, 0.2, 1.4) };
    rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
  }

  function getWindGust(t) {
    return 0.65 + 0.35 * Math.sin(t * 0.42) + 0.22 * Math.sin(t * 1.13 + 1.4) + 0.12 * Math.sin(t * 2.31 + 0.6);
  }

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vScreenUv;
    void main() {
      vScreenUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 vScreenUv;
    uniform sampler2D uKf0;
    uniform sampler2D uKf1;
    uniform sampler2D uKf2;
    uniform sampler2D uKf3;
    uniform sampler2D uMask;
    uniform float uTime;
    uniform float uProgress;
    uniform float uWind;
    uniform vec2 uCoverScale;
    uniform vec2 uCoverOffset;
    uniform float uReduced;
    uniform vec4 uRipples[8];

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    vec4 sampleBlended(vec2 uv) {
      float s = clamp(uProgress, 0.0, 1.0) * 3.0;
      if (s < 1.0) {
        return mix(texture2D(uKf0, uv), texture2D(uKf1, uv), smoothstep(0.0, 1.0, s));
      } else if (s < 2.0) {
        return mix(texture2D(uKf1, uv), texture2D(uKf2, uv), smoothstep(0.0, 1.0, s - 1.0));
      } else {
        return mix(texture2D(uKf2, uv), texture2D(uKf3, uv), smoothstep(0.0, 1.0, s - 2.0));
      }
    }

    void main() {
      vec2 screenTopLeft = vec2(vScreenUv.x, 1.0 - vScreenUv.y);
      vec2 uv = (screenTopLeft - uCoverOffset) / uCoverScale;
      uv = clamp(uv, vec2(0.001), vec2(0.999));

      if (uReduced > 0.5) {
        gl_FragColor = sampleBlended(uv);
        return;
      }

      vec3 m = texture2D(uMask, uv).rgb;
      float waterMask = m.r;
      float grassMask = m.g;
      float canopyMask = m.b;

      float nyW = clamp((uv.y - 0.625) / 0.25, 0.0, 1.0);
      float perspFreq = mix(34.0, 12.0, nyW);
      float perspAmp = mix(0.0007, 0.0021, nyW);
      float waterWave =
        sin(nyW * perspFreq - uTime * 2.1 + uv.x * 8.0) * perspAmp +
        sin(nyW * (perspFreq * 1.65) + uTime * 1.45 - uv.x * 13.0) * (perspAmp * 0.42);
      vec2 waterDisp = vec2(waterWave * (0.8 + uWind * 0.35), 0.0);

      float rippleHighlight = 0.0;
      if (waterMask > 0.02) {
        for (int i = 0; i < 8; i++) {
          vec4 rp = uRipples[i];
          float age = uTime - rp.z;
          if (age > 0.0 && age < 3.6 && rp.w > 0.01) {
            vec2 delta = (uv - rp.xy) * vec2(1.0, 2.75);
            float dist = length(delta);
            float radius = age * 0.095;
            float ringDist = dist - radius;
            float env = exp(-ringDist * ringDist * 1900.0) * exp(-age * 0.95) * rp.w;
            float wave = sin(ringDist * 155.0) * env;
            vec2 dir = dist > 0.0005 ? (delta / dist) : vec2(0.0);
            waterDisp += dir * vec2(0.0044, 0.0018) * wave;
            rippleHighlight += max(0.0, wave) * 0.11;
          }
        }
      }
      waterDisp *= waterMask;

      float grassWave =
        sin(uTime * 1.32 - uv.x * 4.8) * 0.56 +
        sin(uTime * 2.41 - uv.x * 9.6 + 1.3) * 0.28 +
        sin(uTime * 3.85 - uv.x * 17.5 + 2.7) * 0.16;
      float dxGrass = grassWave * 0.0056 * (0.72 + uWind * 0.48) * grassMask;
      float dyGrass = abs(grassWave) * 0.0013 * grassMask;

      float dxCanopy = sin(uTime * 1.05 + uv.x * 4.5 + uv.y * 3.0) * 0.0022 * (0.75 + uWind * 0.4) * canopyMask;

      vec2 finalUv = clamp(uv + waterDisp + vec2(dxGrass + dxCanopy, dyGrass), vec2(0.001), vec2(0.999));

      float destWater = texture2D(uMask, finalUv).r;
      if (grassMask > 0.08 && destWater > 0.15) {
        finalUv = mix(finalUv, uv, clamp(destWater * 2.0, 0.0, 1.0));
      }

      vec4 col = sampleBlended(finalUv);

      if (waterMask > 0.02) {
        float sunCenterX = mix(0.52, 0.49, uProgress);
        float sunBand = exp(-pow((uv.x - sunCenterX) / 0.14, 2.0));
        float nA = vnoise(vec2(uv.x * 64.0 + uTime * 0.55, nyW * 48.0 - uTime * 1.25));
        float nB = vnoise(vec2(uv.x * 110.0 - uTime * 0.75, nyW * 84.0 + uTime * 0.95));
        float sparkle = pow(clamp(nA * nB * 1.42 - 0.34, 0.0, 1.0), 3.2) * 2.8;
        float glitterAmt = sparkle * sunBand * waterMask * (0.16 + smoothstep(0.2, 1.0, uProgress) * 0.30);
        vec3 sunTint = mix(vec3(0.88, 0.96, 1.0), vec3(1.0, 0.86, 0.56), smoothstep(0.3, 1.0, uProgress));
        col.rgb += sunTint * (glitterAmt + rippleHighlight * waterMask);
      }

      float mistBand = exp(-pow((uv.y - 0.615) / 0.045, 2.0)) * smoothstep(0.18, 0.36, uv.x) * smoothstep(0.82, 0.64, uv.x);
      float dawnMist = 1.0 - smoothstep(0.0, 0.36, uProgress);
      float rayGoldMist = smoothstep(0.45, 0.82, uProgress) * 0.72;
      float mistDensity = (dawnMist * 0.34 + rayGoldMist * 0.26) * mistBand;
      if (mistDensity > 0.005) {
        float n1 = vnoise(vec2(uv.x * 7.5 - uTime * 0.08, uv.y * 16.0));
        float n2 = vnoise(vec2(uv.x * 14.0 + uTime * 0.05, uv.y * 28.0));
        float mistNoise = smoothstep(0.28, 0.82, n1 * 0.65 + n2 * 0.35);
        vec3 mistCol = mix(vec3(0.86, 0.95, 1.0), vec3(1.0, 0.90, 0.70), smoothstep(0.35, 1.0, uProgress));
        col.rgb = mix(col.rgb, mistCol, mistDensity * mistNoise);
      }

      float sunTip = max(0.0, grassWave) * grassMask * smoothstep(0.30, 1.0, uProgress);
      col.rgb += vec3(0.065, 0.058, 0.016) * sunTip;

      float vig = smoothstep(1.08, 0.32, length((uv - 0.5) * vec2(1.15, 1.0)));
      col.rgb *= mix(0.92, 1.0, vig);

      gl_FragColor = col;
    }
  `;

  function initWebGL() {
    try {
      const gl = glCanvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' });
      if (!gl) return false;
      try {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const rendererStr = String(
          (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '') || gl.getParameter(gl.RENDERER) || ''
        );
        state.isSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen|microsoft basic/i.test(rendererStr);
      } catch (_) {
        state.isSoftwareGl = false;
      }
      try {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const rendererStr = String(
          (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '') || gl.getParameter(gl.RENDERER) || ''
        );
        state.isSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen|microsoft basic/i.test(rendererStr);
      } catch (_) {
        state.isSoftwareGl = false;
      }
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return false;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      state.gl = gl;
      state.glProg = prog;
      state.glLocs = {
        uKf0: gl.getUniformLocation(prog, 'uKf0'),
        uKf1: gl.getUniformLocation(prog, 'uKf1'),
        uKf2: gl.getUniformLocation(prog, 'uKf2'),
        uKf3: gl.getUniformLocation(prog, 'uKf3'),
        uMask: gl.getUniformLocation(prog, 'uMask'),
        uTime: gl.getUniformLocation(prog, 'uTime'),
        uProgress: gl.getUniformLocation(prog, 'uProgress'),
        uWind: gl.getUniformLocation(prog, 'uWind'),
        uCoverScale: gl.getUniformLocation(prog, 'uCoverScale'),
        uCoverOffset: gl.getUniformLocation(prog, 'uCoverOffset'),
        uReduced: gl.getUniformLocation(prog, 'uReduced'),
        uRipples: gl.getUniformLocation(prog, 'uRipples')
      };

      for (let i = 0; i < 5; i++) {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 54, 74, 255]));
        if (i < 4) state.glTextures[i] = tex;
        else state.maskTex = tex;
      }

      gl.uniform1i(state.glLocs.uKf0, 0);
      gl.uniform1i(state.glLocs.uKf1, 1);
      gl.uniform1i(state.glLocs.uKf2, 2);
      gl.uniform1i(state.glLocs.uKf3, 3);
      gl.uniform1i(state.glLocs.uMask, 4);

      state.useWebGL = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  function uploadTexture(unit, tex, img) {
    if (!state.useWebGL || !state.gl || !tex) return;
    const gl = state.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }

  const clouds = Array.from({ length: 7 }, (_, i) => ({
    nx: 0.16 + (i / 7) * 0.72,
    ny: 0.08 + (i % 4) * 0.082 + Math.sin(i * 2.1) * 0.012,
    speed: 0.0046 + (i % 3) * 0.0022,
    width: 145 + (i % 4) * 44,
    height: 28 + (i % 3) * 10,
    alpha: 0.24 + (i % 3) * 0.065,
    puffs: 4 + (i % 2)
  }));

  const birds = [];
  for (let i = 0; i < 5; i++) {
    birds.push({
      nx: 0.18 + i * 0.038 + Math.random() * 0.012,
      ny: 0.15 + Math.abs(i - 2) * 0.024 + Math.random() * 0.01,
      vx: 0.0145 + Math.random() * 0.003,
      vy: -0.0008 + Math.random() * 0.0016,
      size: 6.8 + (i % 2) * 1.8,
      flapSpeed: 4.5 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      glideBias: Math.random() * Math.PI * 2,
      depth: 0.72
    });
  }
  for (let i = 0; i < 4; i++) {
    birds.push({
      nx: 0.15 + i * 0.20,
      ny: 0.22 + (i % 3) * 0.052,
      vx: 0.020 + (i % 2) * 0.0045,
      vy: Math.sin(i * 1.7) * 0.0014,
      size: 10.2 + (i % 2) * 2.4,
      flapSpeed: 3.6 + Math.random() * 0.85,
      phase: Math.random() * Math.PI * 2,
      glideBias: Math.random() * Math.PI * 2,
      depth: 0.94
    });
  }

  const leaves = [];
  function spawnLeaf(isSoft, initialScatter) {
    const fromLeft = Math.random() < 0.5;
    const baseNx = fromLeft ? 0.01 + Math.random() * 0.24 : 0.75 + Math.random() * 0.24;
    const startNy = initialScatter ? Math.random() * 0.90 : -0.04 + Math.random() * 0.24;
    const landsOnLake = !isSoft && Math.random() < 0.35;
    return {
      nx: initialScatter ? clamp(baseNx + (fromLeft ? Math.random() * 0.22 : -Math.random() * 0.22), 0.02, 0.98) : baseNx,
      ny: startNy,
      vy: isSoft ? 0.036 + Math.random() * 0.020 : 0.022 + Math.random() * 0.015,
      vx: (fromLeft ? 1 : -1) * (0.008 + Math.random() * 0.012) + 0.004,
      swayAmp: isSoft ? 0.016 + Math.random() * 0.012 : 0.012 + Math.random() * 0.010,
      swayFreq: 1.15 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.35,
      flipSpeed: 1.6 + Math.random() * 1.6,
      size: isSoft ? 12.0 + Math.random() * 5.5 : 6.6 + Math.random() * 4.8,
      isSoft,
      landsOnLake,
      landY: 0.69 + Math.random() * 0.09,
      paletteIdx: Math.floor(Math.random() * 4),
      alpha: isSoft ? 0.42 + Math.random() * 0.16 : 0.82 + Math.random() * 0.16
    };
  }
  for (let i = 0; i < 24; i++) leaves.push(spawnLeaf(false, true));
  for (let i = 0; i < 6; i++) leaves.push(spawnLeaf(true, true));

  const dragonflies = Array.from({ length: 3 }, (_, i) => ({
    nx: 0.32 + i * 0.18,
    ny: 0.74 + (i % 2) * 0.05,
    tx: 0.38 + i * 0.16,
    ty: 0.73 + (i % 2) * 0.04,
    nextDart: 1.5 + i * 2.1,
    phase: Math.random() * Math.PI * 2,
    facing: 1
  }));

  const motes = Array.from({ length: 32 }, () => ({
    nx: 0.16 + Math.random() * 0.72,
    ny: 0.16 + Math.random() * 0.66,
    vx: 0.003 + Math.random() * 0.005,
    vy: -0.004 - Math.random() * 0.006,
    size: 1.3 + Math.random() * 2.4,
    phase: Math.random() * Math.PI * 2
  }));

  function loadAssets() {
    KEYFRAME_SOURCES.forEach((src, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        state.images[idx] = img;
        uploadTexture(idx, state.glTextures[idx], img);
        state.dirty = true;
        scheduleRender();
      };
      img.src = src;
    });
    const mImg = new Image();
    mImg.decoding = 'async';
    mImg.onload = () => {
      state.maskImg = mImg;
      uploadTexture(4, state.maskTex, mImg);
      state.dirty = true;
      scheduleRender();
    };
    mImg.src = MASK_SOURCE;
  }

  let hasSized = false;
  function resize() {
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = state.isSoftwareGl ? Math.min(rawDpr, 0.75) : Math.min(rawDpr, 2);
    const rawW = stageEl.clientWidth;
    const rawH = stageEl.clientHeight;
    const w = Math.max(1, rawW > 0 ? rawW : window.innerWidth);
    const h = Math.max(1, (rawH < 200 && window.innerHeight >= 400) ? window.innerHeight : (rawH || window.innerHeight));
    const cw = Math.round(w * dpr);
    const ch = Math.round(h * dpr);
    if (hasSized && glCanvas.width === cw && glCanvas.height === ch) return;
    hasSized = true;
    state.dirty = true;
    glCanvas.width = cw;
    glCanvas.height = ch;
    fxCanvas.width = cw;
    fxCanvas.height = ch;

    const imgAspect = 16 / 9;
    const viewAspect = w / h;
    let dw, dh, dx, dy;
    if (viewAspect > imgAspect) {
      dw = cw; dh = cw / imgAspect; dx = 0; dy = (ch - dh) * 0.5;
    } else {
      dh = ch; dw = ch * imgAspect; dx = (cw - dw) * 0.5; dy = 0;
    }
    state.cover = { dx, dy, dw, dh, scaleX: dw / cw, scaleY: dh / ch, offX: dx / cw, offY: dy / ch };
    if (state.useWebGL && state.gl) state.gl.viewport(0, 0, cw, ch);
  }

  function pollScrollProgress(now) {
    if (now < state.manualLockUntil) return;
    const rect = runway.getBoundingClientRect();
    const stageH = stageEl.clientHeight || window.innerHeight;
    const maxScroll = Math.max(1, runway.offsetHeight - stageH);
    state.targetProgress = clamp(-rect.top / maxScroll, 0, 1);
  }

  function drawBaseFallback(progress) {
    if (!state.fallbackCtx) state.fallbackCtx = glCanvas.getContext('2d', { alpha: false });
    const ctx = state.fallbackCtx;
    const imgs = state.images;
    if (!imgs[0]) { ctx.fillStyle = '#18445c'; ctx.fillRect(0, 0, glCanvas.width, glCanvas.height); return; }
    const scaled = clamp(progress, 0, 1) * 3;
    const idxA = Math.floor(scaled);
    const idxB = Math.min(idxA + 1, 3);
    const blend = smoothstep(scaled - idxA);
    const { dx, dy, dw, dh } = state.cover;
    ctx.globalAlpha = 1;
    ctx.drawImage(imgs[idxA] || imgs[0], dx, dy, dw, dh);
    if (idxB !== idxA && blend > 0.002 && imgs[idxB]) {
      ctx.globalAlpha = blend;
      ctx.drawImage(imgs[idxB], dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }
  }

  const rippleFlat = new Float32Array(MAX_RIPPLES * 4);
  function renderWebGL(t, progress, wind) {
    const gl = state.gl;
    const L = state.glLocs;
    gl.useProgram(state.glProg);
    gl.uniform1f(L.uTime, t);
    gl.uniform1f(L.uProgress, progress);
    gl.uniform1f(L.uWind, wind);
    gl.uniform2f(L.uCoverScale, state.cover.scaleX, state.cover.scaleY);
    gl.uniform2f(L.uCoverOffset, state.cover.offX, state.cover.offY);
    gl.uniform1f(L.uReduced, reducedMotion ? 1.0 : 0.0);

    for (let i = 0; i < MAX_RIPPLES; i++) {
      const rp = ripplePool[i];
      rippleFlat[i * 4] = rp.x;
      rippleFlat[i * 4 + 1] = rp.y;
      rippleFlat[i * 4 + 2] = rp.start;
      rippleFlat[i * 4 + 3] = rp.strength;
    }
    gl.uniform4fv(L.uRipples, rippleFlat);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function drawMovingClouds(t, progress, wind, px) {
    fxCtx.save();
    fxCtx.beginPath();
    fxCtx.rect(ax(0.14), ay(0.0), ax(0.86) - ax(0.14), ay(0.50));
    fxCtx.clip();

    const topRGB = lerpColor([255, 255, 255], [255, 232, 192], smoothstep(progress));
    const botRGB = lerpColor([196, 218, 240], [238, 188, 152], smoothstep(progress));

    for (const c of clouds) {
      c.nx += c.speed * (0.85 + wind * 0.22) * 0.016;
      if (c.nx > 0.94) c.nx = 0.06;
      const edgeFade = clamp(Math.min((c.nx - 0.14) / 0.15, (0.86 - c.nx) / 0.15), 0, 1);
      if (edgeFade <= 0.01) continue;

      const cx = ax(c.nx) + px * ascale(8);
      const cy = ay(c.ny) + Math.sin(t * 0.22 + c.ny * 10) * ascale(3);
      const w = ascale(c.width);
      const h = ascale(c.height);

      for (let p = 0; p < c.puffs; p++) {
        const pxOff = cx + (p - (c.puffs - 1) / 2) * (w * 0.32);
        const pyOff = cy + Math.sin(p * 1.8) * (h * 0.22);
        const r = h * (0.84 + (p % 2) * 0.38);
        const a = c.alpha * edgeFade;

        const shad = fxCtx.createRadialGradient(pxOff, pyOff + r * 0.25, r * 0.1, pxOff, pyOff + r * 0.2, r * 1.55);
        shad.addColorStop(0, `rgba(${botRGB[0]},${botRGB[1]},${botRGB[2]},${(a * 0.55).toFixed(3)})`);
        shad.addColorStop(1, `rgba(${botRGB[0]},${botRGB[1]},${botRGB[2]},0)`);
        fxCtx.fillStyle = shad;
        fxCtx.beginPath();
        fxCtx.ellipse(pxOff, pyOff + r * 0.18, r * 1.75, r * 0.72, 0, 0, Math.PI * 2);
        fxCtx.fill();

        const lit = fxCtx.createRadialGradient(pxOff, pyOff - r * 0.28, r * 0.08, pxOff, pyOff - r * 0.1, r * 1.45);
        lit.addColorStop(0, `rgba(${topRGB[0]},${topRGB[1]},${topRGB[2]},${a.toFixed(3)})`);
        lit.addColorStop(0.6, `rgba(${topRGB[0]},${topRGB[1]},${topRGB[2]},${(a * 0.45).toFixed(3)})`);
        lit.addColorStop(1, `rgba(${topRGB[0]},${topRGB[1]},${topRGB[2]},0)`);
        fxCtx.fillStyle = lit;
        fxCtx.beginPath();
        fxCtx.ellipse(pxOff, pyOff - r * 0.08, r * 1.55, r * 0.88, 0, 0, Math.PI * 2);
        fxCtx.fill();
      }
    }
    fxCtx.restore();
  }

  function drawBirds(t, progress, px) {
    fxCtx.save();
    fxCtx.beginPath();
    fxCtx.rect(ax(0.13), ay(0.04), ax(0.87) - ax(0.13), ay(0.47) - ay(0.04));
    fxCtx.clip();

    const birdRGB = lerpColor([22, 46, 68], [66, 46, 32], progress);
    for (const b of birds) {
      b.nx += b.vx * 0.016;
      b.ny += b.vy * 0.016 + Math.sin(t * 0.72 + b.phase) * 0.0002;
      if (b.nx > 0.90) { b.nx = 0.11; b.ny = 0.13 + Math.random() * 0.25; }

      const edgeFade = clamp(Math.min((b.nx - 0.13) / 0.08, (0.87 - b.nx) / 0.08), 0, 1);
      if (edgeFade <= 0.01) continue;

      const x = ax(b.nx) + px * ascale(12 * b.depth);
      const y = ay(b.ny);
      const s = ascale(b.size);
      const glideCycle = Math.sin(t * 0.65 + b.glideBias);
      const flapAmp = glideCycle > 0.45 ? 0.18 : 1.0;
      const flap = Math.sin(t * b.flapSpeed + b.phase) * flapAmp;
      const wingTipY = flap * s * 0.62;
      const midY = -s * 0.34 - flap * s * 0.28;

      fxCtx.fillStyle = `rgba(${birdRGB[0]},${birdRGB[1]},${birdRGB[2]},${(0.86 * b.depth * edgeFade).toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.moveTo(x - s * 1.25, y - wingTipY);
      fxCtx.quadraticCurveTo(x - s * 0.55, y + midY - s * 0.12, x, y - s * 0.08);
      fxCtx.quadraticCurveTo(x + s * 0.55, y + midY - s * 0.12, x + s * 1.25, y - wingTipY);
      fxCtx.quadraticCurveTo(x + s * 0.52, y + midY + s * 0.14, x, y + s * 0.14);
      fxCtx.quadraticCurveTo(x - s * 0.52, y + midY + s * 0.14, x - s * 1.25, y - wingTipY);
      fxCtx.closePath();
      fxCtx.fill();
    }
    fxCtx.restore();
  }

  function drawVolumetricAtmosphere(t, progress, px) {
    const rayIntensity = clamp(1 - Math.abs(progress - 0.72) / 0.48, 0, 1);
    const goldWarmth = smoothstep(clamp((progress - 0.52) / 0.48, 0, 1));
    if (rayIntensity <= 0.02 && goldWarmth <= 0.02) return;

    fxCtx.save();
    fxCtx.globalCompositeOperation = 'screen';

    if (rayIntensity > 0.02) {
      const rayColor = lerpColor([255, 250, 224], [255, 204, 128], goldWarmth);
      const beams = [
        { x0: 0.90, y0: -0.06, angle: 2.38, width: 145, len: 1080, alpha: 0.125 },
        { x0: 0.80, y0: -0.09, angle: 2.33, width: 95,  len: 1000, alpha: 0.095 },
        { x0: 0.72, y0: -0.06, angle: 2.28, width: 70,  len: 920,  alpha: 0.075 },
        { x0: 0.97, y0: 0.07,  angle: 2.44, width: 125, len: 940,  alpha: 0.105 },
        { x0: 0.14, y0: -0.05, angle: 0.82, width: 85,  len: 760,  alpha: 0.055 }
      ];
      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        const pulse = 0.78 + 0.22 * Math.sin(t * (0.55 + i * 0.12) + i * 1.9);
        const a = b.alpha * rayIntensity * pulse;
        const ox = ax(b.x0) + px * ascale(10);
        const oy = ay(b.y0);
        const len = ascale(b.len);
        const ex = ox + Math.cos(b.angle) * len;
        const ey = oy + Math.sin(b.angle) * len;

        const grad = fxCtx.createLinearGradient(ox, oy, ex, ey);
        grad.addColorStop(0, `rgba(${rayColor[0]},${rayColor[1]},${rayColor[2]},${a.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${rayColor[0]},${rayColor[1]},${rayColor[2]},${(a * 0.42).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rayColor[0]},${rayColor[1]},${rayColor[2]},0)`);

        const nx = -Math.sin(b.angle) * ascale(b.width);
        const ny = Math.cos(b.angle) * ascale(b.width);

        fxCtx.fillStyle = grad;
        fxCtx.beginPath();
        fxCtx.moveTo(ox - nx * 0.32, oy - ny * 0.32);
        fxCtx.lineTo(ox + nx * 0.32, oy + ny * 0.32);
        fxCtx.lineTo(ex + nx * 1.45, ey + ny * 1.45);
        fxCtx.lineTo(ex - nx * 1.45, ey - ny * 1.45);
        fxCtx.closePath();
        fxCtx.fill();
      }
    }

    const moteBoost = Math.max(rayIntensity, goldWarmth);
    const moteColor = lerpColor([255, 252, 224], [255, 214, 130], goldWarmth);
    for (const m of motes) {
      m.nx += m.vx * 0.016;
      m.ny += m.vy * 0.016;
      if (m.ny < 0.12 || m.nx > 0.94) { m.nx = 0.12 + Math.random() * 0.72; m.ny = 0.84; }
      const glow = 0.3 + 0.7 * Math.sin(t * 1.7 + m.phase) ** 2;
      const a = glow * 0.54 * moteBoost;
      if (a < 0.03) continue;
      fxCtx.fillStyle = `rgba(${moteColor[0]},${moteColor[1]},${moteColor[2]},${a.toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(ax(m.nx) + px * ascale(14), ay(m.ny), ascale(m.size), 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.restore();
  }

  function drawDragonflies(t, progress, px) {
    const vis = smoothstep(clamp((progress - 0.08) / 0.35, 0, 1));
    if (vis < 0.05) return;

    const bodyCol = lerpColor([56, 189, 178], [245, 198, 92], progress);
    for (const d of dragonflies) {
      if (t > d.nextDart) {
        d.tx = 0.30 + Math.random() * 0.40;
        d.ty = 0.68 + Math.random() * 0.12;
        d.facing = d.tx >= d.nx ? 1 : -1;
        d.nextDart = t + 2.2 + Math.random() * 3.4;
      }
      d.nx += (d.tx - d.nx) * 0.045;
      d.ny += (d.ty - d.ny) * 0.045;

      const x = ax(d.nx) + px * ascale(16);
      const y = ay(d.ny) + Math.sin(t * 6.5 + d.phase) * ascale(2.2);
      const s = ascale(4.5);

      fxCtx.save();
      fxCtx.translate(x, y);
      fxCtx.scale(d.facing, 1);

      const wingBlur = 0.25 + 0.35 * Math.abs(Math.sin(t * 36 + d.phase));
      fxCtx.fillStyle = `rgba(240, 252, 255, ${(wingBlur * vis).toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.ellipse(-s * 0.2, -s * 0.55, s * 1.1, s * 0.32, -0.35, 0, Math.PI * 2);
      fxCtx.ellipse(s * 0.3, -s * 0.45, s * 0.9, s * 0.26, 0.25, 0, Math.PI * 2);
      fxCtx.fill();

      fxCtx.strokeStyle = `rgba(${bodyCol[0]},${bodyCol[1]},${bodyCol[2]},${(0.82 * vis).toFixed(3)})`;
      fxCtx.lineWidth = Math.max(1.1, ascale(1.2));
      fxCtx.lineCap = 'round';
      fxCtx.beginPath();
      fxCtx.moveTo(-s * 1.4, s * 0.12);
      fxCtx.lineTo(s * 0.85, -s * 0.05);
      fxCtx.stroke();

      fxCtx.restore();
    }
  }

  function drawFallingLeaves(t, progress, wind, px) {
    const palettes = [
      { lit: [[98, 174, 68], [186, 198, 72]], dark: [[34, 92, 42], [78, 108, 38]] },
      { lit: [[126, 192, 74], [228, 198, 84]], dark: [[48, 112, 46], [108, 126, 44]] },
      { lit: [[74, 146, 62], [148, 166, 58]], dark: [[24, 72, 34], [58, 86, 32]] },
      { lit: [[148, 202, 86], [242, 204, 96]], dark: [[56, 122, 48], [122, 136, 46]] }
    ];

    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      lf.ny += lf.vy * 0.016;
      lf.nx += (lf.vx * (0.75 + wind * 0.45) + Math.sin(t * lf.swayFreq + lf.phase) * lf.swayAmp) * 0.016;
      lf.rot += lf.rotSpeed * 0.016;

      if (lf.landsOnLake && lf.ny >= lf.landY && lf.nx > 0.30 && lf.nx < 0.70) {
        spawnRipple(lf.nx, lf.ny, 0.52, t);
        leaves[i] = spawnLeaf(lf.isSoft, false);
        continue;
      }

      if (lf.ny > 1.05 || lf.nx < -0.05 || lf.nx > 1.05) {
        leaves[i] = spawnLeaf(lf.isSoft, false);
        continue;
      }

      const depthPx = lf.isSoft ? 20 : 12;
      const x = ax(lf.nx) + px * ascale(depthPx);
      const y = ay(lf.ny);
      const s = ascale(lf.size);
      const flipCos = Math.cos(t * lf.flipSpeed + lf.phase);
      const flipScale = 0.28 + 0.72 * Math.abs(flipCos);
      const pal = palettes[lf.paletteIdx];
      const litRGB = lerpColor(pal.lit[0], pal.lit[1], progress);
      const darkRGB = lerpColor(pal.dark[0], pal.dark[1], progress);
      const topTone = flipCos >= 0 ? litRGB : darkRGB;

      fxCtx.save();
      fxCtx.translate(x, y);
      fxCtx.rotate(lf.rot);
      fxCtx.scale(1, flipScale);

      const leafAlpha = lf.isSoft ? lf.alpha * 0.72 : lf.alpha;
      const grad = fxCtx.createLinearGradient(-s, -s * 0.45, s, s * 0.45);
      grad.addColorStop(0, `rgba(${darkRGB[0]},${darkRGB[1]},${darkRGB[2]},${leafAlpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${topTone[0]},${topTone[1]},${topTone[2]},${leafAlpha.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${darkRGB[0]},${darkRGB[1]},${darkRGB[2]},${(leafAlpha * 0.88).toFixed(3)})`);

      if (lf.isSoft) {
        fxCtx.fillStyle = `rgba(${topTone[0]},${topTone[1]},${topTone[2]},${(leafAlpha * 0.24).toFixed(3)})`;
        fxCtx.beginPath();
        fxCtx.ellipse(0, 0, s * 1.18, s * 0.62, 0, 0, Math.PI * 2);
        fxCtx.fill();
      }

      fxCtx.fillStyle = grad;
      fxCtx.beginPath();
      fxCtx.moveTo(-s * 1.05, 0);
      fxCtx.bezierCurveTo(-s * 0.45, -s * 0.62, s * 0.35, -s * 0.48, s * 1.05, -s * 0.04);
      fxCtx.bezierCurveTo(s * 0.35, s * 0.52, -s * 0.45, s * 0.46, -s * 1.05, 0);
      fxCtx.closePath();
      fxCtx.fill();

      fxCtx.strokeStyle = `rgba(232, 250, 198, ${(lf.alpha * 0.44).toFixed(3)})`;
      fxCtx.lineWidth = Math.max(0.65, ascale(0.75));
      fxCtx.beginPath();
      fxCtx.moveTo(-s * 1.25, s * 0.06);
      fxCtx.quadraticCurveTo(0, -s * 0.05, s * 0.88, -s * 0.02);
      fxCtx.stroke();
      fxCtx.restore();
    }
  }

  function syncHudAndEvents(progress) {
    if (progressFill) progressFill.style.width = `${(clamp(progress, 0, 1) * 100).toFixed(1)}%`;
    const stageIdx = Math.min(3, Math.round(progress * 3));
    if (scrollCue && progress > 0.04) scrollCue.classList.add('faded');
    if (stageIdx !== state.lastStageIdx) {
      state.lastStageIdx = stageIdx;
      hudButtons.forEach((btn, i) => btn.classList.toggle('active', i === stageIdx));
      const detail = { progress, stage: STAGES[stageIdx], stageIndex: stageIdx };
      state.stageListeners.forEach((cb) => { try { cb(detail); } catch (_) {} });
      window.dispatchEvent(new CustomEvent('rf:stagechange', { detail }));
    }
  }

  hudButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      state.targetProgress = idx / 3;
      state.manualLockUntil = performance.now() + 1200;
      const stageH = stageEl.clientHeight || window.innerHeight;
      const maxScroll = Math.max(1, runway.offsetHeight - stageH);
      window.scrollTo({ top: runway.offsetTop + (idx / 3) * maxScroll, behavior: 'smooth' });
    });
  });

  function onPointerMove(e) {
    if (!state.inView) return;
    const w = Math.max(1, stageEl.clientWidth || window.innerWidth);
    const h = Math.max(1, stageEl.clientHeight || window.innerHeight);
    const nx = (e.clientX / w) * 2 - 1;
    const ny = (e.clientY / h) * 2 - 1;
    state.mouseX = clamp(nx, -1, 1);
    state.mouseY = clamp(ny, -1, 1);

    const nowSec = performance.now() * 0.001;
    if (nowSec - state.lastPointerRippleTime > 0.16) {
      const uv = screenToArtUv(e.clientX, e.clientY);
      if (uv.nx > 0.28 && uv.nx < 0.74 && uv.ny > 0.64 && uv.ny < 0.83) {
        spawnRipple(uv.nx, uv.ny, 0.72, nowSec);
        state.lastPointerRippleTime = nowSec;
        if (scrollCue) scrollCue.classList.add('faded');
      }
    }
  }

  function onPointerDown(e) {
    if (!state.inView) return;
    const nowSec = performance.now() * 0.001;
    const uv = screenToArtUv(e.clientX, e.clientY);
    spawnRipple(uv.nx, uv.ny, 1.25, nowSec);
    state.dirty = true;
    scheduleRender();
  }

  function scheduleRender() {
    if (!state.rafId && state.inView && !document.hidden) {
      state.rafId = requestAnimationFrame(render);
    }
  }

  function render(now) {
    state.rafId = 0;
    if (!state.inView || document.hidden) return;

    const prevTarget = state.targetProgress;
    pollScrollProgress(now);
    const scrollChanged = Math.abs(state.targetProgress - prevTarget) > 0.0005 ||
      Math.abs(state.targetProgress - state.currentProgress) > 0.002;

    if (state.isSoftwareGl && !state.dirty && !scrollChanged && (now - state.lastDrawMs) < 150) {
      scheduleRender();
      return;
    }
    state.lastDrawMs = now;
    state.dirty = false;

    const t = now * 0.001;

    if (!reducedMotion && t >= state.nextAmbientRippleTime) {
      spawnRipple(0.36 + Math.random() * 0.28, 0.67 + Math.random() * 0.12, 0.58, t);
      state.nextAmbientRippleTime = t + 2.6 + Math.random() * 2.4;
    }

    const lerpRate = state.isSoftwareGl ? 0.38 : 0.13;
    state.currentProgress += (state.targetProgress - state.currentProgress) * lerpRate;
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.06;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.06;

    const wind = getWindGust(t);
    const px = -state.smoothMouseX;

    if (state.useWebGL) renderWebGL(t, state.currentProgress, wind);
    else drawBaseFallback(state.currentProgress);

    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    if (!reducedMotion) {
      drawMovingClouds(t, state.currentProgress, wind, px);
      drawBirds(t, state.currentProgress, px);
      drawVolumetricAtmosphere(t, state.currentProgress, px);
      drawDragonflies(t, state.currentProgress, px);
      drawFallingLeaves(t, state.currentProgress, wind, px);
    }

    syncHudAndEvents(state.currentProgress);
    scheduleRender();
  }

  const onUnlockManual = () => { state.manualLockUntil = 0; };
  const onVisChange = () => { if (!document.hidden && state.inView) scheduleRender(); };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('load', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('wheel', onUnlockManual, { passive: true });
  window.addEventListener('touchmove', onUnlockManual, { passive: true });
  document.addEventListener('visibilitychange', onVisChange);

  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => resize());
    ro.observe(stageEl);
  }

  let io = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        state.inView = visible;
        if (visible) scheduleRender();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(runway);
  }

  window.RainforestHyperframe = {
    getProgress: () => state.currentProgress,
    getStage: () => STAGES[Math.min(3, Math.round(state.currentProgress * 3))],
    setProgress: (p, lockMs) => {
      state.targetProgress = clamp(Number(p) || 0, 0, 1);
      state.manualLockUntil = performance.now() + (lockMs || 2500);
      state.dirty = true;
      scheduleRender();
    },
    triggerRipple: (nx, ny, strength) => {
      spawnRipple(nx, ny, strength || 1.0, performance.now() * 0.001);
      state.dirty = true;
      scheduleRender();
    },
    onStageChange: (cb) => { if (typeof cb === 'function') state.stageListeners.push(cb); },
    destroy: () => {
      if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('load', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('wheel', onUnlockManual);
      window.removeEventListener('touchmove', onUnlockManual);
      document.removeEventListener('visibilitychange', onVisChange);
    }
  };

  initWebGL();
  resize();
  loadAssets();
  scheduleRender();
})();
