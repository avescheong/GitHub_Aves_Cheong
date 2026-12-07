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
import {
  createModuleLoader,
  extractAssetVersion,
  withAssetVersion
} from '../public/js/module-loader.js';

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
  assert.equal(BASELINE_REGISTRY.repos.length, 25, 'Curated baseline should reflect all 25 live public repositories');
  assert.equal(
    BASELINE_REGISTRY.repos.filter((r) => r.status === 'Live').length,
    14,
    'Curated baseline should reflect all 14 live repositories'
  );
  const chibi = BASELINE_REGISTRY.repos.find((r) => r.id === 'chibi-studio');
  assert.ok(chibi, 'chibi-studio should exist in baseline registry');
  assert.equal(chibi.status, 'Live');
  assert.equal(chibi.liveUrl, 'https://avescheong.github.io/AvEsLution_Chibi_Studio/');
  assert.ok(BASE_ROUTES.some((r) => r.id === 'chibi-studio' && r.path === '/chibi'));

  const showcase = BASELINE_REGISTRY.repos.find((r) => r.id === 'suite-showcase');
  assert.ok(showcase, 'suite-showcase should exist in baseline registry');
  assert.equal(showcase.status, 'Live');
  assert.equal(showcase.liveUrl, 'https://avescheong.github.io/AvEsLuTion_Suite_Showcase/');
  assert.ok(BASE_ROUTES.some((r) => r.id === 'suite-showcase' && r.path === '/showcase'));

  const stock = BASELINE_REGISTRY.repos.find((r) => r.id === 'stock-research');
  assert.ok(stock, 'stock-research should exist in baseline registry');
  assert.equal(stock.status, 'Live');
  assert.equal(stock.liveUrl, 'https://avescheong.github.io/Stock_Specialist_Research/');
  assert.ok(BASE_ROUTES.some((r) => r.id === 'stock-research' && r.path === '/stock'));

  const doc = BASELINE_REGISTRY.repos.find((r) => r.id === 'doc-video-automation');
  assert.ok(doc, 'doc-video-automation should exist in baseline registry');
  assert.equal(doc.liveUrl, 'https://avescheong.github.io/AvEsLuTion_Documentary_Video_Automation/');
  assert.ok(BASE_ROUTES.some((r) => r.id === 'doc-video-automation' && r.url === 'https://avescheong.github.io/AvEsLuTion_Documentary_Video_Automation/'));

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
  assert.equal(payload.repositories.length, 26);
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
  const cosmosCss = fs.readFileSync(
    path.join(root, 'public', 'assets', 'aistudio', 'cosmos', 'cosmos.css'),
    'utf8'
  );
  const cosmosCoreJs = fs.readFileSync(
    path.join(root, 'public', 'assets', 'aistudio', 'cosmos', 'cosmos-core.js'),
    'utf8'
  );
  const cosmosUiJs = fs.readFileSync(
    path.join(root, 'public', 'assets', 'aistudio', 'cosmos', 'cosmos-ui.js'),
    'utf8'
  );
  assert.equal(cosmosHtml.includes('./cosmos/cosmos.css'), true);
  assert.equal(cosmosHtml.includes('./cosmos/cosmos-core.js'), true);
  assert.equal(cosmosHtml.includes('./cosmos/cosmos-engine.js'), true);
  assert.equal(cosmosHtml.includes('./cosmos/cosmos-ui.js'), true);
  assert.equal(cosmosHtml.includes('<style>'), false, 'Cosmos HTML should not contain inline <style> block');
  assert.ok(cosmosCss.includes('--bg-void'));
  assert.equal(cosmosCoreJs.includes('AvEsLuTioN_Kinoframe'), true);
  assert.equal(cosmosCoreJs.includes('San_Jie_Guardians_Website'), true);
  assert.equal(cosmosCoreJs.includes('AvEsLution_Chibi_Studio'), true);
  assert.equal(cosmosCoreJs.includes('AvEsLuTion_Motion_Studio'), true);
  assert.equal(cosmosCoreJs.includes('AvEsLuTion_Documentary_Video_Automation'), true);
  assert.equal(cosmosCoreJs.includes('AvEsLuTion_REA_Video'), true);
  assert.equal(cosmosCoreJs.includes('AvEsLuTion_Suite_Showcase'), true);
  assert.equal(cosmosCoreJs.includes('Stock_Specialist_Research'), true);
  assert.equal(cosmosCoreJs.includes('GitHub_Aves_Cheong'), true);
  assert.equal(cosmosCoreJs.includes('All Flows (25)'), true);
  assert.equal(cosmosHtml.includes('25 Public Repos'), true);
  assert.equal(cosmosHtml.includes('All 25 Repos'), true);
  assert.equal(cosmosHtml.includes('18 Public Repos'), false);
  assert.equal(cosmosUiJs.includes('.speed-btn[data-speed]'), true, 'Time-dilation buttons must not strip .active from pathway buttons');
  assert.equal(cosmosUiJs.includes('Live GitHub Pages'), true, 'Cosmos inspector must distinguish GitHub Pages from Netlify apps');
  assert.equal(cosmosUiJs.includes('isSelfHub'), true, 'Cosmos inspector must block recursive self-iframe embedding of GitHub_Aves_Cheong');
  assert.equal(cosmosUiJs.includes('/17 Repos'), false);
  assert.equal(cosmosCoreJs.includes('All 17 Repos'), false);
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
    'https://avescheong.github.io/AvEsLuTion_Documentary_Video_Automation/'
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

