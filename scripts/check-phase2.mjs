import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, dirname, relative, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  THEME_REVEAL_BASE_SIZE,
  THEME_REVEAL_CURVE,
  THEME_REVEAL_EASING,
  THEME_REVEAL_ENTER_LAYER_MS,
  THEME_REVEAL_ENTER_MS,
  THEME_REVEAL_ENTER_STAGGER_MS,
  THEME_REVEAL_EXIT_LAYER_MS,
  THEME_REVEAL_EXIT_STAGGER_MS,
  THEME_REVEAL_EXIT_START_MS,
  THEME_REVEAL_LAYERS,
  THEME_REVEAL_LAYER_COUNT,
  THEME_REVEAL_MIN_SCALE,
  THEME_REVEAL_POLYGON_POINTS,
  THEME_REVEAL_ROTATION_DEG,
  THEME_REVEAL_ROTATION_RAD,
  THEME_REVEAL_SAFETY_SCALE,
  THEME_REVEAL_SWAP_MS,
  THEME_REVEAL_TO_DARK_MS,
  THEME_REVEAL_TO_LIGHT_MS,
  THEME_REVEAL_TOTAL_MS,
  THEME_REVEAL_VERTEX_COUNT,
  buildThemeRevealSpec,
  isThemeTransitionActive,
  projectHexagonPolygon,
  revealRadius,
  subscribeThemeTransition,
} from '../src/motion/themeReveal.ts';
import {
  acquireTransition,
  getTransitionOwner,
  isTransitionActive,
  subscribeTransition,
} from '../src/motion/transitionLock.ts';
import {
  RADIAL_MIN_TARGET,
  RADIAL_SAFE_MARGIN,
  computeRadialLayout,
} from '../src/components/nav/radialLayout.ts';
import { CREW_DEFAULT_ON } from '../src/data/crew.ts';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const failures = [];
const ok = (label, detail = '') => console.log(`PASS ${label}${detail ? ` - ${detail}` : ''}`);
const fail = (label, detail) => {
  failures.push(`${label}: ${detail}`);
  console.log(`FAIL ${label} - ${detail}`);
};

/* ---------- 1. GPU compositor 3-layer SVG liquid hexagon geometry & pub/sub ---------- */
const viewports = [
  { origin: { x: 640, y: 360 }, viewport: { width: 1280, height: 720 } },
  { origin: { x: 120, y: 80 }, viewport: { width: 1280, height: 720 } },
  { origin: { x: 0, y: 0 }, viewport: { width: 1440, height: 900 } },
  { origin: { x: 1440, y: 900 }, viewport: { width: 1440, height: 900 } },
  { origin: { x: 320, y: 568 }, viewport: { width: 320, height: 568 } },
  { origin: { x: 260, y: 44 }, viewport: { width: 390, height: 844 } },
  { origin: { x: 2420, y: 48 }, viewport: { width: 2560, height: 1440 } },
];
const HEX_APOTHEM = Math.cos(Math.PI / 6);
const expectedCurve = [0.76, 0, 0.24, 1];
const expectedEasing = 'cubic-bezier(0.76, 0, 0.24, 1)';
const expectedLayers = [
  {
    id: 'hexa-back',
    token: '--accent-surface',
    cssVar: '--hexa-back',
    zIndex: 1,
    enterDelay: 0,
    exitDelay: 110,
  },
  {
    id: 'hexa-mid',
    token: '--accent-2-surface',
    cssVar: '--hexa-mid',
    zIndex: 2,
    enterDelay: 60,
    exitDelay: 55,
  },
  {
    id: 'hexa-front',
    token: '--bg-ink',
    cssVar: '--hexa-front',
    zIndex: 3,
    enterDelay: 120,
    exitDelay: 0,
  },
];

function parseSvgPoints(value) {
  const parts = value.trim().split(/\s+/);
  const points = [];
  for (const part of parts) {
    const match = /^(-?[\d.]+),(-?[\d.]+)$/.exec(part);
    if (!match) return null;
    points.push({ x: Number(match[1]), y: Number(match[2]) });
  }
  return points;
}

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersects =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function pointToSegmentDistance(point, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return Math.hypot(point.x - a.x, point.y - a.y);
  let t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  const px = a.x + t * dx;
  const py = a.y + t * dy;
  return Math.hypot(point.x - px, point.y - py);
}

