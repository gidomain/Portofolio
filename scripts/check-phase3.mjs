import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeSiteUrl } from './generate-seo.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'dist');
const failures = [];
const ok = (label, detail = '') => console.log(`PASS ${label}${detail ? ` - ${detail}` : ''}`);
const fail = (label, detail) => {
  failures.push(`${label}: ${detail}`);
  console.log(`FAIL ${label} - ${detail}`);
};

function normalizeBase(raw) {
  const value = (raw ?? '').trim() || '/';
  const withLead = value.startsWith('/') ? value : `/${value}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

let siteUrl;
let base;
try {
  siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL);
  base = normalizeBase(process.env.VITE_BASE_PATH);
} catch (error) {
  console.error(`FAIL config - ${error.message}`);
  process.exit(1);
}

if (!existsSync(distDir)) {
  console.error('FAIL dist - dist/ is missing; run "npm run build" first');
  process.exit(1);
}
for (const file of ['index.html', 'en/index.html']) {
  if (!existsSync(join(distDir, file))) {
    console.error(`FAIL dist - missing dist/${file}; run "npm run build" first`);
    process.exit(1);
  }
}

function decodeEntities(value) {
  return value
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

function parseAttrs(tag) {
  const attrs = {};
  for (const match of tag.matchAll(/([a-zA-Z_:][\w:.-]*)\s*=\s*"([^"]*)"/g)) {
    attrs[match[1].toLowerCase()] = decodeEntities(match[2]);
  }
  return attrs;
}

function collectMeta(html) {
  const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => parseAttrs(match[0]));
  return {
    name: (key) =>
      tags.find((tag) => tag.name?.toLowerCase() === key.toLowerCase())?.content,
    prop: (key) =>
      tags.find((tag) => tag.property?.toLowerCase() === key.toLowerCase())?.content,
  };
}

function toDistFile(url, pagePath) {
  if (!url || url.startsWith('#') || url.startsWith('//')) return { skip: true };
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return { skip: true };
  const resolved = new URL(url, `https://local.test${pagePath}`);
  if (resolved.origin !== 'https://local.test') return { skip: true };
  const pathname = decodeURIComponent(resolved.pathname);
  if (!pathname.startsWith(base)) {
    return { error: `outside base ${base}: ${url}` };
  }
  const rel = pathname.slice(base.length);
  if (!rel) return { error: `points to a directory: ${url}` };
  const target = resolve(distDir, ...rel.split('/'));
  const relToDist = relative(distDir, target);
  if (relToDist.startsWith('..') || relToDist.includes(`..${sep}`)) {
    return { error: `path traversal: ${url}` };
  }
  if (!existsSync(target) || !statSync(target).isFile()) {
    return { error: `missing dist/${relToDist.replaceAll('\\', '/')}: ${url}` };
  }
  return { file: relToDist.replaceAll('\\', '/') };
}

function absoluteDistFile(url) {
  if (!url.startsWith(`${siteUrl}/`)) return null;
  const rel = url
    .slice(siteUrl.length + 1)
    .split(/[?#]/)[0]
    .replace(/\/+$/, '');
  if (!rel || rel.split('/').includes('..')) return null;
  const target = resolve(distDir, ...rel.split('/'));
  const relToDist = relative(distDir, target);
  if (relToDist.startsWith('..') || relToDist.includes(`..${sep}`)) return null;
  if (!existsSync(target) || !statSync(target).isFile()) return null;
  return relToDist.replaceAll('\\', '/');
}

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(file, out);
    else out.push(file);
  }
  return out;
}

function inlineFouc(html) {
  return html
    .match(/<script>\s*([\s\S]*?)<\/script>/)?.[1]
    .replace(/\s+/g, ' ')
    .trim();
}

const ID_URL = `${siteUrl}/`;
const EN_URL = `${siteUrl}/en/`;
const EXPECTED_ALTERNATES = { id: ID_URL, en: EN_URL, 'x-default': ID_URL };
const PAGES = [
  {
    locale: 'id',
    file: 'index.html',
    pagePath: base,
    canonical: ID_URL,
    lang: 'id',
    localeCode: 'id_ID',
    alternateLocale: 'en_US',
    jobTitle: 'Implementator SIMRS & Support Developer',
    noscriptNeedle: 'implementator SIMRS di Bogor',
    switchUrl: EN_URL,
  },
  {
    locale: 'en',
    file: 'en/index.html',
    pagePath: `${base}en/`,
    canonical: EN_URL,
    lang: 'en',
    localeCode: 'en_US',
    alternateLocale: 'id_ID',
    jobTitle: 'SIMRS Implementer & Support Developer',
    noscriptNeedle: 'SIMRS implementer in Bogor',
    switchUrl: ID_URL,
  },
];