test('Circular Glide Dial shelf artifact is split into standalone HTML/CSS/JS without viewport locks or stale alias', () => {
  const root = process.cwd();
  const publicShelfDir = path.join(root, 'public', 'assets', 'shelf');
  const releaseShelfDir = path.join(root, 'release', 'avescheong-ecosystem-hub', 'assets', 'shelf');
  for (const name of ['index.html', 'shelf.css', 'shelf.js']) {
    assert.equal(fs.existsSync(path.join(publicShelfDir, name)), true, `Missing public shelf file: ${name}`);
    assert.equal(fs.existsSync(path.join(releaseShelfDir, name)), true, `Missing release shelf file: ${name}`);
  }

  const shelfHtml = fs.readFileSync(path.join(publicShelfDir, 'index.html'), 'utf8');
  const shelfCss = fs.readFileSync(path.join(publicShelfDir, 'shelf.css'), 'utf8');
  const shelfJs = fs.readFileSync(path.join(publicShelfDir, 'shelf.js'), 'utf8');

  assert.equal(shelfHtml.includes('./shelf.css'), true);
  assert.equal(shelfHtml.includes('./shelf.js'), true);
  assert.equal(shelfHtml.includes('<style>'), false, 'Shelf HTML should not contain inline <style> block');
  assert.equal(shelfHtml.includes('user-scalable=no'), false);
  assert.equal(shelfHtml.includes('25 works'), true);
  assert.equal(shelfHtml.includes('01 / 25'), true);
  assert.equal(shelfHtml.includes('19 works'), false);
  assert.equal(shelfHtml.includes('01 / 19'), false);

  assert.equal(/\.artifact\s*\{[^}]*will-change:\s*transform,\s*opacity/.test(shelfCss), false, 'will-change: opacity on .artifact flattens preserve-3d in Chromium');
  assert.equal(shelfJs.includes('window.ShelfDialApp'), true);
  assert.equal(shelfJs.includes("repo: 'Image_Effects_Animator'"), false);
  assert.equal(shelfJs.includes('sanjie26.netlify.app'), true);
  assert.equal(shelfJs.includes('https://avescheong.github.io/AvEsLution_Chibi_Studio/'), true);
  assert.equal(shelfJs.includes('AvEsLuTion_Suite_Showcase'), true);
  assert.equal(shelfJs.includes('Stock_Specialist_Research'), true);
  assert.equal(shelfJs.includes('a-front-inner'), true);
  assert.equal(shelfJs.includes('a-core-back'), true);
  assert.equal(shelfJs.includes('a-back-inner'), true);

  const releaseShelfCss = fs.readFileSync(path.join(releaseShelfDir, 'shelf.css'), 'utf8');
  const releaseShelfJs = fs.readFileSync(path.join(releaseShelfDir, 'shelf.js'), 'utf8');
  assert.equal(releaseShelfJs.includes('a-core-back'), true);
  assert.equal(/\.artifact\s*\{[^}]*will-change:\s*transform,\s*opacity/.test(releaseShelfCss), false);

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
  assert.equal(stageAppJs.includes(`./module-loader.js?v=${rev}`), true);
  assert.equal(stageAppJs.includes(`./plugins/manifest.js?v=${rev}`), true);

  const stageShelfHtml = fs.readFileSync(path.join(stageDir, 'assets', 'shelf', 'index.html'), 'utf8');
  assert.equal(stageShelfHtml.includes(`./shelf.css?v=${rev}`), true);
  assert.equal(stageShelfHtml.includes(`./shelf.js?v=${rev}`), true);

  const stageCosmosHtml = fs.readFileSync(
    path.join(stageDir, 'assets', 'aistudio', 'avescheong_unified_3d_elemental_cosmos_live_github_sync_5efd3c32.html'),
    'utf8'
  );
  assert.equal(stageCosmosHtml.includes(`./cosmos/cosmos.css?v=${rev}`), true);
  assert.equal(stageCosmosHtml.includes(`./cosmos/cosmos-core.js?v=${rev}`), true);
  assert.equal(stageCosmosHtml.includes(`./cosmos/cosmos-engine.js?v=${rev}`), true);
  assert.equal(stageCosmosHtml.includes(`./cosmos/cosmos-ui.js?v=${rev}`), true);

  const hyperframeJs = fs.readFileSync(path.join(root, 'public', 'assets', 'hyperframe', 'hyperframe.js'), 'utf8');
  assert.equal(hyperframeJs.includes('new ResizeObserver'), true);
  assert.equal(hyperframeJs.includes("window.addEventListener('load', resize"), true);
  assert.equal(hyperframeJs.includes('isSoftwareGl'), true, 'hyperframe.js must detect software WebGL renderers');
  assert.equal(hyperframeJs.includes("fxCtx.filter = 'blur("), false, 'hyperframe.js must not invoke per-leaf Gaussian fxCtx.filter blur each frame');
});

