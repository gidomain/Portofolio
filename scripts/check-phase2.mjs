import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, dirname, relative, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  THEME_REVEAL_EASING,
  THEME_REVEAL_FRAME_COUNT,
  THEME_REVEAL_ROTATION_RAD,
  THEME_REVEAL_SAFETY_SCALE,
  THEME_REVEAL_TO_DARK_MS,
  THEME_REVEAL_TO_LIGHT_MS,
  THEME_REVEAL_VERTEX_COUNT,
  buildThemeRevealSpec,
  isThemeTransitionActive,
  revealRadius,
  setThemeTransitionActive,
  subscribeThemeTransition,
} from '../src/motion/themeReveal.ts';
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

/* ---------- 1. Liquid hexagon droplet theme reveal geometry & pub/sub ---------- */
const viewports = [
  { origin: { x: 640, y: 360 }, viewport: { width: 1280, height: 720 } },
  { origin: { x: 120, y: 80 }, viewport: { width: 1280, height: 720 } },
  { origin: { x: 0, y: 0 }, viewport: { width: 1440, height: 900 } },
  { origin: { x: 1440, y: 900 }, viewport: { width: 1440, height: 900 } },
  { origin: { x: 320, y: 568 }, viewport: { width: 320, height: 568 } },
  { origin: { x: 260, y: 44 }, viewport: { width: 390, height: 844 } },
];
const HEX_APOTHEM = Math.cos(Math.PI / 6);
const expectedRevealMs = 620;

function parsePolygon(value) {
  const match = /^polygon\((.*)\)$/.exec(value.trim());
  if (!match) return null;
  const raw = match[1].split(',');
  const points = [];
  for (const item of raw) {
    const vertex = /^\s*(-?[\d.]+)px\s+(-?[\d.]+)px\s*$/.exec(item);
    if (!vertex) return null;
    points.push({ x: Number(vertex[1]), y: Number(vertex[2]) });
  }
  return points;
}