function minPolygonEdgeDistance(point, polygon) {
  let min = Infinity;
  for (let i = 0; i < polygon.length; i += 1) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    min = Math.min(min, pointToSegmentDistance(point, a, b));
  }
  return min;
}

let revealFailed = false;
if (
  THEME_REVEAL_TOTAL_MS < 820 ||
  THEME_REVEAL_TOTAL_MS > 940 ||
  THEME_REVEAL_TO_LIGHT_MS !== THEME_REVEAL_TOTAL_MS ||
  THEME_REVEAL_TO_DARK_MS !== THEME_REVEAL_TOTAL_MS
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `total duration expected inside 820-940ms, got light=${THEME_REVEAL_TO_LIGHT_MS} dark=${THEME_REVEAL_TO_DARK_MS}`
  );
}
if (
  !(THEME_REVEAL_ENTER_MS < THEME_REVEAL_SWAP_MS && THEME_REVEAL_SWAP_MS < THEME_REVEAL_EXIT_START_MS)
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `swap must occur strictly between full cover (${THEME_REVEAL_ENTER_MS}ms) and exit (${THEME_REVEAL_EXIT_START_MS}ms), got ${THEME_REVEAL_SWAP_MS}ms`
  );
}
if (
  THEME_REVEAL_BASE_SIZE !== 512 ||
  THEME_REVEAL_MIN_SCALE <= 0 ||
  THEME_REVEAL_MIN_SCALE >= 0.01
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `base size (${THEME_REVEAL_BASE_SIZE}) expected 512 or min scale (${THEME_REVEAL_MIN_SCALE}) out of range`
  );
}
if (Math.abs(THEME_REVEAL_SAFETY_SCALE - 1.08) > 1e-9) {
  revealFailed = true;
  fail('theme reveal', `THEME_REVEAL_SAFETY_SCALE expected 1.08, got ${THEME_REVEAL_SAFETY_SCALE}`);
}
if (
  THEME_REVEAL_VERTEX_COUNT !== 24 ||
  THEME_REVEAL_LAYER_COUNT !== 3 ||
  THEME_REVEAL_ROTATION_DEG !== 24 ||
  THEME_REVEAL_ENTER_LAYER_MS !== 360 ||
  THEME_REVEAL_ENTER_STAGGER_MS !== 60 ||
  THEME_REVEAL_EXIT_LAYER_MS !== 300 ||
  THEME_REVEAL_EXIT_STAGGER_MS !== 55 ||
  THEME_REVEAL_EASING !== expectedEasing ||
  !Array.isArray(THEME_REVEAL_CURVE) ||
  THEME_REVEAL_CURVE.some((v, i) => v !== expectedCurve[i])
) {
  revealFailed = true;
  fail('theme reveal', 'layer timing/geometry constants mismatch');
}
if (
  THEME_REVEAL_LAYERS.length !== 3 ||
  THEME_REVEAL_LAYERS.some(
    (layer, index) =>
      layer.id !== expectedLayers[index].id ||
      layer.token !== expectedLayers[index].token ||
      layer.cssVar !== expectedLayers[index].cssVar ||
      layer.zIndex !== expectedLayers[index].zIndex ||
      layer.enterDelay !== expectedLayers[index].enterDelay ||
      layer.exitDelay !== expectedLayers[index].exitDelay
  )
) {
  revealFailed = true;
  fail('theme reveal', `layer stack mismatch: ${JSON.stringify(THEME_REVEAL_LAYERS)}`);
}

const staticHex = parseSvgPoints(THEME_REVEAL_POLYGON_POINTS);
if (
  !staticHex ||
  staticHex.length !== 24 ||
  staticHex.some(
    (pt) => !Number.isFinite(pt.x) || !Number.isFinite(pt.y) || pt.x < 0 || pt.x > 100 || pt.y < 0 || pt.y > 100
  )
) {
  revealFailed = true;
  fail('theme reveal', 'THEME_REVEAL_POLYGON_POINTS must be a static 24-vertex SVG polygon inside [0, 100]');
}

