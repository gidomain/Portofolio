# Anugrah Muhammad Ramadhan — Portfolio

Static bilingual portfolio for Anugrah Muhammad Ramadhan, a SIMRS implementer based in Bogor, Indonesia. Two HTML entries (Indonesian at `/`, English at `/en/`) are built with React 19, Vite 8, and TypeScript.

The site includes a floating 3D capsule header with a radial orb menu, an octagon View Transition theme reveal, self-hosted fonts, an opt-in live-cursor layer (off by default), and build-time SEO metadata for both languages.

## Requirements

- Node.js 22.12 or newer (Vite 8 requires `^20.19.0 || >=22.12.0`)
- npm

## Quick start

```bash
npm install
npm run dev
```

Vite serves the Indonesian entry at `/` and the English entry at `/en/`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server for both HTML entries. |
| `npm run build` | Type-check, bundle both entries into `dist/`, then generate per-page SEO metadata, `robots.txt`, `sitemap.xml`, and `.nojekyll`. |
| `npm run preview` | Serve the built `dist/` locally. |
| `npm run typecheck` | Run `tsc --noEmit`. |
| `npm run check:phase1` | Check dictionary parity, asset URL resolution, WCAG AA contrast tokens, and anti-FOUC script parity from source files. |
| `npm run check:phase2` | Check octagon geometry, radial orb layout bounds, orphan-free `src/`, the `innerHTML` guard, presence default off, and theme transition CSS. |
| `npm run check:phase3` | Check the current `dist/` build: bilingual SEO tags, JSON-LD, local URLs, `robots.txt`, `sitemap.xml`, `.nojekyll`, image references/cleanup, and README script names. Run after `npm run build` with the same `VITE_SITE_URL` and `VITE_BASE_PATH`. |

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_BASE_PATH` | `/` | Public base path for built assets. Use `/Portofolio/` for the GitHub Pages project site and `/` for a root or custom domain. |
| `VITE_SITE_URL` | `https://gidomain.github.io/Portofolio` | Absolute public URL (origin plus optional path) used for canonical links, hreflang, Open Graph, Twitter cards, JSON-LD, `robots.txt`, and `sitemap.xml`. Trailing slashes are stripped; query strings, hashes, and credentials are rejected. |

### GitHub Pages build

Bash / CI:

```bash
VITE_BASE_PATH=/Portofolio/ VITE_SITE_URL=https://gidomain.github.io/Portofolio npm run build
VITE_BASE_PATH=/Portofolio/ VITE_SITE_URL=https://gidomain.github.io/Portofolio npm run check:phase3
```

PowerShell:

```powershell
$env:VITE_BASE_PATH = '/Portofolio/'
$env:VITE_SITE_URL = 'https://gidomain.github.io/Portofolio'
npm run build
npm run check:phase3
```

### Root domain or custom host build

```bash
VITE_BASE_PATH=/ VITE_SITE_URL=https://example.com npm run build
VITE_BASE_PATH=/ VITE_SITE_URL=https://example.com npm run check:phase3
```

## Build output

```text
dist/
  index.html        Indonesian entry with generated SEO metadata + noscript fallback
  en/index.html     English entry with generated SEO metadata + noscript fallback
  robots.txt
  sitemap.xml
  .nojekyll
  favicon.svg
  images/
  assets/
```

`dist/` is generated and git-ignored. Source `index.html` and `en/index.html` keep the shared inline anti-FOUC theme script; SEO tags are injected into `dist/` at build time by `scripts/generate-seo.mjs`. Do not edit files in `dist/` by hand.

## Project structure

```text
.
├─ index.html                  Indonesian HTML entry
├─ en/index.html               English HTML entry
├─ public/
│  ├─ favicon.svg
│  └─ images/                  bacio.png, bacio.webp, work1.jpg-work6.jpg
├─ scripts/
│  ├─ generate-seo.mjs         Build-time metadata, robots.txt, sitemap.xml, .nojekyll
│  ├─ check-phase1.mjs
│  ├─ check-phase2.mjs
│  └─ check-phase3.mjs
├─ src/
│  ├─ assets/fonts/            Self-hosted WOFF2 files
│  ├─ components/              Header, hero, sections, icons, radial layout helper
│  ├─ config/                  Site base URL config
│  ├─ data/                    Site links, images, crew data
│  ├─ hooks/                   Presence, scroll reveal, media flags, hero motion
│  ├─ i18n/                    Indonesian/English dictionaries and types
│  ├─ lib/                     Asset/path helpers, shared scroll dispatcher
│  ├─ motion/                  Octagon reveal, presence engine, scroll scrub
│  ├─ styles/                  Tokens, base, header, hero presence, sections
│  ├─ theme/                   Theme provider and octagon-reveal integration
│  ├─ App.tsx
│  └─ main.tsx
├─ .github/workflows/deploy.yml
├─ package.json
└─ vite.config.ts
```

## Deployment

`.github/workflows/deploy.yml` deploys the built site to GitHub Pages with the official Actions (`actions/checkout`, `actions/setup-node`, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`).

- **Triggers:** pushes to `main` and manual `workflow_dispatch`. Feature branches such as `feat/portfolio-v3` do not deploy automatically; run the workflow manually if you need a preview from a branch.
- **Permissions:** `contents: read`, `pages: write`, `id-token: write`.
- **Checks before upload:** `npm ci`, `npm run typecheck`, `npm run check:phase1`, `npm run check:phase2`, `npm run build`, and `npm run check:phase3`.
- **Build environment:** `VITE_BASE_PATH=/Portofolio/` and `VITE_SITE_URL=https://gidomain.github.io/Portofolio`.
- **Repository setting:** Settings → Pages → Build and deployment → Source must be set to **GitHub Actions**.

For a custom domain or root-host deployment, change both the environment values in the workflow (or your host) and the `VITE_SITE_URL` default expectations in `scripts/generate-seo.mjs` / README examples.

## Implementation notes

- **Static MPA:** the language switch uses `localePageHref` and preserves the current `location.hash`; there is no client-side router dependency.
- **Themes and motion:** dark/light tokens are tuned for WCAG AA contrast; the octagon View Transition reveal runs where supported and falls back to an instant theme swap for reduced motion or unsupported browsers. Live cursors are off by default (`CREW_DEFAULT_ON = false`).
- **Navigation:** the radial orb uses a deterministic layout helper with clamped viewport margins (`>=16px`) and `>=44px` targets, and falls back to a vertical stack on narrow screens.
- **SEO facts:** metadata and JSON-LD use only verified site/CV facts: name, role, Bogor location, email, and the existing Instagram profile. No additional social profiles, certificates, or metrics are invented.
- **Images:** six unreferenced legacy images were removed from `public/images/`. `bacio.png`, `bacio.webp`, and `work1.jpg`-`work6.jpg` remain referenced. Some work images are byte-identical pairs (`work1`/`work5`, `work2`/`work6`, `work3`/`work4`); deduplicating them and compressing `bacio.png` (about 2.4 MB) can be handled as a separate asset pass if needed.
- **Contributing checks:** keep `src/i18n/id.ts` and `src/i18n/en.ts` keys/placeholders in sync, keep the inline theme script identical in `index.html` and `en/index.html`, and rebuild before running `npm run check:phase3`.
