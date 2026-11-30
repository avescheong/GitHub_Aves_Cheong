// ============================================================================
// LAYER 3: CURATED BASELINE REGISTRY & ARCHITECTURE ROUTE DEFINITIONS
// Live GitHub sync automatically merges fresh updates & newly added repos on top
// of this curated baseline while preserving custom constellation coordinates,
// interactive playgrounds, and cross-pillar pathways.
// ============================================================================

export const GITHUB_USERNAME = 'avescheong';
export const GITHUB_REPOS_URL = `https://github.com/${GITHUB_USERNAME}?tab=repositories`;
export const CONTACT_EMAIL = 'avescheong@gmail.com';

export const BASELINE_REGISTRY = {
  owner: 'Cheong Hon Loong (avescheong)',
  githubUsername: GITHUB_USERNAME,
  contactEmail: CONTACT_EMAIL,
  location: 'Penang, Malaysia',
  auditDate: '2026-11-30',
  githubProfile: `https://github.com/${GITHUB_USERNAME}`,
  driveWorkspace: 'https://drive.google.com/drive/folders/137dWhJFUNgU3f_9qvy2WzEhhWWjGprcv',
  pillars: {
    1: { id: 1, name: 'Hero Kai Pythonia Learning Universe', short: 'Hero Kai', focus: 'Youth Python Education', pathway: 'A' },
    2: { id: 2, name: 'AvEsLution Creative & Media Suite', short: 'AvEsLution', focus: '100% TypeScript Media Pipeline', pathway: 'B' },
    3: { id: 3, name: 'AI Governance, Continuity & Research OS', short: 'AI Continuity OS', focus: '100% Python · All Pinned', pathway: 'C' },
    4: { id: 4, name: 'Community, Classroom & Environmental Practice', short: 'Community', focus: 'Penang Workshops & Tzu Chi', pathway: 'D' }
  },
  pathways: {
    A: {
      code: 'A',
      name: 'Pathway A — Student Learning Loop',
      summary: 'Hero-Kai-Pythonia-Adventures -> Ice-Cream-Machine, Traffic-Light & Google Colab -> PYGameStudio -> Dashboard -> Spin_Wheel, Capybara_GO & San Jie Guardians.'
    },
    B: {
      code: 'B',
      name: 'Pathway B — Creator Media Pipeline',
      summary: 'AvEsLution_Voice + AvEsLuTioN_Kinoframe + AvESLuTion_Hyperframe -> Swift_Cut_Pro -> publish assets directly into Hero Kai & Kindness City.'
    },
    C: {
      code: 'C',
      name: 'Pathway C — AI Governance & Research Backbone',
      summary: 'Session_Continuity_Steward -> Agent_Continuity_Steward keeps handovers & registries synced across all repos; Research-Intelligence-Engine builds local privacy-first knowledge graphs.'
    },
    D: {
      code: 'D',
      name: 'Pathway D — Community & Environmental Anchor',
      summary: 'Kindness_City_Website & Spin_Wheel connect Penang youth workshops and Tzu Chi outreach with TGL Environmental Sdn. Bhd. and ORCID research.'
    }
  },
  repos: [
    // Pillar 1 (9 Repos)
    {
      id: 'kai-adventures',
      name: 'Hero-Kai-Pythonia-Adventures',
      short: 'Pythonia Adventures',
      pillar: 1,
      pathway: ['A'],
      language: 'HTML',
      status: 'Live',
      liveUrl: 'https://kaipy.netlify.app/',
      liveLabel: 'kaipy.netlify.app',
      github: 'https://github.com/avescheong/Hero-Kai-Pythonia-Adventures',
      pinned: true,
      role: 'Primary entry point: interactive calming storybook, exercises, and comics introducing Python.',
      x: 98, y: 92,
      linksTo: ['ice-cream', 'traffic-light', 'colab']
    },
    {
      id: 'ice-cream',
      name: 'Advance-Py-Ice-Cream-Machine',
      short: 'Ice-Cream Lab',
      pillar: 1,
      pathway: ['A'],
      language: 'JavaScript',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/Advance-Py-Ice-Cream-Machine',
      pinned: false,
      role: 'Interactive HTML Python for-loop learning lab.',
      x: 268, y: 56,
      linksTo: ['pygame-studio']
    },
    {
      id: 'traffic-light',
      name: 'Advance-Py-Traffic-Light',
      short: 'Traffic-Light Lab',
      pillar: 1,
      pathway: ['A'],
      language: 'JavaScript',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/Advance-Py-Traffic-Light',
      pinned: false,
      role: 'Conditional logic and traffic-light state-machine mini-lab.',
      x: 268, y: 110,
      linksTo: ['pygame-studio']
    },
    {
      id: 'colab',
      name: 'Python-Google-Colab---Hero-Kai',
      short: 'Colab Track',
      pillar: 1,
      pathway: ['A'],
      language: 'Jupyter Notebook',
      status: 'Google Colab',
      liveUrl: '',
      liveLabel: 'Google Colab',
      github: 'https://github.com/avescheong/Python-Google-Colab---Hero-Kai',
      pinned: false,
      role: 'Cloud Python notebook track bridging browser labs to native Python.',
      x: 268, y: 164,
      linksTo: ['pygame-studio']
    },
    {
      id: 'pygame-studio',
      name: 'Hero_Kai_Mini_Project_PYGameStudio',
      short: 'PYGameStudio',
      pillar: 1,
      pathway: ['A'],
      language: 'JavaScript',
      status: 'Live',
      liveUrl: 'https://kaipystudio.netlify.app/',
      liveLabel: 'kaipystudio.netlify.app',
      github: 'https://github.com/avescheong/Hero_Kai_Mini_Project_PYGameStudio',
      pinned: true,
      role: 'Browser game-building studio where kids learn Python by making games.',
      x: 442, y: 92,
      linksTo: ['kai-dashboard']
    },
    {
      id: 'kai-dashboard',
      name: 'Hero_Kai_Mini_Project_Dashboard',
      short: 'Mission Dashboard',
      pillar: 1,
      pathway: ['A'],
      language: 'JavaScript',
      status: 'Live',
      liveUrl: 'https://kaidash1.netlify.app/',
      liveLabel: 'kaidash1.netlify.app',
      github: 'https://github.com/avescheong/Hero_Kai_Mini_Project_Dashboard',
      pinned: true,
      role: 'Student mission hub and mini-project progress launcher.',
      x: 612, y: 92,
      linksTo: ['capybara', 'sanjie', 'spin-wheel']
    },
    {
      id: 'capybara',
      name: 'Hero_Kai_Capybara_GO',
      short: 'Capybara GO',
      pillar: 1,
      pathway: ['A'],
      language: 'HTML',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/Hero_Kai_Capybara_GO',
      pinned: false,
      role: 'Hero Kai and companion image creator.',
      x: 780, y: 62,
      linksTo: []
    },
    {
      id: 'sanjie',
      name: 'San_Jie_Guardians_Core_Assets_With_Comics',
      short: 'San Jie Comics',
      pillar: 1,
      pathway: ['A'],
      language: 'HTML',
      status: 'Live',
      liveUrl: 'https://sanjie26.netlify.app/',
      liveLabel: 'sanjie26.netlify.app',
      supersededLiveUrls: ['https://sanjie01.netlify.app/'],
      github: 'https://github.com/avescheong/San_Jie_Guardians_Core_Assets_With_Comics',
      pinned: false,
      role: 'San Jie Guardians core visual assets and comics showcase — hosted live on sanjie26.netlify.app.',
      x: 780, y: 122,
      linksTo: ['sanjie-website']
    },
    {
      id: 'sanjie-website',
      name: 'San_Jie_Guardians_Website',
      short: 'San Jie Guardians',
      pillar: 1,
      pathway: ['A'],
      language: 'HTML',
      status: 'Live',
      liveUrl: 'https://sanjie26.netlify.app/',
      liveLabel: 'sanjie26.netlify.app',
      supersededLiveUrls: ['https://sanjie01.netlify.app/'],
      github: 'https://github.com/avescheong/San_Jie_Guardians_Website',
      pinned: false,
      role: 'Live website for San Jie Class students — lessons applied in action together with San Jie Comics at sanjie26.netlify.app.',
      x: 106, y: 222,
      autoPlaced: true,
      linksTo: ['sanjie']
    },

    // Pillar 2 (4 Repos)
    {
      id: 'voice',
      name: 'AvEsLution_Voice',
      short: 'Stage 1 · Voice',
      pillar: 2,
      pathway: ['B'],
      language: 'TypeScript',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/AvEsLution_Voice',
      pinned: false,
      role: 'Stage 1 (Audio): Text-to-voice converter for narration and voiceovers.',
      x: 102, y: 268,
      linksTo: ['swift-cut']
    },
    {
      id: 'kinoframe',
      name: 'AvEsLuTioN_Kinoframe',
      aliases: ['AvEsLuTioN_Kinoframe', 'Image_Effects_Animator'],
      short: 'Stage 2 · Kinoframe',
      pillar: 2,
      pathway: ['B'],
      language: 'TypeScript',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/AvEsLuTioN_Kinoframe',
      pinned: false,
      role: 'Stage 2 (Kinoframe FX): Creates cinematic animated effects for images and artwork.',
      x: 102, y: 326,
      linksTo: ['swift-cut']
    },
    {
      id: 'hyperframe',
      name: 'AvESLuTion_Hyperframe',
      short: 'Stage 3 · Hyperframe',
      pillar: 2,
      pathway: ['B'],
      language: 'TypeScript',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/AvESLuTion_Hyperframe',
      pinned: false,
      role: 'Stage 3 (Interactive Scenes): Tool to create interactive Hyperframe scenes.',
      x: 102, y: 384,
      linksTo: ['swift-cut']
    },
    {
      id: 'swift-cut',
      name: 'Swift_Cut_Pro',
      short: 'Stage 4 · Swift Cut',
      pillar: 2,
      pathway: ['B'],
      language: 'TypeScript',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/Swift_Cut_Pro',
      pinned: false,
      role: 'Stage 4 (Video Assembly): Simple browser video editing tool for final cuts.',
      x: 310, y: 326,
      linksTo: ['kai-adventures', 'kindness-city']
    },

    // Pillar 3 (3 Repos)
    {
      id: 'session-steward',
      name: 'Session_Continuity_Steward',
      short: 'Session Steward',
      pillar: 3,
      pathway: ['C'],
      language: 'Python',
      status: 'Local / CLI',
      liveUrl: '',
      liveLabel: 'Local / CLI',
      github: 'https://github.com/avescheong/Session_Continuity_Steward',
      pinned: true,
      role: 'Foundation: human-governed AI session continuity, context preservation, and knowledge custody.',
      x: 526, y: 268,
      linksTo: ['agent-steward']
    },
    {
      id: 'agent-steward',
      name: 'Agent_Continuity_Steward',
      short: 'Agent Steward',
      pillar: 3,
      pathway: ['C'],
      language: 'Python',
      status: 'Local / CLI',
      liveUrl: '',
      liveLabel: 'Local / CLI',
      github: 'https://github.com/avescheong/Agent_Continuity_Steward',
      pinned: true,
      role: 'Automation: automated multi-agent evolution built from Session_Continuity_Steward.',
      x: 526, y: 326,
      linksTo: ['research-engine', 'kai-dashboard']
    },
    {
      id: 'research-engine',
      name: 'Research-Intelligence-Engine',
      short: 'Research OS',
      pillar: 3,
      pathway: ['C', 'D'],
      language: 'Python',
      status: 'Local / CLI',
      liveUrl: '',
      liveLabel: 'Local / CLI',
      github: 'https://github.com/avescheong/Research-Intelligence-Engine',
      pinned: true,
      role: 'Intelligence OS: local, privacy-first deep knowledge graph extractor, validator, and query engine.',
      x: 526, y: 384,
      linksTo: ['tgl-orcid']
    },

    // Pillar 4 (2 Repos)
    {
      id: 'spin-wheel',
      name: 'Spin_Wheel',
      short: 'Spin Wheel',
      pillar: 4,
      pathway: ['A', 'D'],
      language: 'TypeScript',
      status: 'Next deploy',
      liveUrl: '',
      liveLabel: 'Next deploy',
      github: 'https://github.com/avescheong/Spin_Wheel',
      pinned: false,
      role: 'Interactive classroom wheel tool for live youth workshops.',
      x: 757, y: 268,
      linksTo: ['kindness-city']
    },
    {
      id: 'kindness-city',
      name: 'Kindness_City_Website',
      short: 'Kindness City',
      pillar: 4,
      pathway: ['B', 'D'],
      language: 'HTML',
      status: 'Live',
      liveUrl: 'https://kindnesscity.netlify.app/',
      liveLabel: 'kindnesscity.netlify.app',
      github: 'https://github.com/avescheong/Kindness_City_Website',
      pinned: false,
      role: 'Tzu Chi interactive community landing page.',
      x: 757, y: 326,
      linksTo: ['tgl-orcid']
    }
  ],
  anchorNode: {
    id: 'tgl-orcid',
    name: 'TGL Environmental + ORCID',
    short: 'TGL · ORCID',
    pillar: 4,
    pathway: ['C', 'D'],
    language: 'Real-World Anchor',
    status: 'Live',
    liveUrl: 'https://tglenvironment.com/',
    liveLabel: 'tglenvironment.com',
    github: 'https://orcid.org/0000-0002-2785-7384',
    pinned: false,
    role: 'Environmental practice at TGL Environmental Sdn. Bhd. in Penang paired with ORCID 0000-0002-2785-7384 scholarly record.',
    x: 757, y: 384,
    linksTo: []
  }
};

