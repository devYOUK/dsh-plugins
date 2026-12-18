#!/usr/bin/env node
/**
 * Build or check the repository's DSH plugin market index (format 1).
 *
 * Each plugin version is sourced from the last Git commit that touched its
 * package directory, so the index points at a commit that contains the
 * declared version. Run `npm run index:build` after committing package
 * changes, then commit the regenerated root `index.json`.
 *
 * Usage: node scripts/plugin-index.mjs build | check
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = join(root, 'index.json');
const PLUGIN_ORDER = ['chat-search', 'git-branch-pill', 'deepseek-peak', 'workspace-menu', 'workspace-groups'];
const SEMVER = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*)?(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?$/;
const PACKAGE_NAME = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/;
const COMMIT = /^[0-9a-f]{40}$/;
const PATH_SEGMENT = /^[A-Za-z0-9._@+-]+$/;
const DATA_ICON = /^data:image\/svg\+xml;base64,([A-Za-z0-9+/]*={0,2})$/;

const mode = process.argv[2] ?? 'check';
if (mode !== 'build' && mode !== 'check') {
  console.error('plugin-index: usage: node scripts/plugin-index.mjs build|check');
  process.exit(1);
}

function fail(message) {
  console.error(`plugin-index: ${message}`);
  process.exit(1);
}

function git(args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 16 * 1024 * 1024 }).trim();
}

function readJson(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return undefined; }
}

function repositoryUrl() {
  const manifest = readJson(join(root, 'package.json'));
  const raw = typeof manifest?.repository === 'string' ? manifest.repository : manifest?.repository?.url;
  if (typeof raw !== 'string' || raw.trim() === '') fail('package.json repository.url is required');
  let url;
  try { url = new URL(raw.trim().replace(/^git\+/, '')); } catch { fail(`package.json repository.url is not a URL: ${raw}`); }
  if (url.protocol !== 'https:' || url.username !== '' || url.password !== '' || url.search !== '' || url.hash !== '') {
    fail('package.json repository.url must be a canonical https URL without credentials, query, or fragment');
  }
  url.pathname = url.pathname.replace(/\.git$/i, '').replace(/\/+$/, '');
  return url.href;
}

function packageDirs() {
  const present = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  return [...PLUGIN_ORDER.filter((name) => present.includes(name)), ...present.filter((name) => !PLUGIN_ORDER.includes(name)).sort()];
}

function localized(packageDir, field) {
  const localeDir = join(root, 'packages', packageDir, 'locale');
  const values = {};
  if (existsSync(localeDir)) {
    for (const file of readdirSync(localeDir).filter((name) => name.endsWith('.json')).sort()) {
      const value = readJson(join(localeDir, file))?.meta?.[field];
      if (typeof value === 'string' && value.trim() !== '') values[file.replace(/\.json$/, '')] = value;
    }
  }
  if (values.en === undefined) fail(`packages/${packageDir}/locale/en.json meta.${field} is required`);
  return Object.keys(values).length === 1 ? values.en : values;
}

function pluginEntry(packageDir, repoUrl) {
  const dir = join(root, 'packages', packageDir);
  const manifest = readJson(join(dir, 'package.json'));
  if (typeof manifest?.name !== 'string' || typeof manifest?.version !== 'string') {
    fail(`packages/${packageDir}/package.json must declare name and version`);
  }
  let dirty;
  try { dirty = git(['status', '--porcelain', '--', `packages/${packageDir}`]); } catch (error) {
    fail(`cannot read Git status for packages/${packageDir}: ${error.message}`);
  }
  if (dirty !== '') fail(`packages/${packageDir} has uncommitted changes; commit them before building or checking index.json`);
  let log;
  try { log = git(['log', '-1', '--format=%H%n%ct', '--', `packages/${packageDir}`]); } catch (error) {
    fail(`cannot read Git history for packages/${packageDir}: ${error.message}`);
  }
  const [commit, seconds] = log.split('\n');
  if (!COMMIT.test(commit ?? '') || !/^\d+$/.test(seconds ?? '')) {
    fail(`packages/${packageDir} has no Git commit with a timestamp`);
  }
  const iconFile = join(dir, 'icon.svg');
  if (!existsSync(iconFile)) fail(`packages/${packageDir}/icon.svg is required`);
  const icon = `data:image/svg+xml;base64,${readFileSync(iconFile).toString('base64')}`;
  const owner = new URL(repoUrl).pathname.split('/').filter(Boolean)[0] ?? 'unknown';
  return {
    name: manifest.name,
    title: localized(packageDir, 'title'),
    description: localized(packageDir, 'description'),
    icon,
    author: owner,
    homepage: `${repoUrl}#readme`,
    repository: { url: repoUrl, directory: `packages/${packageDir}` },
    versions: [{
      version: manifest.version,
      publishTimestamp: Number(seconds),
      source: { type: 'git', url: repoUrl, commit, path: `packages/${packageDir}` },
    }],
  };
}

function buildIndex() {
  const repoUrl = repositoryUrl();
  return {
    format: 1,
    title: { en: 'DSH plugins', zh: 'DSH 插件' },
    description: { en: 'Local plugins for the DSH Web UI.', zh: 'DSH Web UI 的本地插件。' },
    plugins: packageDirs().map((name) => pluginEntry(name, repoUrl)),
  };
}

function validateLocalized(value, path) {
  if (typeof value === 'string') {
    if (value.trim() === '') fail(`${path} must not be empty`);
    return;
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(`${path} must be a localized string or object`);
  if (typeof value.en !== 'string' || value.en.trim() === '') fail(`${path}.en is required`);
  for (const [language, text] of Object.entries(value)) {
    if (!/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/.test(language)) fail(`${path}.${language} must be a lowercase language id`);
    if (typeof text !== 'string' || text.trim() === '') fail(`${path}.${language} must not be empty`);
  }
}

function validateIndex(index) {
  if (index?.format !== 1) fail('$.format must be 1');
  validateLocalized(index.title, '$.title');
  if (index.description !== undefined) validateLocalized(index.description, '$.description');
  if (!Array.isArray(index.plugins) || index.plugins.length === 0) fail('$.plugins must be a non-empty array');
  const names = new Set();
  index.plugins.forEach((plugin, position) => {
    const path = `$.plugins[${position}]`;
    if (typeof plugin.name !== 'string' || !PACKAGE_NAME.test(plugin.name) || plugin.name.length > 214) fail(`${path}.name must be an npm package name`);
    if (names.has(plugin.name)) fail(`${path}.name duplicates ${plugin.name}`);
    names.add(plugin.name);
    if (plugin.title !== undefined) validateLocalized(plugin.title, `${path}.title`);
    if (plugin.description !== undefined) validateLocalized(plugin.description, `${path}.description`);
    if (typeof plugin.icon !== 'string') fail(`${path}.icon must be a base64 data URL`);
    const icon = DATA_ICON.exec(plugin.icon);
    if (icon === null) fail(`${path}.icon must be a base64 SVG data URL`);
    const bytes = Buffer.from(icon[1], 'base64').length;
    if (bytes > 32 * 1024) fail(`${path}.icon exceeds 32 KiB`);
    if (typeof plugin.author !== 'string' || plugin.author.trim() === '') fail(`${path}.author must not be empty`);
    if (typeof plugin.homepage !== 'string' || !plugin.homepage.startsWith('https://')) fail(`${path}.homepage must be an https URL`);
    if (plugin.repository?.url !== plugin.versions?.[0]?.source?.url) fail(`${path}.repository.url must match its source repository`);
    if (typeof plugin.repository.directory !== 'string') fail(`${path}.repository.directory is required`);
    if (!Array.isArray(plugin.versions) || plugin.versions.length === 0) fail(`${path}.versions must be a non-empty array`);
    const versions = new Set();
    plugin.versions.forEach((version, indexPosition) => {
      const at = `${path}.versions[${indexPosition}]`;
      if (typeof version.version !== 'string' || !SEMVER.test(version.version)) fail(`${at}.version must be an exact SemVer version`);
      if (versions.has(version.version)) fail(`${at}.version duplicates ${version.version}`);
      versions.add(version.version);
      if (!Number.isInteger(version.publishTimestamp) || version.publishTimestamp < 0 || version.publishTimestamp >= 1e11) {
        fail(`${at}.publishTimestamp must be integer Unix seconds`);
      }
      const source = version.source;
      if (source?.type !== 'git') fail(`${at}.source.type must be git`);
      if (typeof source.url !== 'string' || !source.url.startsWith('https://')) fail(`${at}.source.url must be an https URL`);
      if (typeof source.commit !== 'string' || !COMMIT.test(source.commit)) fail(`${at}.source.commit must be a lowercase 40-hex SHA`);
      if (typeof source.path !== 'string' || source.path.split('/').some((part) => part === '.' || part === '..' || !PATH_SEGMENT.test(part))) {
        fail(`${at}.source.path must be a relative package directory`);
      }
    });
  });
}

const expected = buildIndex();
validateIndex(expected);
const expectedText = `${JSON.stringify(expected, null, 2)}\n`;

if (mode === 'build') {
  writeFileSync(indexPath, expectedText);
  console.log(`wrote index.json (${expected.plugins.length} plugin(s))`);
} else {
  if (!existsSync(indexPath)) fail('index.json is missing; run npm run index:build');
  const actualText = readFileSync(indexPath, 'utf8');
  if (actualText !== expectedText) {
    let actual;
    try { actual = JSON.parse(actualText); } catch (error) { fail(`index.json is not valid JSON: ${error.message}`); }
    validateIndex(actual);
    fail('index.json is out of date; run npm run index:build and commit the result');
  }
  console.log(`ok   index.json (${expected.plugins.length} plugin(s))`);
}