const transformRe = /^translate3d\(0, 0, 0\) scale\([\d.]+\) rotate\(-?[\d.]+deg\)$/;

for (const { origin, viewport } of viewports) {
  const farthest = Math.hypot(
    Math.max(origin.x, viewport.width - origin.x),
    Math.max(origin.y, viewport.height - origin.y)
  );
  const radius = revealRadius(origin, viewport);
  const expectedRadius = (farthest / HEX_APOTHEM) * 1.08;
  if (Math.abs(radius - expectedRadius) > 1e-9) {
    revealFailed = true;
    fail(
      'theme reveal',
      `radius ${radius} is not (farthest ${farthest} / cos30) * 1.08 = ${expectedRadius}`
    );
  }

  const corners = [
    [0, 0],
    [viewport.width, 0],
    [0, viewport.height],
    [viewport.width, viewport.height],
  ];

  for (const direction of ['to-light', 'to-dark']) {
    const spec = buildThemeRevealSpec(origin, viewport, direction);
    const expectedSign = direction === 'to-light' ? 1 : -1;
    const expectedScale = (radius * 2) / THEME_REVEAL_BASE_SIZE;

    if (
      spec.duration !== THEME_REVEAL_TOTAL_MS ||
      spec.easing !== expectedEasing ||
      spec.polygonPoints !== THEME_REVEAL_POLYGON_POINTS ||
      Math.abs(spec.targetScale - expectedScale) > 1e-9 ||
      spec.enterRotationDeg !== expectedSign * 24 ||
      spec.exitRotationDeg !== expectedSign * 48 ||
      spec.layers.length !== 3
    ) {
      revealFailed = true;
      fail('theme reveal', `${direction} spec contract mismatch at ${viewport.width}x${viewport.height}`);
      continue;
    }

    const enterMax = Math.max(...spec.layers.map((l) => l.enter.delay + l.enter.duration));
    const exitMax =
      spec.exitStartMs + Math.max(...spec.layers.map((l) => l.exit.delay + l.exit.duration));
    if (enterMax !== THEME_REVEAL_ENTER_MS || exitMax !== spec.duration) {
      revealFailed = true;
      fail('theme reveal', `${direction} phase timings mismatch: enterMax=${enterMax} exitMax=${exitMax}`);
    }

    for (const layer of spec.layers) {
      if (
        !transformRe.test(layer.enter.fromTransform) ||
        !transformRe.test(layer.enter.toTransform) ||
        !transformRe.test(layer.exit.fromTransform) ||
        !transformRe.test(layer.exit.toTransform) ||
        layer.enter.toTransform !== layer.exit.fromTransform
      ) {
        revealFailed = true;
        fail('theme reveal', `${direction} ${layer.id} transforms must be continuous GPU translate3d+scale+rotate`);
      }
    }

    const coveredPoly = projectHexagonPolygon(
      origin,
      (spec.baseSize / 2) * spec.targetScale,
      expectedSign * THEME_REVEAL_ROTATION_RAD
    );
    const apothem = minPolygonEdgeDistance(origin, coveredPoly);
    const expectedApothem = farthest * 1.08;
    if (Math.abs(apothem - expectedApothem) > 0.12) {
      revealFailed = true;
      fail(
        'theme reveal',
        `${direction} apothem ${apothem.toFixed(3)} does not match farthest*1.08 ${expectedApothem.toFixed(3)}`
      );
    }
    for (const [cx, cy] of corners) {
      const corner = { x: cx, y: cy };
      const inside = pointInPolygon(corner, coveredPoly);
      const margin = minPolygonEdgeDistance(corner, coveredPoly);
      if (!inside || !(margin > 0.05 * farthest)) {
        revealFailed = true;
        fail(
          'theme reveal',
          `${direction} fails to enclose corner (${cx}, ${cy}) at ${viewport.width}x${viewport.height} (margin ${margin.toFixed(2)}px)`
        );
      }
    }
  }
}

/* Shared transition lock + pub/sub contract (same-owner replace, other-owner block, idempotent release). */
const observedStates = [];
const observedLockEvents = [];
const unsubTransition = subscribeTransition((active) => observedLockEvents.push(active));
const unsub = subscribeThemeTransition((active) => observedStates.push(active));

