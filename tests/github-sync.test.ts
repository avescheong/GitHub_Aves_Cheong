import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { BASELINE_REGISTRY, BASE_ROUTES, CONTACT_EMAIL, PHASE2_APPS } from '../public/js/registry.js';
import {
  escapeHtml,
  sanitizeUrl,
  cleanGitHubDescription,
  classifyPillar,
  mergeGitHubRepos,
  deriveDeploymentStatus,
  layoutConstellationNodes,
  buildCosmosPayload,
  buildShelfPayload,
  summarizeLanguages
} from '../public/js/github-sync.js';
import { createEcosystemStore } from '../public/js/store.js';

test('baseline registry uses AvEsLuTioN_Kinoframe instead of Image_Effects_Animator', () => {
  const kino = BASELINE_REGISTRY.repos.find((r) => r.id === 'kinoframe');
  assert.ok(kino, 'kinoframe repo should exist in baseline registry');
  assert.equal(kino.name, 'AvEsLuTioN_Kinoframe');
  assert.equal(kino.github, 'https://github.com/avescheong/AvEsLuTioN_Kinoframe');
  assert.equal(kino.short, 'Stage 2 · Kinoframe');

  const legacy = BASELINE_REGISTRY.repos.find((r) => r.name === 'Image_Effects_Animator');
  assert.equal(legacy, undefined, 'Image_Effects_Animator should not remain as repo name');

  const phase2Kino = PHASE2_APPS.find((a) => a.id === 'kinoframe');
  assert.ok(phase2Kino);
  assert.equal(phase2Kino.repo, 'AvEsLuTioN_Kinoframe');
  assert.equal(phase2Kino.path, '/kinoframe');
});

test('mergeGitHubRepos matches Kinoframe via alias or canonical name and promotes live homepage URLs', () => {
  const { registry, stats } = mergeGitHubRepos(BASELINE_REGISTRY, [
    {
      name: 'AvEsLuTioN_Kinoframe',
      html_url: 'https://github.com/avescheong/AvEsLuTioN_Kinoframe',
      homepage: 'https://kinoframe.netlify.app',
      description: 'Cinematic image effects & motion studio for creators.',
      language: 'TypeScript',
      stargazers_count: 12,
      pushed_at: '2026-11-30T08:00:00Z',
      topics: ['motion', 'typescript'],
      fork: false,
      archived: false
    }
  ], { syncedAt: '2026-11-30T09:00:00Z' });

  const kino = registry.repos.find((r: { id: string }) => r.id === 'kinoframe');
  assert.ok(kino);
  assert.equal(kino.name, 'AvEsLuTioN_Kinoframe');
  assert.equal(kino.status, 'Live');
  assert.equal(kino.liveUrl, 'https://kinoframe.netlify.app/');
  assert.equal(kino.liveLabel, 'kinoframe.netlify.app');
  assert.equal(kino.role, 'Cinematic image effects & motion studio for creators.');
  assert.equal(kino.stars, 12);
  assert.equal(kino.pushedAt, '2026-11-30');
  assert.equal(stats.promotedLiveCount, 1);
  assert.equal(stats.discoveredCount, 0);
});

test('mergeGitHubRepos automatically discovers new non-fork repos and classifies pillars accurately', () => {
  const { registry, stats } = mergeGitHubRepos(BASELINE_REGISTRY, [
    {
      name: 'AvEsLution_StoryBoard_AI',
      html_url: 'https://github.com/avescheong/AvEsLution_StoryBoard_AI',
      homepage: 'https://storyboard.netlify.app',
      description: 'Interactive storyboard deck for AvEsLution creators.',
      language: 'TypeScript',
      stargazers_count: 4,
      pushed_at: '2026-11-30T10:00:00Z',
      topics: ['aveslution'],
      fork: false,
      archived: false
    },
    {
      name: 'Hero_Kai_Solar_Quest',
      html_url: 'https://github.com/avescheong/Hero_Kai_Solar_Quest',
      homepage: '',
      description: 'Python solar microgrid adventure for kids.',
      language: 'HTML',
      stargazers_count: 2,
      pushed_at: '2026-11-30T11:00:00Z',
      topics: ['hero-kai', 'education'],
      fork: false,
      archived: false
    },
    {
      name: 'Some_Forked_Lib',
      html_url: 'https://github.com/avescheong/Some_Forked_Lib',
      fork: true,
      archived: false
    }
  ]);

  assert.equal(stats.discoveredCount, 2);
  assert.equal(stats.total, BASELINE_REGISTRY.repos.length + 2);

  const storyboard = registry.repos.find((r: { name: string }) => r.name === 'AvEsLution_StoryBoard_AI');
  assert.ok(storyboard);
  assert.equal(storyboard.pillar, 2);
  assert.equal(storyboard.status, 'Live');
  assert.equal(storyboard.isNewFromGitHub, true);
  assert.ok(storyboard.x > 0 && storyboard.y > 0);

  const solar = registry.repos.find((r: { name: string }) => r.name === 'Hero_Kai_Solar_Quest');
  assert.ok(solar);
  assert.equal(solar.pillar, 1);
  assert.equal(solar.isNewFromGitHub, true);

  assert.equal(registry.repos.find((r: { name: string }) => r.name === 'Some_Forked_Lib'), undefined);
});

