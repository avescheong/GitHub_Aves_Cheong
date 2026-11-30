// ============================================================================
// MODULE: COMPLETE REPOSITORY ATLAS + KINETIC 3D COVERFLOW MOTION STAGE
// Supports live GitHub auto-sync, AvEsLuTioN_Kinoframe shader playground,
// 3D pathway dossier flip, Grid View toggle, and newly discovered repos.
// ============================================================================

import { escapeHtml, sanitizeUrl } from '../github-sync.js';

function formatRepoTitle(name) {
  return escapeHtml(name).replace(/([_-])/g, '$1<wbr>');
}

function getRepoMotionArtwork(repo) {
  switch (repo.id) {
    case 'kai-adventures':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <path d="M0 112 Q90 74 180 102 T360 88 L360 140 L0 140 Z" fill="rgba(52,211,153,.26)"/>
        <path class="rm-dash" d="M36 96 C96 54, 152 84, 184 76 S276 50, 310 46" fill="none" stroke="#a7f3d0" stroke-width="2.4"/>
        <circle cx="96" cy="64" r="7" fill="#fde68a"/>
        <circle cx="184" cy="76" r="7" fill="#6ee7b7"/>
        <circle cx="266" cy="62" r="7" fill="#93c5fd"/>
        <circle cx="310" cy="46" r="8" fill="#fde68a"/>
        <circle class="kai-beacon rm-pulse" cx="96" cy="64" r="17" fill="none" stroke="#fde68a" stroke-width="2.5"/>
      </svg>`;
    case 'voice':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <defs><linearGradient id="gv-${escapeHtml(repo.id)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs>
        <g fill="url(#gv-${escapeHtml(repo.id)})">
          ${[28, 54, 80, 106, 132, 158, 184, 210, 236, 262, 288, 314].map((x, i) => {
            const h = [36, 64, 46, 84, 96, 68, 92, 74, 52, 80, 44, 34][i];
            const d = (i * 0.13).toFixed(2);
            return `<rect class="rm-wave" x="${x}" y="${112 - h}" width="12" height="${h}" rx="6" style="animation-delay:${d}s"/>`;
          }).join('')}
        </g>
        <line x1="20" y1="116" x2="340" y2="116" stroke="rgba(191,219,254,.28)" stroke-width="1.5"/>
      </svg>`;
    case 'kinoframe':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <g class="rm-spin" opacity=".7">
          <circle cx="180" cy="70" r="48" fill="none" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="10 8"/>
        </g>
        <g class="rm-spin-rev" opacity=".85">
          <rect x="148" y="38" width="64" height="64" rx="14" fill="rgba(96,165,250,.14)" stroke="#bfdbfe" stroke-width="1.6"/>
        </g>
        <g class="rm-pulse">
          <polygon points="180,36 212,70 180,104 148,70" fill="rgba(147,197,253,.28)" stroke="#eff6ff" stroke-width="1.8"/>
        </g>
      </svg>`;
    case 'hyperframe':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <g class="rm-float" style="animation-delay:0s">
          <rect x="78" y="24" width="152" height="72" rx="10" fill="rgba(147,197,253,.12)" stroke="rgba(191,219,254,.5)" stroke-width="1.4"/>
        </g>
        <g class="rm-float" style="animation-delay:.5s">
          <rect x="108" y="38" width="152" height="72" rx="10" fill="rgba(96,165,250,.22)" stroke="rgba(219,234,254,.72)" stroke-width="1.5"/>
        </g>
        <g class="rm-float" style="animation-delay:1s">
          <rect x="138" y="52" width="144" height="66" rx="10" fill="rgba(37,99,235,.48)" stroke="#eff6ff" stroke-width="1.8"/>
          <line x1="154" y1="74" x2="236" y2="74" stroke="#dbeafe" stroke-width="3" stroke-linecap="round"/>
          <line x1="154" y1="90" x2="210" y2="90" stroke="rgba(219,234,254,.55)" stroke-width="2.5" stroke-linecap="round"/>
        </g>
      </svg>`;
    case 'swift-cut':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <rect x="34" y="42" width="102" height="22" rx="6" fill="rgba(147,197,253,.32)" stroke="#93c5fd" stroke-width="1.2"/>
        <rect x="144" y="42" width="76" height="22" rx="6" fill="rgba(96,165,250,.5)" stroke="#dbeafe" stroke-width="1.2"/>
        <rect x="228" y="42" width="96" height="22" rx="6" fill="rgba(147,197,253,.32)" stroke="#93c5fd" stroke-width="1.2"/>
        <rect x="52" y="74" width="136" height="20" rx="6" fill="rgba(59,130,246,.38)" stroke="#93c5fd" stroke-width="1.2"/>
        <rect x="198" y="74" width="114" height="20" rx="6" fill="rgba(191,219,254,.24)" stroke="#bfdbfe" stroke-width="1.2"/>
        <g class="rm-sweep">
          <line x1="88" y1="22" x2="88" y2="116" stroke="#fbbf24" stroke-width="2.2"/>
          <polygon points="82,22 94,22 88,31" fill="#fbbf24"/>
        </g>
      </svg>`;
    case 'traffic-light':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <rect x="144" y="16" width="72" height="108" rx="18" fill="rgba(6,24,20,.65)" stroke="rgba(167,243,208,.4)" stroke-width="1.6"/>
        <circle class="rm-tl-1" cx="180" cy="40" r="12" fill="#fb7185"/>
        <circle class="rm-tl-2" cx="180" cy="70" r="12" fill="#fbbf24"/>
        <circle class="rm-tl-3" cx="180" cy="100" r="12" fill="#34d399"/>
        <path class="rm-dash" d="M40 70 H134 M226 70 H320" stroke="rgba(167,243,208,.45)" stroke-width="2" fill="none"/>
      </svg>`;
    case 'ice-cream':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <path d="M162 88 L198 88 L180 124 Z" fill="#f59e0b" opacity=".88"/>
        <g class="rm-float" style="animation-delay:0s"><circle cx="180" cy="74" r="19" fill="#6ee7b7"/></g>
        <g class="rm-float" style="animation-delay:.35s"><circle cx="180" cy="52" r="17" fill="#fde68a"/></g>
        <g class="rm-float" style="animation-delay:.7s"><circle cx="180" cy="33" r="14" fill="#fca5a5"/></g>
        <path class="rm-dash" d="M62 72 Q110 34 150 62" stroke="rgba(167,243,208,.55)" stroke-width="2" fill="none"/>
        <path class="rm-dash" d="M210 62 Q250 34 298 72" stroke="rgba(167,243,208,.55)" stroke-width="2" fill="none"/>
      </svg>`;
    case 'pygame-studio':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <rect x="44" y="24" width="272" height="92" rx="12" fill="rgba(4,24,20,.46)" stroke="rgba(110,231,183,.34)" stroke-width="1.4"/>
        <line x1="60" y1="98" x2="300" y2="98" stroke="rgba(110,231,183,.45)" stroke-width="2"/>
        <rect x="210" y="76" width="38" height="22" rx="4" fill="rgba(52,211,153,.35)" stroke="#6ee7b7"/>
        <g class="rm-hop">
          <rect x="86" y="74" width="24" height="24" rx="6" fill="#6ee7b7"/>
          <circle cx="94" cy="83" r="2.2" fill="#062921"/>
          <circle cx="103" cy="83" r="2.2" fill="#062921"/>
        </g>
        <g class="rm-pulse"><circle cx="268" cy="54" r="9" fill="#fbbf24"/></g>
      </svg>`;
    case 'kai-dashboard':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        ${[56, 96, 136, 176, 216, 256, 296].map((x, i) => {
          const h = [34, 54, 44, 72, 62, 84, 96][i];
          return `<rect class="rm-wave" x="${x}" y="${114 - h}" width="22" height="${h}" rx="5" fill="rgba(110,231,183,${0.32 + i * 0.09})" style="animation-delay:${(i * 0.16).toFixed(2)}s"/>`;
        }).join('')}
        <path class="rm-dash" d="M58 84 L106 64 L148 70 L188 44 L228 52 L268 32 L308 24" fill="none" stroke="#fde68a" stroke-width="2.2"/>
      </svg>`;
    case 'capybara':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <path d="M0 112 Q90 88 180 108 T360 100 L360 140 L0 140 Z" fill="rgba(52,211,153,.24)"/>
        <g class="rm-hop">
          <ellipse cx="146" cy="84" rx="26" ry="17" fill="#d99a6c"/>
          <circle cx="168" cy="74" r="12" fill="#d99a6c"/>
          <circle cx="172" cy="72" r="2" fill="#1b140f"/>
          <circle cx="164" cy="64" r="3.5" fill="#b47448"/>
        </g>
        <g class="rm-float"><circle cx="272" cy="42" r="14" fill="rgba(253,230,138,.4)"/></g>
      </svg>`;
    case 'sanjie':
    case 'sanjie-website':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <g class="rm-float" style="animation-delay:0s"><rect x="46" y="28" width="84" height="84" rx="10" fill="rgba(110,231,183,.18)" stroke="#a7f3d0" stroke-width="1.5"/></g>
        <g class="rm-float" style="animation-delay:.4s"><rect x="142" y="20" width="84" height="96" rx="10" fill="rgba(253,230,138,.2)" stroke="#fde68a" stroke-width="1.6"/></g>
        <g class="rm-float" style="animation-delay:.8s"><rect x="238" y="32" width="76" height="80" rx="10" fill="rgba(110,231,183,.22)" stroke="#6ee7b7" stroke-width="1.5"/></g>
      </svg>`;
    case 'colab':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <rect x="48" y="26" width="264" height="24" rx="7" fill="rgba(167,243,208,.16)" stroke="rgba(167,243,208,.36)"/>
        <rect x="48" y="58" width="264" height="24" rx="7" fill="rgba(167,243,208,.24)" stroke="rgba(167,243,208,.55)"/>
        <rect x="48" y="90" width="264" height="24" rx="7" fill="rgba(167,243,208,.14)" stroke="rgba(167,243,208,.32)"/>
        <g class="rm-sweep"><rect x="64" y="64" width="64" height="12" rx="6" fill="#fde68a"/></g>
      </svg>`;
    case 'session-steward':
    case 'agent-steward':
    case 'research-engine':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <g class="rm-spin">
          <circle cx="180" cy="70" r="46" fill="none" stroke="rgba(110,231,183,.34)" stroke-width="1.4" stroke-dasharray="7 6"/>
          <circle cx="180" cy="24" r="6" fill="#6ee7b7"/>
          <circle cx="220" cy="94" r="6" fill="#93c5fd"/>
          <circle cx="140" cy="94" r="6" fill="#fde68a"/>
        </g>
        <path class="rm-dash" d="M62 70 H134 M226 70 H298" stroke="rgba(125,223,200,.5)" stroke-width="1.8" fill="none"/>
        <g class="rm-pulse"><circle cx="180" cy="70" r="16" fill="rgba(52,211,153,.28)" stroke="#7ddfc8" stroke-width="1.8"/></g>
      </svg>`;
    case 'spin-wheel':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <g class="rm-spin rm-wheel-group">
          <circle cx="180" cy="74" r="46" fill="rgba(255,255,255,.08)" stroke="#fde68a" stroke-width="2"/>
          <path d="M180 74 L180 28 A46 46 0 0 1 226 74 Z" fill="rgba(52,211,153,.55)"/>
          <path d="M180 74 L226 74 A46 46 0 0 1 180 120 Z" fill="rgba(251,191,36,.52)"/>
          <path d="M180 74 L180 120 A46 46 0 0 1 134 74 Z" fill="rgba(96,165,250,.52)"/>
          <path d="M180 74 L134 74 A46 46 0 0 1 180 28 Z" fill="rgba(244,114,182,.45)"/>
          <circle cx="180" cy="74" r="11" fill="#fff"/>
        </g>
        <polygon points="173,16 187,16 180,30" fill="#fde68a"/>
      </svg>`;
    case 'kindness-city':
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <path d="M0 108 Q90 92 180 108 T360 104 L360 140 L0 140 Z" fill="rgba(52,211,153,.26)"/>
        <g class="rm-lantern" style="animation-delay:0s"><rect x="86" y="42" width="20" height="28" rx="8" fill="#fbbf24" opacity=".9"/></g>
        <g class="rm-lantern" style="animation-delay:.7s"><rect x="170" y="28" width="24" height="34" rx="10" fill="#fde68a"/></g>
        <g class="rm-lantern" style="animation-delay:1.4s"><rect x="254" y="46" width="20" height="28" rx="8" fill="#fbbf24" opacity=".88"/></g>
      </svg>`;
    default: {
      if (repo.pillar === 2) {
        return `<svg viewBox="0 0 360 140" aria-hidden="true">
          <g class="rm-spin" opacity=".68"><circle cx="180" cy="70" r="46" fill="none" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="9 7"/></g>
          <g class="rm-float" style="animation-delay:0s"><rect x="132" y="42" width="96" height="56" rx="12" fill="rgba(96,165,250,.22)" stroke="#dbeafe" stroke-width="1.6"/></g>
          <path class="rm-dash" d="M36 70 H126 M234 70 H324" stroke="rgba(191,219,254,.55)" stroke-width="2" fill="none"/>
        </svg>`;
      }
      if (repo.pillar === 3) {
        return `<svg viewBox="0 0 360 140" aria-hidden="true">
          <g class="rm-spin">
            <circle cx="180" cy="70" r="44" fill="none" stroke="rgba(167,139,250,.48)" stroke-width="1.5" stroke-dasharray="6 6"/>
            <circle cx="180" cy="26" r="5.5" fill="#c4b5fd"/>
            <circle cx="218" cy="92" r="5.5" fill="#6ee7b7"/>
            <circle cx="142" cy="92" r="5.5" fill="#93c5fd"/>
          </g>
          <g class="rm-pulse"><circle cx="180" cy="70" r="15" fill="rgba(167,139,250,.28)" stroke="#c4b5fd" stroke-width="1.8"/></g>
        </svg>`;
      }
      if (repo.pillar === 4) {
        return `<svg viewBox="0 0 360 140" aria-hidden="true">
          <path d="M0 108 Q90 88 180 106 T360 98 L360 140 L0 140 Z" fill="rgba(251,191,36,.2)"/>
          <g class="rm-lantern" style="animation-delay:0s"><circle cx="110" cy="64" r="14" fill="rgba(253,230,138,.45)" stroke="#fde68a" stroke-width="1.4"/></g>
          <g class="rm-lantern" style="animation-delay:.6s"><circle cx="180" cy="52" r="18" fill="rgba(56,189,248,.35)" stroke="#bae6fd" stroke-width="1.6"/></g>
          <g class="rm-lantern" style="animation-delay:1.2s"><circle cx="250" cy="68" r="13" fill="rgba(110,231,183,.4)" stroke="#a7f3d0" stroke-width="1.4"/></g>
        </svg>`;
      }
      return `<svg viewBox="0 0 360 140" aria-hidden="true">
        <path d="M0 112 Q90 74 180 102 T360 88 L360 140 L0 140 Z" fill="rgba(52,211,153,.28)"/>
        <path class="rm-dash" d="M36 96 C106 42, 232 108, 324 38" fill="none" stroke="#a7f3d0" stroke-width="2.4"/>
        <g class="rm-float" style="animation-delay:0s"><circle cx="104" cy="64" r="8" fill="#fde68a"/></g>
        <g class="rm-float" style="animation-delay:.6s"><circle cx="196" cy="78" r="10" fill="#6ee7b7"/></g>
        <g class="rm-float" style="animation-delay:1.2s"><circle cx="288" cy="48" r="9" fill="#93c5fd"/></g>
      </svg>`;
    }
  }
}

function getRepoInteractivePrompt(repo) {
  switch (repo.id) {
    case 'kai-adventures': return { label: 'Ch. 1 · Print() Valley', hint: 'Click next chapter' };
    case 'sanjie': return { label: 'Comic Panel · 1 / 4', hint: 'Click next panel' };
    case 'sanjie-website': return { label: 'San Jie Live · Chapter 1', hint: 'Click next lesson' };
    case 'spin-wheel': return { label: 'Classroom wheel ready', hint: 'Click to spin' };
    case 'traffic-light': return { label: 'if state == "AUTO":', hint: 'Click to cycle' };
    case 'ice-cream': return { label: 'for i in range(3):', hint: 'Click +scoop' };
    case 'voice': return { label: 'Preset: Storyteller 1.0x', hint: 'Click to tune' };
    case 'swift-cut': return { label: 'Timeline playhead active', hint: 'Click to cut' };
    case 'pygame-studio': return { label: 'Arcade loop · Score 0', hint: 'Click to jump' };
    case 'capybara': return { label: 'Capybara GO · Score 0', hint: 'Click to hop' };
    case 'kindness-city': return { label: 'Penang lanterns · 3 lit', hint: 'Click +lantern' };
    case 'kinoframe': return { label: 'Kinoframe shader · 0 deg', hint: 'Click to shift' };
    case 'hyperframe': return { label: 'Parallax Z · 3 layers', hint: 'Click to pop' };
    case 'colab': return { label: 'Notebook cell [1] idle', hint: 'Click to run' };
    case 'kai-dashboard': return { label: 'Missions · 4/6 synced', hint: 'Click +mission' };
    case 'session-steward':
    case 'agent-steward':
    case 'research-engine': return { label: 'Steward graph synced', hint: 'Click to pulse' };
    default: return { label: repo.isNewFromGitHub ? 'Live GitHub module' : 'Interactive preview', hint: 'Click to pulse' };
  }
}

function handleMotionCanvasInteract(canvas, repo) {
  const readout = canvas.querySelector('.repo-motion-status');
  const count = Number(canvas.dataset.clicks || '0') + 1;
  canvas.dataset.clicks = String(count);

  canvas.classList.remove('is-pulsing');
  void canvas.offsetWidth;
  canvas.classList.add('is-pulsing');
  setTimeout(() => canvas.classList.remove('is-pulsing'), 260);

  if (repo.id === 'spin-wheel') {
    const wheel = canvas.querySelector('.rm-wheel-group');
    const prizes = ['Loop Sprint!', 'Team Bonus!', 'Boss Quiz!', 'Code Remix!'];
    const prevDeg = Number(canvas.dataset.wheelDeg || '0');
    const spinDeg = prevDeg + 540 + Math.floor(Math.random() * 360);
    canvas.dataset.wheelDeg = String(spinDeg);
    if (wheel) {
      wheel.classList.remove('rm-spin');
      wheel.style.transform = `rotate(${spinDeg}deg)`;
    }
    const landed = prizes[Math.floor(((spinDeg % 360) / 90)) % prizes.length];
    if (readout) readout.textContent = `Landed: ${landed}`;
    return;
  }

  if (repo.id === 'traffic-light') {
    const states = [
      { code: '1', text: 'if state == "STOP": halt()' },
      { code: '2', text: 'if state == "AMBER": slow()' },
      { code: '3', text: 'if state == "GO": drive()' }
    ];
    const next = states[(count - 1) % states.length];
    canvas.dataset.manualLight = next.code;
    if (readout) readout.textContent = next.text;
    return;
  }

  if (repo.id === 'ice-cream') {
    const scoops = (count % 5) + 1;
    const colors = ['#6ee7b7', '#fde68a', '#fca5a5', '#93c5fd', '#c4b5fd'];
    const svg = canvas.querySelector('svg');
    if (svg) {
      svg.querySelectorAll('.extra-scoop').forEach((el) => el.remove());
      for (let i = 3; i < scoops; i++) {
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('class', 'extra-scoop rm-float');
        c.setAttribute('cx', String(180 + (i % 2 === 0 ? -18 : 18)));
        c.setAttribute('cy', String(44 - (i - 3) * 14));
        c.setAttribute('r', '13');
        c.setAttribute('fill', colors[i % colors.length]);
        svg.appendChild(c);
      }
    }
    if (readout) readout.textContent = `for i in range(${scoops}): scoop()`;
    return;
  }

  if (repo.id === 'voice') {
    const presets = [
      { speed: 'fast', text: 'Preset: Energetic 1.6x' },
      { speed: 'calm', text: 'Preset: Calm 0.65x' },
      { speed: 'normal', text: 'Preset: Storyteller 1.0x' }
    ];
    const p = presets[(count - 1) % presets.length];
    canvas.dataset.speed = p.speed;
    if (readout) readout.textContent = p.text;
    return;
  }

  if (repo.id === 'swift-cut') {
    const svg = canvas.querySelector('svg');
    if (svg) {
      const x = 60 + ((count * 47) % 240);
      const cutLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      cutLine.setAttribute('x1', String(x));
      cutLine.setAttribute('x2', String(x));
      cutLine.setAttribute('y1', '38');
      cutLine.setAttribute('y2', '100');
      cutLine.setAttribute('stroke', '#f87171');
      cutLine.setAttribute('stroke-width', '2');
      cutLine.setAttribute('stroke-dasharray', '3 3');
      svg.appendChild(cutLine);
    }
    if (readout) readout.textContent = `Razor cut #${count} dropped`;
    return;
  }

  if (repo.id === 'pygame-studio' || repo.id === 'capybara') {
    if (readout) readout.textContent = `${repo.id === 'capybara' ? 'Capybara' : 'Arcade'} · Score +${count * 10}`;
    return;
  }

  if (repo.id === 'kindness-city') {
    const svg = canvas.querySelector('svg');
    if (svg && count <= 6) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      g.setAttribute('class', 'rm-lantern');
      g.setAttribute('x', String(54 + ((count * 59) % 246)));
      g.setAttribute('y', String(32 + ((count * 17) % 32)));
      g.setAttribute('width', '16');
      g.setAttribute('height', '22');
      g.setAttribute('rx', '7');
      g.setAttribute('fill', '#fde68a');
      svg.appendChild(g);
    }
    if (readout) readout.textContent = `Penang lanterns · ${3 + count} lit`;
    return;
  }

  if (repo.id === 'kinoframe') {
    const deg = (count * 45) % 360;
    canvas.style.filter = `hue-rotate(${deg}deg)`;
    if (readout) readout.textContent = `Kinoframe hue · ${deg} deg`;
    return;
  }

  if (repo.id === 'colab') {
    if (readout) readout.textContent = `Cell [${count + 1}] executed · 0.04s`;
    return;
  }

  if (repo.id === 'kai-dashboard') {
    const done = Math.min(6, 4 + (count % 3));
    if (readout) readout.textContent = `Missions · ${done}/6 synced`;
    return;
  }

  if (repo.id === 'kai-adventures') {
    const chapters = [
      { label: 'Ch. 2 · Loop Bridge', cx: 184, cy: 76, fill: '#6ee7b7' },
      { label: 'Ch. 3 · Logic Shrine', cx: 266, cy: 62, fill: '#93c5fd' },
      { label: 'Ch. 4 · Boss Quest!', cx: 310, cy: 46, fill: '#fde68a' },
      { label: 'Ch. 1 · Print() Valley', cx: 96, cy: 64, fill: '#fde68a' }
    ];
    const ch = chapters[(count - 1) % chapters.length];
    const svg = canvas.querySelector('svg');
    if (svg) {
      svg.querySelectorAll('.kai-beacon').forEach((el) => el.remove());
      const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      ring.setAttribute('class', 'kai-beacon rm-pulse');
      ring.setAttribute('cx', String(ch.cx));
      ring.setAttribute('cy', String(ch.cy));
      ring.setAttribute('r', '17');
      ring.setAttribute('fill', 'none');
      ring.setAttribute('stroke', ch.fill);
      ring.setAttribute('stroke-width', '2.5');
      svg.appendChild(ring);
    }
    if (readout) readout.textContent = ch.label;
    return;
  }

  if (repo.id === 'sanjie' || repo.id === 'sanjie-website') {
    const panel = (count % 4) + 1;
    if (readout) {
      readout.textContent = repo.id === 'sanjie-website'
        ? `San Jie Live · Lesson ${panel} / 4`
        : `Comic Panel · ${panel} / 4`;
    }
    return;
  }

  if (repo.id === 'hyperframe') {
    const depth = ((count % 3) + 1) * 12;
    if (readout) readout.textContent = `Parallax Z · +${depth}px depth`;
    return;
  }

  if (repo.pillar === 3) {
    if (readout) readout.textContent = `Checkpoint #${count} verified`;
    return;
  }

  if (readout) readout.textContent = `Interactive pulse #${count}`;
}