const releaseCurtain = acquireTransition('curtain');
const themeWhileCurtain = acquireTransition('theme');
const curtainHeld = isTransitionActive() && getTransitionOwner() === 'curtain';
if (!releaseCurtain || themeWhileCurtain !== null || !curtainHeld) {
  revealFailed = true;
  fail('transition lock', 'curtain lock must block theme lock acquisition');
}
if (releaseCurtain) releaseCurtain();

const releaseTheme1 = acquireTransition('theme');
const releaseTheme2 = acquireTransition('theme');
if (!releaseTheme1 || !releaseTheme2) {
  revealFailed = true;
  fail('transition lock', 'same-owner theme lock must be replaceable');
} else {
  releaseTheme1();
  if (!isThemeTransitionActive() || getTransitionOwner() !== 'theme') {
    revealFailed = true;
    fail('transition lock', 'stale theme release must not unlock newer generation');
  }
  releaseTheme2();
  releaseTheme2();
  if (isThemeTransitionActive() || getTransitionOwner() !== null) {
    revealFailed = true;
    fail('transition lock', 'latest theme release must unlock and stay idempotent');
  }
}

const activeAfter = isThemeTransitionActive();
unsub();
unsubTransition();
const themeWhileFree = acquireTransition('theme');
if (themeWhileFree) themeWhileFree();

if (
  activeAfter ||
  observedStates.length !== 4 ||
  JSON.stringify(observedStates) !== JSON.stringify([true, false, true, false]) ||
  JSON.stringify(observedLockEvents) !== JSON.stringify([true, false, true, false]) ||
  isTransitionActive()
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `pause pub/sub failed: states=${JSON.stringify(observedStates)} lock=${JSON.stringify(observedLockEvents)}`
  );
}

if (!revealFailed) {
  ok(
    'theme reveal',
    `GPU compositor 3-layer inline-SVG liquid hexagon (${THEME_REVEAL_TOTAL_MS}ms: enter ${THEME_REVEAL_ENTER_MS}ms [0/60/120ms] -> silent swap ${THEME_REVEAL_SWAP_MS}ms -> exit ${THEME_REVEAL_EXIT_START_MS}-${THEME_REVEAL_TOTAL_MS}ms [0/55/110ms]; 512px vector base, 0 clip-path, ${THEME_REVEAL_EASING}, 4-corner cover up to 2560x1440, +/-24deg twist + shared lock/rAF pause)`
  );
}

/* ---------- 2. Radial orb layout helpers ---------- */
function headerCase(width, height, compact) {
  const gutter = compact ? 12 : Math.min(64, Math.max(20, width * 0.034));
  const headerPad = compact ? 12 : 14;
  const capsuleWidth = Math.min(width - gutter * 2, 1280);
  const capsuleLeft = (width - capsuleWidth) / 2;
  const surfaceRightPad = compact ? 8 : 10;
  const trigger = {
    left: capsuleLeft + capsuleWidth - surfaceRightPad - 44,
    top: headerPad + (compact ? 6 : 8) + 4,
    width: 44,
    height: 44,
  };
  const navWidth = compact ? 76 : 104;
  const nodes = [];
  for (let index = 0; index < 7; index += 1) {
    nodes.push({ id: `nav-${index}`, width: navWidth, height: 44 });
  }
  if (compact) {
    nodes.push(
      { id: 'orb-theme', width: 44, height: 44 },
      { id: 'orb-lang-id', width: 44, height: 44 },
      { id: 'orb-lang-en', width: 44, height: 44 }
    );
  }
  return { viewportWidth: width, viewportHeight: height, trigger, nodes };
}
const EPS = 0.01;
function rectOverlap(a, b) {
  return (
    a.left < b.left + b.width - EPS &&
    a.left + a.width > b.left + EPS &&
    a.top < b.top + b.height - EPS &&
    a.top + a.height > b.top + EPS
  );
}

