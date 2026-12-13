import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = read('index.html');
const app = read('app.js');
const css = read('styles.css');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const privacy = read('privacy.html');
const terms = read('terms.html');

const ids = [...html.matchAll(/\\sid=["']([^"']+)["']/g)].map((match) => match[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML contains duplicate IDs');

const idSet = new Set(ids);
const bindStart = app.indexOf('function bindEvents()');
const bindEnd = app.indexOf('function initServiceWorker()');
assert.ok(bindStart >= 0 && bindEnd > bindStart, 'Could not locate event binding section');
const bindCode = app.slice(bindStart, bindEnd);
const boundIds = [...bindCode.matchAll(/\\$\\(['"]#([A-Za-z][A-Za-z0-9_-]*)['"]\\)/g)].map((match) => match[1]);
const missingBoundIds = [...new Set(boundIds)].filter((id) => !idSet.has(id));
assert.deepEqual(missingBoundIds, [], 'Static event bindings reference missing HTML IDs');

const pages = [...html.matchAll(/data-page=["']([^"']+)["']/g)].map((match) => match[1]);
for (const page of new Set(pages)) {
  assert.ok(idSet.has('page-' + page), 'Navigation points to missing page: ' + page);
}

const actionCases = new Set([...app.matchAll(/case ['"]([^'"]+)['"]\\s*:/g)].map((match) => match[1]));
const staticActions = [...html.matchAll(/data-action=["']([^"'{}]+)["']/g)].map((match) => match[1]);
for (const action of new Set(staticActions)) {
  assert.ok(actionCases.has(action), 'Static HTML action has no handler: ' + action);
}

assert.match(html, /name=["']viewport["'][^>]*viewport-fit=cover/, 'Missing iOS safe-area viewport configuration');
assert.match(html, /class=["']skip-link["']/, 'Missing keyboard skip link');
assert.match(html, /aria-live=["']polite["']/, 'Missing live feedback region');
assert.match(app, /navigator\\.serviceWorker\\.register\\(['"]\\/sw\\.js['"]\\)/, 'Service worker is not registered');
assert.match(css, /prefers-reduced-motion:reduce/, 'Reduced-motion preference is not respected');

const shellMatch = sw.match(/const APP_SHELL = \\[([\\s\\S]*?)\\];/);
assert.ok(shellMatch, 'Service worker app shell list is missing');
const shellPaths = [...shellMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((match) => match[1]);
for (const required of ['/','/index.html','/styles.css','/app.js','/manifest.webmanifest','/privacy.html','/terms.html','/logo.png']) {
  assert.ok(shellPaths.includes(required), 'App shell does not cache ' + required);
}
assert.match(sw, /cache\\.match\\(request, \\{\\s*ignoreSearch:\\s*true\\s*\\}\\)/, 'Versioned assets will miss the offline cache');

assert.ok(manifest.name.includes('CheckInCrew'), 'Manifest app name is incorrect');
assert.equal(manifest.display, 'standalone', 'PWA should use standalone display mode');
assert.ok(manifest.start_url, 'Manifest start_url is missing');
for (const icon of manifest.icons) {
  assert.ok(shellPaths.includes(icon.src), 'Manifest icon is not in the app shell: ' + icon.src);
}
assert.match(privacy, /Browser preview/, 'Privacy notice must describe the current preview accurately');
assert.match(terms, /Browser preview|interactive demonstration/, 'Terms must describe the current preview accurately');

console.log('CheckInCrew QA smoke checks passed.');
console.log('HTML IDs:', ids.length, '| bound static IDs:', new Set(boundIds).size, '| navigation destinations:', new Set(pages).size, '| static actions:', new Set(staticActions).size);