export const BASE_ROUTES = [
  { id: 'kai-adventures', path: '/kai', label: 'Hero Kai', repo: 'Hero-Kai-Pythonia-Adventures', url: 'https://kaipy.netlify.app/', host: 'kaipy.netlify.app', role: 'Interactive calming storybook & Python learning entry point', status: 301, live: true },
  { id: 'pygame-studio', path: '/studio', label: 'PYGameStudio', repo: 'Hero_Kai_Mini_Project_PYGameStudio', url: 'https://kaipystudio.netlify.app/', host: 'kaipystudio.netlify.app', role: 'Browser game-building studio where kids learn Python by making games', status: 301, live: true },
  { id: 'kai-dashboard', path: '/dashboard', label: 'Dashboard', repo: 'Hero_Kai_Mini_Project_Dashboard', url: 'https://kaidash1.netlify.app/', host: 'kaidash1.netlify.app', role: 'Student mission hub and mini-project progress launcher', status: 301, live: true },
  { id: 'sanjie-website', path: '/sanjie', label: 'San Jie Guardians', repo: 'San_Jie_Guardians_Website', url: 'https://sanjie26.netlify.app/', host: 'sanjie26.netlify.app', role: 'San Jie Guardians class website & comics showcase', status: 301, live: true },
  { id: 'kindness-city', path: '/kindness', label: 'Kindness City', repo: 'Kindness_City_Website', url: 'https://kindnesscity.netlify.app/', host: 'kindnesscity.netlify.app', role: 'Tzu Chi interactive community landing page', status: 301, live: true },
  { id: 'github-all', path: '/github', label: 'All Repos', repo: 'avescheong', url: GITHUB_REPOS_URL, host: 'github.com/avescheong', role: 'Complete verified GitHub repository index', status: 302, live: true, isAnchor: true }
];