let radialFailed = false;
let minMargin = Infinity;
let minTarget = Infinity;
const layoutSummary = [];
const layoutCases = [
  [320, 640, true],
  [390, 844, true],
  [768, 800, true],
  [1440, 900, false],
];
for (const [width, height, compact] of layoutCases) {
  const input = headerCase(width, height, compact);
  const result = computeRadialLayout(input);
  const repeat = computeRadialLayout(input);
  if (JSON.stringify(result) !== JSON.stringify(repeat)) {
    radialFailed = true;
    fail('radial layout', `${width}px layout is not deterministic`);
  }
  if (result.nodes.length !== input.nodes.length) {
    radialFailed = true;
    fail('radial layout', `${width}px placed ${result.nodes.length}/${input.nodes.length} nodes`);
  }
  if (width === 1440 && result.mode !== 'radial') {
    radialFailed = true;
    fail('radial layout', 'desktop 1440px should use the radial arc');
  }
  for (const node of result.nodes) {
    const edgeMargin = Math.min(
      node.left,
      node.top,
      width - (node.left + node.width),
      height - (node.top + node.height)
    );
    const localMinMargin = edgeMargin - RADIAL_SAFE_MARGIN;
    minMargin = Math.min(minMargin, edgeMargin);
    if (localMinMargin < -EPS) {
      radialFailed = true;
      fail('radial layout', `${width}px node ${node.id} violates ${RADIAL_SAFE_MARGIN}px viewport margin`);
    }
    if (node.width < RADIAL_MIN_TARGET - EPS || node.height < RADIAL_MIN_TARGET - EPS) {
      radialFailed = true;
      fail('radial layout', `${width}px node ${node.id} is smaller than ${RADIAL_MIN_TARGET}px`);
    }
    minTarget = Math.min(minTarget, node.width, node.height);
    if (rectOverlap(node, input.trigger)) {
      radialFailed = true;
      fail('radial layout', `${width}px node ${node.id} overlaps the orb trigger`);
    }
    for (const other of result.nodes) {
      if (other.id !== node.id && rectOverlap(node, other)) {
        radialFailed = true;
        fail('radial layout', `${width}px nodes ${node.id} and ${other.id} overlap`);
      }
    }
  }
  layoutSummary.push(`${width}px=${result.mode}`);
}
if (!radialFailed) {
  ok(
    'radial layout',
    `${layoutSummary.join(', ')}; min edge margin ${minMargin.toFixed(1)}px (>= ${RADIAL_SAFE_MARGIN}px), min target ${minTarget}px (>= ${RADIAL_MIN_TARGET}px), no overlaps`
  );
}