const pageData = [];
const titles = new Map();
const descriptions = new Map();

for (const page of PAGES) {
  const htmlPath = join(distDir, page.file);
  const html = readFileSync(htmlPath, 'utf8');
  pageData.push({ page, html });

  const before = failures.length;
  const label = `seo metadata (${page.locale})`;

  if (!new RegExp(`<html\\b[^>]*\\blang="${page.lang}"`, 'i').test(html)) {
    fail(label, `${page.file} lang must be "${page.lang}"`);
  }

  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
  const titleText = title ? decodeEntities(title).trim() : '';
  if (!titleText) fail(label, `${page.file} is missing a non-empty <title>`);
  else if (titles.has(titleText)) fail(label, `${page.file} title duplicates ${titles.get(titleText)}`);
  else titles.set(titleText, page.file);

  const meta = collectMeta(html);
  const description = meta.name('description')?.trim() ?? '';
  if (!description) fail(label, `${page.file} is missing meta description`);
  else if (descriptions.has(description)) {
    fail(label, `${page.file} description duplicates ${descriptions.get(description)}`);
  } else descriptions.set(description, page.file);

  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => parseAttrs(match[0]));
  const canonical = links.find((link) => link.rel?.toLowerCase() === 'canonical')?.href;
  if (canonical !== page.canonical) {
    fail(label, `${page.file} canonical expected ${page.canonical}, got ${canonical ?? 'none'}`);
  }

  const alternates = new Map();
  for (const link of links) {
    if (link.rel?.toLowerCase() !== 'alternate' || !link.hreflang) continue;
    const lang = link.hreflang.toLowerCase();
    if (alternates.has(lang)) fail(label, `${page.file} duplicate hreflang="${lang}"`);
    alternates.set(lang, link.href);
  }
  for (const [lang, href] of Object.entries(EXPECTED_ALTERNATES)) {
    if (alternates.get(lang) !== href) {
      fail(label, `${page.file} hreflang="${lang}" expected ${href}, got ${alternates.get(lang) ?? 'none'}`);
    }
  }
  if (alternates.size !== Object.keys(EXPECTED_ALTERNATES).length) {
    fail(label, `${page.file} has unexpected hreflang entries (${alternates.size})`);
  }

  const ogChecks = [
    ['og:type', 'website'],
    ['og:title', titleText],
    ['og:description', description],
    ['og:url', page.canonical],
    ['og:locale', page.localeCode],
    ['og:locale:alternate', page.alternateLocale],
  ];
  for (const [key, expected] of ogChecks) {
    const actual = meta.prop(key);
    if (actual !== expected) {
      fail(label, `${page.file} ${key} expected "${expected}", got "${actual ?? 'none'}"`);
    }
  }
  const ogImage = meta.prop('og:image') ?? '';
  const imageFile = absoluteDistFile(ogImage);
  if (!ogImage.startsWith('https://') && !ogImage.startsWith('http://')) {
    fail(label, `${page.file} og:image must be an absolute URL, got "${ogImage}"`);
  } else if (!imageFile) {
    fail(label, `${page.file} og:image does not resolve under ${siteUrl}: ${ogImage}`);
  }
  if (!meta.prop('og:image:alt')) fail(label, `${page.file} missing og:image:alt`);
  if (meta.prop('og:image:width') !== '1024' || meta.prop('og:image:height') !== '1536') {
    fail(label, `${page.file} og:image dimensions should be 1024x1536`);
  }

  const card = meta.name('twitter:card');
  if (card !== 'summary' && card !== 'summary_large_image') {
    fail(label, `${page.file} twitter:card must be summary or summary_large_image, got "${card ?? 'none'}"`);
  }
  if (meta.name('twitter:title') !== titleText) {
    fail(label, `${page.file} twitter:title must match <title>`);
  }
  if (meta.name('twitter:description') !== description) {
    fail(label, `${page.file} twitter:description must match meta description`);
  }
  if (meta.name('twitter:image') !== ogImage) {
    fail(label, `${page.file} twitter:image must match og:image`);
  }
  if (!meta.name('twitter:image:alt')) fail(label, `${page.file} missing twitter:image:alt`);

  const ldScripts = [
    ...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  if (ldScripts.length !== 1) {
    fail(label, `${page.file} expected exactly one JSON-LD script, got ${ldScripts.length}`);
  } else {
    let data = null;
    try {
      data = JSON.parse(ldScripts[0][1]);
    } catch (error) {
      fail(label, `${page.file} JSON-LD is invalid JSON (${error.message})`);
    }
    if (data) {
      if (data['@context'] !== 'https://schema.org' || data['@type'] !== 'Person') {
        fail(label, `${page.file} JSON-LD must be a schema.org Person`);
      }
      if (data.name !== 'Anugrah Muhammad Ramadhan') fail(label, `${page.file} JSON-LD name mismatch`);
      if (data.jobTitle !== page.jobTitle) {
        fail(label, `${page.file} JSON-LD jobTitle expected "${page.jobTitle}"`);
      }
      if (data.url !== ID_URL) fail(label, `${page.file} JSON-LD url expected ${ID_URL}`);
      if (data.email !== 'mailto:anugrahmramadhan@gmail.com') {
        fail(label, `${page.file} JSON-LD email mismatch`);
      }
      if (
        data.address?.['@type'] !== 'PostalAddress' ||
        data.address?.addressLocality !== 'Bogor' ||
        data.address?.addressCountry !== 'ID'
      ) {
        fail(label, `${page.file} JSON-LD address must be Bogor, ID`);
      }
      if (!Array.isArray(data.sameAs) || data.sameAs.length !== 1 || data.sameAs[0] !== 'https://instagram.com/nugist') {
        fail(label, `${page.file} JSON-LD sameAs must only contain https://instagram.com/nugist`);
      }
      if (!absoluteDistFile(data.image ?? '')) {
        fail(label, `${page.file} JSON-LD image must resolve under ${siteUrl}`);
      }
      if (/linkedin\.com|github\.com|"hasCredential"|"award"/i.test(JSON.stringify(data))) {
        fail(label, `${page.file} JSON-LD contains unverified channel or credential`);
      }
    }
  }

  const noscripts = [...html.matchAll(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi)];
  if (noscripts.length !== 1) {
    fail(label, `${page.file} expected one <noscript> fallback, got ${noscripts.length}`);
  } else {
    const noscript = noscripts[0][1];
    if (!noscript.includes(page.noscriptNeedle)) {
      fail(label, `${page.file} <noscript> does not contain the ${page.locale} summary`);
    }
    if (!noscript.includes('mailto:anugrahmramadhan@gmail.com') || !noscript.includes(page.switchUrl)) {
      fail(label, `${page.file} <noscript> must keep contact and language-switch links`);
    }
  }

  if (failures.length === before) {
    ok(label, `${page.file} title/description/canonical/hreflang/OG/Twitter/JSON-LD/noscript`);
  }
}

