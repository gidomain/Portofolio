import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveAsset } from '../src/lib/asset.ts';
import { id } from '../src/i18n/id.ts';
import { en } from '../src/i18n/en.ts';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const failures = [];
const ok = (label, detail = '') => console.log(`PASS ${label}${detail ? ` — ${detail}` : ''}`);
const fail = (label, detail) => {
  failures.push(`${label}: ${detail}`);
  console.log(`FAIL ${label} — ${detail}`);
};

/* ---------- 1. id/en dictionary parity ---------- */
let leaves = 0;
function compareDictionaries(a, b, path) {
  const type = (value) =>
    Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  const ta = type(a);
  const tb = type(b);
  if (ta !== tb) {
    fail('dictionary parity', `${path}: ${ta} vs ${tb}`);
    return;
  }
  if (ta === 'array') {
    if (a.length !== b.length) {
      fail('dictionary parity', `${path}: length ${a.length} vs ${b.length}`);
    }
    const shared = Math.min(a.length, b.length);
    for (let index = 0; index < shared; index += 1) {
      compareDictionaries(a[index], b[index], `${path}[${index}]`);
    }
    return;
  }
  if (ta === 'object') {
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();
    for (const key of keysA) {
      if (!(key in b)) fail('dictionary parity', `${path}.${key}: missing in en`);
    }
    for (const key of keysB) {
      if (!(key in a)) fail('dictionary parity', `${path}.${key}: missing in id`);
    }
    for (const key of keysA) {
      if (key in b) compareDictionaries(a[key], b[key], `${path}.${key}`);
    }
    return;
  }
  if (ta === 'string') {
    leaves += 1;
    if (!a.trim() || !b.trim()) {
      fail('dictionary parity', `${path}: empty string`);
    }
    const placeholders = (value) => (value.match(/\{\w+\}/g) ?? []).sort().join(',');
    if (placeholders(a) !== placeholders(b)) {
      fail('dictionary parity', `${path}: placeholder mismatch`);
    }
  }
}
compareDictionaries(id, en, 'dict');
if (!failures.some((item) => item.startsWith('dictionary parity'))) {
  ok('dictionary parity', `${leaves} leaf strings, keys/arrays/placeholders match`);
}

/* ---------- 2. BASE_URL asset resolution ---------- */
const assetCases = [
  [resolveAsset('images/bacio.webp', '/'), '/images/bacio.webp'],
  [resolveAsset('/images/bacio.webp', '/'), '/images/bacio.webp'],
  [resolveAsset('images/bacio.webp', '/Portofolio/'), '/Portofolio/images/bacio.webp'],
  [resolveAsset('/images/bacio.webp', '/Portofolio/'), '/Portofolio/images/bacio.webp'],
  [resolveAsset('images/bacio.webp', '/Portofolio'), '/Portofolio/images/bacio.webp'],
];
let assetFailed = false;
for (const [actual, expected] of assetCases) {
  if (actual !== expected) {
    assetFailed = true;
    fail('asset resolution', `expected ${expected}, got ${actual}`);
  }
}
if (!assetFailed) ok('asset resolution', `${assetCases.length} cases for / and /Portofolio/`);

/* ---------- 3. Theme token WCAG AA contrast ---------- */
const tokensCss = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf8').replace(/\r\n/g, '\n');
function readBlock(selector) {
  const start = tokensCss.indexOf(selector);
  if (start === -1) throw new Error(`Missing token block ${selector}`);
  const open = tokensCss.indexOf('{', start);
  const close = tokensCss.indexOf('}', open);
  const block = tokensCss.slice(open + 1, close);
  const tokens = {};
  for (const match of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    tokens[match[1]] = match[2].trim();
  }
  return tokens;
}
const themes = {
  dark: readBlock(":root,\n[data-theme='dark']"),
  light: readBlock("[data-theme='light']"),
};
function luminance(hex) {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean;
  const channels = [0, 2, 4].map((index) => {
    const value = parseInt(full.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
const contrast = (foreground, background) => {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

let contrastFailed = false;
let contrastPairs = 0;
const surfaces = ['bg-ink', 'bg-elevated', 'bg-card', 'bg-hover'];
const texts = ['text-primary', 'text-muted', 'text-dim', 'accent'];
const report = [];
for (const [themeName, tokens] of Object.entries(themes)) {
  for (const surface of surfaces) {
    for (const text of texts) {
      contrastPairs += 1;
      const ratio = contrast(tokens[text], tokens[surface]);
      const min = Math.min(...[ratio]);
      report.push(`${themeName} ${text} on ${surface} = ${ratio.toFixed(2)}:1`);
      if (min < 4.5) {
        contrastFailed = true;
        fail('WCAG AA contrast', `${themeName} --${text} on --${surface} = ${ratio.toFixed(2)}:1`);
      }
    }
  }
  const buttonPairs = [
    ['on-accent', 'accent-surface'],
    ['on-accent-hover', 'accent-surface-hover'],
  ];
  for (const [foreground, background] of buttonPairs) {
    contrastPairs += 1;
    const ratio = contrast(tokens[foreground], tokens[background]);
    report.push(`${themeName} ${foreground} on ${background} = ${ratio.toFixed(2)}:1`);
    if (ratio < 4.5) {
      contrastFailed = true;
      fail('WCAG AA contrast', `${themeName} --${foreground} on --${background} = ${ratio.toFixed(2)}:1`);
    }
  }
}
if (themes.light['accent-surface'].toLowerCase() !== '#c6f24e') {
  contrastFailed = true;
  fail('light accent rule', '--accent-surface must stay #c6f24e background');
}
if (themes.light.accent.toLowerCase() === '#c6f24e') {
  contrastFailed = true;
  fail('light accent rule', '--accent must not be #c6f24e in light mode');
}
if (!contrastFailed) {
  ok('WCAG AA contrast', `${contrastPairs} pairs >= 4.5:1 (min ${Math.min(
    ...report.map((line) => parseFloat(line.split('= ')[1]))
  ).toFixed(2)}:1)`);
  for (const line of report) console.log(`  ${line}`);
}

/* ---------- 4. HTML guards: anti-FOUC parity + no blocking CDNs ---------- */
const htmlId = readFileSync(resolve(root, 'index.html'), 'utf8');
const htmlEn = readFileSync(resolve(root, 'en/index.html'), 'utf8');
const inlineScript = (html) => html.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1].replace(/\s+/g, ' ').trim();
const scriptId = inlineScript(htmlId);
const scriptEn = inlineScript(htmlEn);
if (!scriptId || scriptId !== scriptEn) {
  fail('anti-FOUC script', 'inline head scripts differ between index.html and en/index.html');
} else if (!scriptId.includes('prefers-color-scheme') || !scriptId.includes('localStorage')) {
  fail('anti-FOUC script', 'missing localStorage/prefers-color-scheme fallback');
} else {
  ok('anti-FOUC script', 'identical in index.html and en/index.html');
}
for (const [name, html] of [['index.html', htmlId], ['en/index.html', htmlEn]]) {
  if (/cdnjs|fontawesome|fonts\.googleapis/i.test(html)) {
    fail('no external font/icon CDNs', `${name} still references an external CDN`);
  }
  if (!html.includes('lang="' + (name === 'index.html' ? 'id' : 'en') + '"')) {
    fail('html lang', `${name} lang mismatch`);
  }
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll phase 1 checks passed.');