export const PHASE2_APPS = [
  { id: 'voice', path: '/voice', label: 'Voice', repo: 'AvEsLution_Voice', url: 'https://aves-voice.netlify.app/', host: 'aves-voice.netlify.app', github: 'https://github.com/avescheong/AvEsLution_Voice', role: 'Stage 1 (Audio): Text-to-voice narration studio' },
  { id: 'kinoframe', path: '/kinoframe', label: 'Kinoframe', repo: 'AvEsLuTioN_Kinoframe', url: 'https://aves-kinoframe.netlify.app/', host: 'aves-kinoframe.netlify.app', github: 'https://github.com/avescheong/AvEsLuTioN_Kinoframe', role: 'Stage 2 (Kinoframe FX): Cinematic animated image & artwork studio' },
  { id: 'hyperframe', path: '/hyperframe', label: 'Hyperframe', repo: 'AvESLuTion_Hyperframe', url: 'https://aves-hyperframe.netlify.app/', host: 'aves-hyperframe.netlify.app', github: 'https://github.com/avescheong/AvESLuTion_Hyperframe', role: 'Stage 3 (Interactive Scenes): Scroll-scene authoring tool' },
  { id: 'swift-cut', path: '/swiftcut', label: 'Swift Cut', repo: 'Swift_Cut_Pro', url: 'https://aves-swiftcut.netlify.app/', host: 'aves-swiftcut.netlify.app', github: 'https://github.com/avescheong/Swift_Cut_Pro', role: 'Stage 4 (Video Assembly): Browser video editor for final cuts' },
  { id: 'spin-wheel', path: '/wheel', label: 'Spin Wheel', repo: 'Spin_Wheel', url: 'https://aves-wheel.netlify.app/', host: 'aves-wheel.netlify.app', github: 'https://github.com/avescheong/Spin_Wheel', role: 'Interactive classroom wheel for live Penang youth workshops' }
];