test('classifyPillar honors explicit GitHub topic overrides and keyword routing', () => {
  assert.equal(classifyPillar({ name: 'Mystery_Repo', topics: ['pillar-1'] }).pillar, 1);
  assert.equal(classifyPillar({ name: 'Mystery_Repo', topics: ['pillar-2'] }).pillar, 2);
  assert.equal(classifyPillar({ name: 'Mystery_Repo', topics: ['pillar-3'] }).pillar, 3);
  assert.equal(classifyPillar({ name: 'Mystery_Repo', topics: ['pillar-4'] }).pillar, 4);
  assert.equal(classifyPillar({ name: 'Multi_Agent_Governance_CLI', language: 'Python' }).pillar, 3);
  assert.equal(classifyPillar({ name: 'Penang_Mangrove_Monitor', description: 'TGL environmental sensors' }).pillar, 4);
});

test('buildCosmosPayload keeps 100% repo count, pillar count, and Kinoframe parity between Hub and 3D Cosmos', () => {
  assert.equal(BASELINE_REGISTRY.repos.length, 23, 'Curated baseline should reflect all 23 live public repositories');
  assert.equal(
    BASELINE_REGISTRY.repos.filter((r) => r.status === 'Live').length,
    12,
    'Curated baseline should reflect all 12 live repositories'
  );
  const chibi = BASELINE_REGISTRY.repos.find((r) => r.id === 'chibi-studio');
  assert.ok(chibi, 'chibi-studio should exist in baseline registry');
  assert.equal(chibi.status, 'Live');
  assert.equal(chibi.liveUrl, 'https://avescheong.github.io/AvEsLution_Chibi_Studio/');
  assert.ok(BASE_ROUTES.some((r) => r.id === 'chibi-studio' && r.path === '/chibi'));

  const { registry } = mergeGitHubRepos(BASELINE_REGISTRY, [
    {
      name: 'Image_Effects_Animator',
      html_url: 'https://github.com/avescheong/Image_Effects_Animator',
      language: 'TypeScript',
      fork: false,
      archived: false
    },
    {
      name: 'San_Jie_Guardians_Website',
      html_url: 'https://github.com/avescheong/San_Jie_Guardians_Website',
      language: 'HTML',
      fork: false,
      archived: false
    },
    {
      name: 'GitHub_Aves_Cheong',
      html_url: 'https://github.com/avescheong/GitHub_Aves_Cheong',
      language: 'HTML',
      fork: false,
      archived: false
    },
    {
      name: 'Future_Cosmos_Probe',
      html_url: 'https://github.com/avescheong/Future_Cosmos_Probe',
      description: 'Experimental probe · Hub: https://avescheong.github.io/GitHub_Aves_Cheong/',
      language: 'TypeScript',
      has_pages: true,
      topics: ['pillar-2'],
      fork: false,
      archived: false
    }
  ]);

  const payload = buildCosmosPayload(registry);
  assert.equal(payload.total, registry.repos.length);
  assert.equal(payload.repositories.length, 24);
  assert.equal(
    payload.repositories.some((r: { name: string }) => r.name === 'Image_Effects_Animator'),
    false,
    'Legacy alias must not duplicate inside 3D Cosmos payload'
  );
  assert.equal(
    payload.repositories.some((r: { name: string }) => r.name === 'AvEsLuTioN_Kinoframe'),
    true
  );
  const probe = payload.repositories.find((r: { name: string }) => r.name === 'Future_Cosmos_Probe');
  assert.ok(probe);
  assert.equal(probe.liveUrl, 'https://avescheong.github.io/Future_Cosmos_Probe/');
  assert.equal(probe.description, 'Experimental probe');
  assert.equal(cleanGitHubDescription('Hello world · Hub: https://avescheong.github.io/GitHub_Aves_Cheong/'), 'Hello world');

  const sumPillars =
    payload.pillarCounts['hero-kai'] +
    payload.pillarCounts.aveslution +
    payload.pillarCounts['ai-os'] +
    payload.pillarCounts.community;
  assert.equal(sumPillars, payload.total);
});

