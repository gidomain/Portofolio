import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, dirname, relative, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  OCTAGON_DURATION_MS,
  OCTAGON_POLYGON_SIDES,
  OCTAGON_TOTAL_FRAMES,
  buildOctagonFrames,
  octagonRadius,
} from '../src/motion/octagonReveal.ts';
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

/* ---------- 1. Octagon reveal pure geometry ---------- */
const viewports = [
  { origin: { x: 640, y: 360 }, viewport: { width: 1280, height: 720 } },
  { origin: { x: 120, y: 80 }, viewport: { width: 1280, height: 720 } },
];
function parsePolygon(frame) {
  const match = /^polygon\((.+)\)$/.exec(frame.trim());
  if (!match) return null;
  const points = [];
  for (const part of match[1].split(',')) {
    const point = /^(-?[\d.]+)px\s+(-?[\d.]+)px$/.exec(part.trim());
    if (!point) return null;
    points.push([Number(point[1]), Number(point[2])]);
  }
  return points;
}
function insidePolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}
let octagonFailed = false;
if (OCTAGON_TOTAL_FRAMES !== 15) {
  octagonFailed = true;
  fail('octagon reveal', `OCTAGON_TOTAL_FRAMES expected 15, got ${OCTAGON_TOTAL_FRAMES}`);
}
if (OCTAGON_POLYGON_SIDES !== 8) {
  octagonFailed = true;
  fail('octagon reveal', `OCTAGON_POLYGON_SIDES expected 8, got ${OCTAGON_POLYGON_SIDES}`);
}
if (OCTAGON_DURATION_MS !== 750) {
  octagonFailed = true;
  fail('octagon reveal', `OCTAGON_DURATION_MS expected 750, got ${OCTAGON_DURATION_MS}`);
}
for (const { origin, viewport } of viewports) {
  const frames = buildOctagonFrames(origin, viewport);
  if (frames.length !== OCTAGON_TOTAL_FRAMES + 1) {
    octagonFailed = true;
    fail('octagon reveal', `expected 16 keyframes, got ${frames.length}`);
  }
  const parsed = frames.map(parsePolygon);
  if (parsed.some((points) => !points || points.length !== OCTAGON_POLYGON_SIDES)) {
    octagonFailed = true;
    fail('octagon reveal', 'every keyframe must contain an 8-point polygon');
    continue;
  }
  const farthest = Math.hypot(
    Math.max(origin.x, viewport.width - origin.x),
    Math.max(origin.y, viewport.height - origin.y)
  );
  const radius = octagonRadius(origin, viewport);
  if (Math.abs(radius - farthest * 1.1) > 1e-9) {
    octagonFailed = true;
    fail('octagon reveal', `radius ${radius} is not farthest ${farthest} * 1.1`);
  }
  const last = parsed[parsed.length - 1];
  const corners = [
    [0, 0],
    [viewport.width, 0],
    [0, viewport.height],
    [viewport.width, viewport.height],
  ];
  for (const [x, y] of corners) {
    if (!insidePolygon(x, y, last)) {
      octagonFailed = true;
      fail('octagon reveal', `final polygon misses corner (${x}, ${y})`);
    }
  }
}
if (!octagonFailed) {
  ok(
    'octagon reveal',
    `16 keyframes x 8 points, radius = farthest * 1.1, final frame covers all corners (${OCTAGON_DURATION_MS}ms)`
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

/* ---------- 5. Crew presence default off ---------- */
if (CREW_DEFAULT_ON !== false) {
  fail('crew default', `CREW_DEFAULT_ON expected false, got ${String(CREW_DEFAULT_ON)}`);
} else {
  ok('crew default', 'CREW_DEFAULT_ON === false');
}

/* ---------- 6. Theme transition CSS + reduced-motion transition coverage ---------- */
const baseCss = readFileSync(join(root, 'src/styles/base.css'), 'utf8');
const baseNoSpace = baseCss.replace(/\s+/g, ' ');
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
  ok('theme transition css', 'view-transition root rules and reduced-motion transition reset present');
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll phase 2 checks passed.');
