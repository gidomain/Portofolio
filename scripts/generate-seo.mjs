import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = resolve(ROOT, 'dist');

export const DEFAULT_SITE_URL = 'https://gidomain.github.io/Portofolio';

const OG_IMAGE = {
  path: 'images/bacio.webp',
  type: 'image/webp',
  width: 1024,
  height: 1536,
};

const CONTACT = {
  email: 'anugrahmramadhan@gmail.com',
  whatsappUrl: 'https://wa.me/6281394905300',
  whatsappLabel: '+62 813-9490-5300',
  instagram: 'https://instagram.com/nugist',
};

export const PAGES = {
  id: {
    lang: 'id',
    file: 'index.html',
    path: '/',
    title: 'Anugrah Muhammad Ramadhan — Implementator SIMRS di Bogor',
    description:
      'Portofolio Anugrah Muhammad Ramadhan, implementator SIMRS di Bogor. Saya menangani implementasi sistem IT rumah sakit, dukungan teknis, dan pengembangan web.',
    locale: 'id_ID',
    alternateLocale: 'en_US',
    jobTitle: 'Implementator SIMRS & Support Developer',
    imageAlt: 'Potret Anugrah Muhammad Ramadhan',
    noscriptText:
      'Portofolio Anugrah Muhammad Ramadhan — implementator SIMRS di Bogor. Saya menangani implementasi sistem IT rumah sakit, dukungan teknis, dan pengembangan web.',
    switchPath: '/en/',
    switchLabel: 'English version',
  },
  en: {
    lang: 'en',
    file: 'en/index.html',
    path: '/en/',
    title: 'Anugrah Muhammad Ramadhan — SIMRS Implementer in Bogor',
    description:
      'Portfolio of Anugrah Muhammad Ramadhan, SIMRS implementer in Bogor, Indonesia. I handle hospital IT implementation, technical support, and web development.',
    locale: 'en_US',
    alternateLocale: 'id_ID',
    jobTitle: 'SIMRS Implementer & Support Developer',
    imageAlt: 'Portrait of Anugrah Muhammad Ramadhan',
    noscriptText:
      'Portfolio of Anugrah Muhammad Ramadhan — SIMRS implementer in Bogor, Indonesia. I handle hospital IT implementation, technical support, and web development.',
    switchPath: '/',
    switchLabel: 'Bahasa Indonesia',
  },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeXml(value) {
  return escapeHtml(value);
}

function asHttpsUrl(raw) {
  const value = (raw ?? '').trim();
  if (!value) return '';
  return `https://${value.replace(/^https?:\/\//i, '')}`;
}

/** Resolve site URL: explicit Vite env, then Vercel hostnames, then GH Pages. */
export function resolveSiteUrlEnv(env = process.env) {
  const explicit = (env.VITE_SITE_URL ?? '').trim();
  if (explicit) return explicit;
  const production = asHttpsUrl(env.VERCEL_PROJECT_PRODUCTION_URL);
  if (production) return production;
  const deployment = asHttpsUrl(env.VERCEL_URL);
  if (deployment) return deployment;
  return DEFAULT_SITE_URL;
}

/** Normalize site URL to origin + path with no trailing slash. */
export function normalizeSiteUrl(raw) {
  const value = (raw ?? '').trim() || resolveSiteUrlEnv();
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`VITE_SITE_URL must be an absolute URL, got "${value}"`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`VITE_SITE_URL must use http or https, got "${parsed.protocol}"`);
  }
  if (parsed.username || parsed.password) {
    throw new Error('VITE_SITE_URL must not include credentials');
  }
  if (parsed.search || parsed.hash) {
    throw new Error('VITE_SITE_URL must not include a query string or hash');
  }
  const pathname = parsed.pathname.replace(/\/+$/, '');
  return `${parsed.origin}${pathname === '/' ? '' : pathname}`;
}

function buildPersonJsonLd(page, siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Anugrah Muhammad Ramadhan',
    url: `${siteUrl}/`,
    image: `${siteUrl}/${OG_IMAGE.path}`,
    jobTitle: page.jobTitle,
    email: `mailto:${CONTACT.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bogor',
      addressCountry: 'ID',
    },
    sameAs: [CONTACT.instagram],
  };
}

function buildHeadBlock(page, siteUrl) {
  const idUrl = `${siteUrl}${PAGES.id.path}`;
  const enUrl = `${siteUrl}${PAGES.en.path}`;
  const canonical = `${siteUrl}${page.path}`;
  const imageUrl = `${siteUrl}/${OG_IMAGE.path}`;
  const jsonLd = JSON.stringify(buildPersonJsonLd(page, siteUrl))
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
  const meta = (attr, key, content) =>
    `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;

  return [
    '<!-- seo:start -->',
    meta('name', 'description', page.description),
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<link rel="alternate" hreflang="id" href="${escapeHtml(idUrl)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(idUrl)}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'Anugrah Muhammad Ramadhan'),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', canonical),
    meta('property', 'og:locale', page.locale),
    meta('property', 'og:locale:alternate', page.alternateLocale),
    meta('property', 'og:image', imageUrl),
    meta('property', 'og:image:type', OG_IMAGE.type),
    meta('property', 'og:image:width', String(OG_IMAGE.width)),
    meta('property', 'og:image:height', String(OG_IMAGE.height)),
    meta('property', 'og:image:alt', page.imageAlt),
    meta('name', 'twitter:card', 'summary'),
    meta('name', 'twitter:title', page.title),
    meta('name', 'twitter:description', page.description),
    meta('name', 'twitter:image', imageUrl),
    meta('name', 'twitter:image:alt', page.imageAlt),
    `<script type="application/ld+json">${jsonLd}</script>`,
    '<!-- seo:end -->',
  ].join('\n    ');
}