const foucScripts = pageData.map(({ html }) => inlineFouc(html));
if (
  !foucScripts[0] ||
  foucScripts[0] !== foucScripts[1] ||
  !foucScripts[0].includes('prefers-color-scheme') ||
  !foucScripts[0].includes('localStorage')
) {
  fail('anti-FOUC script', 'dist/index.html and dist/en/index.html must keep the identical inline theme script');
} else {
  ok('anti-FOUC script', 'identical in dist/index.html and dist/en/index.html');
}

/* ---------- 2. Local URLs and asset references ---------- */
const localUrlSummary = [];
let localUrlFailed = false;
for (const { page, html } of pageData) {
  const values = [
    ...html.matchAll(/\b(?:href|src)\s*=\s*"([^"]*)"/gi),
  ].map((match) => decodeEntities(match[1]));
  const checked = [];
  const errors = [];
  for (const value of values) {
    const result = toDistFile(value, page.pagePath);
    if (result.skip) continue;
    if (result.error) errors.push(result.error);
    else checked.push(result.file);
  }
  if (errors.length > 0) {
    localUrlFailed = true;
    for (const error of errors) fail('local URLs', `${page.file}: ${error}`);
  }
  if (checked.length === 0) {
    localUrlFailed = true;
    fail('local URLs', `${page.file} has no local asset URLs to verify`);
  }
  localUrlSummary.push(`${page.file} ${checked.length} resolved`);
}
if (!localUrlFailed) ok('local URLs', `${localUrlSummary.join(', ')}, 0 broken`);