function allAtOrigin(points, origin, tolerance = 0.05) {
  return points.every(
    (point) => Math.hypot(point.x - origin.x, point.y - origin.y) <= tolerance
  );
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
if (THEME_REVEAL_TO_LIGHT_MS !== expectedRevealMs) {
  revealFailed = true;
  fail(
    'theme reveal',
    `THEME_REVEAL_TO_LIGHT_MS expected ${expectedRevealMs}, got ${THEME_REVEAL_TO_LIGHT_MS}`
  );
}
if (THEME_REVEAL_TO_DARK_MS !== expectedRevealMs) {
  revealFailed = true;
  fail(
    'theme reveal',
    `THEME_REVEAL_TO_DARK_MS expected ${expectedRevealMs}, got ${THEME_REVEAL_TO_DARK_MS}`
  );
}
if (Math.abs(THEME_REVEAL_SAFETY_SCALE - 1.08) > 1e-9) {
  revealFailed = true;
  fail(
    'theme reveal',
    `THEME_REVEAL_SAFETY_SCALE expected 1.08, got ${THEME_REVEAL_SAFETY_SCALE}`
  );
}
if (
  THEME_REVEAL_FRAME_COUNT !== 48 ||
  THEME_REVEAL_VERTEX_COUNT !== 24 ||
  THEME_REVEAL_EASING !== 'linear'
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `expected 48 frames / 24 vertices / linear easing, got ${THEME_REVEAL_FRAME_COUNT} / ${THEME_REVEAL_VERTEX_COUNT} / ${THEME_REVEAL_EASING}`
  );
}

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

  const lightSpec = buildThemeRevealSpec(origin, viewport, 'to-light');
  const darkSpec = buildThemeRevealSpec(origin, viewport, 'to-dark');

  if (
    lightSpec.pseudoElement !== '::view-transition-new(root)' ||
    lightSpec.duration !== expectedRevealMs ||
    lightSpec.easing !== 'linear'
  ) {
    revealFailed = true;
    fail(
      'theme reveal',
      'to-light spec must target ::view-transition-new(root) over 620ms linear'
    );
  }
  if (
    darkSpec.pseudoElement !== '::view-transition-old(root)' ||
    darkSpec.duration !== expectedRevealMs ||
    darkSpec.easing !== 'linear'
  ) {
    revealFailed = true;
    fail(
      'theme reveal',
      'to-dark spec must target ::view-transition-old(root) over 620ms linear'
    );
  }

  for (const [label, spec] of [
    ['to-light', lightSpec],
    ['to-dark', darkSpec],
  ]) {
    if (spec.clipPath.length !== 48) {
      revealFailed = true;
      fail(
        'theme reveal',
        `${label} expected 48 keyframes, got ${spec.clipPath.length}`
      );
      continue;
    }
    spec.clipPath.forEach((frame, frameIndex) => {
      const polygon = parsePolygon(frame);
      if (!polygon || polygon.length !== 24) {
        revealFailed = true;
        fail(
          'theme reveal',
          `${label} frame ${frameIndex} is not a 24-vertex polygon(...)`
        );
        return;
      }
      if (
        polygon.some(
          (point) => !Number.isFinite(point.x) || !Number.isFinite(point.y)
        )
      ) {
        revealFailed = true;
        fail('theme reveal', `${label} frame ${frameIndex} has non-finite vertices`);
      }
    });
  }

  const lightFirst = parsePolygon(lightSpec.clipPath[0]);
  const lightLast = parsePolygon(lightSpec.clipPath[47]);
  const darkFirst = parsePolygon(darkSpec.clipPath[0]);
  const darkLast = parsePolygon(darkSpec.clipPath[47]);
  if (!lightFirst || !lightLast || !darkFirst || !darkLast) {
    revealFailed = true;
    fail('theme reveal', 'could not parse boundary polygon frames');
    continue;
  }

  if (!allAtOrigin(lightFirst, origin)) {
    revealFailed = true;
    fail('theme reveal', 'to-light must start from a zero-radius droplet at origin');
  }
  if (!allAtOrigin(darkLast, origin)) {
    revealFailed = true;
    fail('theme reveal', 'to-dark must end at a zero-radius droplet at origin');
  }

  const corners = [
    [0, 0],
    [viewport.width, 0],
    [0, viewport.height],
    [viewport.width, viewport.height],
  ];

  const checkFullCover = (label, polygon) => {
    const apothem = minPolygonEdgeDistance(origin, polygon);
    const expectedApothem = farthest * 1.08;
    if (Math.abs(apothem - expectedApothem) > 0.12) {
      revealFailed = true;
      fail(
        'theme reveal',
        `${label} apothem ${apothem.toFixed(3)} does not match farthest*1.08 ${expectedApothem.toFixed(3)}`
      );
    }
    for (const [cx, cy] of corners) {
      const corner = { x: cx, y: cy };
      const inside = pointInPolygon(corner, polygon);
      const margin = minPolygonEdgeDistance(corner, polygon);
      if (!inside || !(margin > 0.05 * farthest)) {
        revealFailed = true;
        fail(
          'theme reveal',
          `${label} fails to enclose corner (${cx}, ${cy}) with positive margin (margin ${margin.toFixed(2)}px)`
        );
      }
    }
  };

  checkFullCover('to-light final frame', lightLast);
  checkFullCover('to-dark initial frame', darkFirst);

  // Directional twist: to-light final frame is +24deg rotated vs to-dark initial frame.
  const cos = Math.cos(-THEME_REVEAL_ROTATION_RAD);
  const sin = Math.sin(-THEME_REVEAL_ROTATION_RAD);
  if (lightLast.length !== darkFirst.length) {
    revealFailed = true;
    fail('theme reveal', 'light/dark frame vertex counts differ');
  } else {
    let maxDelta = 0;
    for (let index = 0; index < lightLast.length; index += 1) {
      const lx = lightLast[index].x - origin.x;
      const ly = lightLast[index].y - origin.y;
      const unrotatedX = origin.x + lx * cos - ly * sin;
      const unrotatedY = origin.y + lx * sin + ly * cos;
      maxDelta = Math.max(
        maxDelta,
        Math.hypot(unrotatedX - darkFirst[index].x, unrotatedY - darkFirst[index].y)
      );
    }
    if (maxDelta > 0.05) {
      revealFailed = true;
      fail(
        'theme reveal',
        `directional +24deg twist mismatch maxDelta=${maxDelta.toFixed(4)}px`
      );
    }
  }

  if (lightSpec.clipPath[24] === lightSpec.clipPath[47]) {
    revealFailed = true;
    fail('theme reveal', 'mid-flight liquid frame must differ from final cover frame');
  }
}