function buildNoscript(page, siteUrl) {
  const switchUrl = `${siteUrl}${page.switchPath}`;
  return [
    '<!-- seo-noscript:start -->',
    '<noscript>',
    `  <p>${escapeHtml(page.noscriptText)} Email: <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> · WhatsApp: <a href="${CONTACT.whatsappUrl}">${CONTACT.whatsappLabel}</a> · <a href="${escapeHtml(switchUrl)}">${escapeHtml(page.switchLabel)}</a></p>`,
    '</noscript>',
    '<!-- seo-noscript:end -->',
  ].join('\n    ');
}

export function applySeoToHtml(html, locale, siteUrl) {
  const page = PAGES[locale];
  if (!page) throw new Error(`Unknown locale "${locale}"`);

  let out = html
    .replace(/[ \t]*<!-- seo:start -->[\s\S]*?<!-- seo:end -->[ \t]*\r?\n?/g, '')
    .replace(
      /[ \t]*<!-- seo-noscript:start -->[\s\S]*?<!-- seo-noscript:end -->[ \t]*\r?\n?/g,
      ''
    );

  if (!/<\/head>/i.test(out) || !/<body[^>]*>/i.test(out)) {
    throw new Error(`HTML for ${page.file} is missing </head> or <body>`);
  }

  const titleTag = `<title>${escapeHtml(page.title)}</title>`;
  if (/<title>[\s\S]*?<\/title>/i.test(out)) {
    out = out.replace(/<title>[\s\S]*?<\/title>/i, () => titleTag);
  } else {
    out = out.replace(/<\/head>/i, () => `    ${titleTag}\n  </head>`);
  }

  out = out.replace(/<\/head>/i, () => `    ${buildHeadBlock(page, siteUrl)}\n  </head>`);
  out = out.replace(
    /<body([^>]*)>/i,
    (_, attrs) => `<body${attrs}>\n    ${buildNoscript(page, siteUrl)}`
  );
  return out;
}

export function buildRobots(siteUrl) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

export function buildSitemap(siteUrl) {
  const idUrl = `${siteUrl}${PAGES.id.path}`;
  const enUrl = `${siteUrl}${PAGES.en.path}`;
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="id" href="${escapeXml(idUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(idUrl)}" />`,
  ].join('\n');
  const entries = [PAGES.id, PAGES.en]
    .map((page) => {
      const loc = `${siteUrl}${page.path}`;
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${alternates}\n  </url>`;
    })
    .join('\n');
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    `${entries}\n</urlset>\n`
  );
}

export function generateSeo({ distDir = DIST_DIR, siteUrl = normalizeSiteUrl() } = {}) {
  const entries = Object.entries(PAGES);
  for (const [, page] of entries) {
    const target = resolve(distDir, page.file);
    if (!existsSync(target)) {
      throw new Error(`Missing ${page.file} in ${distDir}; run "vite build" first.`);
    }
  }
  for (const [locale, page] of entries) {
    const target = resolve(distDir, page.file);
    const html = readFileSync(target, 'utf8');
    writeFileSync(target, applySeoToHtml(html, locale, siteUrl), 'utf8');
  }
  writeFileSync(resolve(distDir, 'robots.txt'), buildRobots(siteUrl), 'utf8');
  writeFileSync(resolve(distDir, 'sitemap.xml'), buildSitemap(siteUrl), 'utf8');
  writeFileSync(resolve(distDir, '.nojekyll'), '', 'utf8');
  return {
    siteUrl,
    pages: entries.map(([, page]) => page.file),
    files: ['robots.txt', 'sitemap.xml', '.nojekyll'],
  };
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]).toLowerCase() : '';
const modulePath = fileURLToPath(import.meta.url).toLowerCase();
if (invokedPath === modulePath) {
  try {
    const result = generateSeo();
    console.log(
      `SEO written for ${result.siteUrl}: ${[...result.pages, ...result.files].join(', ')}`
    );
  } catch (error) {
    console.error(`SEO generation failed: ${error.message}`);
    process.exit(1);
  }
}
