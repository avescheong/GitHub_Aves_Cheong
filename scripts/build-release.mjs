#!/usr/bin/env node
// ============================================================================
// GITHUB RELEASE PACKAGER — avescheong Unified Ecosystem Hub
// Builds a clean, zero-build, subpath-safe static release folder and ZIP
// archive ready for GitHub Pages, GitHub Releases, and Netlify Drop.
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { BASELINE_REGISTRY, BASE_ROUTES, CONTACT_EMAIL, GITHUB_USERNAME } from '../public/js/registry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version || '1.0.0';
const PACKAGE_NAME = 'avescheong-ecosystem-hub';

const RELEASE_ROOT = path.join(ROOT, 'release');
const STAGE_DIR = path.join(RELEASE_ROOT, PACKAGE_NAME);
const ZIP_PATH = path.join(RELEASE_ROOT, `${PACKAGE_NAME}-v${VERSION}.zip`);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFileSafe(srcRel, destRel = srcRel) {
  const src = path.join(ROOT, srcRel);
  const dest = path.join(STAGE_DIR, destRel);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required release file: ${srcRel}`);
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function copyDirSafe(srcRel, destRel = srcRel, filterFn = null) {
  const src = path.join(ROOT, srcRel);
  const dest = path.join(STAGE_DIR, destRel);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required release directory: ${srcRel}`);
  }
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const childSrcRel = path.posix.join(srcRel, entry.name);
    const childDestRel = path.posix.join(destRel, entry.name);
    if (filterFn && !filterFn(entry.name, childSrcRel)) continue;
    if (entry.isDirectory()) {
      copyDirSafe(childSrcRel, childDestRel, filterFn);
    } else if (entry.isFile()) {
      copyFileSafe(childSrcRel, childDestRel);
    }
  }
}