/* ---------- 3. Source graph: no orphan files in src/ ---------- */
const srcRoot = join(root, 'src');
const srcFiles = [];
function walk(dir, out) {
  for (const entry of readdirSync(dir)) {
    const file = join(dir, entry);
    if (statSync(file).isDirectory()) walk(file, out);
    else out.push(relative(root, file).replaceAll('\\', '/'));
  }
}
walk(srcRoot, srcFiles);
const fileSet = new Set(srcFiles);
const seen = new Set();
const queue = ['src/main.tsx'];
const importRe = /(?:import|export)\s+(?:[^'"]*?from\s+)?['"]([^'"]+)['"]/g;
while (queue.length > 0) {
  const file = queue.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  const text = readFileSync(join(root, file), 'utf8');
  if (file.endsWith('.css')) {
    for (const match of text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
      const target = normalize(join(dirname(file), match[1])).replaceAll('\\', '/');
      if (fileSet.has(target) && !seen.has(target)) queue.push(target);
    }
    continue;
  }
  for (const match of text.matchAll(importRe)) {
    const spec = match[1];
    if (!spec.startsWith('.')) continue;
    const base = normalize(join(dirname(file), spec)).replaceAll('\\', '/');
    const candidates = [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      `${base}.css`,
      `${base}.woff2`,
      `${base}/index.ts`,
      `${base}/index.tsx`,
    ];
    const hit = candidates.find((candidate) => fileSet.has(candidate));
    if (hit && !seen.has(hit)) queue.push(hit);
  }
}
const orphans = srcFiles.filter((file) => !seen.has(file));
if (orphans.length > 0) {
  fail('source graph', `orphan files: ${orphans.join(', ')}`);
} else {
  ok('source graph', `${srcFiles.length}/${srcFiles.length} src files reachable from src/main.tsx`);
}

/* ---------- 4. No innerHTML in src/ ---------- */
const innerHtmlFiles = [];
for (const file of srcFiles) {
  if (/\binnerHTML\b/.test(readFileSync(join(root, file), 'utf8'))) innerHtmlFiles.push(file);
}
if (innerHtmlFiles.length > 0) {
  fail('innerHTML guard', `found in ${innerHtmlFiles.join(', ')}`);
} else {
  ok('innerHTML guard', `0 occurrences across ${srcFiles.length} files`);
}

/* ---------- 5. Crew presence default on ---------- */
if (CREW_DEFAULT_ON !== true) {
  fail('crew default', `CREW_DEFAULT_ON expected true, got ${String(CREW_DEFAULT_ON)}`);
} else {
  ok('crew default', 'CREW_DEFAULT_ON === true');
}

/* ---------- 6. GPU SVG Hexa CSS + non-universal guard + rAF pause coverage ---------- */
const baseCss = readFileSync(join(root, 'src/styles/base.css'), 'utf8');
const tokensCss = readFileSync(join(root, 'src/styles/tokens.css'), 'utf8');
const curtainCss = readFileSync(join(root, 'src/styles/curtain.css'), 'utf8');
const themeRevealSource = readFileSync(join(root, 'src/motion/themeReveal.ts'), 'utf8');
const transitionLockSource = readFileSync(join(root, 'src/motion/transitionLock.ts'), 'utf8');
const appSource = readFileSync(join(root, 'src/App.tsx'), 'utf8');
const baseNoSpace = baseCss.replace(/\s+/g, ' ');
const tokensNoSpace = tokensCss.replace(/\s+/g, ' ');
const hexaRuleBlocks = (
  baseCss.match(/[^{}]*\.theme-hexa[^{}]*\{[^}]*\}/g) ?? []
).join('\n');

