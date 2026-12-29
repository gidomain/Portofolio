import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, dirname, relative, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  THEME_REVEAL_BANDS,
  THEME_REVEAL_BAND_COUNT,
  THEME_REVEAL_BAND_DELAY_MS,
  THEME_REVEAL_CURVE,
  THEME_REVEAL_EASING,
  THEME_REVEAL_FRAME_COUNT,
  THEME_REVEAL_LAYER_MS,
  THEME_REVEAL_ROOT_DELAY_MS,
  THEME_REVEAL_ROTATION_RAD,
  THEME_REVEAL_SAFETY_SCALE,
  THEME_REVEAL_TO_DARK_MS,
  THEME_REVEAL_TO_LIGHT_MS,
  THEME_REVEAL_VERTEX_COUNT,
  buildThemeRevealSpec,
  isThemeTransitionActive,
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
const expectedLayerMs = 640;
const expectedBandDelayMs = 50;
const expectedRootDelayMs = 100;
const expectedRevealMs = expectedLayerMs + expectedRootDelayMs;
const expectedFrameCount = 43;
const expectedCurve = [0.76, 0, 0.24, 1];
const expectedBands = [
  { id: 'vt-band-1', token: '--accent-surface', className: 'theme-band theme-band--accent' },
  { id: 'vt-band-2', token: '--accent-2-surface', className: 'theme-band theme-band--accent-2' },
];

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
if (
  THEME_REVEAL_TO_LIGHT_MS < 720 ||
  THEME_REVEAL_TO_LIGHT_MS > 820 ||
  THEME_REVEAL_TO_LIGHT_MS !== expectedRevealMs
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `THEME_REVEAL_TO_LIGHT_MS expected ${expectedRevealMs}ms inside 720-820ms, got ${THEME_REVEAL_TO_LIGHT_MS}`
  );
}
if (
  THEME_REVEAL_TO_DARK_MS < 720 ||
  THEME_REVEAL_TO_DARK_MS > 820 ||
  THEME_REVEAL_TO_DARK_MS !== expectedRevealMs
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `THEME_REVEAL_TO_DARK_MS expected ${expectedRevealMs}ms inside 720-820ms, got ${THEME_REVEAL_TO_DARK_MS}`
  );
}
if (
  THEME_REVEAL_LAYER_MS !== expectedLayerMs ||
  THEME_REVEAL_BAND_DELAY_MS < 45 ||
  THEME_REVEAL_BAND_DELAY_MS > 55 ||
  THEME_REVEAL_BAND_DELAY_MS !== expectedBandDelayMs ||
  THEME_REVEAL_ROOT_DELAY_MS < 90 ||
  THEME_REVEAL_ROOT_DELAY_MS > 110 ||
  THEME_REVEAL_ROOT_DELAY_MS !== expectedRootDelayMs
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `expected layer ${expectedLayerMs}ms + band delay ${expectedBandDelayMs}ms (45-55) + root delay ${expectedRootDelayMs}ms (90-110), got ${THEME_REVEAL_LAYER_MS} / ${THEME_REVEAL_BAND_DELAY_MS} / ${THEME_REVEAL_ROOT_DELAY_MS}`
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
  THEME_REVEAL_FRAME_COUNT !== expectedFrameCount ||
  THEME_REVEAL_VERTEX_COUNT !== 24 ||
  THEME_REVEAL_EASING !== 'linear'
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `expected ${expectedFrameCount} frames / 24 vertices / linear easing, got ${THEME_REVEAL_FRAME_COUNT} / ${THEME_REVEAL_VERTEX_COUNT} / ${THEME_REVEAL_EASING}`
  );
}
if (
  !Array.isArray(THEME_REVEAL_CURVE) ||
  THEME_REVEAL_CURVE.length !== 4 ||
  THEME_REVEAL_CURVE.some((value, index) => value !== expectedCurve[index])
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `THEME_REVEAL_CURVE expected [${expectedCurve.join(', ')}], got ${JSON.stringify(THEME_REVEAL_CURVE)}`
  );
}
if (
  THEME_REVEAL_BAND_COUNT !== 2 ||
  !Array.isArray(THEME_REVEAL_BANDS) ||
  THEME_REVEAL_BANDS.length !== 2 ||
  THEME_REVEAL_BANDS.some(
    (band, index) =>
      band.id !== expectedBands[index].id ||
      band.token !== expectedBands[index].token ||
      band.className !== expectedBands[index].className
  )
) {
  revealFailed = true;
  fail(
    'theme reveal',
    `expected 2 bands (vt-band-1 -> --accent-surface, vt-band-2 -> --accent-2-surface), got ${JSON.stringify(THEME_REVEAL_BANDS)}`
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

  const expectedLightSpec = {
    rootPseudoElement: '::view-transition-new(root)',
    zOrder: { oldRoot: 1, band1: 2, band2: 3, newRoot: 4 },
    layers: {
      root: {
        token: null,
        pseudoElement: '::view-transition-new(root)',
        delay: expectedRootDelayMs,
        zIndex: 4,
      },
      'vt-band-1': {
        token: '--accent-surface',
        pseudoElement: '::view-transition-new(vt-band-1)',
        delay: 0,
        zIndex: 2,
      },
      'vt-band-2': {
        token: '--accent-2-surface',
        pseudoElement: '::view-transition-new(vt-band-2)',
        delay: expectedBandDelayMs,
        zIndex: 3,
      },
    },
  };
  const expectedDarkSpec = {
    rootPseudoElement: '::view-transition-old(root)',
    zOrder: { newRoot: 1, band1: 2, band2: 3, oldRoot: 4 },
    layers: {
      root: {
        token: null,
        pseudoElement: '::view-transition-old(root)',
        delay: 0,
        zIndex: 4,
      },
      'vt-band-1': {
        token: '--accent-surface',
        pseudoElement: '::view-transition-new(vt-band-1)',
        delay: expectedRootDelayMs,
        zIndex: 2,
      },
      'vt-band-2': {
        token: '--accent-2-surface',
        pseudoElement: '::view-transition-new(vt-band-2)',
        delay: expectedBandDelayMs,
        zIndex: 3,
      },
    },
  };

  const checkSpecContract = (label, spec, expected) => {
    if (
      spec.rootPseudoElement !== expected.rootPseudoElement ||
      spec.duration !== expectedRevealMs ||
      spec.layerDuration !== expectedLayerMs ||
      spec.easing !== 'linear' ||
      Math.abs(spec.radius - radius) > 1e-9 ||
      !Array.isArray(spec.layers) ||
      spec.layers.length !== 3
    ) {
      revealFailed = true;
      fail(
        'theme reveal',
        `${label} contract must expose root ${expected.rootPseudoElement} + 2 bands over ${expectedRevealMs}ms (${expectedLayerMs}ms layers)`
      );
      return;
    }
    if (JSON.stringify(spec.zOrder) !== JSON.stringify(expected.zOrder)) {
      revealFailed = true;
      fail(
        'theme reveal',
        `${label} zOrder expected ${JSON.stringify(expected.zOrder)}, got ${JSON.stringify(spec.zOrder)}`
      );
    }
    const ordered =
      label === 'to-light'
        ? [spec.zOrder.oldRoot, spec.zOrder.band1, spec.zOrder.band2, spec.zOrder.newRoot]
        : [spec.zOrder.newRoot, spec.zOrder.band1, spec.zOrder.band2, spec.zOrder.oldRoot];
    if (!(ordered[0] < ordered[1] && ordered[1] < ordered[2] && ordered[2] < ordered[3])) {
      revealFailed = true;
      fail('theme reveal', `${label} z-index stack must be strictly ordered, got ${ordered.join(' < ')}`);
    }
    for (const layer of spec.layers) {
      const exp = expected.layers[layer.id];
      if (
        !exp ||
        layer.token !== exp.token ||
        layer.pseudoElement !== exp.pseudoElement ||
        layer.delay !== exp.delay ||
        layer.duration !== expectedLayerMs ||
        layer.easing !== 'linear' ||
        layer.zIndex !== exp.zIndex
      ) {
        revealFailed = true;
        fail(
          'theme reveal',
          `${label} layer ${layer.id} mismatch: expected ${JSON.stringify(exp)} at ${expectedLayerMs}ms linear, got token=${layer.token} pseudo=${layer.pseudoElement} delay=${layer.delay} z=${layer.zIndex}`
        );
      }
    }
    const effectiveTotal = Math.max(
      ...spec.layers.map((layer) => layer.delay + layer.duration)
    );
    if (effectiveTotal !== spec.duration || effectiveTotal !== expectedRevealMs) {
      revealFailed = true;
      fail(
        'theme reveal',
        `${label} effective total expected ${expectedRevealMs}ms, got ${effectiveTotal}ms (spec ${spec.duration}ms)`
      );
    }
  };

  checkSpecContract('to-light', lightSpec, expectedLightSpec);
  checkSpecContract('to-dark', darkSpec, expectedDarkSpec);

  for (const [label, spec] of [
    ['to-light', lightSpec],
    ['to-dark', darkSpec],
  ]) {
    for (const layer of spec.layers) {
      if (layer.clipPath.length !== expectedFrameCount) {
        revealFailed = true;
        fail(
          'theme reveal',
          `${label} ${layer.id} expected ${expectedFrameCount} keyframes, got ${layer.clipPath.length}`
        );
        continue;
      }
      layer.clipPath.forEach((frame, frameIndex) => {
        const polygon = parsePolygon(frame);
        if (!polygon || polygon.length !== 24) {
          revealFailed = true;
          fail(
            'theme reveal',
            `${label} ${layer.id} frame ${frameIndex} is not a 24-vertex polygon(...)`
          );
          return;
        }
        if (
          polygon.some(
            (point) => !Number.isFinite(point.x) || !Number.isFinite(point.y)
          )
        ) {
          revealFailed = true;
          fail(
            'theme reveal',
            `${label} ${layer.id} frame ${frameIndex} has non-finite vertices`
          );
        }
      });
      if (layer.clipPath !== spec.layers[0].clipPath && JSON.stringify(layer.clipPath) !== JSON.stringify(spec.layers[0].clipPath)) {
        revealFailed = true;
        fail('theme reveal', `${label} ${layer.id} must share the same liquid hexagon track`);
      }
    }
  }

  const lastFrame = expectedFrameCount - 1;
  const midFrame = Math.floor(lastFrame / 2);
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

  for (const [label, spec] of [
    ['to-light', lightSpec],
    ['to-dark', darkSpec],
  ]) {
    for (const layer of spec.layers) {
      if (layer.clipPath.length !== expectedFrameCount) continue;
      const first = parsePolygon(layer.clipPath[0]);
      const last = parsePolygon(layer.clipPath[lastFrame]);
      const mid = parsePolygon(layer.clipPath[midFrame]);
      if (!first || !last || !mid) {
        revealFailed = true;
        fail('theme reveal', `${label} ${layer.id} boundary polygon frames are unparsable`);
        continue;
      }
      if (label === 'to-light') {
        if (!allAtOrigin(first, origin)) {
          revealFailed = true;
          fail('theme reveal', `to-light ${layer.id} must start from a zero-radius droplet at origin`);
        }
        checkFullCover(`to-light ${layer.id} final frame`, last);
      } else {
        checkFullCover(`to-dark ${layer.id} initial frame`, first);
        if (!allAtOrigin(last, origin)) {
          revealFailed = true;
          fail('theme reveal', `to-dark ${layer.id} must end at a zero-radius droplet at origin`);
        }
      }
      if (layer.clipPath[midFrame] === layer.clipPath[lastFrame]) {
        revealFailed = true;
        fail('theme reveal', `${label} ${layer.id} mid-flight liquid frame must differ from final frame`);
      }
    }
  }

  // Directional twist: to-light final frame is +24deg rotated vs to-dark initial frame.
  const lightRoot = lightSpec.layers.find((layer) => layer.id === 'root');
  const darkRoot = darkSpec.layers.find((layer) => layer.id === 'root');
  const lightLast = lightRoot ? parsePolygon(lightRoot.clipPath[lastFrame]) : null;
  const darkFirst = darkRoot ? parsePolygon(darkRoot.clipPath[0]) : null;
  if (!lightLast || !darkFirst) {
    revealFailed = true;
    fail('theme reveal', 'could not parse root boundary polygon frames');
    continue;
  }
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
    `two-way 3-layer liquid hexagon (to-light ${THEME_REVEAL_TO_LIGHT_MS}ms: old z1 -> band1 --accent-surface z2 0ms -> band2 --accent-2-surface z3 ${THEME_REVEAL_BAND_DELAY_MS}ms -> new-root z4 ${THEME_REVEAL_ROOT_DELAY_MS}ms 0->R; to-dark ${THEME_REVEAL_TO_DARK_MS}ms: new z1 -> band1 z2 ${THEME_REVEAL_ROOT_DELAY_MS}ms -> band2 z3 ${THEME_REVEAL_BAND_DELAY_MS}ms -> old-root z4 0ms R->0; ${THEME_REVEAL_LAYER_MS}ms layers, S-curve cubic-bezier(${THEME_REVEAL_CURVE.join(', ')}), ${THEME_REVEAL_FRAME_COUNT} keyframes x 24-vertex polygon, apothem radius = (farthest / cos30) * 1.08, 4-corner enclosure, +/-24deg twist + shared lock/rAF pause pub/sub)`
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

/* ---------- 6. Theme transition CSS + named bands + rAF pause coverage ---------- */
const baseCss = readFileSync(join(root, 'src/styles/base.css'), 'utf8');
const tokensCss = readFileSync(join(root, 'src/styles/tokens.css'), 'utf8');
const curtainCss = readFileSync(join(root, 'src/styles/curtain.css'), 'utf8');
const themeRevealSource = readFileSync(join(root, 'src/motion/themeReveal.ts'), 'utf8');
const transitionLockSource = readFileSync(join(root, 'src/motion/transitionLock.ts'), 'utf8');
const appSource = readFileSync(join(root, 'src/App.tsx'), 'utf8');
const baseNoSpace = baseCss.replace(/\s+/g, ' ');
const tokensNoSpace = tokensCss.replace(/\s+/g, ' ');
const bandRuleBlocks = (
  baseCss.match(/[^{}]*\.theme-band[^{}]*\{[^}]*\}/g) ?? []
).join('\n');
const declaredTransitionNames = Array.from(
  baseCss.matchAll(/view-transition-name:\s*([^;]+);/g),
  (match) => match[1].trim()
);
const themeCssChecks = [
  [
    '::view-transition-old(root), ::view-transition-new(root) reset',
    /::view-transition-old\(root\),\s*::view-transition-new\(root\)\s*\{[^}]*animation:\s*none;[^}]*mix-blend-mode:\s*normal;/s.test(
      baseCss
    ),
  ],
  [
    'named band pseudo reset (animation none, normal blend)',
    /::view-transition-old\(vt-band-1\),\s*::view-transition-new\(vt-band-1\),\s*::view-transition-old\(vt-band-2\),\s*::view-transition-new\(vt-band-2\)\s*\{[^}]*animation:\s*none;[^}]*mix-blend-mode:\s*normal;/s.test(
      baseCss
    ),
  ],
  [
    'root group/image-pair flattened for interleaved z-index',
    /::view-transition-group\(root\),\s*::view-transition-image-pair\(root\)\s*\{[^}]*display:\s*contents;/s.test(
      baseCss
    ),
  ],
  ['old root z-index 1', /::view-transition-old\(root\)\s*\{[^}]*z-index:\s*1;/s.test(baseCss)],
  ['new root z-index 4', /::view-transition-new\(root\)\s*\{[^}]*z-index:\s*4;/s.test(baseCss)],
  [
    'band1 group z-index 2',
    /::view-transition-group\(vt-band-1\)\s*\{[^}]*z-index:\s*2;/s.test(baseCss),
  ],
  [
    'band2 group z-index 3',
    /::view-transition-group\(vt-band-2\)\s*\{[^}]*z-index:\s*3;/s.test(baseCss),
  ],
  [
    'to-dark new root z-index 1',
    /html\[data-vt-dir=['"]to-dark['"]\]::view-transition-new\(root\)\s*\{[^}]*z-index:\s*1;/s.test(
      baseCss
    ),
  ],
  [
    'to-dark old root z-index 4',
    /html\[data-vt-dir=['"]to-dark['"]\]::view-transition-old\(root\)\s*\{[^}]*z-index:\s*4;/s.test(
      baseCss
    ),
  ],
  [
    'band base rules fixed inset 0 pointer-events none',
    /\.theme-band\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;[^}]*pointer-events:\s*none;/s.test(
      baseCss
    ),
  ],
  [
    'band1 uses --accent-surface token',
    /\.theme-band--accent\s*\{[^}]*background-color:\s*var\(--accent-surface\);/s.test(
      baseCss
    ),
  ],
  [
    'band2 uses --accent-2-surface token',
    /\.theme-band--accent-2\s*\{[^}]*background-color:\s*var\(--accent-2-surface\);/s.test(
      baseCss
    ),
  ],
  [
    'band1 view-transition-name scoped to active transition',
    /html\[data-vt-dir\]\s+\.theme-band--accent\s*\{[^}]*view-transition-name:\s*vt-band-1;/s.test(
      baseCss
    ),
  ],
  [
    'band2 view-transition-name scoped to active transition',
    /html\[data-vt-dir\]\s+\.theme-band--accent-2\s*\{[^}]*view-transition-name:\s*vt-band-2;/s.test(
      baseCss
    ),
  ],
  [
    'only two named transition layers declared',
    JSON.stringify(declaredTransitionNames) === JSON.stringify(['vt-band-1', 'vt-band-2']),
  ],
  [
    'band CSS has zero hardcoded colors, text, shadows, backdrop-filter',
    bandRuleBlocks.length > 0 &&
      !/#[0-9a-fA-F]{3,8}\b/.test(bandRuleBlocks) &&
      !/\b(?:rgb|rgba|hsl|hsla|oklch|color-mix)\s*\(/.test(bandRuleBlocks) &&
      !/box-shadow|text-shadow|backdrop-filter|\bfilter\s*:|content\s*:/.test(bandRuleBlocks),
  ],
  [
    'band tokens mirror curtain.css back/mid surfaces',
    /\.page-curtain__layer--back\s*\{[^}]*background:\s*var\(--accent-surface\);/s.test(
      curtainCss
    ) &&
      /\.page-curtain__layer--mid\s*\{[^}]*background:\s*var\(--accent-2-surface\);/s.test(
        curtainCss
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
  [
    'transitionLock has zero imports (no cross-owner dependency)',
    !/^\s*import\b/m.test(transitionLockSource),
  ],
  [
    'themeReveal mounts aria-hidden bands and removes them on cleanup',
    /mountBands\s*\(/.test(themeRevealSource) &&
      /THEME_REVEAL_BANDS/.test(themeRevealSource) &&
      /aria-hidden/.test(themeRevealSource) &&
      /band\.remove\(\)/.test(themeRevealSource) &&
      /\.theme-band/.test(themeRevealSource) &&
      /skipActive\(\)/.test(themeRevealSource) &&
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
    'two-way z-stacked root + vt-band-1/vt-band-2 named layers, token-only band CSS, snapshot guard, curtain retry cleanup, and reduced-motion reset present'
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