const observedStates = [];
const unsub = subscribeThemeTransition((active) => observedStates.push(active));
setThemeTransitionActive(true);
const activeDuring = isThemeTransitionActive();
setThemeTransitionActive(false);
const activeAfter = isThemeTransitionActive();
unsub();
setThemeTransitionActive(true);
setThemeTransitionActive(false);

if (
  !activeDuring ||
  activeAfter ||
  observedStates.length !== 2 ||
  observedStates[0] !== true ||
  observedStates[1] !== false
) {
  revealFailed = true;
  fail('theme reveal', `pause pub/sub failed: states=${JSON.stringify(observedStates)}`);
}

if (!revealFailed) {
  ok(
    'theme reveal',
    `two-way liquid hexagon droplet (to-light ${THEME_REVEAL_TO_LIGHT_MS}ms new-root 0->R, to-dark ${THEME_REVEAL_TO_DARK_MS}ms old-root R->0, 48 keyframes x 24-vertex polygon, apothem radius = (farthest / cos30) * 1.08, 4-corner enclosure at center & corner origins, +/-24deg twist + rAF pause pub/sub)`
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

/* ---------- 6. Theme transition CSS + snapshot guard + reduced-motion coverage ---------- */
const baseCss = readFileSync(join(root, 'src/styles/base.css'), 'utf8');
const tokensCss = readFileSync(join(root, 'src/styles/tokens.css'), 'utf8');
const baseNoSpace = baseCss.replace(/\s+/g, ' ');
const tokensNoSpace = tokensCss.replace(/\s+/g, ' ');
const themeCssChecks = [
  [
    '::view-transition-old(root), ::view-transition-new(root) reset',
    /::view-transition-old\(root\),\s*::view-transition-new\(root\)\s*\{[^}]*animation:\s*none;[^}]*mix-blend-mode:\s*normal;/s.test(
      baseCss
    ),
  ],
  ['old root z-index 1', /::view-transition-old\(root\)\s*\{[^}]*z-index:\s*1;/s.test(baseCss)],
  ['new root z-index 2', /::view-transition-new\(root\)\s*\{[^}]*z-index:\s*2;/s.test(baseCss)],
  [
    'to-dark new root z-index 1',
    /html\[data-vt-dir=['"]to-dark['"]\]::view-transition-new\(root\)\s*\{[^}]*z-index:\s*1;/s.test(
      baseCss
    ),
  ],
  [
    'to-dark old root z-index 2',
    /html\[data-vt-dir=['"]to-dark['"]\]::view-transition-old\(root\)\s*\{[^}]*z-index:\s*2;/s.test(
      baseCss
    ),
  ],
  [
    'snapshot transition guard html[data-vt-dir]',
    /html\[data-vt-dir\][^{]*\{\s*transition:\s*none\s*!important;\s*\}/.test(tokensNoSpace),
  ],
  [
    'reduced-motion transition-duration guard',
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?transition-duration:\s*0\.001ms !important;/.test(
      baseNoSpace
    ),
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
    'two-way view-transition root rules, html[data-vt-dir] snapshot guard, and reduced-motion reset present'
  );
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll phase 2 checks passed.');