function getCircularDelta(index, active, total) {
  let d = index - active;
  if (total >= 5) {
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
  }
  return d;
}

export const atlasStageModule = {
  id: 'atlas-stage',
  mount(ctx) {
    const { store, lenis, syncGitHub } = ctx;
    const gsap = window.gsap;

    const repoGrid = document.getElementById('repoGrid');
    const repoCountText = document.getElementById('repoCountText');
    const repoSearch = document.getElementById('repoSearch');
    const filterLiveBtn = document.getElementById('filterLiveBtn');
    const filterPinnedBtn = document.getElementById('filterPinnedBtn');
    const atlasModeMotionBtn = document.getElementById('atlasModeMotion');
    const atlasModeGridBtn = document.getElementById('atlasModeGrid');
    const atlasDeckNav = document.getElementById('atlasDeckNav');
    const deckPrevBtn = document.getElementById('deckPrevBtn');
    const deckNextBtn = document.getElementById('deckNextBtn');
    const deckScrubber = document.getElementById('deckScrubber');
    const deckCounter = document.getElementById('deckCounter');
    const deckPlayBtn = document.getElementById('deckPlayBtn');
    const githubSyncBtn = document.getElementById('githubSyncBtn');
    const githubSyncStatus = document.getElementById('githubSyncStatus');

    const filterNewBtn = document.getElementById('filterNewBtn');
    const sortLatestBtn = document.getElementById('sortLatestBtn');

    if (!repoGrid || !repoCountText) return;

    let atlasPillar = 'all';
    let atlasQuery = '';
    let atlasLiveOnly = false;
    let atlasPinnedOnly = false;
    let atlasNewOnly = false;
    let atlasSortMode = 'curated'; // 'curated' | 'latest'
    let atlasViewMode = 'motion';
    let activeDeckIdx = 0;
    let currentAtlasMatches = [];
    let deckAutoPlay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let deckHoverPaused = false;
    let deckFlipPaused = false;
    let deckInView = false;
    let deckTimer = null;
    let wheelLockUntil = 0;

    function syncFilterLabels(state) {
      const { total, pillars } = state.counts;
      const newCount = state.registry.repos.filter((r) => r.isNewFromGitHub || r.isSimulatedFuture).length;
      if (filterNewBtn) {
        filterNewBtn.classList.toggle('is-hidden', newCount === 0);
        filterNewBtn.textContent = `New (${newCount})`;
        if (newCount === 0 && atlasNewOnly) {
          atlasNewOnly = false;
          filterNewBtn.classList.remove('is-active');
          filterNewBtn.setAttribute('aria-pressed', 'false');
        }
      }
      const tabLabels = {
        all: `All (${total})`,
        '1': `Hero Kai (${pillars[1]})`,
        '2': `AvEsLution (${pillars[2]})`,
        '3': `AI Continuity (${pillars[3]})`,
        '4': `Community (${pillars[4]})`
      };
      document.querySelectorAll('.filter-tab').forEach((tab) => {
        const key = tab.dataset.pillar;
        if (tabLabels[key]) tab.textContent = tabLabels[key];
      });
      if (repoSearch) {
        repoSearch.placeholder = `Search ${total} repos...`;
      }
    }

    function renderSyncBanner(sync) {
      if (githubSyncStatus) {
        githubSyncStatus.textContent = sync.message || '';
        githubSyncStatus.classList.toggle('is-live', sync.status === 'live' || sync.status === 'cached');
        githubSyncStatus.classList.toggle('is-error', sync.status === 'fallback');
      }
      if (githubSyncBtn) {
        const busy = sync.status === 'syncing';
        githubSyncBtn.disabled = busy;
        githubSyncBtn.classList.toggle('is-syncing', busy);
        githubSyncBtn.setAttribute('aria-busy', busy ? 'true' : 'false');
      }
    }

    function syncDeckPlayClass() {
      const running = atlasViewMode === 'motion' && deckAutoPlay && !deckHoverPaused && !deckFlipPaused && deckInView && currentAtlasMatches.length > 1;
      atlasDeckNav.classList.toggle('is-playing', running);
    }

    function stopDeckTimer() {
      if (deckTimer) {
        clearInterval(deckTimer);
        deckTimer = null;
      }
      syncDeckPlayClass();
    }

    function startDeckTimer() {
      stopDeckTimer();
      if (atlasViewMode !== 'motion' || !deckAutoPlay || deckHoverPaused || deckFlipPaused || !deckInView || currentAtlasMatches.length <= 1) {
        syncDeckPlayClass();
        return;
      }
      syncDeckPlayClass();
      deckTimer = setInterval(() => {
        stepDeck(1);
      }, 4200);
    }

    function clearAllFlips() {
      repoGrid.querySelectorAll('.repo-card.is-flipped').forEach((c) => c.classList.remove('is-flipped'));
      deckFlipPaused = false;
    }

    function layoutMotionDeck(animate = true) {
      if (atlasViewMode !== 'motion') return;
      repoGrid.scrollLeft = 0;
      repoGrid.scrollTop = 0;
      const cards = Array.from(repoGrid.querySelectorAll('.repo-card'));
      const total = cards.length;
      if (!total) {
        atlasDeckNav.classList.add('is-hidden');
        return;
      }
      atlasDeckNav.classList.remove('is-hidden');
      activeDeckIdx = ((activeDeckIdx % total) + total) % total;

      const isMobile = window.innerWidth <= 760;
      const step1 = isMobile ? 256 : 374;
      const step2 = isMobile ? 420 : 644;
      const activeRepo = currentAtlasMatches[activeDeckIdx];
      if (activeRepo) {
        repoGrid.dataset.activePillar = String(activeRepo.pillar);
      }

      cards.forEach((card, idx) => {
        const d = getCircularDelta(idx, activeDeckIdx, total);
        const absD = Math.abs(d);
        const sign = d < 0 ? -1 : 1;
        const isCenter = d === 0;
        if (!isCenter) card.classList.remove('is-flipped');
        card.classList.toggle('is-center', isCenter);
        card.setAttribute('aria-current', isCenter ? 'true' : 'false');

        let props;
        if (isCenter) {
          props = { xPercent: -50, yPercent: -50, x: 0, y: 0, z: 42, rotationY: 0, rotationX: 0, scale: 1, opacity: 1, zIndex: 30 };
        } else if (absD === 1) {
          props = { xPercent: -50, yPercent: -50, x: sign * step1, y: 0, z: -90, rotationY: -sign * 22, rotationX: 0, scale: isMobile ? 0.85 : 0.87, opacity: isMobile ? 0.56 : 0.84, zIndex: 20 };
        } else if (absD === 2) {
          props = { xPercent: -50, yPercent: -50, x: sign * step2, y: 0, z: -210, rotationY: -sign * 34, rotationX: 0, scale: 0.74, opacity: isMobile ? 0 : 0.44, zIndex: 10 };
        } else {
          props = { xPercent: -50, yPercent: -50, x: sign * (step2 + 160), y: 0, z: -320, rotationY: -sign * 40, rotationX: 0, scale: 0.62, opacity: 0, zIndex: 1 };
        }

        card.style.pointerEvents = (isCenter || (!isMobile && absD <= 2) || (isMobile && absD === 1)) ? 'auto' : 'none';
        card.style.visibility = (isCenter || (!isMobile && absD <= 3) || (isMobile && absD <= 1)) ? 'visible' : 'hidden';

        if (animate && gsap) {
          gsap.to(card, { ...props, duration: 0.62, ease: 'power3.out', overwrite: 'auto' });
        } else if (gsap) {
          gsap.set(card, props);
        }
      });

      deckCounter.textContent = `${String(activeDeckIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      const rangeInput = deckScrubber.querySelector('.deck-range');
      if (rangeInput) {
        rangeInput.value = String(activeDeckIdx);
        const pct = total > 1 ? (activeDeckIdx / (total - 1)) * 100 : 100;
        rangeInput.style.setProperty('--deck-pct', `${pct.toFixed(1)}%`);
      } else {
        deckScrubber.querySelectorAll('.deck-tick').forEach((tick, i) => {
          const active = i === activeDeckIdx;
          tick.classList.toggle('is-active', active);
          tick.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      }
    }

    function stepDeck(delta) {
      if (!currentAtlasMatches.length) return;
      clearAllFlips();
      activeDeckIdx = (activeDeckIdx + delta + currentAtlasMatches.length) % currentAtlasMatches.length;
      layoutMotionDeck(true);
    }

    function jumpToRepoIdInDeck(targetId) {
      let idx = currentAtlasMatches.findIndex((r) => r.id === targetId);
      if (idx === -1) {
        atlasPillar = 'all';
        atlasQuery = '';
        atlasLiveOnly = false;
        atlasPinnedOnly = false;
        atlasNewOnly = false;
        if (repoSearch) repoSearch.value = '';
        filterLiveBtn.classList.remove('is-active');
        filterLiveBtn.setAttribute('aria-pressed', 'false');
        filterPinnedBtn.classList.remove('is-active');
        filterPinnedBtn.setAttribute('aria-pressed', 'false');
        if (filterNewBtn) {
          filterNewBtn.classList.remove('is-active');
          filterNewBtn.setAttribute('aria-pressed', 'false');
        }
        document.querySelectorAll('.filter-tab').forEach((t) => {
          const active = t.dataset.pillar === 'all';
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderAtlas();
        idx = currentAtlasMatches.findIndex((r) => r.id === targetId);
      }
      if (idx !== -1) {
        clearAllFlips();
        activeDeckIdx = idx;
        if (atlasViewMode !== 'motion') setAtlasViewMode('motion');
        else layoutMotionDeck(true);
        startDeckTimer();
      }
    }

    function setAtlasViewMode(mode) {
      atlasViewMode = mode;
      clearAllFlips();
      const isMotion = mode === 'motion';
      repoGrid.classList.toggle('is-motion', isMotion);
      atlasModeMotionBtn.classList.toggle('is-active', isMotion);
      atlasModeMotionBtn.setAttribute('aria-pressed', isMotion ? 'true' : 'false');
      atlasModeGridBtn.classList.toggle('is-active', !isMotion);
      atlasModeGridBtn.setAttribute('aria-pressed', !isMotion ? 'true' : 'false');
      atlasDeckNav.classList.toggle('is-hidden', !isMotion || !currentAtlasMatches.length);

      const cards = repoGrid.querySelectorAll('.repo-card');
      if (isMotion) {
        if (gsap && cards.length) {
          gsap.killTweensOf(cards);
          gsap.set(cards, { clearProps: 'transform,opacity,zIndex,pointerEvents,visibility' });
        }
        layoutMotionDeck(false);
        startDeckTimer();
      } else {
        stopDeckTimer();
        if (gsap && cards.length) {
          gsap.killTweensOf(cards);
          gsap.set(cards, { clearProps: 'transform,opacity,zIndex,pointerEvents,visibility' });
          gsap.fromTo(cards,
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.42, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' }
          );
        }
      }
    }

    function getConnectedNodes(repo, state) {
      const outgoing = (repo.linksTo || []).map((id) => state.nodeById[id]).filter(Boolean);
      if (outgoing.length) return outgoing.slice(0, 3);
      const incoming = state.registry.repos.filter((r) => (r.linksTo || []).includes(repo.id));
      return incoming.slice(0, 3);
    }

    function renderAtlas(preserveActiveId = false) {
      const state = store.getState();
      const { registry } = state;
      const prevActiveId = preserveActiveId && currentAtlasMatches[activeDeckIdx]
        ? currentAtlasMatches[activeDeckIdx].id
        : null;

      syncFilterLabels(state);

      const q = atlasQuery.trim().toLowerCase();
      let matches = registry.repos.filter((repo) => {
        if (atlasPillar !== 'all' && String(repo.pillar) !== atlasPillar) return false;
        if (atlasLiveOnly && !repo.liveUrl) return false;
        if (atlasPinnedOnly && !repo.pinned) return false;
        if (atlasNewOnly && !repo.isNewFromGitHub && !repo.isSimulatedFuture) return false;
        if (q) {
          const pillarName = registry.pillars[repo.pillar]?.name || '';
          const topics = (repo.topics || []).join(' ');
          const hay = `${repo.name} ${repo.role} ${repo.language} ${pillarName} ${topics}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (atlasSortMode === 'latest') {
        matches = [...matches].sort((a, b) => {
          if (Boolean(b.isSimulatedFuture) !== Boolean(a.isSimulatedFuture)) {
            return b.isSimulatedFuture ? 1 : -1;
          }
          if (Boolean(b.isNewFromGitHub) !== Boolean(a.isNewFromGitHub)) {
            return b.isNewFromGitHub ? 1 : -1;
          }
          return String(b.pushedAt || '').localeCompare(String(a.pushedAt || ''));
        });
      }

      currentAtlasMatches = matches;
      const restoredIdx = prevActiveId ? matches.findIndex((r) => r.id === prevActiveId) : -1;
      activeDeckIdx = restoredIdx >= 0 ? restoredIdx : 0;
      deckFlipPaused = false;
      repoCountText.textContent = `Showing ${matches.length} of ${registry.repos.length} repositories`;

      if (!matches.length) {
        stopDeckTimer();
        atlasDeckNav.classList.add('is-hidden');
        repoGrid.innerHTML = `<div class="repo-empty">No repositories match "${escapeHtml(atlasQuery)}" with the active filters. Reset a filter to view all ${registry.repos.length} repositories.</div>`;
        return;
      }

      const cardsHtml = matches.map((repo, idx) => {
        const pillar = registry.pillars[repo.pillar] || registry.pillars[4];
        const pathwayObj = registry.pathways[repo.pathway?.[0]] || registry.pathways.A;
        const prompt = getRepoInteractivePrompt(repo);
        const connected = getConnectedNodes(repo, state);
        const num = String(idx + 1).padStart(2, '0');
        const artwork = getRepoMotionArtwork(repo);
        const safeLiveUrl = sanitizeUrl(repo.liveUrl);
        const safeGithubUrl = sanitizeUrl(repo.github);

        return `
          <article class="repo-card${safeLiveUrl ? ' is-live-card' : ''}" data-deck-idx="${idx}" data-pillar="${repo.pillar}" data-repo-id="${escapeHtml(repo.id)}">
            <div class="repo-flipper">
              <div class="repo-face repo-face-front">
                <button class="repo-motion-canvas" type="button" data-pillar="${repo.pillar}" data-play-repo="${escapeHtml(repo.id)}" aria-label="Interact with ${escapeHtml(repo.name)} motion preview">
                  <span class="repo-motion-index">${num} / ${String(matches.length).padStart(2, '0')}</span>
                  ${repo.isNewFromGitHub ? '<span class="repo-motion-live-tag">New on GitHub</span>' : ''}
                  <span class="repo-motion-tag">${escapeHtml(pillar.short)}</span>
                  ${artwork}
                  <span class="repo-motion-live">
                    <span class="repo-motion-status">${escapeHtml(prompt.label)}</span>
                    <span class="repo-motion-hint">${escapeHtml(prompt.hint)}</span>
                  </span>
                </button>

                <div class="repo-card-top">
                  <div class="repo-meta-line">
                    <span>${escapeHtml(pillar.short)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(repo.language)}</span>
                    <span aria-hidden="true">·</span>
                    <span class="${safeLiveUrl ? 'repo-meta-live' : ''}">${escapeHtml(repo.status)}</span>
                    ${repo.pinned ? '<span aria-hidden="true">·</span><span>Pinned</span>' : ''}
                    ${repo.isNewFromGitHub ? '<span aria-hidden="true">·</span><span class="repo-meta-new">Auto-Synced</span>' : ''}
                  </div>
                  <h3 class="repo-title">${formatRepoTitle(repo.name)}</h3>
                  <p class="repo-desc">${escapeHtml(repo.role)}</p>
                </div>

                <div class="repo-actions">
                  ${safeLiveUrl
                    ? `<a class="repo-link-primary" href="${escapeHtml(safeLiveUrl)}" target="_blank" rel="noopener noreferrer">Launch ${escapeHtml(repo.liveLabel)} ↗</a>`
                    : `<a class="repo-link-primary" href="${escapeHtml(safeGithubUrl)}" target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>`
                  }
                  <div class="repo-action-right">
                    <button class="repo-inspect-btn" type="button" data-flip-toggle="${escapeHtml(repo.id)}" aria-label="Flip ${escapeHtml(repo.name)} to pathway dossier">Inspect ↻</button>
                  </div>
                </div>
              </div>

              <div class="repo-face repo-face-back" data-pillar="${repo.pillar}">
                <div class="back-top-row">
                  <span class="back-kicker">Pathway ${escapeHtml(pathwayObj.code)} · Dossier</span>
                  <button class="flip-back-btn" type="button" data-flip-toggle="${escapeHtml(repo.id)}" aria-label="Return to ${escapeHtml(repo.name)} preview">← Preview</button>
                </div>

                <div>
                  <h4 class="back-title">${formatRepoTitle(repo.name)}</h4>
                  <p class="back-pathway">${escapeHtml(pathwayObj.name)} — ${escapeHtml(repo.role)}</p>
                </div>

                <div class="back-specs">
                  <div class="back-spec-item">
                    <span class="back-spec-label">Language</span>
                    <span class="back-spec-val">${escapeHtml(repo.language)}</span>
                  </div>
                  <div class="back-spec-item">
                    <span class="back-spec-label">Status</span>
                    <span class="back-spec-val">${escapeHtml(repo.status)}</span>
                  </div>
                  <div class="back-spec-item">
                    <span class="back-spec-label">${repo.pushedAt ? 'Updated' : 'Hosting'}</span>
                    <span class="back-spec-val">${escapeHtml(repo.pushedAt || (safeLiveUrl ? 'Netlify Live' : 'GitHub Open'))}</span>
                  </div>
                </div>

                <div class="back-links-block">
                  <span class="back-links-label">${(repo.linksTo && repo.linksTo.length) ? 'Feeds into connected repos' : 'Connected ecosystem repos'}</span>
                  <div class="back-links-row">
                    ${connected.map((node) => node.id === 'tgl-orcid'
                      ? `<a class="back-jump-btn" href="${escapeHtml(sanitizeUrl(node.liveUrl))}" target="_blank" rel="noopener noreferrer">${escapeHtml(node.short)} ↗</a>`
                      : `<button class="back-jump-btn" type="button" data-deck-jump="${escapeHtml(node.id)}">${escapeHtml(node.short)} →</button>`
                    ).join('')}
                  </div>
                </div>

                <div class="back-cta-row">
                  ${safeLiveUrl
                    ? `<a class="back-cta-primary" href="${escapeHtml(safeLiveUrl)}" target="_blank" rel="noopener noreferrer">Launch Live App ↗</a>`
                    : `<a class="back-cta-primary" href="${escapeHtml(safeGithubUrl)}" target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>`
                  }
                  <button class="back-cta-secondary" type="button" data-map-focus="${escapeHtml(repo.id)}">Map →</button>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('');

      repoGrid.innerHTML = `
        <button class="stage-edge-btn stage-edge-prev" type="button" aria-label="Previous repository on stage">←</button>
        <button class="stage-edge-btn stage-edge-next" type="button" aria-label="Next repository on stage">→</button>
        ${cardsHtml}
      `;

      const edgePrev = repoGrid.querySelector('.stage-edge-prev');
      const edgeNext = repoGrid.querySelector('.stage-edge-next');
      if (edgePrev) edgePrev.addEventListener('click', (e) => { e.stopPropagation(); stepDeck(-1); startDeckTimer(); });
      if (edgeNext) edgeNext.addEventListener('click', (e) => { e.stopPropagation(); stepDeck(1); startDeckTimer(); });

      if (matches.length > 18) {
        // Auto-scaling scrubber slider for 19..100+ repos so nav bar never overflows
        const pct = matches.length > 1 ? (activeDeckIdx / (matches.length - 1)) * 100 : 100;
        deckScrubber.classList.add('is-range-mode');
        deckScrubber.innerHTML = `
          <input class="deck-range" type="range" min="0" max="${matches.length - 1}" value="${activeDeckIdx}" step="1" aria-label="Scrub across ${matches.length} repositories" style="--deck-pct:${pct.toFixed(1)}%">
        `;
        const rangeEl = deckScrubber.querySelector('.deck-range');
        rangeEl?.addEventListener('input', (e) => {
          clearAllFlips();
          activeDeckIdx = Number(e.target.value);
          layoutMotionDeck(true);
          startDeckTimer();
        });
      } else {
        deckScrubber.classList.remove('is-range-mode');
        deckScrubber.innerHTML = matches.map((repo, idx) =>
          `<button class="deck-tick${idx === activeDeckIdx ? ' is-active' : ''}" type="button" role="tab" aria-selected="${idx === activeDeckIdx ? 'true' : 'false'}" aria-label="Show ${escapeHtml(repo.name)}" data-jump-idx="${idx}"></button>`
        ).join('');

        deckScrubber.querySelectorAll('[data-jump-idx]').forEach((tick) => {
          tick.addEventListener('click', () => {
            clearAllFlips();
            activeDeckIdx = Number(tick.dataset.jumpIdx);
            layoutMotionDeck(true);
            startDeckTimer();
          });
        });
      }

      repoGrid.querySelectorAll('.repo-card').forEach((card) => {
        const idx = Number(card.dataset.deckIdx);
        const repo = matches[idx];

        card.addEventListener('click', (e) => {
          if (atlasViewMode === 'motion' && idx !== activeDeckIdx) {
            e.preventDefault();
            clearAllFlips();
            activeDeckIdx = idx;
            layoutMotionDeck(true);
            startDeckTimer();
          }
        });

        const canvasBtn = card.querySelector('.repo-motion-canvas');
        if (canvasBtn) {
          canvasBtn.addEventListener('click', (e) => {
            if (atlasViewMode === 'motion' && idx !== activeDeckIdx) return;
            e.stopPropagation();
            handleMotionCanvasInteract(canvasBtn, repo);
            startDeckTimer();
          });
        }

        card.querySelectorAll('[data-flip-toggle]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (atlasViewMode === 'motion' && idx !== activeDeckIdx) return;
            const flipped = card.classList.toggle('is-flipped');
            deckFlipPaused = Boolean(repoGrid.querySelector('.repo-card.is-flipped'));
            if (flipped && atlasViewMode === 'motion' && gsap) {
              gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
            }
            if (deckFlipPaused) stopDeckTimer();
            else startDeckTimer();
          });
        });

        card.querySelectorAll('[data-deck-jump]').forEach((jumpBtn) => {
          jumpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            jumpToRepoIdInDeck(jumpBtn.dataset.deckJump);
          });
        });

        card.addEventListener('pointermove', (e) => {
          if (card.classList.contains('is-flipped')) return;
          if (atlasViewMode === 'motion' && idx !== activeDeckIdx) return;
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          const tiltX = (0.5 - py) * 7;
          const tiltY = (px - 0.5) * 9;
          if (atlasViewMode === 'motion' && gsap) {
            gsap.to(card, { rotationX: tiltX, rotationY: tiltY, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
          } else {
            card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
            card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
          }
        });

        card.addEventListener('pointerleave', () => {
          if (atlasViewMode === 'motion' && idx === activeDeckIdx && gsap) {
            gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
          } else {
            card.style.setProperty('--tilt-x', '0deg');
            card.style.setProperty('--tilt-y', '0deg');
          }
        });
      });

      repoGrid.querySelectorAll('[data-map-focus]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          store.selectNode(btn.dataset.mapFocus, { resetPathway: true });
          if (lenis) lenis.scrollTo('#constellation', { duration: 1.2 });
          else document.getElementById('constellation')?.scrollIntoView({ behavior: 'smooth' });
        });
      });

      if (atlasViewMode === 'motion') {
        layoutMotionDeck(false);
        startDeckTimer();
      } else {
        atlasDeckNav.classList.add('is-hidden');
      }
    }

    // Drag, touch swipe, wheel, and keyboard controls
    let dragStartX = null;
    repoGrid.addEventListener('pointerdown', (e) => {
      if (atlasViewMode !== 'motion') return;
      if (e.target.closest('a, button')) return;
      dragStartX = e.clientX;
    });
    repoGrid.addEventListener('pointerup', (e) => {
      if (dragStartX === null) return;
      const dx = e.clientX - dragStartX;
      dragStartX = null;
      if (Math.abs(dx) > 42) {
        stepDeck(dx < 0 ? 1 : -1);
        startDeckTimer();
      }
    });
    repoGrid.addEventListener('pointercancel', () => { dragStartX = null; });
    repoGrid.addEventListener('wheel', (e) => {
      if (atlasViewMode !== 'motion') return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 22) {
        e.preventDefault();
        const now = Date.now();
        if (now < wheelLockUntil) return;
        wheelLockUntil = now + 420;
        stepDeck(e.deltaX > 0 ? 1 : -1);
        startDeckTimer();
      }
    }, { passive: false });
    repoGrid.addEventListener('mouseenter', () => { deckHoverPaused = true; stopDeckTimer(); });
    repoGrid.addEventListener('mouseleave', () => { deckHoverPaused = false; startDeckTimer(); });
    repoGrid.addEventListener('keydown', (e) => {
      if (atlasViewMode !== 'motion') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stepDeck(1); startDeckTimer(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepDeck(-1); startDeckTimer(); }
    });

    deckPrevBtn.addEventListener('click', () => { stepDeck(-1); startDeckTimer(); });
    deckNextBtn.addEventListener('click', () => { stepDeck(1); startDeckTimer(); });
    deckPlayBtn.addEventListener('click', () => {
      deckAutoPlay = !deckAutoPlay;
      deckPlayBtn.setAttribute('aria-pressed', deckAutoPlay ? 'true' : 'false');
      deckPlayBtn.textContent = deckAutoPlay ? 'Pause Motion' : 'Auto-Drift';
      if (deckAutoPlay) startDeckTimer();
      else stopDeckTimer();
    });

    atlasModeMotionBtn.addEventListener('click', () => setAtlasViewMode('motion'));
    atlasModeGridBtn.addEventListener('click', () => setAtlasViewMode('grid'));
    window.addEventListener('resize', () => {
      if (atlasViewMode === 'motion') layoutMotionDeck(false);
    });

    if (!deckAutoPlay) {
      deckPlayBtn.setAttribute('aria-pressed', 'false');
      deckPlayBtn.textContent = 'Auto-Drift';
    }

    if ('IntersectionObserver' in window) {
      const atlasSectionEl = document.getElementById('atlas');
      const deckObs = new IntersectionObserver((entries) => {
        deckInView = entries.some((entry) => entry.isIntersecting);
        if (deckInView) startDeckTimer();
        else stopDeckTimer();
      }, { threshold: 0.2 });
      if (atlasSectionEl) deckObs.observe(atlasSectionEl);
    } else {
      deckInView = true;
    }

    document.querySelectorAll('.filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        atlasPillar = tab.dataset.pillar;
        document.querySelectorAll('.filter-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderAtlas();
      });
    });

    repoSearch.addEventListener('input', (e) => {
      atlasQuery = e.target.value;
      renderAtlas();
    });

    filterLiveBtn.addEventListener('click', () => {
      atlasLiveOnly = !atlasLiveOnly;
      filterLiveBtn.classList.toggle('is-active', atlasLiveOnly);
      filterLiveBtn.setAttribute('aria-pressed', atlasLiveOnly ? 'true' : 'false');
      renderAtlas();
    });

    filterPinnedBtn.addEventListener('click', () => {
      atlasPinnedOnly = !atlasPinnedOnly;
      filterPinnedBtn.classList.toggle('is-active', atlasPinnedOnly);
      filterPinnedBtn.setAttribute('aria-pressed', atlasPinnedOnly ? 'true' : 'false');
      renderAtlas();
    });

    if (filterNewBtn) {
      filterNewBtn.addEventListener('click', () => {
        atlasNewOnly = !atlasNewOnly;
        filterNewBtn.classList.toggle('is-active', atlasNewOnly);
        filterNewBtn.setAttribute('aria-pressed', atlasNewOnly ? 'true' : 'false');
        renderAtlas();
      });
    }

    if (sortLatestBtn) {
      sortLatestBtn.addEventListener('click', () => {
        atlasSortMode = atlasSortMode === 'curated' ? 'latest' : 'curated';
        const isLatest = atlasSortMode === 'latest';
        sortLatestBtn.classList.toggle('is-active', isLatest);
        sortLatestBtn.setAttribute('aria-pressed', isLatest ? 'true' : 'false');
        sortLatestBtn.textContent = isLatest ? 'Sorted: Latest' : 'Latest';
        renderAtlas();
      });
    }

    if (githubSyncBtn && typeof syncGitHub === 'function') {
      githubSyncBtn.addEventListener('click', () => {
        syncGitHub({ force: true });
      });
    }

    store.subscribe((state, eventType) => {
      renderSyncBanner(state.sync);
      if (eventType === 'registry') {
        renderAtlas(true);
      }
    });

    renderSyncBanner(store.getState().sync);
    renderAtlas(false);
  }
};