test('layoutConstellationNodes scales cleanly to 37+ future repos with ZERO overlapping bounding boxes', () => {
  const extraGhRepos = Array.from({ length: 20 }, (_, i) => ({
    name: `Future_Repo_${i + 1}`,
    html_url: `https://github.com/avescheong/Future_Repo_${i + 1}`,
    language: ['Python', 'TypeScript', 'HTML', 'JavaScript'][i % 4],
    topics: [`pillar-${(i % 4) + 1}`],
    fork: false,
    archived: false
  }));

  const { registry } = mergeGitHubRepos(BASELINE_REGISTRY, extraGhRepos);
  assert.equal(registry.repos.length, BASELINE_REGISTRY.repos.length + 20);

  const layout = layoutConstellationNodes(registry.repos, registry.anchorNode);
  assert.equal(layout.nodes.length, registry.repos.length + 1);
  assert.ok(layout.viewBoxHeight > 472, 'SVG viewBox should auto-expand vertically');
  assert.ok(layout.lowerOffsetY > 0, 'Lower pillars must shift downward when Pillar 1 expands');

  // Verify zero node-to-node bounding box collisions (each box is 148 x 44)
  const boxW = 148;
  const boxH = 44;
  for (let i = 0; i < layout.nodes.length; i++) {
    for (let j = i + 1; j < layout.nodes.length; j++) {
      const a = layout.nodes[i];
      const b = layout.nodes[j];
      const overlapX = Math.abs(a.x - b.x) < boxW;
      const overlapY = Math.abs(a.y - b.y) < boxH;
      assert.equal(
        overlapX && overlapY,
        false,
        `Nodes "${a.name}" (${a.x},${a.y}) and "${b.name}" (${b.x},${b.y}) must not overlap`
      );
    }
  }
});

test('summarizeLanguages returns accurate top language mix', () => {
  const summary = summarizeLanguages(BASELINE_REGISTRY.repos);
  assert.ok(summary.includes('TypeScript'));
  assert.ok(summary.includes('HTML'));
  assert.ok(summary.includes('Python'));
});

test('sanitizeUrl and escapeHtml block XSS payloads from external GitHub metadata', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeUrl('https://kaipy.netlify.app/'), 'https://kaipy.netlify.app/');
  assert.equal(sanitizeUrl('kaipy.netlify.app'), 'https://kaipy.netlify.app/');
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
});

test('createEcosystemStore notifies subscribers when live registry updates', () => {
  const store = createEcosystemStore(BASELINE_REGISTRY);
  const events: Array<{ eventType: string; total: number }> = [];
  const unsubscribe = store.subscribe((state: { counts: { total: number } }, eventType: string) => {
    events.push({ eventType, total: state.counts.total });
  });

  const { registry } = mergeGitHubRepos(BASELINE_REGISTRY, [
    {
      name: 'Agent_Telemetry_Steward',
      html_url: 'https://github.com/avescheong/Agent_Telemetry_Steward',
      language: 'Python',
      fork: false,
      archived: false
    }
  ]);

  store.setRegistry(registry, { status: 'live', message: 'Synced' });
  assert.equal(events.length, 1);
  assert.equal(events[0].eventType, 'registry');
  assert.equal(events[0].total, BASELINE_REGISTRY.repos.length + 1);
  unsubscribe();
});

test('deriveDeploymentStatus classifies Live, Beta, Maintenance, and fallback anchors accurately', () => {
  const live = deriveDeploymentStatus({
    liveUrl: 'https://kaipy.netlify.app/',
    status: 'Live',
    pushedAt: '2026-11-30',
    topics: []
  });
  assert.equal(live.state, 'live');
  assert.equal(live.label, 'Live');
  assert.equal(live.detail, 'kaipy.netlify.app · 2026-11-30');

  const beta = deriveDeploymentStatus({
    liveUrl: '',
    status: 'Next deploy',
    liveLabel: 'Preview build',
    topics: ['beta']
  });
  assert.equal(beta.state, 'beta');
  assert.equal(beta.label, 'Beta');

  const maint = deriveDeploymentStatus({
    archived: true,
    liveUrl: 'https://old.netlify.app/',
    liveLabel: 'old.netlify.app',
    topics: []
  });
  assert.equal(maint.state, 'maintenance');
  assert.equal(maint.label, 'Maintenance');

  const anchor = deriveDeploymentStatus(null, {
    state: 'live',
    label: 'Live',
    detail: 'Verified Research Record'
  });
  assert.equal(anchor.state, 'live');
  assert.equal(anchor.detail, 'Verified Research Record');
});