test('createModuleLoader registers standalone CSS+JS plugins, preserves ?v= cache-busters, cleans up on unregister, and isolates faults', async () => {
  assert.equal(extractAssetVersion('https://avescheong.github.io/hub/js/app.js?v=a1b2c3d4'), 'a1b2c3d4');
  assert.equal(withAssetVersion('./plugins/demo/styles.css', 'a1b2c3d4'), './plugins/demo/styles.css?v=a1b2c3d4');
  assert.equal(withAssetVersion('javascript:alert(1)', 'a1b2c3d4'), '');

  // Minimal fake DOM head for headless Node verification
  const headChildren: Array<Record<string, unknown>> = [];
  const fakeDoc = {
    head: {
      appendChild(el: Record<string, unknown>) { headChildren.push(el); },
      querySelector(sel: string) {
        const m = sel.match(/data-module-href="([^"]+)"/);
        if (!m) return null;
        return headChildren.find((c) => (c.attrs as Record<string, string>)['data-module-href'] === m[1]) || null;
      }
    },
    createElement(tag: string) {
      const attrs: Record<string, string> = {};
      const el: Record<string, unknown> = {
        tag,
        attrs,
        rel: '',
        href: '',
        setAttribute(k: string, v: string) { attrs[k] = v; },
        getAttribute(k: string) { return attrs[k]; },
        remove() {
          const idx = headChildren.indexOf(el);
          if (idx >= 0) headChildren.splice(idx, 1);
        }
      };
      return el;
    }
  };

  let unmounted = false;
  const errors: string[] = [];
  const loader = createModuleLoader(
    { tag: 'hub-ctx' },
    {
      doc: fakeDoc,
      assetVersion: 'deadbeef',
      onError: (id: string) => errors.push(id),
      importer: async (spec: string) => {
        if (spec.includes('broken')) throw new Error('Simulated plugin failure');
        return {
          default: {
            id: 'workshop-widget',
            styles: './js/plugins/workshop/extra.css',
            mount(ctx: { tag: string }) {
              assert.equal(ctx.tag, 'hub-ctx');
              return () => { unmounted = true; };
            }
          }
        };
      }
    }
  );

  const summary = await loader.loadManifest([
    { id: 'disabled-mod', entry: './plugins/off/index.js', enabled: false },
    { id: 'broken-mod', entry: './plugins/broken/index.js', styles: './js/plugins/broken/styles.css' },
    { id: 'workshop-widget', entry: './plugins/workshop/index.js', styles: './js/plugins/workshop/styles.css' }
  ]);

  assert.deepEqual(summary.loaded, ['workshop-widget']);
  assert.equal(summary.failed.length, 1);
  assert.equal(summary.failed[0].id, 'broken-mod');
  assert.deepEqual(errors, ['broken-mod']);
  assert.equal(loader.has('workshop-widget'), true);
  assert.equal(headChildren.length, 2);
  assert.equal(headChildren[0].href, './js/plugins/workshop/styles.css?v=deadbeef');
  assert.equal(headChildren[1].href, './js/plugins/workshop/extra.css?v=deadbeef');

  // Unregister should run cleanup and remove both injected stylesheets
  assert.equal(loader.unregister('workshop-widget'), true);
  assert.equal(unmounted, true);
  assert.equal(loader.has('workshop-widget'), false);
  assert.equal(headChildren.length, 0);
});
