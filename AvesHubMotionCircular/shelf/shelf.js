// ============================================================================
// AvEsLuTion Circular Glide Dial v6.1 — Standalone Interactive Engine
// ============================================================================

(function () {
  'use strict';

  // Exact verbatim official AvEsLuTion Cobalt SVG mark from Drive (aveslution-logo-cobalt.svg)
  const AVESLUTION_LOGO_SVG = `<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#0f172a"/><path d="M7 19.5L13.4 7.5C13.7 6.95 14.48 6.98 14.74 7.55L18.1 14.9C16.2 14.15 13.7 14.35 11.4 15.8L9.5 19.5H7Z" fill="#ffffff"/><path d="M12.9 18.6C14.7 16.9 17.5 16.4 21 17.6L19.4 20.5C17.1 19.6 15.0 19.6 12.9 20.5V18.6Z" fill="#60a5fa"/></svg>`;

  const GITHUB_API = 'https://api.github.com/users/avescheong/repos?per_page=100&type=owner&sort=updated';
  const DEFAULT_PILLARS = [
    { id: 'hero-kai', name: 'Hero Kai', color: '#10b981' },
    { id: 'aveslution', name: 'AvEsLution', color: '#f59e0b' },
    { id: 'ai-os', name: 'AI OS', color: '#8b5cf6' },
    { id: 'community', name: 'Community', color: '#0ea5e9' }
  ];
  let PILLARS = DEFAULT_PILLARS.slice();

  const BASE_REPOS = [
    { repo: 'Hero-Kai-Pythonia-Adventures', serial: 'HK-01', motif: 'storybook', badge: 'EN · 繁中', title: 'Pythonia Adventures', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'book', language: 'HTML', color: '#0f766e', status: 'Live Web App', role: 'Interactive calming storybook, exercises, and bilingual comics introducing Penang youth to Python.', highlights: ['Zero-anxiety narrative entry point for first-time coders', 'Paired bilingual EN / ZH_TW comics & interactive labs', 'Published live on Netlify for classroom and home learning'], githubUrl: 'https://github.com/avescheong/Hero-Kai-Pythonia-Adventures', liveUrl: 'https://kaipy.netlify.app/', neighbors: ['Hero_Kai_Mini_Project_PYGameStudio', 'Hero_Kai_Mini_Project_Dashboard'] },
    { repo: 'Hero_Kai_Mini_Project_PYGameStudio', serial: 'HK-02', motif: 'gamepad', badge: 'IDE', title: 'PYGameStudio', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'game', language: 'JavaScript', color: '#10b981', status: 'Live Web App', role: 'Browser game-building studio where students learn Python loops and logic by shipping playable games.', highlights: ['Instant visual feedback from real Python-style logic blocks', 'Built-in character sprites, tile maps, and mission templates', 'Zero-install browser runtime deployed on Netlify'], githubUrl: 'https://github.com/avescheong/Hero_Kai_Mini_Project_PYGameStudio', liveUrl: 'https://kaipystudio.netlify.app/', neighbors: ['Hero-Kai-Pythonia-Adventures', 'Hero_Kai_Capybara_GO'] },
    { repo: 'AvEsLuTion_Motion_Studio', serial: 'AV-05', stage: 5, motif: 'motion-reel', badge: '128 BPM', title: 'Motion Studio', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'HTML', color: '#f59e0b', status: 'Live Web App', role: 'Offline 128 BPM beat-synced kinetic commercial studio with 15 templates and 3-ratio batch export.', highlights: ['15 modular commercial motion templates synced to 128 BPM', '4 live 3D hardware stages with Batch 5x3 export (16:9, 9:16, 1:1)', '100% offline-first browser studio hosted on GitHub Pages'], githubUrl: 'https://github.com/avescheong/AvEsLuTion_Motion_Studio', liveUrl: 'https://avescheong.github.io/AvEsLuTion_Motion_Studio/', neighbors: ['AvESLuTion_Hyperframe', 'Swift_Cut_Pro'] },
    { repo: 'Hero_Kai_Mini_Project_Dashboard', serial: 'HK-03', motif: 'missions', badge: 'HUB', title: 'Mission Dashboard', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'app', language: 'JavaScript', color: '#059669', status: 'Live Web App', role: 'Student mission control center tracking Python mini-project milestones and classroom challenges.', highlights: ['Unified launcher connecting all Hero Kai coding mini-labs', 'Tracks student mission completion and facilitator progress', 'Optimized for workshop tablets and desktop browsers'], githubUrl: 'https://github.com/avescheong/Hero_Kai_Mini_Project_Dashboard', liveUrl: 'https://kaidash1.netlify.app/', neighbors: ['Hero-Kai-Pythonia-Adventures', 'Advance-Py-Ice-Cream-Machine'] },
    { repo: 'Session_Continuity_Steward', serial: 'AI-01', motif: 'chain', badge: '7-FIELD', title: 'Session Steward', pillar: 'ai-os', pillarName: 'AI OS', archetype: 'tool', language: 'Python', color: '#6d28d9', status: 'Local OS', role: 'Human-governed AI session continuity, context preservation, and 7-field artifact custody engine.', highlights: ['Eliminates context drift across multi-session AI workflows', 'Deterministic 13-section handoff contract & 60-point health audit', '100% local, human-governed custody with zero vendor lock-in'], githubUrl: 'https://github.com/avescheong/Session_Continuity_Steward', liveUrl: null, neighbors: ['Agent_Continuity_Steward', 'Research-Intelligence-Engine'] },
    { repo: 'Kindness_City_Website', serial: 'CM-01', motif: 'lotus', badge: 'TZU CHI', title: 'Kindness City', pillar: 'community', pillarName: 'Community', archetype: 'app', language: 'HTML', color: '#0284c7', status: 'Live Web App', role: 'Tzu Chi interactive community landing page bridging kindness, technology, and environmental care.', highlights: ['Built for Penang youth outreach and Tzu Chi community events', 'Interactive storytelling sections with mobile-safe performance', 'Anchored to TGL Environmental stewardship practice'], githubUrl: 'https://github.com/avescheong/Kindness_City_Website', liveUrl: 'https://kindnesscity.netlify.app/', neighbors: ['Spin_Wheel'] },
    { repo: 'AvESLuTion_Hyperframe', serial: 'AV-03', stage: 3, motif: 'keyframes', badge: 'KF1–KF4', title: 'Hyperframe', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'TypeScript', color: '#ea580c', status: 'Live Web App', role: 'Stage 3 authoring tool for scroll-scrubbed, locked-camera interactive Hyperframe web scenes.', highlights: ['Zero-drift 4-keyframe and 358-frame scroll-scrubbed stages', 'Generates portable split-asset WebP + Netlify bundles', 'Feeds interactive hero sections across the AvEsLution ecosystem'], githubUrl: 'https://github.com/avescheong/AvESLuTion_Hyperframe', liveUrl: 'https://avescheong.github.io/AvESLuTion_Hyperframe/', neighbors: ['AvEsLuTion_Motion_Studio', 'AvEsLuTioN_Kinoframe'] },
    { repo: 'Agent_Continuity_Steward', serial: 'AI-02', motif: 'mesh', badge: 'MULTI-AGENT', title: 'Agent Steward', pillar: 'ai-os', pillarName: 'AI OS', archetype: 'tool', language: 'Python', color: '#8b5cf6', status: 'Local OS', role: 'Automated multi-agent evolution built from Session Continuity Steward to sync registries across repos.', highlights: ['Automates handover updates across federated Drive & GitHub spokes', 'Enforces blast-radius checks before multi-file refactors', 'Designed for zero-drift multi-agent studio orchestration'], githubUrl: 'https://github.com/avescheong/Agent_Continuity_Steward', liveUrl: null, neighbors: ['Session_Continuity_Steward', 'Research-Intelligence-Engine'] },
    { repo: 'Hero_Kai_Capybara_GO', serial: 'HK-04', motif: 'sprite4x4', badge: '16 FPS', title: 'Capybara GO', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'game', language: 'HTML', color: '#065f46', status: 'Studio Source', role: 'Hero Kai and companion image creator paired with a 16-FPS HTML5 RPG coding adventure.', highlights: ['16-FPS ACVE-verified sprite pipeline and companion creator', 'Portable modular HTML5 Canvas engine with offline support', 'Locked creative guardrails for gentle youth storytelling'], githubUrl: 'https://github.com/avescheong/Hero_Kai_Capybara_GO', liveUrl: null, neighbors: ['Hero_Kai_Mini_Project_PYGameStudio'] },
    { repo: 'Research-Intelligence-Engine', serial: 'AI-03', motif: 'graph', badge: 'KNOWLEDGE', title: 'RIE Knowledge OS', pillar: 'ai-os', pillarName: 'AI OS', archetype: 'tool', language: 'Python', color: '#4c1d95', status: 'Local OS', role: 'Local privacy-first deep knowledge graph extractor, validator, and query engine for technical research.', highlights: ['Synthesizes multi-speaker discourse, papers, and technical specs', 'Strict privacy-first local graph storage with provenance checks', 'Supports environmental engineering and equity research workflows'], githubUrl: 'https://github.com/avescheong/Research-Intelligence-Engine', liveUrl: null, neighbors: ['Agent_Continuity_Steward', 'Session_Continuity_Steward'] },
    { repo: 'San_Jie_Guardians_Core_Assets_With_Comics', serial: 'HK-05', motif: 'guardians', badge: '17+18 CAST', title: 'San Jie Comics', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'book', language: 'HTML', color: '#14b8a6', status: 'Live Web App', role: 'Zero-drift visual asset vault and bilingual manga showcase for the 17 Guardians & 18 evolving pets.', highlights: ['17 locked student turnarounds + 18 stage-locked evolving pets', 'Bilingual EN / ZH_TW Webtoon & <=6.35 MB mobile PDFs', 'Powers Gift Hub, Guardian-Dex, and Flip Gallery'], githubUrl: 'https://github.com/avescheong/San_Jie_Guardians_Core_Assets_With_Comics', liveUrl: 'https://sanjie26.netlify.app/', neighbors: ['San_Jie_Guardians_Website', 'Hero-Kai-Pythonia-Adventures'] },
    { repo: 'San_Jie_Guardians_Website', serial: 'HK-09', motif: 'guardians', badge: 'LIVE CLASS', title: 'San Jie Guardians', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'app', language: 'HTML', color: '#0d9488', status: 'Live Web App', role: 'Live website for San Jie Class students — lessons applied in action together with San Jie Comics at sanjie26.netlify.app.', highlights: ['Live web showcase unifying 17 student guardians & evolving pets', 'Links lessons directly with San Jie Comics at sanjie26.netlify.app', 'Zero-drift classroom portal with interactive gallery states'], githubUrl: 'https://github.com/avescheong/San_Jie_Guardians_Website', liveUrl: 'https://sanjie26.netlify.app/', neighbors: ['San_Jie_Guardians_Core_Assets_With_Comics', 'Hero-Kai-Pythonia-Adventures'] },
    { repo: 'AvEsLution_Voice', serial: 'AV-01', stage: 1, motif: 'waveform', badge: 'TTS AUDIO', title: 'AvEsLution Voice', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'TypeScript', color: '#d97706', status: 'Live Web App', role: 'Stage 1 studio narration and text-to-voice converter for AvEsLution documentaries and storybooks.', highlights: ['Clean narration export tuned for video and storybook timelines', 'First stage of the AvEsLution TypeScript media suite', 'Pairs directly with Swift Cut Pro and Motion Studio'], githubUrl: 'https://github.com/avescheong/AvEsLution_Voice', liveUrl: 'https://avescheong.github.io/AvEsLution_Voice/', neighbors: ['Swift_Cut_Pro'] },
    { repo: 'AvEsLuTioN_Kinoframe', aliases: ['Image_Effects_Animator'], serial: 'AV-02', stage: 2, motif: 'prism', badge: 'FX ENGINE', title: 'Kinoframe FX', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'TypeScript', color: '#f59e0b', status: 'Stage 2', role: 'Stage 2 visual effects generator creating animated motion layers for illustrations and studio art.', highlights: ['Adds kinetic lighting, particles, and motion FX to static art', 'Exports browser-ready assets for Hyperframe and video cuts', 'Built in 100% TypeScript with beginner-simple presets'], githubUrl: 'https://github.com/avescheong/AvEsLuTioN_Kinoframe', liveUrl: null, neighbors: ['AvESLuTion_Hyperframe', 'Swift_Cut_Pro'] },
    { repo: 'Swift_Cut_Pro', serial: 'AV-04', stage: 4, motif: 'timeline', badge: 'CUT NLE', title: 'Swift Cut Pro', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'TypeScript', color: '#b45309', status: 'Stage 4', role: 'Stage 4 lightweight browser video editor built for fast final assembly and clean scene pacing.', highlights: ['Fast trim, stitch, and timeline assembly without heavy NLE bloat', 'Connects Voice, Kinoframe, and Hyperframe outputs cleanly', 'Designed for rapid creator publishing workflows'], githubUrl: 'https://github.com/avescheong/Swift_Cut_Pro', liveUrl: null, neighbors: ['AvEsLuTion_Motion_Studio'] },
    { repo: 'Advance-Py-Ice-Cream-Machine', serial: 'HK-06', motif: 'forloop', badge: 'FOR LOOP', title: 'Ice Cream Lab', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'game', language: 'JavaScript', color: '#047857', status: 'Coding Lab', role: 'Interactive Python for-loop mini-lab where students build custom scoops via live loop iterations.', highlights: ['Turns abstract Python for-loops into tangible visual orders', 'Instant step-by-step execution trace for young learners', 'Plug-in lab linked from Hero Kai Mission Dashboard'], githubUrl: 'https://github.com/avescheong/Advance-Py-Ice-Cream-Machine', liveUrl: null, neighbors: ['Hero_Kai_Mini_Project_Dashboard'] },
    { repo: 'Advance-Py-Traffic-Light', serial: 'HK-07', motif: 'traffic', badge: 'IF / ELIF', title: 'Traffic Light Lab', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'game', language: 'JavaScript', color: '#0d9488', status: 'Coding Lab', role: 'Conditional logic and state-machine mini-lab teaching if/elif/else through live signal timing.', highlights: ['Visualizes Python conditional branching in real time', 'Prepares students for native Python Google Colab notebooks', 'Zero-setup HTML/JS classroom interactive module'], githubUrl: 'https://github.com/avescheong/Advance-Py-Traffic-Light', liveUrl: null, neighbors: ['Python-Google-Colab---Hero-Kai'] },
    { repo: 'Python-Google-Colab---Hero-Kai', serial: 'HK-08', motif: 'colab', badge: 'NOTEBOOK', title: 'Colab Track', pillar: 'hero-kai', pillarName: 'Hero Kai', archetype: 'book', language: 'Jupyter', color: '#0f766e', status: 'Cloud Track', role: 'Hands-on Google Colab Jupyter Notebook curriculum bridging browser labs to native Python 3.', highlights: ['Guided cloud notebooks requiring zero local Python installation', 'Directly extends Hero Kai story chapters into real code cells', 'Classroom-ready exercises with self-checking prompts'], githubUrl: 'https://github.com/avescheong/Python-Google-Colab---Hero-Kai', liveUrl: null, neighbors: ['Hero-Kai-Pythonia-Adventures'] },
    { repo: 'AvEsLuTion_Documentary_Video_Automation', serial: 'AV-06', stage: 6, motif: 'timeline', badge: 'DOC STUDIO', title: 'Documentary Studio', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'TypeScript', color: '#ea580c', status: 'Live Web App', role: '4-step documentary production app with 5000x4100 evidence-board animatics, 12fps Vintage 2D inserts, and 14-file MP4 render bundles.', highlights: ['4-step documentary production app hosted on GitHub Pages', '5000x4100 evidence-board animatics & 12fps Vintage 2D inserts', 'Pairs with AvEsLution Voice narration and Swift Cut Pro'], githubUrl: 'https://github.com/avescheong/AvEsLuTion_Documentary_Video_Automation', liveUrl: 'https://avescheong.github.io/AvEsLuTion_Documentary_Video_Automation/', neighbors: ['AvEsLution_Voice', 'AvEsLuTion_Motion_Studio'] },
    { repo: 'AvEsLution_Chibi_Studio', serial: 'AV-07', stage: 7, motif: 'sprite4x4', badge: 'CHIBI FX', title: 'Chibi Studio', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'TypeScript', color: '#f59e0b', status: 'Live Web App', role: 'What-If-Born Chibi Studio (v4.3) — 9-step local production studio for 16:9 YouTube & 9:16 Shorts animated Chibi documentaries.', highlights: ['9-step studio with Gemini Bridge, Smart Chroma & FFmpeg rendering', 'Feeds chibi character & sticker assets into Hero Kai and San Jie comics', 'Hosted live on GitHub Pages with offline local render pipeline'], githubUrl: 'https://github.com/avescheong/AvEsLution_Chibi_Studio', liveUrl: 'https://avescheong.github.io/AvEsLution_Chibi_Studio/', neighbors: ['AvEsLuTioN_Kinoframe', 'Hero_Kai_Capybara_GO'] },
    { repo: 'AvEsLuTion_REA_Video', serial: 'AV-08', stage: 8, motif: 'motion-reel', badge: 'REA VIDEO', title: 'REA Video', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'TypeScript', color: '#d97706', status: 'Media Studio', role: 'AvEsLution REA Video creation and rapid scene assembly workspace in TypeScript.', highlights: ['TypeScript-powered rapid video workflow in AvEsLution suite', 'Integrates cleanly with Voice, Hyperframe, and Motion Studio', 'Modular pipeline designed for automated creator publishing'], githubUrl: 'https://github.com/avescheong/AvEsLuTion_REA_Video', liveUrl: null, neighbors: ['AvEsLuTion_Motion_Studio', 'Swift_Cut_Pro'] },
    { repo: 'AvEsLuTion_Suite_Showcase', serial: 'AV-09', stage: 9, motif: 'prism', badge: '3D ORBITAL', title: 'Suite Showcase', pillar: 'aveslution', pillarName: 'AvEsLution', archetype: 'media', language: 'JavaScript', color: '#f59e0b', status: 'Live Web App', role: 'AvEsLuTion unified orbital space landing page — Obsidian Orbital Portal, Humanoid Rune Ignition, and interactive 3D Meteor Product Vault.', highlights: ['Obsidian Orbital Portal with Humanoid Rune Ignition intro', 'Interactive 3D Meteor Product Vault uniting the AvEsLution suite', 'Hosted live on GitHub Pages with custom Web Audio synthesis'], githubUrl: 'https://github.com/avescheong/AvEsLuTion_Suite_Showcase', liveUrl: 'https://avescheong.github.io/AvEsLuTion_Suite_Showcase/', neighbors: ['AvEsLuTion_Motion_Studio', 'AvESLuTion_Hyperframe'] },
    { repo: 'Stock_Specialist_Research', serial: 'AI-04', motif: 'graph', badge: 'EQUITY OS', title: 'Stock Research', pillar: 'ai-os', pillarName: 'AI OS', archetype: 'tool', language: 'HTML', color: '#7c3aed', status: 'Live Web App', role: 'Self-hosted, 100% offline-first AI equity research studio & live valuation workbench for Bursa Malaysia, US tech, and metals ETFs.', highlights: ['Offline-first AI equity research & live valuation workbench', 'Covers Bursa Malaysia, US tech & metals ETFs with daily price sync', 'Published live on GitHub Pages with deterministic audit workflows'], githubUrl: 'https://github.com/avescheong/Stock_Specialist_Research', liveUrl: 'https://avescheong.github.io/Stock_Specialist_Research/', neighbors: ['Research-Intelligence-Engine', 'Agent_Continuity_Steward'] },
    { repo: 'Spin_Wheel', serial: 'CM-02', motif: 'wheel', badge: 'WORKSHOP', title: 'Spin Wheel', pillar: 'community', pillarName: 'Community', archetype: 'app', language: 'TypeScript', color: '#38bdf8', status: 'Workshop Tool', role: 'Interactive classroom prize and prompt wheel built for live Penang youth coding workshops.', highlights: ['Clean projector-friendly physics wheel for live classrooms', 'Customizable student rosters and coding challenge prompts', 'Zero-lag TypeScript build for workshop facilitators'], githubUrl: 'https://github.com/avescheong/Spin_Wheel', liveUrl: null, neighbors: ['Kindness_City_Website'] },
    { repo: 'GitHub_Aves_Cheong', serial: 'CM-03', motif: 'missions', badge: 'MASTER HUB', title: 'Ecosystem Hub', pillar: 'community', pillarName: 'Community', archetype: 'app', language: 'JavaScript', color: '#0ea5e9', status: 'Live Web App', role: 'Unified Ecosystem Master Hub uniting all Hero Kai, AvEsLution, AI Continuity OS, and Community repositories.', highlights: ['Zero-build standalone HTML, CSS, and modular ES architecture', 'Live GitHub REST API sync across 2D Constellation, Dial & 3D Cosmos', 'Hosted live on GitHub Pages with cross-app Ctrl+K switcher'], githubUrl: 'https://github.com/avescheong/GitHub_Aves_Cheong', liveUrl: 'https://avescheong.github.io/GitHub_Aves_Cheong/', neighbors: ['Hero-Kai-Pythonia-Adventures', 'AvEsLuTion_Motion_Studio'] }
  ];

  const FORM_NAMES = {
    game: 'Hardware Cartridge',
    media: 'AvEsLuTion Studio Module',
    tool: 'Compute Blade',
    app: 'Glass Lightbox',
    book: 'Acrylic Relic'
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function safeUrl(u) {
    if (!u || typeof u !== 'string') return '';
    const trimmed = u.trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`);
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }
  function safeColor(c, fallback = '#0d7c66') {
    const str = String(c || '').trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(str) ? str : fallback;
  }
  function normalizeKey(name) {
    return String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  /* =========================================================
   * BESPOKE MEANINGFUL MICRO-GRAPHICS PER REPO
   * ========================================================= */
  function buildMotifSvg(r) {
    const c = safeColor(r.color, '#60a5fa');
    switch (r.motif) {
      case 'motion-reel':
        return `<svg viewBox="0 0 110 78" width="110" height="78" aria-hidden="true">
          <circle cx="55" cy="39" r="34" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.4"/>
          <circle cx="55" cy="39" r="26" fill="none" stroke="rgba(255,255,255,0.1)" stroke-dasharray="3 4"/>
          <circle cx="55" cy="19" r="6.5" fill="rgba(0,0,0,0.45)"/>
          <circle cx="38" cy="49" r="6.5" fill="rgba(0,0,0,0.45)"/>
          <circle cx="72" cy="49" r="6.5" fill="rgba(0,0,0,0.45)"/>
          <circle cx="55" cy="39" r="14" fill="${c}"/>
          <circle cx="55" cy="39" r="5" fill="#0f131b"/>
          <rect x="6" y="34" width="3" height="10" rx="1.5" fill="#60a5fa" opacity="0.7"/>
          <rect x="12" y="29" width="3" height="20" rx="1.5" fill="#60a5fa" opacity="0.9"/>
          <rect x="95" y="29" width="3" height="20" rx="1.5" fill="#60a5fa" opacity="0.9"/>
          <rect x="101" y="34" width="3" height="10" rx="1.5" fill="#60a5fa" opacity="0.7"/>
        </svg>`;
      case 'waveform':
        return `<svg viewBox="0 0 116 74" width="116" height="74" aria-hidden="true">
          ${[16, 30, 48, 26, 58, 42, 62, 34, 46, 24, 14].map((h, i) =>
            `<rect x="${10 + i * 9}" y="${37 - h / 2}" width="4.5" height="${h}" rx="2.2" fill="${i % 3 === 1 ? '#60a5fa' : c}" opacity="${0.55 + (i % 3) * 0.2}"/>`
          ).join('')}
        </svg>`;
      case 'keyframes':
        return `<svg viewBox="0 0 116 74" width="116" height="74" aria-hidden="true">
          <line x1="8" y1="37" x2="108" y2="37" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
          ${[18, 44, 70, 96].map((x, i) =>
            `<rect x="${x - 9}" y="22" width="18" height="30" rx="3" fill="${i === 2 ? c : 'rgba(255,255,255,0.08)'}" stroke="${i === 2 ? '#60a5fa' : 'rgba(255,255,255,0.3)'}" stroke-width="1.2"/>
             <circle cx="${x}" cy="59" r="2.2" fill="${i === 2 ? '#60a5fa' : 'rgba(255,255,255,0.35)'}"/>`
          ).join('')}
        </svg>`;
      case 'prism':
        return `<svg viewBox="0 0 110 74" width="110" height="74" aria-hidden="true">
          <polygon points="55,10 88,62 22,62" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.38)" stroke-width="1.3"/>
          <line x1="8" y1="42" x2="43" y2="38" stroke="#ffffff" stroke-width="1.4" opacity="0.7"/>
          <line x1="67" y1="38" x2="102" y2="28" stroke="#60a5fa" stroke-width="1.5"/>
          <line x1="67" y1="41" x2="102" y2="41" stroke="${c}" stroke-width="1.5"/>
          <line x1="67" y1="44" x2="102" y2="54" stroke="#34d399" stroke-width="1.5"/>
        </svg>`;
      case 'timeline':
        return `<svg viewBox="0 0 116 74" width="116" height="74" aria-hidden="true">
          <rect x="8" y="18" width="44" height="12" rx="3" fill="${c}" opacity="0.85"/>
          <rect x="56" y="18" width="52" height="12" rx="3" fill="rgba(255,255,255,0.18)"/>
          <rect x="18" y="36" width="66" height="11" rx="3" fill="#60a5fa" opacity="0.7"/>
          <rect x="8" y="52" width="100" height="7" rx="2" fill="rgba(255,255,255,0.12)"/>
          <line x1="54" y1="10" x2="54" y2="66" stroke="#ffffff" stroke-width="1.5"/>
          <polygon points="54,10 50,5 58,5" fill="#ffffff"/>
        </svg>`;
      case 'gamepad':
        return `<svg viewBox="0 0 110 26" width="100%" height="24" aria-hidden="true">
          <path d="M14 7 V19 M8 13 H20" stroke="#131417" stroke-width="2.5" stroke-linecap="round" opacity="0.32"/>
          <circle cx="88" cy="15" r="3.2" fill="${c}"/>
          <circle cx="98" cy="11" r="3.2" fill="#131417" opacity="0.32"/>
        </svg>`;
      case 'sprite4x4':
        return `<svg viewBox="0 0 110 24" width="100%" height="22" aria-hidden="true">
          ${[0, 1, 2, 3].map((i) => `<rect x="${4 + i * 14}" y="4" width="10" height="14" rx="2" fill="${i === 1 ? c : 'rgba(19,20,23,0.14)'}"/>`).join('')}
          <text x="106" y="15" font-size="8.5" font-weight="700" fill="#525864" text-anchor="end">16 FPS</text>
        </svg>`;
      case 'forloop':
        return `<svg viewBox="0 0 110 24" width="100%" height="22" aria-hidden="true">
          <path d="M12 16 A10 10 0 1 1 26 16" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>
          <polygon points="26,18 22,12 29,12" fill="${c}"/>
          <text x="106" y="15" font-size="8.5" font-weight="700" fill="#525864" text-anchor="end">for i in range</text>
        </svg>`;
      case 'traffic':
        return `<svg viewBox="0 0 110 24" width="100%" height="22" aria-hidden="true">
          <rect x="4" y="4" width="44" height="16" rx="8" fill="#131417"/>
          <circle cx="14" cy="12" r="4" fill="#ef4444"/>
          <circle cx="26" cy="12" r="4" fill="#f59e0b"/>
          <circle cx="38" cy="12" r="4" fill="#10b981"/>
          <text x="106" y="15" font-size="8.5" font-weight="700" fill="#525864" text-anchor="end">IF / ELIF</text>
        </svg>`;
      case 'chain':
        return `<svg viewBox="0 0 120 44" width="100%" height="44" aria-hidden="true">
          <line x1="16" y1="22" x2="104" y2="22" stroke="${c}" stroke-width="1.6" stroke-dasharray="3 3"/>
          <circle cx="20" cy="22" r="6" fill="#141821" stroke="${c}" stroke-width="1.6"/>
          <circle cx="60" cy="22" r="7" fill="${c}"/>
          <circle cx="100" cy="22" r="6" fill="#141821" stroke="#60a5fa" stroke-width="1.6"/>
        </svg>`;
      case 'mesh':
        return `<svg viewBox="0 0 120 44" width="100%" height="44" aria-hidden="true">
          <path d="M60 22 L20 10 M60 22 L20 34 M60 22 L100 10 M60 22 L100 34" stroke="${c}" stroke-width="1.2" opacity="0.7"/>
          <circle cx="60" cy="22" r="6.5" fill="${c}"/>
          <circle cx="20" cy="10" r="3.5" fill="#fff" opacity="0.7"/><circle cx="20" cy="34" r="3.5" fill="#fff" opacity="0.7"/>
          <circle cx="100" cy="10" r="3.5" fill="#60a5fa"/><circle cx="100" cy="34" r="3.5" fill="#60a5fa"/>
        </svg>`;
      case 'graph':
        return `<svg viewBox="0 0 120 44" width="100%" height="44" aria-hidden="true">
          <path d="M16 32 L46 12 L78 28 L106 10 M46 12 L76 36" fill="none" stroke="${c}" stroke-width="1.3" opacity="0.8"/>
          <circle cx="16" cy="32" r="3.5" fill="#fff" opacity="0.75"/>
          <circle cx="46" cy="12" r="5" fill="${c}"/>
          <circle cx="78" cy="28" r="4" fill="#60a5fa"/>
          <circle cx="106" cy="10" r="3.5" fill="#fff" opacity="0.75"/>
          <circle cx="76" cy="36" r="3" fill="${c}"/>
        </svg>`;
      case 'missions':
        return `<svg viewBox="0 0 110 42" width="100%" height="40" aria-hidden="true">
          <rect x="2" y="4" width="106" height="8" rx="4" fill="rgba(255,255,255,0.2)"/>
          <rect x="2" y="4" width="76" height="8" rx="4" fill="#ffffff" opacity="0.85"/>
          <rect x="2" y="18" width="106" height="8" rx="4" fill="rgba(255,255,255,0.2)"/>
          <rect x="2" y="18" width="54" height="8" rx="4" fill="#ffffff" opacity="0.65"/>
          <rect x="2" y="32" width="106" height="8" rx="4" fill="rgba(255,255,255,0.2)"/>
          <rect x="2" y="32" width="90" height="8" rx="4" fill="#34d399"/>
        </svg>`;
      case 'lotus':
        return `<svg viewBox="0 0 110 46" width="100%" height="44" aria-hidden="true">
          <path d="M55 10 C47 22 47 32 55 38 C63 32 63 22 55 10 Z" fill="rgba(255,255,255,0.82)"/>
          <path d="M55 38 C40 34 34 24 38 15 C46 20 51 28 55 38 Z" fill="rgba(255,255,255,0.48)"/>
          <path d="M55 38 C70 34 76 24 72 15 C64 20 59 28 55 38 Z" fill="rgba(255,255,255,0.48)"/>
          <path d="M22 42 Q55 36 88 42" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.4"/>
        </svg>`;
      case 'wheel':
        return `<svg viewBox="0 0 110 48" width="100%" height="46" aria-hidden="true">
          <circle cx="55" cy="26" r="19" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.6"/>
          <path d="M55 7 V45 M36 26 H74 M41.5 12.5 L68.5 39.5 M68.5 12.5 L41.5 39.5" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
          <circle cx="55" cy="26" r="4.5" fill="#ffffff"/>
          <polygon points="55,4 51,0 59,0" fill="#ffffff"/>
        </svg>`;
      case 'colab':
        return `<svg viewBox="0 0 110 38" width="100%" height="36" aria-hidden="true">
          <rect x="4" y="4" width="102" height="28" rx="4" fill="rgba(0,0,0,0.22)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
          <text x="12" y="22" font-family="ui-monospace,Menlo,monospace" font-size="11" fill="#ffffff" opacity="0.88">[1]: import kai</text>
        </svg>`;
      default:
        return `<svg viewBox="0 0 100 38" width="100%" height="34" style="opacity:0.42" aria-hidden="true">
          <rect x="2" y="3" width="44" height="32" rx="3" fill="none" stroke="#fff" stroke-width="1.2"/>
          <rect x="52" y="3" width="46" height="14" rx="2" fill="rgba(255,255,255,0.24)"/>
          <rect x="52" y="21" width="46" height="14" rx="2" fill="none" stroke="#fff" stroke-width="1"/>
        </svg>`;
    }
  }

  function buildStagePips(stageNum) {
    if (!stageNum) return '';
    return `<div class="stage-pips" title="AvEsLuTion Stage ${Number(stageNum)} of 5">${[1, 2, 3, 4, 5].map((n) => `<span class="${n === stageNum ? 'is-lit' : ''}"></span>`).join('')}</div>`;
  }

  /* =========================================================
   * AUTO-ARMING WEB AUDIO FOLEY
   * ========================================================= */
  let audioCtx = null;
  let audioMuted = false;

  function getAudio() {
    if (audioMuted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playCrownTick() {
    const c = getAudio();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1180, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(520, c.currentTime + 0.022);
    g.gain.setValueAtTime(0.018, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.026);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.03);
  }

  function playOpenFoley(arch) {
    const c = getAudio();
    if (!c) return;
    const notes = arch === 'game' ? [440, 659] : arch === 'media' ? [261, 392] : [330, 523];
    notes.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = arch === 'game' ? 'triangle' : 'sine';
      const t = c.currentTime + i * 0.055;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.024, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.18);
    });
  }

  /* =========================================================
   * DOM & STATE
   * ========================================================= */
  const params = new URLSearchParams(window.location.search);
  let isEmbedded = params.get('embed') === '1';
  document.body.classList.toggle('hub-embedded', isEmbedded);

  const topbarEl = document.getElementById('topbar');
  const stageEl = document.getElementById('stage');
  const shadowsEl = document.getElementById('shadows');
  const pillarDockEl = document.getElementById('pillarDock');
  const repoCounterEl = document.getElementById('repoCounter');
  const dialGroupEl = document.getElementById('dialGroup');
  const dialPointerEl = document.getElementById('dialPointer');
  const toastEl = document.getElementById('toast');

  let repos = BASE_REPOS.slice();
  let activePillar = 'all';
  let mode = 'dial';
  let focusedIdx = -1;
  let isFlipped = false;
  let isExploded = false;
  let spinRotX = 0, spinRotY = 0;
  let isSpinning3D = false, spinLastX = 0, spinLastY = 0, spinMoved = 0;

  let dialPos = 2;
  let dialVel = 0;
  let snapTarget = null;
  let isPanning = false, panLastX = 0, panMoved = 0, justDragged = false;
  let mouseX = 0, mouseY = 0;
  let nodes = [];
  let lastCrownVisIdx = -1;
  let toastTimer = null;
  let isPaused = false;
  let rafId = 0;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }

  function notifyParent(payload) {
    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage(payload, window.location.origin);
      } catch (_) {
        // Ignore if parent has restricted origin
      }
    }
  }

  function getDialGeometry() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const cx = vw / 2;
    const topBarH = (topbarEl?.offsetHeight || 68) + 8;
    const cardH = (nodes[0]?.el?.offsetHeight) || (vh <= 690 ? 174 : 194);
    const cardW = (nodes[0]?.el?.offsetWidth) || (vh <= 690 ? 138 : 154);
    const crownY = clamp(vh * 0.36, topBarH + cardH * 0.56, Math.max(topBarH + cardH * 0.56, vh - 245));
    const radius = Math.min(vw * 0.72, vh * 1.05);
    const wheelCy = crownY + radius;
    const pointerY = crownY - (cardH * 0.58) - 22;
    return { vw, vh, cx, crownY, radius, wheelCy, pointerY, cardW, cardH };
  }

  function buildFrontHtml(r) {
    const col = safeColor(r.color, '#0d7c66');
    const liveHref = safeUrl(r.liveUrl);
    const liveDot = liveHref ? '<span class="live-led" title="Live Web App"></span>' : '';
    const screws = '<div class="screws" aria-hidden="true"><span class="s1"></span><span class="s2"></span><span class="s3"></span><span class="s4"></span></div>';

    if (r.archetype === 'game') {
      return `<div class="skin-game" style="background:linear-gradient(155deg, ${col}, #0d141b)">
        <div class="cart-top">
          <div class="ribs"><span></span><span></span><span></span></div>
          <div class="cart-notch">${liveDot || '<span style="font-size:8px;opacity:0.65">&#9656;</span>'}</div>
        </div>
        <div class="label-plate">
          <div class="art-serial" style="color:#525864"><span>${esc(r.serial || 'ROM')}</span><span>${esc(r.language)}</span></div>
          <div class="art-title">${esc(r.title)}</div>
          ${buildMotifSvg(r)}
        </div>
        <div class="pins-bay"><div class="pins"></div></div>
      </div>`;
    }

    if (r.archetype === 'media') {
      const isAv = r.pillar === 'aveslution';
      return `<div class="skin-media">
        ${screws}
        <div class="art-serial">
          ${isAv ? `<span class="av-badge">${AVESLUTION_LOGO_SVG}<span>${esc(r.serial || 'AV')}</span></span>` : `<span>${esc(r.serial || 'REEL')}</span>`}
          ${liveDot || `<span>${esc(r.badge || r.status)}</span>`}
        </div>
        <div class="media-graphic">${buildMotifSvg(r)}</div>
        <div class="media-foot">
          <div>
            <div class="art-title">${esc(r.title)}</div>
            <div class="art-sub">${esc(r.badge || r.language)}</div>
          </div>
          ${buildStagePips(r.stage)}
        </div>
      </div>`;
    }

    if (r.archetype === 'tool') {
      return `<div class="skin-tool">
        ${screws}
        <div class="blade-head">
          <div class="vents"><span></span><span></span><span></span><span></span><span></span></div>
          <div class="led-bar" style="background:${col};box-shadow:0 0 14px ${col}"></div>
        </div>
        ${buildMotifSvg(r)}
        <div>
          <div class="art-serial" style="margin-bottom:4px"><span>${esc(r.serial || 'SYS')} &middot; ${esc(r.badge || 'OS')}</span><span>${esc(r.language)}</span></div>
          <div class="art-title">${esc(r.title)}</div>
        </div>
      </div>`;
    }

    if (r.archetype === 'book') {
      return `<div class="skin-book">
        <div class="slab-top"><span>${esc(r.serial || 'ED')} &middot; ${esc(r.badge || r.pillarName)}</span>${liveDot}</div>
        <div class="slab-art" style="background:linear-gradient(150deg, ${col}, #10131a)">
          ${buildMotifSvg(r)}
          <div>
            <div class="art-title">${esc(r.title)}</div>
            <div class="art-sub">${esc(r.language)} &middot; ${esc(r.status)}</div>
          </div>
        </div>
      </div>`;
    }

    return `<div class="skin-app">
      <div class="glass-screen" style="background:linear-gradient(145deg, ${col}, #0f172a)">
        ${buildMotifSvg(r)}
        <div>
          <div class="art-title">${esc(r.title)}</div>
          <div class="art-sub">${esc(r.badge || r.status)}</div>
        </div>
      </div>
      <div class="glass-foot"><span>${esc(r.serial || 'APP')} &middot; ${esc(r.language)}</span>${liveDot}</div>
    </div>`;
  }

  function buildCoreHtml(r) {
    const col = safeColor(r.color, '#60a5fa');
    return `
      <div style="font-size:9px;letter-spacing:0.1em;opacity:0.7;display:flex;justify-content:space-between;align-items:center">
        <span>CORE // ${esc(r.serial || '00')}</span>
        <span style="width:14px;height:14px;display:inline-block">${AVESLUTION_LOGO_SVG}</span>
      </div>
      <svg viewBox="0 0 110 70" width="100%" height="70" aria-hidden="true">
        <rect x="6" y="6" width="98" height="58" rx="6" fill="none" stroke="${col}" stroke-opacity="0.45" stroke-width="1"/>
        <circle cx="55" cy="35" r="16" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="1.2"/>
        <path d="M6 35 H39 M71 35 H104 M55 6 V19 M55 51 V64" stroke="${col}" stroke-opacity="0.6" stroke-width="1"/>
      </svg>
      <div style="font-size:9.5px;opacity:0.75;text-align:center">${esc(r.language)} &middot; Auto-Synced SSOT</div>
    `;
  }

  function buildInnerShellHtml(r, label) {
    return `
      <div style="font-size:8.5px;letter-spacing:0.09em;opacity:0.62;display:flex;justify-content:space-between;align-items:center">
        <span>${esc(label)} // ${esc(r.serial || '00')}</span>
        <span style="width:13px;height:13px;display:inline-block;opacity:0.8">${AVESLUTION_LOGO_SVG}</span>
      </div>
      <div style="border-top:1px dashed rgba(255,255,255,0.12);border-bottom:1px dashed rgba(255,255,255,0.12);padding:8px 0;text-align:center;font-size:9px;letter-spacing:0.06em;opacity:0.55">
        MACHINED HOUSING
      </div>
      <div style="font-size:8.5px;opacity:0.5;text-align:center">${esc(r.title)}</div>
    `;
  }

  function buildBackHtml(r) {
    const col = safeColor(r.color, '#60a5fa');
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:9px;letter-spacing:0.08em;opacity:0.72">
        <span class="av-badge">${AVESLUTION_LOGO_SVG}<span>${esc(r.serial || 'AV-00')}</span></span>
        <span>PENANG &middot; MY</span>
      </div>
      <div style="border-top:1px solid rgba(255,255,255,0.12);border-bottom:1px solid rgba(255,255,255,0.12);padding:10px 0">
        <div style="font-size:9.5px;opacity:0.55;margin-bottom:4px">GIT ENDPOINT</div>
        <div style="font-family:ui-monospace,Menlo,monospace;font-size:9.5px;line-height:1.4;opacity:0.9;word-break:break-all">avescheong/${esc(r.repo)}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:9px;opacity:0.65">
        <span>${esc(r.pillarName)}</span>
        <span style="color:${col}">&#9679; ${esc(r.language)}</span>
      </div>
    `;
  }

  function buildDialSvg() {
    const { cx, radius, wheelCy, pointerY } = getDialGeometry();

    dialGroupEl.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';

    const outer = document.createElementNS(ns, 'circle');
    outer.setAttribute('cx', cx); outer.setAttribute('cy', wheelCy); outer.setAttribute('r', radius);
    outer.setAttribute('class', 'dial-ring');
    dialGroupEl.appendChild(outer);

    const inner = document.createElementNS(ns, 'circle');
    inner.setAttribute('cx', cx); inner.setAttribute('cy', wheelCy); inner.setAttribute('r', Math.max(40, radius - 116));
    inner.setAttribute('class', 'dial-ring-inner');
    dialGroupEl.appendChild(inner);

    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const isMajor = deg % 15 === 0;
      const r1 = radius - (isMajor ? 18 : 9);
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', (cx + Math.sin(rad) * r1).toFixed(1));
      line.setAttribute('y1', (wheelCy - Math.cos(rad) * r1).toFixed(1));
      line.setAttribute('x2', (cx + Math.sin(rad) * radius).toFixed(1));
      line.setAttribute('y2', (wheelCy - Math.cos(rad) * radius).toFixed(1));
      line.setAttribute('class', 'dial-tick');
      line.setAttribute('opacity', isMajor ? '0.9' : '0.45');
      dialGroupEl.appendChild(line);
    }

    const py = Math.max(58, pointerY);
    dialPointerEl.setAttribute('points', `${cx},${py + 8} ${cx - 5},${py} ${cx + 5},${py}`);
  }

  function activateArtifact(idx) {
    if (focusedIdx === idx) { toggleFlip(); return; }
    const vis = getVisibleIndices();
    if (!vis.length) return;
    const visIdx = vis.indexOf(idx);
    const crownVisIdx = ((Math.round(dialPos) % vis.length) + vis.length) % vis.length;
    if (visIdx === crownVisIdx) {
      openFocus(idx);
    } else {
      let delta = visIdx - crownVisIdx;
      if (delta > vis.length / 2) delta -= vis.length;
      if (delta < -vis.length / 2) delta += vis.length;
      snapTarget = Math.round(dialPos) + delta;
      dialVel = 0;
    }
  }

  function createNodes() {
    stageEl.innerHTML = '';
    shadowsEl.innerHTML = '';
    nodes = repos.map((r, idx) => {
      const sh = document.createElement('div');
      sh.className = 'art-shadow';
      shadowsEl.appendChild(sh);

      const el = document.createElement('div');
      el.className = 'artifact';
      el.style.setProperty('--edge-col', safeColor(r.color, '#1b1e26'));
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', `${r.title} (${FORM_NAMES[r.archetype] || 'Artifact'})`);

      const coreMarkup = buildCoreHtml(r);
      el.innerHTML = `
        <div class="a3d">
          <div class="a-face a-front">${buildFrontHtml(r)}</div>
          <div class="a-face a-front-inner">${buildInnerShellHtml(r, 'FRONT SHELL')}</div>
          <div class="a-face a-core">${coreMarkup}</div>
          <div class="a-face a-core-back">${coreMarkup}</div>
          <div class="a-face a-back-inner">${buildInnerShellHtml(r, 'REAR CHASSIS')}</div>
          <div class="a-face a-back">${buildBackHtml(r)}</div>
          <div class="a-face a-left"></div>
          <div class="a-face a-right"></div>
          <div class="a-face a-top"></div>
          <div class="a-face a-bottom"></div>
        </div>
      `;

      const node = {
        idx, repo: r, el, sh, front: el.querySelector('.a-front'),
        x: window.innerWidth / 2, y: window.innerHeight * 0.36, z: -120,
        vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0,
        vrx: 0, vry: 0, vrz: 0, scale: 0.9, vscale: 0, opacity: 0
      };

      el.addEventListener('pointerdown', (e) => {
        if (focusedIdx !== idx) return;
        e.stopPropagation();
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
        isSpinning3D = true;
        spinLastX = e.clientX; spinLastY = e.clientY; spinMoved = 0;
        el.classList.add('is-spinning');
      });
      el.addEventListener('pointermove', (e) => {
        if (!isSpinning3D || focusedIdx !== idx) return;
        const dx = e.clientX - spinLastX, dy = e.clientY - spinLastY;
        spinLastX = e.clientX; spinLastY = e.clientY;
        spinMoved += Math.hypot(dx, dy);
        spinRotY += dx * 0.65;
        spinRotX = clamp(spinRotX - dy * 0.45, -45, 45);
      });
      const stopSpin = () => {
        if (!isSpinning3D) return;
        isSpinning3D = false;
        el.classList.remove('is-spinning');
        if (spinMoved > 10) {
          justDragged = true;
          setTimeout(() => { justDragged = false; }, 0);
        }
        spinMoved = 0;
      };
      el.addEventListener('pointerup', stopSpin);
      el.addEventListener('pointercancel', stopSpin);

      el.addEventListener('click', (e) => {
        if (justDragged) return;
        e.stopPropagation();
        activateArtifact(idx);
      });

      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          activateArtifact(idx);
        }
      });

      stageEl.appendChild(el);
      return node;
    });
  }

  function getVisibleIndices() {
    const out = [];
    nodes.forEach((n, i) => {
      if (activePillar === 'all' || n.repo.pillar === activePillar) out.push(i);
    });
    return out;
  }

  function updateCrownReadout(vis, posFloat) {
    if (!vis.length) return;
    const crownIdx = ((Math.round(posFloat) % vis.length) + vis.length) % vis.length;
    if (crownIdx === lastCrownVisIdx) return;
    if (lastCrownVisIdx !== -1) playCrownTick();
    lastCrownVisIdx = crownIdx;
    const idx = vis[crownIdx];
    const r = nodes[idx].repo;

    document.getElementById('crIndex').textContent = `${String(crownIdx + 1).padStart(2, '0')} / ${String(vis.length).padStart(2, '0')} · ${r.pillarName}`;
    document.getElementById('crTitle').textContent = r.title;
    document.getElementById('crRole').textContent = r.role;

    const box = document.getElementById('crActions');
    box.innerHTML = '';
    const insp = document.createElement('button');
    insp.type = 'button';
    insp.className = 'cr-btn-primary';
    insp.textContent = 'Open Artifact';
    insp.addEventListener('click', (e) => { e.stopPropagation(); openFocus(idx); });
    box.appendChild(insp);

    const liveHref = safeUrl(r.liveUrl);
    if (liveHref) {
      const liveA = document.createElement('a');
      liveA.className = 'cr-btn-ghost';
      liveA.href = liveHref;
      liveA.target = '_blank';
      liveA.rel = 'noopener noreferrer';
      liveA.textContent = 'Live App ↗';
      liveA.addEventListener('click', (e) => e.stopPropagation());
      box.appendChild(liveA);
    }

    const ghHref = safeUrl(r.githubUrl);
    if (ghHref) {
      const gh = document.createElement('a');
      gh.className = 'cr-btn-ghost';
      gh.href = ghHref;
      gh.target = '_blank';
      gh.rel = 'noopener noreferrer';
      gh.textContent = 'GitHub ↗';
      gh.addEventListener('click', (e) => e.stopPropagation());
      box.appendChild(gh);
    }
  }

  function isSelfHubLiveUrl(repo) {
    if (!repo) return false;
    if (normalizeKey(repo.repo) === 'githubavescheong') return true;
    const href = safeUrl(repo.liveUrl);
    if (!href) return false;
    try {
      const u = new URL(href);
      if (u.origin === window.location.origin && window.location.pathname.includes('/assets/shelf/')) {
        return true;
      }
      return normalizeKey(repo.repo) === 'githubavescheong';
    } catch (_) {
      return false;
    }
  }

  function switchSheetTab(tabName, repo) {
    document.querySelectorAll('.fs-tab').forEach((t) => {
      const active = t.dataset.tab === tabName;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.getElementById('paneOverview').classList.toggle('is-active', tabName === 'overview');
    document.getElementById('paneArch').classList.toggle('is-active', tabName === 'arch');
    document.getElementById('paneLive').classList.toggle('is-active', tabName === 'live');
    const frame = document.getElementById('fsInlineFrame');
    const frameWrap = document.getElementById('fsFrameWrap');
    const selfNote = document.getElementById('fsLiveSelfNote');
    const liveNote = document.getElementById('fsLiveNote');
    const liveHref = safeUrl(repo?.liveUrl);
    if (tabName === 'live' && repo && liveHref) {
      if (isSelfHubLiveUrl(repo)) {
        frame.src = 'about:blank';
        frameWrap.classList.add('is-hidden');
        liveNote.classList.add('is-hidden');
        selfNote.classList.remove('is-hidden');
      } else {
        selfNote.classList.add('is-hidden');
        frameWrap.classList.remove('is-hidden');
        liveNote.classList.remove('is-hidden');
        if (frame.src !== liveHref) frame.src = liveHref;
      }
    } else {
      frame.src = 'about:blank';
    }
  }

  function toggleFlip() {
    isFlipped = !isFlipped;
    if (isExploded) {
      spinRotY = isFlipped ? 216 : 36;
      spinRotX = 12;
    } else {
      spinRotY = isFlipped ? 180 : 0;
      spinRotX = 0;
    }
    document.getElementById('btnFlip').classList.toggle('is-active', isFlipped);
  }

  function toggleExplode() {
    isExploded = !isExploded;
    if (focusedIdx >= 0) nodes[focusedIdx].el.classList.toggle('is-exploded', isExploded);
    document.getElementById('btnExplode').classList.toggle('is-active', isExploded);
    if (isExploded) {
      const mod = ((spinRotY % 180) + 180) % 180;
      if (mod < 18 || mod > 162) {
        spinRotY = isFlipped ? 216 : 36;
        spinRotX = 12;
      }
    } else {
      spinRotY = isFlipped ? 180 : 0;
      spinRotX = 0;
    }
  }

  function openFocus(idx, options = {}) {
    if (idx < 0 || idx >= nodes.length) return;
    if (focusedIdx >= 0 && nodes[focusedIdx]) {
      nodes[focusedIdx].el.classList.remove('is-exploded', 'is-selected');
    }
    focusedIdx = idx;
    isFlipped = Boolean(options.preserveStates && isFlipped);
    isExploded = Boolean(options.preserveStates && isExploded);
    if (!options.preserveStates) {
      spinRotX = 0;
      spinRotY = 0;
    }
    document.getElementById('btnFlip').classList.toggle('is-active', isFlipped);
    document.getElementById('btnExplode').classList.toggle('is-active', isExploded);

    document.body.classList.add('is-focused');
    nodes[idx].el.classList.add('is-selected');
    nodes[idx].el.classList.toggle('is-exploded', isExploded);

    const r = nodes[idx].repo;
    if (!options.silent) playOpenFoley(r.archetype);

    const pillarEl = document.getElementById('fsPillar');
    pillarEl.innerHTML = r.pillar === 'aveslution'
      ? `<span style="width:18px;height:18px;display:inline-block">${AVESLUTION_LOGO_SVG}</span><span>${esc(r.serial || 'AV')} &middot; ${esc(r.pillarName)}</span>`
      : `${esc(r.serial || 'AV')} &middot; ${esc(r.pillarName)}`;

    document.getElementById('fsTitle').textContent = r.title;
    document.getElementById('fsRole').textContent = r.role;
    document.getElementById('fsForm').textContent = FORM_NAMES[r.archetype] || 'Artifact';
    document.getElementById('fsLang').textContent = r.language;
    document.getElementById('fsStatus').textContent = r.status;

    const ul = document.getElementById('fsHighlights');
    ul.innerHTML = '';
    (r.highlights && r.highlights.length ? r.highlights : ['Auto-synced from GitHub SSOT']).forEach((h) => {
      const li = document.createElement('li');
      li.textContent = h;
      ul.appendChild(li);
    });

    const liveHref = safeUrl(r.liveUrl);
    const ghHref = safeUrl(r.githubUrl);

    const act = document.getElementById('fsActions');
    act.innerHTML = '';
    if (liveHref) {
      const liveBtn = document.createElement('button');
      liveBtn.type = 'button';
      liveBtn.className = 'fs-btn-primary';
      liveBtn.textContent = 'Launch Live Stage';
      liveBtn.addEventListener('click', () => switchSheetTab('live', r));
      act.appendChild(liveBtn);
    }
    if (ghHref) {
      const ghA = document.createElement('a');
      ghA.className = liveHref ? 'fs-btn-ghost' : 'fs-btn-primary';
      ghA.href = ghHref;
      ghA.target = '_blank';
      ghA.rel = 'noopener noreferrer';
      ghA.textContent = 'View on GitHub ↗';
      act.appendChild(ghA);
    }

    document.getElementById('fsArchNote').textContent = `Auto-classified into ${r.pillarName} as a ${FORM_NAMES[r.archetype] || 'Hardware Artifact'}. Drag the 3D object on the left to spin 360°, or click Explode 3D to inspect its internal core.`;
    const cloneCmd = ghHref ? `git clone ${ghHref}.git` : `git clone https://github.com/avescheong/${r.repo}.git`;
    document.getElementById('fsCloneCmd').textContent = cloneCmd;
    document.getElementById('btnCopyClone').onclick = () => {
      if (navigator.clipboard) navigator.clipboard.writeText(cloneCmd).catch(() => {});
      showToast('Copied git clone command');
    };

    const nWrap = document.getElementById('fsNeighborsWrap');
    const nBox = document.getElementById('fsNeighbors');
    nBox.innerHTML = '';
    const validNeighbors = (r.neighbors || [])
      .map((name) => nodes.findIndex((n) => normalizeKey(n.repo.repo) === normalizeKey(name)))
      .filter((ni) => ni >= 0);
    nWrap.classList.toggle('is-hidden', validNeighbors.length === 0);
    validNeighbors.forEach((ni) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fs-neighbor';
      b.textContent = nodes[ni].repo.title;
      b.addEventListener('click', () => openFocus(ni));
      nBox.appendChild(b);
    });

    const tabLive = document.getElementById('tabBtnLive');
    tabLive.classList.toggle('is-hidden', !liveHref);
    const liveAct = document.getElementById('fsLiveActions');
    liveAct.innerHTML = '';
    if (liveHref) {
      const ext = document.createElement('a');
      ext.className = 'fs-btn-primary';
      ext.href = liveHref;
      ext.target = '_blank';
      ext.rel = 'noopener noreferrer';
      ext.textContent = 'Open Fullscreen Tab ↗';
      liveAct.appendChild(ext);
    }

    switchSheetTab('overview', r);
  }

  function closeFocus() {
    if (focusedIdx >= 0 && nodes[focusedIdx]) {
      nodes[focusedIdx].el.classList.remove('is-exploded', 'is-selected');
    }
    focusedIdx = -1; isFlipped = false; isExploded = false;
    document.getElementById('btnFlip').classList.remove('is-active');
    document.getElementById('btnExplode').classList.remove('is-active');
    document.body.classList.remove('is-focused');
    document.getElementById('fsInlineFrame').src = 'about:blank';
  }

  function renderDock() {
    pillarDockEl.innerHTML = '';
    const make = (id, label, color, count) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dock-pill${activePillar === id ? ' is-active' : ''}`;
      const safeDot = color ? `<span class="dock-dot" style="background:${safeColor(color)}"></span>` : '';
      btn.innerHTML = `${safeDot}<span>${esc(label)}</span><span style="opacity:0.65">${esc(count)}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setPillar(id);
      });
      pillarDockEl.appendChild(btn);
    };
    make('all', 'All', null, repos.length);
    PILLARS.forEach((p) => {
      const c = repos.filter((r) => r.pillar === p.id).length;
      if (c > 0) make(p.id, p.name, p.color, c);
    });
    repoCounterEl.textContent = `${repos.length} works · Auto-synced`;
  }

  function setPillar(pillarId) {
    if (pillarId !== 'all' && !repos.some((r) => r.pillar === pillarId)) {
      activePillar = 'all';
    } else {
      activePillar = pillarId;
    }
    dialPos = 0; dialVel = 0; snapTarget = 0; lastCrownVisIdx = -1;
    renderDock();
  }

  function setMode(nextMode) {
    mode = nextMode === 'helix' ? 'helix' : 'dial';
    const isDial = mode === 'dial';
    const bDial = document.getElementById('btnModeDial');
    const bHelix = document.getElementById('btnModeHelix');
    bDial.classList.toggle('is-active', isDial);
    bDial.setAttribute('aria-selected', isDial ? 'true' : 'false');
    bHelix.classList.toggle('is-active', !isDial);
    bHelix.setAttribute('aria-selected', !isDial ? 'true' : 'false');
    if (focusedIdx >= 0) closeFocus();
  }

  function step(delta) {
    if (focusedIdx >= 0) {
      const vis = getVisibleIndices();
      const curPos = vis.indexOf(focusedIdx);
      if (curPos >= 0 && vis.length > 0) {
        openFocus(vis[(curPos + delta + vis.length) % vis.length]);
      } else if (nodes.length > 0) {
        openFocus((focusedIdx + delta + nodes.length) % nodes.length);
      }
      return;
    }
    const base = snapTarget !== null ? snapTarget : Math.round(dialPos);
    snapTarget = base + delta;
    dialVel = 0;
  }

  function applyRepositoriesPayload(payload) {
    if (!payload || !Array.isArray(payload.repositories) || payload.repositories.length === 0) return;

    const prevFocusedRepoName = focusedIdx >= 0 && nodes[focusedIdx]
      ? nodes[focusedIdx].repo.repo
      : null;

    if (Array.isArray(payload.pillars) && payload.pillars.length > 0) {
      PILLARS = payload.pillars.map((p) => ({
        id: p.id,
        name: p.name,
        color: safeColor(p.color, '#0d7c66')
      }));
    }

    repos = payload.repositories.map((r) => ({ ...r }));
    if (activePillar !== 'all' && !repos.some((r) => r.pillar === activePillar)) {
      activePillar = 'all';
    }

    lastCrownVisIdx = -1;
    createNodes();

    const vis = getVisibleIndices();
    const visCount = Math.max(1, vis.length);
    if (dialPos >= visCount) dialPos = Math.min(2, visCount - 1);
    if (snapTarget !== null && snapTarget >= visCount) snapTarget = visCount - 1;

    if (prevFocusedRepoName) {
      const nextIdx = nodes.findIndex((n) => normalizeKey(n.repo.repo) === normalizeKey(prevFocusedRepoName));
      if (nextIdx >= 0) {
        focusedIdx = nextIdx;
        openFocus(nextIdx, { silent: true, preserveStates: true });
      } else {
        closeFocus();
      }
    }

    renderDock();
    updateCrownReadout(vis, dialPos);
    buildDialSvg();
    if (!document.getElementById('searchModal').classList.contains('is-hidden')) {
      renderSearch(searchInput.value);
    }
  }

  /* =========================================================
   * 60-FPS CIRCULAR GLIDE ENGINE
   * ========================================================= */
  const K = 0.12, DAMP = 0.78;

  function scheduleTick() {
    if (rafId || isPaused || document.hidden) return;
    rafId = requestAnimationFrame(tick);
  }

  function tick() {
    rafId = 0;
    if (isPaused || document.hidden) return;

    const { vw, vh, cx, crownY, radius, wheelCy, cardW, cardH } = getDialGeometry();
    const vis = getVisibleIndices();
    const visCount = Math.max(1, vis.length);

    if (!isPanning && focusedIdx < 0) {
      if (snapTarget !== null) {
        const diff = snapTarget - dialPos;
        dialPos += diff * 0.12;
        if (Math.abs(diff) < 0.004) { dialPos = snapTarget; snapTarget = null; }
      } else {
        dialPos += dialVel;
        dialVel *= 0.91;
        if (Math.abs(dialVel) < 0.008) {
          dialVel = 0;
          const nearest = Math.round(dialPos);
          dialPos += (nearest - dialPos) * 0.14;
        }
      }
    }

    if (focusedIdx < 0) updateCrownReadout(vis, dialPos);

    const degStep = 14.8;
    dialGroupEl.setAttribute('transform', `rotate(${(-dialPos * degStep).toFixed(2)} ${cx.toFixed(1)} ${wheelCy.toFixed(1)})`);
    document.getElementById('dialSvg').style.opacity = (mode === 'dial' && focusedIdx < 0) ? '1' : '0';

    const w2 = cardW / 2;
    const h2 = cardH / 2;
    let controlsBottom = 58;
    let sheetTop = vh * 0.54;
    if (vw < 900 && focusedIdx >= 0) {
      const cRect = document.getElementById('stage3dControls')?.getBoundingClientRect();
      const sRect = document.getElementById('focusSheet')?.getBoundingClientRect();
      if (cRect && cRect.height > 0) controlsBottom = cRect.bottom;
      if (sRect && sRect.height > 0 && sRect.top < vh) sheetTop = sRect.top;
    }

    nodes.forEach((n, idx) => {
      const visPos = vis.indexOf(idx);
      const isVisible = visPos >= 0;

      let tx = cx, ty = crownY, tz = -800;
      let trx = 0, try_ = 0, trz = 0;
      let tscale = 0.5, topacity = 0, inert = true;

      if (focusedIdx === idx) {
        if (vw < 900) {
          const availTop = controlsBottom + 14;
          const availBottom = Math.max(availTop + 100, sheetTop - 14);
          const availH = availBottom - availTop;
          tx = cx;
          ty = availTop + availH / 2;
          tz = isExploded ? 110 : 150;
          tscale = clamp((availH * 0.84) / Math.max(1, cardH), 0.58, isExploded ? 0.9 : 1.02);
        } else {
          tx = vw * 0.31;
          ty = vh * 0.48;
          tz = 150;
          tscale = vh < 690 ? 1.45 : 1.62;
        }
        trx = spinRotX - mouseY * 7;
        try_ = spinRotY + mouseX * 10;
        trz = 0;
        topacity = 1;
        inert = false;
      } else if (focusedIdx >= 0 || !isVisible) {
        tx = cx; ty = vh + 320; tz = -600; tscale = 0.5; topacity = 0; inert = true;
      } else {
        const normPos = ((dialPos % visCount) + visCount) % visCount;
        let u = visPos - normPos;
        if (u > visCount / 2) u -= visCount;
        if (u < -visCount / 2) u += visCount;
        const absU = Math.abs(u);

        if (mode === 'dial') {
          const thetaDeg = u * degStep;
          const thetaRad = (thetaDeg * Math.PI) / 180;
          tx = cx + Math.sin(thetaRad) * radius;
          ty = wheelCy - Math.cos(thetaRad) * radius;
          tz = Math.cos(thetaRad) * 140 - 40;
          trz = thetaDeg * 0.72;
          trx = clamp(-mouseY * 7, -10, 10);
          try_ = clamp(mouseX * 10 - u * 4.5, -18, 18);

          const isCrown = absU < 0.42;
          tscale = isCrown ? 1.14 : Math.max(0.82, 0.98 - absU * 0.045);
          topacity = absU > 3.6 ? 0 : (isCrown ? 1 : Math.max(0.22, 1 - absU * 0.2));
          inert = absU > 3.0;
        } else {
          const ampX = Math.min(vw * 0.25, 300);
          const pitchY = Math.min(vh * 0.125, 102);
          tx = cx + Math.sin(u * 0.62) * ampX;
          ty = crownY + u * pitchY;
          tz = Math.cos(u * 0.62) * 150 - 40;
          trx = clamp(-mouseY * 8, -10, 10);
          try_ = clamp(-Math.sin(u * 0.62) * 18 + mouseX * 10, -22, 22);
          trz = 0;
          tscale = absU < 0.45 ? 1.14 : Math.max(0.78, 1 - absU * 0.08);
          topacity = absU > 3.0 ? 0 : Math.max(0.15, 1 - absU * 0.26);
          inert = absU > 2.4;
        }
      }

      n.vx = (n.vx + (tx - n.x) * K) * DAMP;
      n.vy = (n.vy + (ty - n.y) * K) * DAMP;
      n.vz = (n.vz + (tz - n.z) * K) * DAMP;
      n.x += n.vx; n.y += n.vy; n.z += n.vz;

      if (!(isSpinning3D && focusedIdx === idx)) {
        n.vrx = (n.vrx + (trx - n.rx) * K) * DAMP;
        n.vry = (n.vry + (try_ - n.ry) * K) * DAMP;
        n.vrz = (n.vrz + (trz - n.rz) * K) * DAMP;
        n.rx += n.vrx; n.ry += n.vry; n.rz += n.vrz;
      } else {
        n.rx = spinRotX; n.ry = spinRotY;
      }

      n.vscale = (n.vscale + (tscale - n.scale) * K) * DAMP;
      n.scale += n.vscale;
      if (focusedIdx === idx) {
        n.opacity = 1;
      } else {
        n.opacity += (topacity - n.opacity) * 0.18;
      }

      n.el.classList.toggle('is-inert', inert);
      n.el.style.transform = `translate3d(${(n.x - w2).toFixed(1)}px, ${(n.y - h2).toFixed(1)}px, ${n.z.toFixed(1)}px) rotateX(${n.rx.toFixed(2)}deg) rotateY(${n.ry.toFixed(2)}deg) rotateZ(${n.rz.toFixed(2)}deg) scale(${n.scale.toFixed(3)})`;
      n.el.style.opacity = n.opacity >= 0.995 ? '' : n.opacity.toFixed(3);
      n.el.style.zIndex = String(Math.round(1000 + n.z));
      n.front.style.setProperty('--gx', `${(-n.ry * 1.5).toFixed(1)}px`);

      n.sh.style.transform = `translate3d(${(n.x - w2 + 6).toFixed(1)}px, ${(n.y - h2 + 24).toFixed(1)}px, 0) rotateZ(${n.rz.toFixed(2)}deg) scale(${(n.scale * 0.92).toFixed(3)})`;
      n.sh.style.opacity = (n.opacity * 0.25).toFixed(3);
    });

    scheduleTick();
  }

  /* =========================================================
   * EVENTS & CONTROLS
   * ========================================================= */
  function stopPan() {
    if (!isPanning) return;
    isPanning = false;
    document.body.classList.remove('is-panning');
    if (panMoved > 10) {
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 0);
    }
    panMoved = 0;
  }

  window.addEventListener('pointerdown', (e) => {
    if (focusedIdx >= 0 || e.target.closest('button, a, input, .modal-backdrop, .focus-sheet')) return;
    isPanning = true; panLastX = e.clientX; panMoved = 0; snapTarget = null; dialVel = 0;
    document.body.classList.add('is-panning');
  });
  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    if (!isPanning) return;
    const dx = e.clientX - panLastX;
    panLastX = e.clientX; panMoved += Math.abs(dx);
    const stepDelta = -dx / 175;
    dialPos += stepDelta; dialVel = stepDelta * 0.85;
  });
  window.addEventListener('pointerup', stopPan);
  window.addEventListener('pointercancel', stopPan);
  window.addEventListener('blur', () => {
    stopPan();
    isSpinning3D = false;
    nodes.forEach((n) => n.el.classList.remove('is-spinning'));
  });

  window.addEventListener('wheel', (e) => {
    if (focusedIdx >= 0 || !document.getElementById('searchModal').classList.contains('is-hidden')) return;
    const isHorizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (isEmbedded && !isHorizontalIntent) {
      // Forward vertical scroll smoothly to the Hub page so visitors never get scroll-trapped
      notifyParent({ type: 'shelf:parent-wheel', deltaY: e.deltaY });
      return;
    }
    e.preventDefault();
    snapTarget = null;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    dialVel = clamp(dialVel + delta * 0.0014, -0.45, 0.45);
  }, { passive: false });

  window.addEventListener('resize', buildDialSvg);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !isPaused) scheduleTick();
  });

  document.getElementById('btnModeDial').addEventListener('click', () => setMode('dial'));
  document.getElementById('btnModeHelix').addEventListener('click', () => setMode('helix'));
  document.getElementById('btnDialPrev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  document.getElementById('btnDialNext').addEventListener('click', (e) => { e.stopPropagation(); step(1); });

  document.getElementById('btnAudio').addEventListener('click', (e) => {
    audioMuted = !audioMuted;
    e.target.textContent = audioMuted ? 'Muted' : 'Sound';
    showToast(audioMuted ? 'Foley audio muted' : 'Foley audio enabled');
  });
  document.getElementById('btnTheme').addEventListener('click', (e) => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    e.target.textContent = next === 'dark' ? 'Light' : 'Dark';
  });
  document.getElementById('btnExplode').addEventListener('click', toggleExplode);
  document.getElementById('btnFlip').addEventListener('click', toggleFlip);
  document.getElementById('btnCloseFocus').addEventListener('click', closeFocus);
  document.getElementById('btnPrev').addEventListener('click', () => step(-1));
  document.getElementById('btnNext').addEventListener('click', () => step(1));
  document.querySelectorAll('.fs-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (focusedIdx >= 0) switchSheetTab(tab.dataset.tab, nodes[focusedIdx].repo);
    });
  });

  const searchModal = document.getElementById('searchModal');
  const searchInput = document.getElementById('searchInput');
  const searchList = document.getElementById('searchList');

  function renderSearch(q) {
    const term = String(q || '').trim().toLowerCase();
    const matches = nodes.filter((n) => !term || `${n.repo.title} ${n.repo.repo} ${n.repo.pillarName} ${n.repo.language} ${n.repo.role}`.toLowerCase().includes(term));
    searchList.innerHTML = '';
    matches.forEach((n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'search-row';
      b.innerHTML = `<div><strong>${esc(n.repo.title)}</strong><div style="font-size:12.5px;color:var(--mute)">${esc(n.repo.role)}</div></div><span style="font-size:12.5px;color:var(--mute);flex-shrink:0">${esc(n.repo.pillarName)}</span>`;
      b.addEventListener('click', () => { searchModal.classList.add('is-hidden'); openFocus(n.idx); });
      searchList.appendChild(b);
    });
  }

  function openSearch() {
    searchModal.classList.remove('is-hidden');
    renderSearch(searchInput.value);
    searchInput.focus();
  }

  document.getElementById('btnSearch').addEventListener('click', openSearch);
  document.getElementById('btnSearchClose').addEventListener('click', () => searchModal.classList.add('is-hidden'));
  searchModal.addEventListener('click', (e) => { if (e.target === searchModal) searchModal.classList.add('is-hidden'); });
  searchInput.addEventListener('input', (e) => renderSearch(e.target.value));

  function classifyStandalonePillar(g) {
    const topics = Array.isArray(g?.topics) ? g.topics.map((t) => String(t).toLowerCase()) : [];
    if (topics.some((t) => t === 'pillar-1' || t === 'hero-kai')) return { id: 'hero-kai', name: 'Hero Kai', prefix: 'HK', color: '#10b981', arch: 'game' };
    if (topics.some((t) => t === 'pillar-2' || t === 'aveslution')) return { id: 'aveslution', name: 'AvEsLution', prefix: 'AV', color: '#f59e0b', arch: 'media' };
    if (topics.some((t) => t === 'pillar-3' || t === 'ai-os' || t === 'ai-continuity')) return { id: 'ai-os', name: 'AI OS', prefix: 'AI', color: '#8b5cf6', arch: 'tool' };
    if (topics.some((t) => t === 'pillar-4' || t === 'community')) return { id: 'community', name: 'Community', prefix: 'CM', color: '#0ea5e9', arch: 'app' };
    const hay = `${g?.name || ''} ${g?.description || ''}`.toLowerCase();
    if (/(aveslution|kinoframe|hyperframe|swift|voice|video|chibi|motion|documentary|rea[_-]?video)/.test(hay)) return { id: 'aveslution', name: 'AvEsLution', prefix: 'AV', color: '#f59e0b', arch: 'media' };
    if (/(steward|continuity|research|intelligence|agent|rag|mcp)/.test(hay)) return { id: 'ai-os', name: 'AI OS', prefix: 'AI', color: '#8b5cf6', arch: 'tool' };
    if (/(kai|pythonia|san[_-]?jie|colab|advance-py|capybara|pygame)/.test(hay)) return { id: 'hero-kai', name: 'Hero Kai', prefix: 'HK', color: '#10b981', arch: 'game' };
    return { id: 'community', name: 'Community', prefix: 'CM', color: '#0ea5e9', arch: 'app' };
  }

  function cleanDesc(raw) {
    return String(raw || '').replace(/\s*(?:·|\||—|-)?\s*Hub:\s*https?:\/\/\S+\s*$/i, '').trim();
  }

  document.getElementById('btnSync').addEventListener('click', async (e) => {
    if (isEmbedded) {
      notifyParent({ type: 'shelf:request-sync' });
      return;
    }
    e.target.textContent = 'Syncing...';
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(GITHUB_API, { headers: { Accept: 'application/vnd.github+json' }, signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const gh = await res.json();
      const byKey = new Map();
      repos.forEach((r) => {
        byKey.set(normalizeKey(r.repo), r);
        (r.aliases || []).forEach((a) => byKey.set(normalizeKey(a), r));
      });
      let added = 0;
      let updated = 0;
      gh.forEach((g) => {
        if (!g || !g.name || g.fork || g.archived) return;
        if (g.name.toLowerCase() === 'avescheong') return;
        const k = normalizeKey(g.name);
        const pages = g.has_pages ? `https://avescheong.github.io/${encodeURIComponent(g.name)}/` : null;
        let home = safeUrl(g.homepage) || null;
        if (home && home.includes('sanjie01.netlify.app')) home = 'https://sanjie26.netlify.app/';
        const resolvedLive = home || pages;
        const cleaned = cleanDesc(g.description);
        const matched = byKey.get(k);
        if (matched) {
          if (home && home !== matched.liveUrl) matched.liveUrl = home;
          else if (resolvedLive && !matched.liveUrl) matched.liveUrl = resolvedLive;
          if (matched.liveUrl) matched.status = 'Live Web App';
          if (cleaned && cleaned.length >= 24) matched.role = cleaned;
          if (g.language) matched.language = g.language;
          updated++;
          return;
        }
        const cls = classifyStandalonePillar(g);
        added++;
        repos.push({
          repo: g.name,
          serial: `${cls.prefix}-${String(repos.length + 1).padStart(2, '0')}`,
          motif: cls.arch === 'media' ? 'motion-reel' : cls.arch === 'tool' ? 'graph' : 'missions',
          badge: resolvedLive ? 'LIVE' : 'NEW SYNC',
          title: g.name.replace(/^AvEsLuTioN[_-]|^Hero[_-]Kai[_-]/i, '').replace(/[-_]+/g, ' '),
          pillar: cls.id,
          pillarName: cls.name,
          archetype: cls.arch,
          language: g.language || 'Code',
          color: cls.color,
          status: resolvedLive ? 'Live Web App' : 'GitHub Repo',
          role: cleaned || `Public repository ${g.name} on GitHub.`,
          highlights: ['Auto-discovered live via GitHub REST API', 'Supports GitHub Topics for custom pillar & hardware form'],
          githubUrl: safeUrl(g.html_url),
          liveUrl: resolvedLive,
          neighbors: []
        });
      });
      if (added > 0 || updated > 0) {
        applyRepositoriesPayload({ pillars: PILLARS, repositories: repos });
      }
      showToast(`Synced ${repos.length} live repos (${added} new)`);
    } catch (_) {
      showToast('Using verified local SSOT snapshot');
    }
    e.target.textContent = 'Sync';
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      if (!searchModal.classList.contains('is-hidden')) searchModal.classList.add('is-hidden');
      else if (focusedIdx >= 0) closeFocus();
      else if (!isEmbedded && window.parent !== window) notifyParent({ type: 'shelf:request-close-modal' });
    } else if (focusedIdx < 0 && searchModal.classList.contains('is-hidden')) {
      if (e.key === 'ArrowRight') { snapTarget = Math.round(dialPos) + 1; dialVel = 0; }
      else if (e.key === 'ArrowLeft') { snapTarget = Math.round(dialPos) - 1; dialVel = 0; }
    }
  });

  window.ShelfDialApp = {
    setRepositories(payload) {
      applyRepositoriesPayload(payload);
    },
    setEmbedded(flag) {
      isEmbedded = Boolean(flag);
      document.body.classList.toggle('hub-embedded', isEmbedded);
      document.body.style.touchAction = isEmbedded ? 'pan-y' : 'none';
      buildDialSvg();
    },
    setPaused(flag) {
      isPaused = Boolean(flag);
      if (!isPaused) scheduleTick();
    },
    setMode,
    setPillar,
    step,
    openSearch,
    closeFocus,
    focusRepo(repoName) {
      const idx = nodes.findIndex((n) => normalizeKey(n.repo.repo) === normalizeKey(repoName));
      if (idx >= 0) openFocus(idx);
    },
    getState() {
      return {
        total: repos.length,
        activePillar,
        mode,
        isEmbedded,
        isPaused,
        focusedRepo: focusedIdx >= 0 && nodes[focusedIdx] ? nodes[focusedIdx].repo.repo : null
      };
    }
  };

  buildDialSvg();
  createNodes();
  renderDock();
  updateCrownReadout(getVisibleIndices(), dialPos);
  scheduleTick();
  notifyParent({ type: 'shelf:ready', total: repos.length });
})();