test('San Jie Guardians Website and San Jie Comics both point to sanjie26.netlify.app and contact email is registered', () => {
  assert.equal(CONTACT_EMAIL, 'avescheong@gmail.com');
  assert.equal(BASELINE_REGISTRY.contactEmail, 'avescheong@gmail.com');

  const website = BASELINE_REGISTRY.repos.find((r) => r.id === 'sanjie-website');
  const comics = BASELINE_REGISTRY.repos.find((r) => r.id === 'sanjie');
  assert.ok(website, 'sanjie-website should exist in baseline registry');
  assert.ok(comics, 'sanjie comics should exist in baseline registry');
  assert.equal(website.status, 'Live');
  assert.equal(website.liveUrl, 'https://sanjie26.netlify.app/');
  assert.equal(comics.status, 'Live');
  assert.equal(comics.liveUrl, 'https://sanjie26.netlify.app/');

  const route = BASE_ROUTES.find((r) => r.id === 'sanjie-website');
  assert.ok(route, '/sanjie route should exist in BASE_ROUTES');
  assert.equal(route.path, '/sanjie');
  assert.equal(route.url, 'https://sanjie26.netlify.app/');
});

test('mergeGitHubRepos preserves sanjie26.netlify.app when GitHub returns stale sanjie01.netlify.app, while still promoting newer URLs', () => {
  const { registry: staleSync } = mergeGitHubRepos(BASELINE_REGISTRY, [
    {
      name: 'San_Jie_Guardians_Website',
      html_url: 'https://github.com/avescheong/San_Jie_Guardians_Website',
      homepage: 'https://sanjie01.netlify.app/',
      language: 'HTML',
      fork: false,
      archived: false
    }
  ]);
  const staleWeb = staleSync.repos.find((r: { id: string }) => r.id === 'sanjie-website');
  assert.ok(staleWeb);
  assert.equal(staleWeb.liveUrl, 'https://sanjie26.netlify.app/');
  assert.equal(staleWeb.liveLabel, 'sanjie26.netlify.app');

  const { registry: newerSync } = mergeGitHubRepos(BASELINE_REGISTRY, [
    {
      name: 'San_Jie_Guardians_Website',
      html_url: 'https://github.com/avescheong/San_Jie_Guardians_Website',
      homepage: 'https://sanjie27.netlify.app',
      language: 'HTML',
      fork: false,
      archived: false
    }
  ]);
  const newerWeb = newerSync.repos.find((r: { id: string }) => r.id === 'sanjie-website');
  assert.ok(newerWeb);
  assert.equal(newerWeb.liveUrl, 'https://sanjie27.netlify.app/');
  assert.equal(newerWeb.liveLabel, 'sanjie27.netlify.app');
});