function listAllFiles(dir, prefix = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listAllFiles(full, rel));
    } else if (entry.isFile()) {
      const buf = fs.readFileSync(full);
      results.push({
        path: rel,
        bytes: buf.length,
        sha256: crypto.createHash('sha256').update(buf).digest('hex')
      });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

function buildEcosystemRegistryJson() {
  const liveApps = BASELINE_REGISTRY.repos
    .filter((r) => Boolean(r.liveUrl))
    .map((r) => ({
      id: r.id,
      repo: r.name,
      short: r.short,
      pillar: r.pillar,
      url: r.liveUrl,
      github: r.github
    }));

  return JSON.stringify({
    version: VERSION,
    owner: BASELINE_REGISTRY.owner,
    githubUsername: GITHUB_USERNAME,
    contactEmail: CONTACT_EMAIL,
    location: BASELINE_REGISTRY.location,
    auditDate: BASELINE_REGISTRY.auditDate,
    githubSource: `https://api.github.com/users/${GITHUB_USERNAME}/repos`,
    totalBaselineRepositories: BASELINE_REGISTRY.repos.length,
    liveAppCount: liveApps.length,
    routes: BASE_ROUTES,
    liveApps,
    topicRoutingOverrides: ['pillar-1', 'pillar-2', 'pillar-3', 'pillar-4'],
    governedBy: 'Agent_Continuity_Steward'
  }, null, 2) + '\n';
}

function createZipArchive(sourceDir, outZip) {
  if (fs.existsSync(outZip)) fs.unlinkSync(outZip);
  try {
    execFileSync('zip', ['-rq', outZip, '.'], { cwd: sourceDir, stdio: 'pipe' });
    return 'zip';
  } catch {
    // Fallback to Python's stdlib zipfile if `zip` binary is unavailable
    const pyScript = [
      'import os, sys, zipfile',
      'src, out = sys.argv[1], sys.argv[2]',
      'with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:',
      '    for root, _, files in os.walk(src):',
      '        for fn in sorted(files):',
      '            full = os.path.join(root, fn)',
      '            rel = os.path.relpath(full, src).replace(os.sep, "/")',
      '            zf.write(full, rel)'
    ].join('\n');
    for (const pyCmd of ['python3', 'python']) {
      try {
        execFileSync(pyCmd, ['-c', pyScript, sourceDir, outZip], { stdio: 'pipe' });
        return `${pyCmd}-zipfile`;
      } catch {
        // try next Python executable
      }
    }
    throw new Error('Unable to create ZIP archive: neither zip, python3, nor python is available');
  }
}

// 1. Clean & recreate release folder
fs.rmSync(RELEASE_ROOT, { recursive: true, force: true });
ensureDir(STAGE_DIR);

// 2. Write fresh Layer-3 ecosystem-registry.json into both public/ and release/
const registryJson = buildEcosystemRegistryJson();
fs.writeFileSync(path.join(ROOT, 'public/ecosystem-registry.json'), registryJson, 'utf8');
fs.writeFileSync(path.join(STAGE_DIR, 'ecosystem-registry.json'), registryJson, 'utf8');

// 3. Copy zero-build production site files (strictly excluding unused reference PNG uploads)
const rawIndexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const releaseIndexHtml = rawIndexHtml.replace(
  /((?:src|href)=")\/(css|js|assets|src)\//g,
  '$1./$2/'
);
fs.writeFileSync(path.join(STAGE_DIR, 'index.html'), releaseIndexHtml, 'utf8');

copyFileSafe('public/.nojekyll', '.nojekyll');
copyFileSafe('public/hub-switcher.js', 'hub-switcher.js');
copyFileSafe('netlify.toml');
copyFileSafe('README.md');
copyFileSafe('CHANGELOG.md');
copyFileSafe('LICENSE');
copyFileSafe('.github/workflows/deploy-pages.yml');

copyDirSafe('public/css', 'css');
copyDirSafe('public/js', 'js', (name) => name !== '_template');
copyDirSafe('src/assets/images', 'src/assets/images', (name) => /\.(jpe?g|png|webp|svg)$/i.test(name));

// Copy ONLY production assets from public/assets/aistudio (brand logo SVG + modular 3D Elemental Cosmos)
copyFileSafe(
  'public/assets/aistudio/aveslution-logo-cobalt_dd8bafcc.svg',
  'assets/aistudio/aveslution-logo-cobalt_dd8bafcc.svg'
);
copyFileSafe(
  'public/assets/aistudio/avescheong_unified_3d_elemental_cosmos_live_github_sync_5efd3c32.html',
  'assets/aistudio/avescheong_unified_3d_elemental_cosmos_live_github_sync_5efd3c32.html'
);
copyDirSafe('public/assets/aistudio/cosmos', 'assets/aistudio/cosmos');
// Copy modular AvEsLuTion Circular Glide Dial (index.html + shelf.css + shelf.js) for Section 5 (#atlas)
copyDirSafe('public/assets/shelf', 'assets/shelf');
// Copy Tropical Rainforest Living Sanctuary Hyperframe v4.0 for Section 1 (#hero)
copyDirSafe('public/assets/hyperframe', 'assets/hyperframe');

// 3b. Compute deterministic 8-char content-hash revision over all CSS/JS assets
//     and stamp `?v=<rev>` consistently so returning GitHub Pages visitors
//     never pair fresh HTML with stale cached CSS or JS modules.
function computeAssetRevision(stageDir) {
  const hash = crypto.createHash('sha256');
  const stageFiles = listAllFiles(stageDir).filter((f) => /\.(?:css|js)$/i.test(f.path));
  for (const f of stageFiles) {
    hash.update(`${f.path}:${f.sha256}\n`);
  }
  return hash.digest('hex').slice(0, 8);
}

function collectJsFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectJsFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.js')) out.push(full);
  }
  return out.sort();
}

const assetRev = computeAssetRevision(STAGE_DIR);

// Stamp index.html CSS, JS, and embedded shelf iframe URLs
let stampedIndexHtml = fs.readFileSync(path.join(STAGE_DIR, 'index.html'), 'utf8');
stampedIndexHtml = stampedIndexHtml
  .replace(/href="(\.\/css\/[^"?]+\.css)"/g, `href="$1?v=${assetRev}"`)
  .replace(/src="(\.\/assets\/hyperframe\/hyperframe\.js)"/g, `src="$1?v=${assetRev}"`)
  .replace(/src="(\.\/js\/app\.js)"/g, `src="$1?v=${assetRev}"`)
  .replace('src="./assets/shelf/index.html?embed=1"', `src="./assets/shelf/index.html?embed=1&v=${assetRev}"`);
fs.writeFileSync(path.join(STAGE_DIR, 'index.html'), stampedIndexHtml, 'utf8');