let cssUrlCount = 0;
const cssUrlErrors = [];
const assetDir = join(distDir, 'assets');
for (const file of existsSync(assetDir) ? walkFiles(assetDir).filter((path) => path.endsWith('.css')) : []) {
  const css = readFileSync(file, 'utf8');
  const cssBase = `${base}assets/${relative(assetDir, file).replaceAll('\\', '/')}`;
  for (const match of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    const value = match[1].trim();
    if (value.startsWith('data:') || value.startsWith('#')) continue;
    const result = toDistFile(value, cssBase);
    if (result.skip) continue;
    cssUrlCount += 1;
    if (result.error) cssUrlErrors.push(`${relative(distDir, file).replaceAll('\\', '/')}: ${result.error}`);
  }
}
if (cssUrlErrors.length > 0) {
  for (const error of cssUrlErrors) fail('CSS asset URLs', error);
} else if (cssUrlCount === 0) {
  fail('CSS asset URLs', 'no url() references found in dist/assets/*.css');
} else {
  ok('CSS asset URLs', `${cssUrlCount} url() reference(s) resolved, 0 broken`);
}

let jsImageFailed = false;
const jsImageRefs = new Set();
for (const file of existsSync(assetDir) ? walkFiles(assetDir).filter((path) => path.endsWith('.js')) : []) {
  const js = readFileSync(file, 'utf8');
  for (const match of js.matchAll(/images\/[A-Za-z0-9 _.-]+\.(?:png|webp|jpe?g|svg|gif)/g)) {
    jsImageRefs.add(match[0]);
  }
}
for (const ref of jsImageRefs) {
  if (!existsSync(join(distDir, ...ref.split('/')))) {
    jsImageFailed = true;
    fail('bundled image refs', `built JS references missing dist/${ref}`);
  }
}
if (jsImageRefs.size === 0) {
  fail('bundled image refs', 'no images/... references found in built JS');
} else if (!jsImageFailed) {
  ok('bundled image refs', `${jsImageRefs.size} image path(s) resolve in dist/`);
}

/* ---------- 3. robots.txt, sitemap.xml, .nojekyll ---------- */
try {
  const robotsPath = join(distDir, 'robots.txt');
  if (!existsSync(robotsPath)) {
    fail('robots.txt', 'dist/robots.txt is missing');
  } else {
    const robots = readFileSync(robotsPath, 'utf8');
    const requiredLines = ['User-agent: *', 'Allow: /', `Sitemap: ${siteUrl}/sitemap.xml`];
    const missing = requiredLines.filter((line) => !robots.split(/\r?\n/).includes(line));
    if (missing.length > 0) fail('robots.txt', `missing line(s): ${missing.join(' | ')}`);
    else if (`${robots}\n`.includes(`${siteUrl}//`)) fail('robots.txt', 'double slash in sitemap URL');
    else ok('robots.txt', `Sitemap points to ${siteUrl}/sitemap.xml`);
  }
} catch (error) {
  fail('robots.txt', error.message);
}

try {
  const sitemapPath = join(distDir, 'sitemap.xml');
  if (!existsSync(sitemapPath)) {
    fail('sitemap.xml', 'dist/sitemap.xml is missing');
  } else {
    const sitemap = readFileSync(sitemapPath, 'utf8');
    let sitemapFailed = false;
    if (!sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
      sitemapFailed = true;
      fail('sitemap.xml', 'missing XML declaration');
    }
    if (!sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) {
      sitemapFailed = true;
      fail('sitemap.xml', 'missing sitemap namespace');
    }
    if (!sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) {
      sitemapFailed = true;
      fail('sitemap.xml', 'missing xhtml namespace');
    }
    const blocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
    if (blocks.length !== 2) {
      sitemapFailed = true;
      fail('sitemap.xml', `expected 2 <url> entries, got ${blocks.length}`);
    }
    for (const loc of [ID_URL, EN_URL]) {
      const block = blocks.find((entry) => entry.includes(`<loc>${loc}</loc>`));
      if (!block) {
        sitemapFailed = true;
        fail('sitemap.xml', `missing <loc>${loc}</loc>`);
        continue;
      }
      if ((block.match(/<loc>/g) ?? []).length !== 1) {
        sitemapFailed = true;
        fail('sitemap.xml', `expected one <loc> in entry ${loc}`);
      }
      for (const [lang, href] of Object.entries(EXPECTED_ALTERNATES)) {
        const expectedLink = `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`;
        if (!block.includes(expectedLink)) {
          sitemapFailed = true;
          fail('sitemap.xml', `${loc} missing alternate ${lang} -> ${href}`);
        }
      }
    }
    if (`${sitemap}\n`.includes(`${siteUrl}//`)) {
      sitemapFailed = true;
      fail('sitemap.xml', 'double slash in sitemap URL');
    }
    if (!sitemapFailed) {
      ok('sitemap.xml', `2 URLs with reciprocal id/en/x-default alternates under ${siteUrl}`);
    }
  }
} catch (error) {
  fail('sitemap.xml', error.message);
}