test('release and 3D Cosmos artifacts have subpath-safe paths, hub-switcher.js, and zero stale 17-repo or Kinoframe alias drift', () => {
  const root = process.cwd();
  assert.equal(fs.existsSync(path.join(root, 'public', 'hub-switcher.js')), true);
  assert.equal(fs.existsSync(path.join(root, 'release', 'avescheong-ecosystem-hub', 'hub-switcher.js')), true);

  const releaseHtml = fs.readFileSync(path.join(root, 'release', 'avescheong-ecosystem-hub', 'index.html'), 'utf8');
  assert.equal(/(?:src|href)="\/(?:css|js|assets|src)\//.test(releaseHtml), false, 'release index.html must use relative ./ paths');

  const cosmosHtml = fs.readFileSync(
    path.join(root, 'public', 'assets', 'aistudio', 'avescheong_unified_3d_elemental_cosmos_live_github_sync_5efd3c32.html'),
    'utf8'
  );
  assert.equal(cosmosHtml.includes('AvEsLuTioN_Kinoframe'), true);
  assert.equal(cosmosHtml.includes('San_Jie_Guardians_Website'), true);
  assert.equal(cosmosHtml.includes('/17 Repos'), false);
  assert.equal(cosmosHtml.includes('All 17 Repos'), false);
});

test('buildShelfPayload maintains 100% repo parity, Kinoframe deduplication, and sanitized URLs', () => {
  const { registry } = mergeGitHubRepos(BASELINE_REGISTRY, [
    {
      name: 'Image_Effects_Animator',
      html_url: 'https://github.com/avescheong/Image_Effects_Animator',
      language: 'TypeScript',
      fork: false,
      archived: false
    },
    {
      name: 'AvEsLuTion_Documentary_Video_Automation',
      html_url: 'https://github.com/avescheong/AvEsLuTion_Documentary_Video_Automation',
      homepage: '',
      has_pages: true,
      language: 'HTML',
      fork: false,
      archived: false
    },
    {
      name: 'AvEsLuTion_New_Pages_Demo',
      html_url: 'https://github.com/avescheong/AvEsLuTion_New_Pages_Demo',
      homepage: '',
      has_pages: true,
      language: 'TypeScript',
      fork: false,
      archived: false
    },
    {
      name: 'Unsafe_Test_Repo',
      html_url: 'javascript:alert(1)',
      homepage: 'javascript:alert(2)',
      language: 'HTML',
      fork: false,
      archived: false
    }
  ]);

  const shelf = buildShelfPayload(registry);
  assert.equal(shelf.total, registry.repos.length);
  assert.equal(shelf.repositories.length, registry.repos.length);

  assert.equal(
    shelf.repositories.some((r: { repo: string }) => r.repo === 'AvEsLuTioN_Kinoframe'),
    true,
    'Canonical Kinoframe must be present in Circular Glide Dial payload'
  );
  assert.equal(
    shelf.repositories.some((r: { repo: string }) => r.repo === 'Image_Effects_Animator'),
    false,
    'Legacy alias Image_Effects_Animator must not duplicate in Circular Glide Dial payload'
  );

  const sanjieWeb = shelf.repositories.find((r: { repo: string }) => r.repo === 'San_Jie_Guardians_Website');
  assert.ok(sanjieWeb);
  assert.equal(sanjieWeb.liveUrl, 'https://sanjie26.netlify.app/');

  const docAuto = shelf.repositories.find((r: { repo: string }) => r.repo === 'AvEsLuTion_Documentary_Video_Automation');
  assert.ok(docAuto);
  assert.equal(docAuto.pillar, 'aveslution');
  assert.equal(docAuto.archetype, 'media');
  assert.equal(
    docAuto.liveUrl,
    'https://avescheong.github.io/AvEsLuTion_Documentary_Video_Automation/studio/'
  );

  const newPagesDemo = shelf.repositories.find((r: { repo: string }) => r.repo === 'AvEsLuTion_New_Pages_Demo');
  assert.ok(newPagesDemo);
  assert.equal(newPagesDemo.pillar, 'aveslution');
  assert.equal(newPagesDemo.archetype, 'media');
  assert.equal(
    newPagesDemo.liveUrl,
    'https://avescheong.github.io/AvEsLuTion_New_Pages_Demo/'
  );

  const unsafeRepo = shelf.repositories.find((r: { repo: string }) => r.repo === 'Unsafe_Test_Repo');
  assert.ok(unsafeRepo);
  assert.equal(unsafeRepo.liveUrl, null);
});

test('Circular Glide Dial shelf artifact is packaged cleanly without viewport locks or stale alias', () => {
  const root = process.cwd();
  const publicShelfPath = path.join(root, 'public', 'assets', 'shelf', 'index.html');
  const releaseShelfPath = path.join(root, 'release', 'avescheong-ecosystem-hub', 'assets', 'shelf', 'index.html');
  assert.equal(fs.existsSync(publicShelfPath), true);
  assert.equal(fs.existsSync(releaseShelfPath), true);

  const shelfHtml = fs.readFileSync(publicShelfPath, 'utf8');
  assert.equal(shelfHtml.includes('window.ShelfDialApp'), true);
  assert.equal(shelfHtml.includes('user-scalable=no'), false);
  assert.equal(shelfHtml.includes("repo: 'Image_Effects_Animator'"), false);
  assert.equal(shelfHtml.includes('sanjie26.netlify.app'), true);
  assert.equal(/\.artifact\s*\{[^}]*will-change:\s*transform,\s*opacity/.test(shelfHtml), false, 'will-change: opacity on .artifact flattens preserve-3d in Chromium');
  assert.equal(shelfHtml.includes('a-front-inner'), true);
  assert.equal(shelfHtml.includes('a-core-back'), true);
  assert.equal(shelfHtml.includes('a-back-inner'), true);

  const releaseShelfHtml = fs.readFileSync(releaseShelfPath, 'utf8');
  assert.equal(releaseShelfHtml.includes('a-core-back'), true);
  assert.equal(/\.artifact\s*\{[^}]*will-change:\s*transform,\s*opacity/.test(releaseShelfHtml), false);

  const releaseHtml = fs.readFileSync(path.join(root, 'release', 'avescheong-ecosystem-hub', 'index.html'), 'utf8');
  assert.equal(releaseHtml.includes('./assets/shelf/index.html?embed=1'), true);
});

test('Tropical Rainforest Hyperframe v4 hero assets are packaged and wired into Hub release', () => {
  const root = process.cwd();
  const required = ['kf1_dawn.webp', 'kf2_noon.webp', 'kf3_ray.webp', 'kf4_gold.webp', 'motion_mask.png', 'hyperframe.js'];
  for (const name of required) {
    assert.equal(fs.existsSync(path.join(root, 'public', 'assets', 'hyperframe', name)), true, `Missing public hyperframe file: ${name}`);
    assert.equal(fs.existsSync(path.join(root, 'release', 'avescheong-ecosystem-hub', 'assets', 'hyperframe', name)), true, `Missing release hyperframe file: ${name}`);
  }

  const releaseHtml = fs.readFileSync(path.join(root, 'release', 'avescheong-ecosystem-hub', 'index.html'), 'utf8');
  assert.equal(releaseHtml.includes('id="rf-hyperframe-runway"'), true);
  assert.equal(releaseHtml.includes('data-show-indicator="false"'), true);
  assert.equal(releaseHtml.includes('./assets/hyperframe/hyperframe.js'), true);
  assert.equal(releaseHtml.includes('id="heroScenery"'), false);
  assert.equal(releaseHtml.includes('id="heroGlass"'), false);
});

test('Stats anchor .band frosted backdrop stays visible across desktop and responsive CSS', () => {
  const root = process.cwd();
  const layoutCss = fs.readFileSync(path.join(root, 'public', 'css', 'layout.css'), 'utf8');
  const responsiveCss = fs.readFileSync(path.join(root, 'public', 'css', 'responsive.css'), 'utf8');

  assert.match(layoutCss, /\.band\s*\{[^}]*backdrop-filter:\s*blur\(/s);
  assert.equal(/\.band\s*\{[^}]*display:\s*none/s.test(responsiveCss), false, '.band must stay visible on <=900px viewports');
});

test('Release HTML and JS modules stamp matching content-hash ?v= cache-busting and ResizeObserver', () => {
  const root = process.cwd();
  const stageDir = path.join(root, 'release', 'avescheong-ecosystem-hub');
  const releaseHtml = fs.readFileSync(path.join(stageDir, 'index.html'), 'utf8');

  const layoutMatch = releaseHtml.match(/href="\.\/css\/layout\.css\?v=([0-9a-f]{8})"/);
  assert.ok(layoutMatch, 'release index.html must load layout.css with 8-char hex ?v= cache-buster');
  const rev = layoutMatch[1];

  for (const cssFile of ['tokens.css', 'layout.css', 'modules.css', 'responsive.css']) {
    assert.equal(
      releaseHtml.includes(`href="./css/${cssFile}?v=${rev}"`),
      true,
      `release index.html must load ./css/${cssFile}?v=${rev}`
    );
  }
  assert.equal(releaseHtml.includes(`./assets/hyperframe/hyperframe.js?v=${rev}`), true);
  assert.equal(releaseHtml.includes(`./js/app.js?v=${rev}`), true);

  const stageAppJs = fs.readFileSync(path.join(stageDir, 'js', 'app.js'), 'utf8');
  assert.equal(stageAppJs.includes(`./registry.js?v=${rev}`), true);
  assert.equal(stageAppJs.includes(`./store.js?v=${rev}`), true);

  const hyperframeJs = fs.readFileSync(path.join(root, 'public', 'assets', 'hyperframe', 'hyperframe.js'), 'utf8');
  assert.equal(hyperframeJs.includes('new ResizeObserver'), true);
  assert.equal(hyperframeJs.includes("window.addEventListener('load', resize"), true);
  assert.equal(hyperframeJs.includes('isSoftwareGl'), true, 'hyperframe.js must detect software WebGL renderers');
  assert.equal(hyperframeJs.includes("fxCtx.filter = 'blur("), false, 'hyperframe.js must not invoke per-leaf Gaussian fxCtx.filter blur each frame');
});