// Stamp css/main.css @import rules (backwards-compatible entry)
const stageMainCssPath = path.join(STAGE_DIR, 'css', 'main.css');
if (fs.existsSync(stageMainCssPath)) {
  const mainCss = fs.readFileSync(stageMainCssPath, 'utf8').replace(
    /(@import\s+['"]\.\/[^'"?]+\.css)(['"]\s*;)/g,
    `$1?v=${assetRev}$2`
  );
  fs.writeFileSync(stageMainCssPath, mainCss, 'utf8');
}

// Stamp standalone CSS/JS links inside embedded Circular Glide Dial & 3D Cosmos HTML shells
const stageShelfHtmlPath = path.join(STAGE_DIR, 'assets', 'shelf', 'index.html');
if (fs.existsSync(stageShelfHtmlPath)) {
  const stampedShelf = fs.readFileSync(stageShelfHtmlPath, 'utf8')
    .replace(/href="(\.\/shelf\.css)"/g, `href="$1?v=${assetRev}"`)
    .replace(/src="(\.\/shelf\.js)"/g, `src="$1?v=${assetRev}"`);
  fs.writeFileSync(stageShelfHtmlPath, stampedShelf, 'utf8');
}

const stageCosmosHtmlPath = path.join(
  STAGE_DIR,
  'assets',
  'aistudio',
  'avescheong_unified_3d_elemental_cosmos_live_github_sync_5efd3c32.html'
);
if (fs.existsSync(stageCosmosHtmlPath)) {
  const stampedCosmos = fs.readFileSync(stageCosmosHtmlPath, 'utf8')
    .replace(/href="(\.\/cosmos\/[^"?]+\.css)"/g, `href="$1?v=${assetRev}"`)
    .replace(/src="(\.\/cosmos\/[^"?]+\.js)"/g, `src="$1?v=${assetRev}"`);
  fs.writeFileSync(stageCosmosHtmlPath, stampedCosmos, 'utf8');
}

// Stamp relative static ES module imports in js/**/*.js with the SAME assetRev
// so singleton modules (store.js, registry.js, github-sync.js) share one instance
for (const jsFile of collectJsFiles(path.join(STAGE_DIR, 'js'))) {
  const src = fs.readFileSync(jsFile, 'utf8');
  const stamped = src.replace(
    /(from\s+['"])(\.\.?\/[^'"?]+\.js)(['"])/g,
    `$1$2?v=${assetRev}$3`
  );
  if (stamped !== src) {
    fs.writeFileSync(jsFile, stamped, 'utf8');
  }
}

// 4. Verify zero root-relative broken asset URLs leaked into release index.html
const indexHtml = fs.readFileSync(path.join(STAGE_DIR, 'index.html'), 'utf8');
const badRootPaths = indexHtml.match(/(?:src|href)="\/(?:css|js|assets|src)\//g);
if (badRootPaths && badRootPaths.length > 0) {
  throw new Error(`Found non-relative asset paths in release index.html: ${badRootPaths.join(', ')}`);
}

// 5. Generate RELEASE_MANIFEST.json with file inventory & SHA-256 checksums
const files = listAllFiles(STAGE_DIR);
const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
const manifest = {
  package: PACKAGE_NAME,
  version: VERSION,
  assetRev,
  builtAt: new Date().toISOString(),
  owner: BASELINE_REGISTRY.owner,
  contactEmail: CONTACT_EMAIL,
  githubProfile: BASELINE_REGISTRY.githubProfile,
  deploymentTargets: [
    'GitHub Pages (root or /<repo-name>/ subpath)',
    'GitHub Releases (ZIP archive)',
    'Netlify (with netlify.toml pretty redirects)'
  ],
  fileCount: files.length + 1,
  totalUnpackedBytes: totalBytes,
  files
};
fs.writeFileSync(
  path.join(STAGE_DIR, 'RELEASE_MANIFEST.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

// 6. Build downloadable ZIP archive for GitHub Releases
const archiver = createZipArchive(STAGE_DIR, ZIP_PATH);
const zipSize = fs.statSync(ZIP_PATH).size;
const zipSha256 = crypto.createHash('sha256').update(fs.readFileSync(ZIP_PATH)).digest('hex');

console.log(`Release package built successfully (${archiver})`);
console.log(`  Folder : release/${PACKAGE_NAME}/ (${files.length + 1} files, ${(totalBytes / 1024).toFixed(1)} KB)`);
console.log(`  Archive: release/${PACKAGE_NAME}-v${VERSION}.zip (${(zipSize / 1024).toFixed(1)} KB)`);
console.log(`  SHA256 : ${zipSha256}`);