const themeCssChecks = [
  [
    '.theme-hexa overlay fixed/inset/z2990/contain/isolate',
    /\.theme-hexa\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;[^}]*z-index:\s*2990;[^}]*pointer-events:\s*none;[^}]*contain:\s*strict;[^}]*isolation:\s*isolate;/s.test(
      baseCss
    ),
  ],
  [
    '.theme-hexa__layer GPU promotion (will-change: transform)',
    /\.theme-hexa__layer\s*\{[^}]*transform-origin:\s*50% 50%;[^}]*will-change:\s*transform;/s.test(
      baseCss
    ),
  ],
  [
    'back layer uses --accent-surface token via currentColor',
    /\.theme-hexa__layer--back\s*\{[^}]*z-index:\s*1;[^}]*color:\s*var\(--hexa-back,\s*var\(--accent-surface\)\);/s.test(
      baseCss
    ),
  ],
  [
    'mid layer uses --accent-2-surface token via currentColor',
    /\.theme-hexa__layer--mid\s*\{[^}]*z-index:\s*2;[^}]*color:\s*var\(--hexa-mid,\s*var\(--accent-2-surface\)\);/s.test(
      baseCss
    ),
  ],
  [
    'front layer uses --bg-ink token via currentColor',
    /\.theme-hexa__layer--front\s*\{[^}]*z-index:\s*3;[^}]*color:\s*var\(--hexa-front,\s*var\(--bg-ink\)\);/s.test(
      baseCss
    ),
  ],
  [
    'zero legacy ::view-transition rules left in base.css',
    !/::view-transition/.test(baseCss),
  ],
  [
    'hexa CSS has zero hardcoded colors, clip-path, shadows, or backdrop-filter',
    hexaRuleBlocks.length > 0 &&
      !/#[0-9a-fA-F]{3,8}\b/.test(hexaRuleBlocks) &&
      !/\b(?:rgb|rgba|hsl|hsla|oklch|color-mix)\s*\(/.test(hexaRuleBlocks) &&
      !/clip-path|box-shadow|text-shadow|backdrop-filter|\bfilter\s*:|content\s*:/.test(hexaRuleBlocks),
  ],
  [
    'hexa tokens mirror curtain.css back/mid/front surfaces',
    /\.page-curtain__layer--back\s*\{[^}]*background:\s*var\(--accent-surface\);/s.test(curtainCss) &&
      /\.page-curtain__layer--mid\s*\{[^}]*background:\s*var\(--accent-2-surface\);/s.test(curtainCss) &&
      /\.page-curtain__layer--front\s*\{[^}]*background-color:\s*var\(--bg-ink\);/s.test(curtainCss),
  ],
  [
    'non-universal html[data-vt-dir] transition guard in tokens.css (no universal * recalc)',
    /html\[data-vt-dir\]\s*\{\s*transition:\s*none\s*!important;\s*\}/.test(tokensNoSpace) &&
      !/html\[data-vt-dir\]\s+\*/.test(tokensCss),
  ],
  [
    'ambient CSS animations paused during html[data-vt-dir]',
    /html\[data-vt-dir\]\s+\.vh-crew__live[\s\S]*?animation-play-state:\s*paused;/.test(baseCss),
  ],
  [
    'reduced-motion hides .theme-hexa and resets transition-duration',
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\.theme-hexa\s*\{\s*display:\s*none;\s*\}[\s\S]*?transition-duration:\s*0\.001ms !important;/.test(
      baseNoSpace
    ),
  ],
  [
    'transitionLock has zero imports (no cross-owner dependency)',
    !/^\s*import\b/m.test(transitionLockSource),
  ],
  [
    'themeReveal is 100% GPU inline-SVG transform (0 startViewTransition, 0 clipPath, 0 hardcoded hex)',
    !/startViewTransition/.test(themeRevealSource) &&
      !/clipPath/.test(themeRevealSource) &&
      /createElementNS\(SVG_NS,\s*'svg'\)/.test(themeRevealSource) &&
      /createElementNS\(SVG_NS,\s*'polygon'\)/.test(themeRevealSource) &&
      /aria-hidden/.test(themeRevealSource) &&
      /\.theme-hexa/.test(themeRevealSource) &&
      !/#[0-9a-fA-F]{3,8}\b/.test(themeRevealSource),
  ],
  [
    'curtain retry reads latest window.location.hash and cleans subscription',
    /parseRoute\(window\.location\.hash\)/.test(appSource) &&
      /retryUnsub\?\.\(\)/.test(appSource) &&
      /retryUnsub\s*=\s*subscribeTransition\(/.test(appSource),
  ],
];
let themeCssFailed = false;
for (const [label, passed] of themeCssChecks) {
  if (!passed) {
    themeCssFailed = true;
    fail('theme transition css', `missing: ${label}`);
  }
}
if (!themeCssFailed) {
  ok(
    'theme transition css',
    'GPU inline-SVG .theme-hexa 3-layer stack, 0 startViewTransition/clipPath, non-universal html[data-vt-dir] guard, token parity with PageCurtain, ambient pause, curtain retry cleanup, and reduced-motion reset present'
  );
}

/* ---------- 7. rAF loops pause + clean up during transitions ---------- */
const rafPauseContracts = [
  ['src/motion/scrollScrub.ts', /unsubscribeTransition\(\);/],
  ['src/motion/presenceEngine.ts', /unsubscribeThemeTransition\(\);/],
  ['src/components/Marquee.tsx', /unsubscribeTheme\(\);/],
  ['src/motion/heroPortraitParallax.ts', /unsubscribeTheme\(\);/],
];
let rafPauseFailed = false;
for (const [file, cleanupPattern] of rafPauseContracts) {
  const source = readFileSync(join(root, file), 'utf8');
  const paused =
    /isThemeTransitionActive\(\)/.test(source) &&
    /subscribeThemeTransition\(/.test(source) &&
    cleanupPattern.test(source);
  if (!paused) {
    rafPauseFailed = true;
    fail(
      'raf pause',
      `${file} must read isThemeTransitionActive(), subscribeThemeTransition(), and unsubscribe on cleanup`
    );
  }
}
if (!rafPauseFailed) {
  ok(
    'raf pause',
    `scrollScrub, presenceEngine, Marquee, heroPortraitParallax all pause and unsubscribe: ${rafPauseContracts
      .map(([file]) => file.replace('src/', ''))
      .join(', ')}`
  );
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll phase 2 checks passed.');