const nojekyll = join(distDir, '.nojekyll');
if (!existsSync(nojekyll) || !statSync(nojekyll).isFile()) {
  fail('.nojekyll', 'dist/.nojekyll is missing');
} else {
  ok('.nojekyll', 'present in dist/');
}

/* ---------- 4. Unused images cleanup + source image refs ---------- */
const deletedImages = [
  'bacio rbc bg.jpg',
  'bacio rbc.jpg',
  'bg.jpg',
  'close.png',
  'img1.jpg',
  'menu.png',
];
let deletedFailed = false;
for (const name of deletedImages) {
  const inPublic = existsSync(resolve(root, 'public', 'images', name));
  const inDist = existsSync(resolve(distDir, 'images', name));
  if (inPublic || inDist) {
    deletedFailed = true;
    fail('deleted images', `${name} still present${inPublic ? ' in public/images' : ''}${inDist ? ' in dist/images' : ''}`);
  }
}
if (!deletedFailed) {
  ok('deleted images', `${deletedImages.length}/${deletedImages.length} approved files absent from public/images and dist/images`);
}

const sourceImageRefs = new Set();
for (const file of walkFiles(resolve(root, 'src'))) {
  if (!/\.(ts|tsx|css)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/['"`](images\/[^'"`\s]+)['"`]/g)) {
    sourceImageRefs.add(match[1]);
  }
  for (const match of text.matchAll(/url\(\s*['"]?(images\/[^'")]+)['"]?\s*\)/g)) {
    sourceImageRefs.add(match[1]);
  }
}
let imageRefFailed = false;
for (const ref of [...sourceImageRefs].sort()) {
  const publicFile = resolve(root, 'public', ...ref.split('/'));
  const distFile = resolve(distDir, ...ref.split('/'));
  if (!existsSync(publicFile) || !statSync(publicFile).isFile()) {
    imageRefFailed = true;
    fail('source image refs', `src references missing public/${ref}`);
  }
  if (!existsSync(distFile) || !statSync(distFile).isFile()) {
    imageRefFailed = true;
    fail('source image refs', `src references missing dist/${ref}`);
  }
}
if (!imageRefFailed) {
  if (sourceImageRefs.size === 0) {
    fail('source image refs', 'no images/... references found in src/');
  } else {
    ok('source image refs', `${sourceImageRefs.size} unique image path(s) valid in public/ and dist/`);
  }
}

const publicImagesDir = join(root, 'public', 'images');
const distImagesDir = join(distDir, 'images');
const publicImages = existsSync(publicImagesDir)
  ? readdirSync(publicImagesDir).filter((name) => statSync(join(publicImagesDir, name)).isFile()).sort()
  : [];
const distImages = existsSync(distImagesDir)
  ? readdirSync(distImagesDir).filter((name) => statSync(join(distImagesDir, name)).isFile()).sort()
  : [];
if (publicImages.join('|') !== distImages.join('|')) {
  fail(
    'dist images mirror',
    `public/images (${publicImages.length}) and dist/images (${distImages.length}) differ`
  );
} else if (distImages.length === 0) {
  fail('dist images mirror', 'no images found in public/images');
} else {
  const totalBytes = distImages.reduce((sum, name) => sum + statSync(join(distImagesDir, name)).size, 0);
  ok('dist images mirror', `${distImages.length} files, ${totalBytes} bytes (${(totalBytes / 1024 / 1024).toFixed(2)} MB), matches public/images`);
}

/* ---------- 5. README scripts vs package.json ---------- */
const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const scripts = Object.keys(packageJson.scripts ?? {});
const readme = readFileSync(resolve(root, 'README.md'), 'utf8');
const mentionedScripts = new Set(
  [...readme.matchAll(/npm run ([a-zA-Z0-9:_-]+)/g)].map((match) => match[1])
);
const unknownInReadme = [...mentionedScripts].filter((name) => !scripts.includes(name));
const missingFromReadme = scripts.filter((name) => !mentionedScripts.has(name));
if (unknownInReadme.length > 0) {
  fail('README scripts', `README mentions missing package script(s): ${unknownInReadme.join(', ')}`);
} else if (missingFromReadme.length > 0) {
  fail('README scripts', `package script(s) not documented with "npm run": ${missingFromReadme.join(', ')}`);
} else {
  ok('README scripts', `${scripts.length}/${scripts.length} package scripts exist and are documented`);
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log(`\nAll phase 3 checks passed for ${siteUrl} (base ${base}).`);
