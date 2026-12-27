#!/usr/bin/env node
/**
 * Sync latest One-h/pulse-hub release metadata into this website:
 * - Updates data/releases.json
 * - Updates VERSION & DOWNLOADS in public/data.js
 * - Updates package.json version
 * - Regenerates public/assets/og-cover.png (if Python Pillow is available)
 * - Rebuilds all 8 bilingual HTML pages & public/sitemap.xml
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const API_URL = 'https://api.github.com/repos/One-h/pulse-hub/releases?per_page=10';

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'pulse-hub-site-sync',
};
if (process.env.GITHUB_TOKEN) {
  headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

async function fetchReleases() {
  const res = await fetch(API_URL, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API error ${res.status}: ${await res.text()}`);
  }
  const raw = await res.json();
  return raw
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => ({
      tagName: r.tag_name,
      name: r.name,
      publishedAt: r.published_at,
      url: r.html_url,
      body: r.body || '',
    }));
}

async function main() {
  const releases = await fetchReleases();
  if (!releases.length) {
    console.log('No published releases found.');
    return;
  }

  const latest = releases[0];
  const newTag = latest.tagName; // e.g. v0.1.28
  const newVer = newTag.replace(/^v/, '');

  const dataJsPath = path.join(ROOT, 'public', 'data.js');
  const dataJs = fs.readFileSync(dataJsPath, 'utf8');
  const prevMatch = dataJs.match(/export const VERSION = '([^']+)';/);
  const prevTag = prevMatch ? prevMatch[1] : '';
  const prevVer = prevTag.replace(/^v/, '');

  // Save latest releases JSON
  const releasesPath = path.join(ROOT, 'data', 'releases.json');
  fs.mkdirSync(path.dirname(releasesPath), { recursive: true });
  fs.writeFileSync(releasesPath, JSON.stringify(releases, null, 2) + '\n');

  if (prevTag && prevTag !== newTag) {
    console.log(`Updating version: ${prevTag} -> ${newTag}`);
    const updatedDataJs = dataJs
      .replace(`export const VERSION = '${prevTag}';`, `export const VERSION = '${newTag}';`)
      .replaceAll(`Pulse-Hub_${prevVer}_`, `Pulse-Hub_${newVer}_`)
      .replaceAll(prevTag, newTag);
    fs.writeFileSync(dataJsPath, updatedDataJs);

    const pkgPath = path.join(ROOT, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    pkg.version = newVer;
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

    // Update app.js hardcoded version literals if any remain
    const appPath = path.join(ROOT, 'public', 'app.js');
    const appJs = fs.readFileSync(appPath, 'utf8');
    if (appJs.includes(prevTag)) {
      fs.writeFileSync(appPath, appJs.replaceAll(prevTag, newTag));
    }
  } else {
    console.log(`Version already current (${newTag}); refreshing release notes & pages.`);
  }

  // Regenerate OG cover image with current version when Pillow is available
  try {
    execFileSync('python3', ['-c', 'import PIL'], { stdio: 'ignore' });
    execFileSync('python3', [path.join(ROOT, 'scripts', 'generate-og.py'), newTag], {
      stdio: 'inherit',
    });
  } catch {
    console.log('Skipping OG cover regeneration (Python Pillow not available).');
  }

  // Rebuild all 8 bilingual HTML pages + sitemap.xml
  execFileSync('node', [path.join(ROOT, 'scripts', 'build-pages.mjs')], {
    stdio: 'inherit',
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
