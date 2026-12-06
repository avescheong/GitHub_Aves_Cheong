/* === js/data/ecosystem-data.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  global.CosmosApp.DATA = {
  "owner": "Cheong Hon Loong (avescheong)",
  "location": "Penang, Malaysia",
  "version": "12.0.0-modular",
  "updated": "2026-11-30",
  "anchors": {
    "github": "https://github.com/avescheong?tab=repositories",
    "tgl": "https://tglenvironment.com/",
    "orcid": "https://orcid.org/0000-0002-2785-7384"
  },
  "pillars": [
    {
      "id": "hero-kai",
      "name": "Hero Kai Pythonia",
      "element": "Emerald Sparks",
      "elementIndex": 0,
      "color": "#10b981",
      "glowColor": "#6ee7b7",
      "repoCount": 9,
      "tagline": "Youth Python education through calming storybooks, coding games, and mini-labs."
    },
    {
      "id": "aveslution",
      "name": "AvEsLution Media Suite",
      "element": "Amber Fire",
      "elementIndex": 1,
      "color": "#f59e0b",
      "glowColor": "#fde68a",
      "repoCount": 4,
      "tagline": "4-stage TypeScript creative pipeline from voiceover to interactive Hyperframes and video."
    },
    {
      "id": "ai-os",
      "name": "AI Governance & Research OS",
      "element": "Violet Thunder",
      "elementIndex": 2,
      "color": "#8b5cf6",
      "glowColor": "#c4b5fd",
      "repoCount": 3,
      "tagline": "Human-governed AI session continuity, multi-agent stewards, and privacy-first knowledge graphs."
    },
    {
      "id": "community",
      "name": "Community & Practice",
      "element": "Sky Ice",
      "elementIndex": 3,
      "color": "#0ea5e9",
      "glowColor": "#bae6fd",
      "repoCount": 2,
      "tagline": "Penang youth workshops, Tzu Chi Kindness City, and TGL Environmental practice."
    }
  ],
  "repositories": [
    {
      "id": "Hero_Kai_Mini_Project_PYGameStudio",
      "name": "Hero_Kai_Mini_Project_PYGameStudio",
      "pillar": "hero-kai",
      "language": "JavaScript",
      "liveUrl": "https://kaipystudio.netlify.app/",
      "githubUrl": "https://github.com/avescheong/Hero_Kai_Mini_Project_PYGameStudio",
      "pinned": true,
      "updated": "Updated 2 minutes ago",
      "description": "Tools for kids to learn python. Learn while you are making a game!!!",
      "role": "Browser game-building studio where kids learn Python by making games.",
      "neighbors": [
        "Hero-Kai-Pythonia-Adventures",
        "Hero_Kai_Mini_Project_Dashboard",
        "Hero_Kai_Capybara_GO",
        "AvESLuTion_Hyperframe"
      ]
    },
    {
      "id": "Hero-Kai-Pythonia-Adventures",
      "name": "Hero-Kai-Pythonia-Adventures",
      "pillar": "hero-kai",
      "language": "HTML",
      "liveUrl": "https://kaipy.netlify.app/",
      "githubUrl": "https://github.com/avescheong/Hero-Kai-Pythonia-Adventures",
      "pinned": true,
      "updated": "Updated 38 minutes ago",
      "description": "An Interactive Calming Story Book, interactive exercise and comics for students to learn python",
      "role": "Primary entry point: interactive calming storybook, exercises, and comics introducing Python.",
      "neighbors": [
        "Hero_Kai_Mini_Project_PYGameStudio",
        "Hero_Kai_Mini_Project_Dashboard",
        "San_Jie_Guardians_Core_Assets_With_Comics",
        "AvEsLution_Voice"
      ]
    },
    {
      "id": "Hero_Kai_Mini_Project_Dashboard",
      "name": "Hero_Kai_Mini_Project_Dashboard",
      "pillar": "hero-kai",
      "language": "JavaScript",
      "liveUrl": "https://kaidash1.netlify.app/",
      "githubUrl": "https://github.com/avescheong/Hero_Kai_Mini_Project_Dashboard",
      "pinned": true,
      "updated": "Updated 2 weeks ago",
      "description": "A mini project for student to learn python in a fun way",
      "role": "Student mission hub and mini-project progress launcher.",
      "neighbors": [
        "Hero-Kai-Pythonia-Adventures",
        "Hero_Kai_Mini_Project_PYGameStudio",
        "Advance-Py-Ice-Cream-Machine",
        "Advance-Py-Traffic-Light",
        "Spin_Wheel"
      ]
    },
    {
      "id": "Advance-Py-Ice-Cream-Machine",
      "name": "Advance-Py-Ice-Cream-Machine",
      "pillar": "hero-kai",
      "language": "JavaScript",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Advance-Py-Ice-Cream-Machine",
      "pinned": false,
      "updated": "Updated on Oct 29",
      "description": "Python Kids Learning HTML For Loop Ice Cream Machine",
      "role": "Interactive HTML Python for-loop learning lab.",
      "neighbors": [
        "Hero_Kai_Mini_Project_Dashboard",
        "Advance-Py-Traffic-Light",
        "Spin_Wheel"
      ]
    },
    {
      "id": "Advance-Py-Traffic-Light",
      "name": "Advance-Py-Traffic-Light",
      "pillar": "hero-kai",
      "language": "JavaScript",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Advance-Py-Traffic-Light",
      "pinned": false,
      "updated": "Updated on Oct 29",
      "description": "Interactive Python logic and traffic-light state-machine mini-lab.",
      "role": "Conditional logic and traffic-light state-machine mini-lab.",
      "neighbors": [
        "Hero_Kai_Mini_Project_Dashboard",
        "Advance-Py-Ice-Cream-Machine",
        "Python-Google-Colab---Hero-Kai"
      ]
    },
    {
      "id": "Python-Google-Colab---Hero-Kai",
      "name": "Python-Google-Colab---Hero-Kai",
      "pillar": "hero-kai",
      "language": "Jupyter Notebook",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Python-Google-Colab---Hero-Kai",
      "pinned": false,
      "updated": "Updated on Oct 29",
      "description": "Hands-on Google Colab Jupyter Notebook lessons for Hero Kai Python.",
      "role": "Cloud Python notebook track bridging browser labs to native Python.",
      "neighbors": [
        "Hero-Kai-Pythonia-Adventures",
        "Advance-Py-Traffic-Light",
        "Advance-Py-Ice-Cream-Machine"
      ]
    },
    {
      "id": "Hero_Kai_Capybara_GO",
      "name": "Hero_Kai_Capybara_GO",
      "pillar": "hero-kai",
      "language": "HTML",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Hero_Kai_Capybara_GO",
      "pinned": false,
      "updated": "Updated last week",
      "description": "Hero Kai and Companion Image Creator",
      "role": "Hero Kai and companion image creator.",
      "neighbors": [
        "Hero_Kai_Mini_Project_PYGameStudio",
        "San_Jie_Guardians_Core_Assets_With_Comics",
        "AvEsLuTioN_Kinoframe"
      ]
    },
    {
      "id": "San_Jie_Guardians_Core_Assets_With_Comics",
      "name": "San_Jie_Guardians_Core_Assets_With_Comics",
      "pillar": "hero-kai",
      "language": "HTML",
      "liveUrl": "https://sanjie26.netlify.app/",
      "githubUrl": "https://github.com/avescheong/San_Jie_Guardians_Core_Assets_With_Comics",
      "pinned": false,
      "updated": "Updated 3 days ago",
      "description": "Core visual assets and comics showcase for the San Jie Guardians class universe.",
      "role": "San Jie Guardians core visual assets and comics showcase.",
      "neighbors": [
        "Hero-Kai-Pythonia-Adventures",
        "Hero_Kai_Capybara_GO",
        "San_Jie_Guardians_Website",
        "Kindness_City_Website"
      ]
    },
    {
      "id": "San_Jie_Guardians_Website",
      "name": "San_Jie_Guardians_Website",
      "pillar": "hero-kai",
      "language": "HTML",
      "liveUrl": "https://sanjie26.netlify.app/",
      "githubUrl": "https://github.com/avescheong/San_Jie_Guardians_Website",
      "pinned": false,
      "updated": "Updated recently",
      "description": "Live website for San Jie Class students — lessons applied in action.",
      "role": "Live website for San Jie Class students — lessons applied in action together with San Jie Comics at sanjie26.netlify.app.",
      "neighbors": [
        "San_Jie_Guardians_Core_Assets_With_Comics",
        "Hero_Kai_Mini_Project_Dashboard"
      ]
    },
    {
      "id": "AvEsLution_Voice",
      "name": "AvEsLution_Voice",
      "pillar": "aveslution",
      "language": "TypeScript",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/AvEsLution_Voice",
      "pinned": false,
      "updated": "Updated 49 minutes ago",
      "description": "A text to voice converter",
      "role": "Stage 1 (Audio): Text-to-voice converter for narration and voiceovers.",
      "neighbors": [
        "Swift_Cut_Pro",
        "Hero-Kai-Pythonia-Adventures",
        "Kindness_City_Website"
      ]
    },
    {
      "id": "AvEsLuTioN_Kinoframe",
      "name": "AvEsLuTioN_Kinoframe",
      "pillar": "aveslution",
      "language": "TypeScript",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/AvEsLuTioN_Kinoframe",
      "pinned": false,
      "updated": "Updated 1 hour ago",
      "description": "Creates Effects for Images",
      "role": "Stage 2 (Kinoframe FX): Creates cinematic animated effects for images and artwork.",
      "neighbors": [
        "AvESLuTion_Hyperframe",
        "Swift_Cut_Pro",
        "Hero_Kai_Capybara_GO"
      ]
    },
    {
      "id": "AvESLuTion_Hyperframe",
      "name": "AvESLuTion_Hyperframe",
      "pillar": "aveslution",
      "language": "TypeScript",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/AvESLuTion_Hyperframe",
      "pinned": false,
      "updated": "Updated 2 hours ago",
      "description": "A Tool to create Hyperframe",
      "role": "Stage 3 (Interactive Scenes): Tool to create interactive Hyperframe scenes.",
      "neighbors": [
        "AvEsLuTioN_Kinoframe",
        "Swift_Cut_Pro",
        "Hero_Kai_Mini_Project_PYGameStudio",
        "Kindness_City_Website"
      ]
    },
    {
      "id": "Swift_Cut_Pro",
      "name": "Swift_Cut_Pro",
      "pillar": "aveslution",
      "language": "TypeScript",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Swift_Cut_Pro",
      "pinned": false,
      "updated": "Updated 20 hours ago",
      "description": "A Simple Basic Video Editing Tools",
      "role": "Stage 4 (Video Assembly): Simple browser video editing tool for final cuts.",
      "neighbors": [
        "AvEsLution_Voice",
        "AvEsLuTioN_Kinoframe",
        "AvESLuTion_Hyperframe"
      ]
    },
    {
      "id": "Session_Continuity_Steward",
      "name": "Session_Continuity_Steward",
      "pillar": "ai-os",
      "language": "Python",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Session_Continuity_Steward",
      "pinned": true,
      "updated": "Updated last month",
      "description": "AI session continuity, context preservation, and knowledge custody and most important \"human-governed\"",
      "role": "Foundation: human-governed AI session continuity, context preservation, and knowledge custody.",
      "neighbors": [
        "Agent_Continuity_Steward",
        "Research-Intelligence-Engine"
      ]
    },
    {
      "id": "Agent_Continuity_Steward",
      "name": "Agent_Continuity_Steward",
      "pillar": "ai-os",
      "language": "Python",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Agent_Continuity_Steward",
      "pinned": true,
      "updated": "Updated 3 weeks ago",
      "description": "A brand new automated version build from https://github.com/avescheong/Session_Continuity_Steward",
      "role": "Automation: automated multi-agent evolution built from Session_Continuity_Steward.",
      "neighbors": [
        "Session_Continuity_Steward",
        "Research-Intelligence-Engine",
        "Hero_Kai_Mini_Project_PYGameStudio"
      ]
    },
    {
      "id": "Research-Intelligence-Engine",
      "name": "Research-Intelligence-Engine",
      "pillar": "ai-os",
      "language": "Python",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Research-Intelligence-Engine",
      "pinned": true,
      "updated": "Updated on Oct 29",
      "description": "RIE is a local, privacy-first intelligence OS designed to extract, synthesize, validate, and query deep knowledge graphs from complex multi-speaker discourse, research papers, and technical transcripts.",
      "role": "Intelligence OS: local, privacy-first deep knowledge graph extractor, validator, and query engine.",
      "neighbors": [
        "Agent_Continuity_Steward",
        "Session_Continuity_Steward"
      ]
    },
    {
      "id": "Kindness_City_Website",
      "name": "Kindness_City_Website",
      "pillar": "community",
      "language": "HTML",
      "liveUrl": "https://kindnesscity.netlify.app/",
      "githubUrl": "https://github.com/avescheong/Kindness_City_Website",
      "pinned": false,
      "updated": "Updated 2 weeks ago",
      "description": "Tzu Chi Landing Page",
      "role": "Tzu Chi interactive community landing page.",
      "neighbors": [
        "Spin_Wheel",
        "Hero-Kai-Pythonia-Adventures",
        "AvESLuTion_Hyperframe"
      ]
    },
    {
      "id": "Spin_Wheel",
      "name": "Spin_Wheel",
      "pillar": "community",
      "language": "TypeScript",
      "liveUrl": "",
      "githubUrl": "https://github.com/avescheong/Spin_Wheel",
      "pinned": false,
      "updated": "Updated 2 days ago",
      "description": "A Tool for Class Use Cases",
      "role": "Interactive classroom wheel tool for live youth workshops.",
      "neighbors": [
        "Kindness_City_Website",
        "Hero_Kai_Mini_Project_Dashboard",
        "Advance-Py-Ice-Cream-Machine"
      ]
    }
  ]
};

  global.CosmosApp.PATHWAYS = [
    { id: 'all', label: 'All Flows (18)', pillars: ['hero-kai', 'aveslution', 'ai-os', 'community'] },
    { id: 'student', label: '1. Student Loop', pillars: ['hero-kai', 'community'] },
    { id: 'creator', label: '2. Creator Pipeline', pillars: ['aveslution', 'hero-kai', 'community'] },
    { id: 'ai-os', label: '3. AI Continuity', pillars: ['ai-os', 'hero-kai', 'aveslution', 'community'] },
    { id: 'community', label: '4. Community', pillars: ['community', 'hero-kai'] }
  ];
})(window);


/* === js/core/state.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  const listeners = {};

  const state = {
    focusedPillarId: null,
    selectedRepoId: null,
    hoveredPillarId: null,
    timeScale: 1.0,
    tourActive: false,
    calmMode: false,
    directoryOpen: false,
    activePathway: 'all',
    searchQuery: '',
    pillarFilter: 'all',
    liveOnly: false,
    pinnedOnly: false
  };

  function on(event, fn) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(fn);
    return function off() {
      listeners[event] = (listeners[event] || []).filter(function (f) { return f !== fn; });
    };
  }

  function emit(event, payload) {
    (listeners[event] || []).forEach(function (fn) {
      try {
        fn(payload, state);
      } catch (err) {
        if (global.CosmosApp.health) {
          global.CosmosApp.health.recordError(err);
        }
      }
    });
  }

  function setState(patch) {
    Object.assign(state, patch);
    emit('state:change', patch);
  }

  global.CosmosApp.state = state;
  global.CosmosApp.events = { on: on, emit: emit };
  global.CosmosApp.setState = setState;
  global.CosmosApp.escHtml = function (val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
  global.CosmosApp.safeUrl = function (rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return '';
    var trimmed = rawUrl.trim();
    if (!trimmed) return '';
    try {
      var parsed = new URL(trimmed);
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
    } catch (_) {
      return '';
    }
  };
})(window);


/* === js/core/module-loader.js === */
(function (global) {
  'use strict';
  global.CosmosApp = global.CosmosApp || {};

  /**
   * Extensible Module Registry
   * Future modules can be dropped into js/modules/*.js and register themselves via:
   *   window.CosmosApp.registerModule({
   *     id: 'my-module',
   *     name: 'My Future Module',
   *     init(ctx) { ... },
   *     onTick(dt, elapsed, ctx) { ... },
   *     onPillarFocus(pillarId, ctx) { ... }
   *   });
   */
  const modules = [];
  let runtimeContext = null;

  function registerModule(mod) {
    if (!mod || !mod.id) return false;
    if (modules.some(function (m) { return m.id === mod.id; })) return false;
    modules.push(mod);
    if (runtimeContext && typeof mod.init === 'function') {
      try {
        mod.init(runtimeContext);
      } catch (err) {
        if (global.CosmosApp.health) global.CosmosApp.health.recordError(err);
      }
    }
    return true;
  }

  function bootModules(ctx) {
    runtimeContext = ctx;
    modules.forEach(function (mod) {
      if (typeof mod.init === 'function') {
        try {
          mod.init(ctx);
        } catch (err) {
          if (global.CosmosApp.health) global.CosmosApp.health.recordError(err);
        }
      }
    });
  }

  function tickModules(dt, elapsed) {
    if (!runtimeContext) return;
    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];
      if (typeof mod.onTick === 'function') {
        try {
          mod.onTick(dt, elapsed, runtimeContext);
        } catch (err) {
          if (global.CosmosApp.health) global.CosmosApp.health.recordError(err);
        }
      }
    }
  }

  function notifyPillarFocus(pillarId) {
    if (!runtimeContext) return;
    modules.forEach(function (mod) {
      if (typeof mod.onPillarFocus === 'function') {
        try {
          mod.onPillarFocus(pillarId, runtimeContext);
        } catch (err) {
          if (global.CosmosApp.health) global.CosmosApp.health.recordError(err);
        }
      }
    });
  }

  global.CosmosApp.registerModule = registerModule;
  global.CosmosApp.moduleLoader = {
    list: function () { return modules.map(function (m) { return m.id; }); },
    boot: bootModules,
    tick: tickModules,
    notifyPillarFocus: notifyPillarFocus
  };
})(window);
