import {
  acquireTransition,
  isTransitionActive,
  subscribeTransition,
} from './transitionLock.ts';

export const THEME_REVEAL_LAYER_MS = 640;
export const THEME_REVEAL_BAND_DELAY_MS = 50;
export const THEME_REVEAL_ROOT_DELAY_MS = 100;
export const THEME_REVEAL_TO_LIGHT_MS =
  THEME_REVEAL_LAYER_MS + THEME_REVEAL_ROOT_DELAY_MS;
export const THEME_REVEAL_TO_DARK_MS =
  THEME_REVEAL_LAYER_MS + THEME_REVEAL_ROOT_DELAY_MS;
export const THEME_REVEAL_SAFETY_SCALE = 1.08;
export const THEME_REVEAL_EASING = 'linear';
export const THEME_REVEAL_FRAME_COUNT = 43;
export const THEME_REVEAL_VERTEX_COUNT = 24;
export const THEME_REVEAL_ROTATION_RAD = Math.PI / 7.5;
export const THEME_REVEAL_CURVE = [0.76, 0, 0.24, 1] as const;
export const THEME_REVEAL_BAND_COUNT = 2;

const HEX_APOTHEM_FACTOR = Math.cos(Math.PI / 6);
const CORNER_ROUNDING = 0.16;

export type ThemeRevealDirection = 'to-light' | 'to-dark';
export type ThemeRevealBandId = 'vt-band-1' | 'vt-band-2';
export type ThemeRevealBandToken = '--accent-surface' | '--accent-2-surface';
export type ThemeRevealRootPseudo =
  | '::view-transition-new(root)'
  | '::view-transition-old(root)';
export type ThemeRevealPseudoElement =
  | ThemeRevealRootPseudo
  | `::view-transition-new(${ThemeRevealBandId})`;

export interface ThemeRevealOrigin {
  x: number;
  y: number;
}

export interface ThemeRevealViewport {
  width: number;
  height: number;
}

export interface ThemeRevealBandDefinition {
  id: ThemeRevealBandId;
  token: ThemeRevealBandToken;
  className: string;
}

/** Solid-color bands mirror PageCurtain's back (accent) and mid (accent-2). */
export const THEME_REVEAL_BANDS: readonly ThemeRevealBandDefinition[] = [
  {
    id: 'vt-band-1',
    token: '--accent-surface',
    className: 'theme-band theme-band--accent',
  },
  {
    id: 'vt-band-2',
    token: '--accent-2-surface',
    className: 'theme-band theme-band--accent-2',
  },
];

export interface ThemeRevealLayerSpec {
  id: 'root' | ThemeRevealBandId;
  token: ThemeRevealBandToken | null;
  pseudoElement: ThemeRevealPseudoElement;
  duration: number;
  delay: number;
  easing: string;
  zIndex: number;
  clipPath: string[];
}

export interface ThemeRevealZOrder {
  oldRoot: number;
  band1: number;
  band2: number;
  newRoot: number;
}

export interface ThemeRevealSpec {
  direction: ThemeRevealDirection;
  duration: number;
  layerDuration: number;
  easing: string;
  radius: number;
  rootPseudoElement: ThemeRevealRootPseudo;
  zOrder: ThemeRevealZOrder;
  layers: ThemeRevealLayerSpec[];
}

export const isThemeTransitionActive = isTransitionActive;
export const subscribeThemeTransition = subscribeTransition;

/**
 * Farthest corner distance divided by the hexagon apothem factor
 * (cos 30deg), with an 8% apothem safety margin, so even a regular
 * hexagon with a rotated profile encloses all 4 viewport corners.
 */
export function revealRadius(
  origin: ThemeRevealOrigin,
  viewport: ThemeRevealViewport
): number {
  const farthest = Math.hypot(
    Math.max(origin.x, viewport.width - origin.x),
    Math.max(origin.y, viewport.height - origin.y)
  );
  return (farthest / HEX_APOTHEM_FACTOR) * THEME_REVEAL_SAFETY_SCALE;
}

function sampleCubicBezier(
  progress: number,
  curve: readonly [number, number, number, number]
): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  const [x1, y1, x2, y2] = curve;
  const xAt = (t: number): number =>
    3 * (1 - t) * (1 - t) * t * x1 +
    3 * (1 - t) * t * t * x2 +
    t * t * t;
  const yAt = (t: number): number =>
    3 * (1 - t) * (1 - t) * t * y1 +
    3 * (1 - t) * t * t * y2 +
    t * t * t;
  let low = 0;
  let high = 1;
  let t = progress;
  for (let index = 0; index < 24; index += 1) {
    t = (low + high) / 2;
    if (xAt(t) < progress) low = t;
    else high = t;
  }
  return yAt((low + high) / 2);
}

interface Point {
  x: number;
  y: number;
}

function rotatePoint(radius: number, angle: number): Point {
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}

/**
 * 24-vertex rounded liquid hexagon (6 sides x 4 corner-blend samples).
 * Each hexagonal corner is rounded with a quadratic Bezier whose ends
 * sit on the adjacent hexagon edges, preserving the exact hexagon apothem
 * while softening the droplet vertex.
 */
function buildLiquidHexagonPoints(
  origin: ThemeRevealOrigin,
  cornerRadius: number,
  rotation: number,
  wobbleProgress: number
): Point[] {
  const points: Point[] = [];
  const corners: Point[] = [];
  for (let index = 0; index < 6; index += 1) {
    corners.push(
      rotatePoint(cornerRadius, rotation + (index * Math.PI) / 3)
    );
  }

  for (let index = 0; index < 6; index += 1) {
    const corner = corners[index];
    const previous = corners[(index + 5) % 6];
    const next = corners[(index + 1) % 6];
    const start: Point = {
      x: corner.x + (previous.x - corner.x) * CORNER_ROUNDING,
      y: corner.y + (previous.y - corner.y) * CORNER_ROUNDING,
    };
    const end: Point = {
      x: corner.x + (next.x - corner.x) * CORNER_ROUNDING,
      y: corner.y + (next.y - corner.y) * CORNER_ROUNDING,
    };

    for (let step = 0; step < 4; step += 1) {
      const u = step / 3;
      const inv = 1 - u;
      const bx =
        inv * inv * start.x + 2 * inv * u * corner.x + u * u * end.x;
      const by =
        inv * inv * start.y + 2 * inv * u * corner.y + u * u * end.y;

      let wobble = 0;
      if (wobbleProgress > 0 && wobbleProgress < 1) {
        const envelope = Math.sin(Math.PI * wobbleProgress);
        const amount =
          cornerRadius * 0.05 * wobbleProgress * envelope;
        const angle = Math.atan2(by, bx);
        wobble =
          Math.sin(angle * 3 + wobbleProgress * Math.PI * 2.5) * amount +
          Math.sin(angle * 6 - wobbleProgress * Math.PI * 1.5) *
            (amount * 0.35);
      }

      const length = Math.hypot(bx, by);
      const scale = length > 0 ? (length + wobble) / length : 0;
      points.push({
        x: origin.x + bx * scale,
        y: origin.y + by * scale,
      });
    }
  }
  return points;
}

function toPolygonClipPath(points: Point[]): string {
  return `polygon(${points
    .map((point) => `${point.x.toFixed(2)}px ${point.y.toFixed(2)}px`)
    .join(', ')})`;
}

/**
 * Builds the liquid hexagon droplet clip-path track with the shared
 * PageCurtain S-curve baked into uniform keyframes.
 * - to-light: clean zero-radius droplet splashes outward to full cover.
 * - to-dark: clean full-cover droplet pulls inward back to zero radius.
 * Organic harmonic ripple is zero at progress 0 and 1, peaking mid-flight,
 * and the profile twists +24deg (to-light) / -24deg (to-dark).
 */
export function buildThemeRevealFrames(
  origin: ThemeRevealOrigin,
  viewport: ThemeRevealViewport,
  direction: ThemeRevealDirection
): string[] {
  const maxRadius = revealRadius(origin, viewport);
  const frames: string[] = [];

  for (let index = 0; index < THEME_REVEAL_FRAME_COUNT; index += 1) {
    const timeProgress = index / (THEME_REVEAL_FRAME_COUNT - 1);
    const eased = sampleCubicBezier(timeProgress, THEME_REVEAL_CURVE);
    const spatialProgress =
      direction === 'to-light' ? eased : 1 - eased;
    const cornerRadius = maxRadius * spatialProgress;
    const rotation =
      (direction === 'to-light' ? 1 : -1) *
      THEME_REVEAL_ROTATION_RAD *
      timeProgress;
    const points = buildLiquidHexagonPoints(
      origin,
      cornerRadius,
      rotation,
      timeProgress
    );
    frames.push(toPolygonClipPath(points));
  }

  return frames;
}

/**
 * Directional GPU clip-path choreography with two staggered accent bands:
 * - to-light: old root z1 -> band1 z2 (0ms) -> band2 z3 (50ms) ->
 *   new root z4 (100ms), all hexagon droplets expanding outward (0 -> R).
 * - to-dark: new root z1 -> band1 z2 (100ms, shrinks last) ->
 *   band2 z3 (50ms) -> old root z4 (0ms, shrinks first), all contracting
 *   inward (R -> 0).
 */
export function buildThemeRevealSpec(
  origin: ThemeRevealOrigin,
  viewport: ThemeRevealViewport,
  direction: ThemeRevealDirection
): ThemeRevealSpec {
  const radius = revealRadius(origin, viewport);
  const clipPath = buildThemeRevealFrames(origin, viewport, direction);
  const toLight = direction === 'to-light';
  const rootPseudoElement: ThemeRevealRootPseudo = toLight
    ? '::view-transition-new(root)'
    : '::view-transition-old(root)';
  const zOrder: ThemeRevealZOrder = toLight
    ? { oldRoot: 1, band1: 2, band2: 3, newRoot: 4 }
    : { newRoot: 1, band1: 2, band2: 3, oldRoot: 4 };

  const layers: ThemeRevealLayerSpec[] = [
    {
      id: 'vt-band-1',
      token: '--accent-surface',
      pseudoElement: '::view-transition-new(vt-band-1)',
      duration: THEME_REVEAL_LAYER_MS,
      delay: toLight ? 0 : THEME_REVEAL_ROOT_DELAY_MS,
      easing: THEME_REVEAL_EASING,
      zIndex: 2,
      clipPath,
    },
    {
      id: 'vt-band-2',
      token: '--accent-2-surface',
      pseudoElement: '::view-transition-new(vt-band-2)',
      duration: THEME_REVEAL_LAYER_MS,
      delay: THEME_REVEAL_BAND_DELAY_MS,
      easing: THEME_REVEAL_EASING,
      zIndex: 3,
      clipPath,
    },
    {
      id: 'root',
      token: null,
      pseudoElement: rootPseudoElement,
      duration: THEME_REVEAL_LAYER_MS,
      delay: toLight ? THEME_REVEAL_ROOT_DELAY_MS : 0,
      easing: THEME_REVEAL_EASING,
      zIndex: 4,
      clipPath,
    },
  ];

  return {
    direction,
    duration: toLight ? THEME_REVEAL_TO_LIGHT_MS : THEME_REVEAL_TO_DARK_MS,
    layerDuration: THEME_REVEAL_LAYER_MS,
    easing: THEME_REVEAL_EASING,
    radius,
    rootPseudoElement,
    zOrder,
    layers,
  };
}

interface ViewTransitionHandle {
  ready?: Promise<void>;
  finished?: Promise<void>;
  skipTransition?: () => void;
}

type ViewTransitionStarter = (
  callback: () => void | Promise<void>
) => ViewTransitionHandle;

export interface ThemeRevealController {
  run: (
    apply: () => void,
    direction: ThemeRevealDirection,
    origin?: Element | ThemeRevealOrigin | null
  ) => void;
  cancel: () => void;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function resolveOrigin(
  input?: Element | ThemeRevealOrigin | null
): ThemeRevealOrigin {
  if (input && 'getBoundingClientRect' in input) {
    const rect = input.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  } else if (
    input &&
    Number.isFinite(input.x) &&
    Number.isFinite(input.y)
  ) {
    return { x: input.x, y: input.y };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

/**
 * Orchestrates two-way Dark <-> Light View Transitions with:
 * - shared transition lock + generation token + skipTransition() race guard
 * - snapshot guard written atomically with the new theme inside the callback
 * - two named solid-color band layers mounted only inside the callback and
 *   removed on finish, cancel, error, and rapid re-entry (zero DOM leftovers)
 * - background rAF pause/resume during any transition window
 */
export function createThemeReveal(): ThemeRevealController {
  let active: ViewTransitionHandle | null = null;
  let activeBands: HTMLElement[] = [];
  let generation = 0;
  let releaseLock: (() => void) | null = null;

  const releaseCurrentLock = (): void => {
    const release = releaseLock;
    releaseLock = null;
    release?.();
  };

  const removeBands = (bands: HTMLElement[]): void => {
    for (const band of bands) {
      try {
        band.remove();
      } catch {
        /* already detached */
      }
    }
  };

  const removeActiveBands = (): void => {
    if (activeBands.length === 0) return;
    const bands = activeBands;
    activeBands = [];
    removeBands(bands);
  };

  const clearFlags = (): void => {
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.vtDir;
      for (const stray of document.querySelectorAll<HTMLElement>(
        '.theme-band'
      )) {
        stray.remove();
      }
    }
    releaseCurrentLock();
  };

  const skipActive = (): void => {
    // Remove previous snapshot layers synchronously so the next transition's
    // old snapshot never captures stale bands.
    removeActiveBands();
    if (!active) return;
    const previous = active;
    active = null;
    try {
      previous.skipTransition?.();
    } catch {
      /* transition already finished */
    }
  };

  const mountBands = (bands: HTMLElement[]): void => {
    for (const definition of THEME_REVEAL_BANDS) {
      const element = document.createElement('div');
      element.className = definition.className;
      element.dataset.vtBand = definition.id;
      element.setAttribute('aria-hidden', 'true');
      document.body.appendChild(element);
      bands.push(element);
    }
  };

  return {
    cancel(): void {
      generation += 1;
      skipActive();
      clearFlags();
    },
    run(
      apply: () => void,
      direction: ThemeRevealDirection,
      originInput?: Element | ThemeRevealOrigin | null
    ): void {
      const starter = (
        document as Document & { startViewTransition?: ViewTransitionStarter }
      ).startViewTransition;

      if (prefersReducedMotion() || typeof starter !== 'function') {
        generation += 1;
        skipActive();
        clearFlags();
        apply();
        return;
      }

      const release = acquireTransition('theme');
      if (!release) return;
      releaseLock = release;

      const myGeneration = generation + 1;
      generation = myGeneration;
      skipActive();

      const root = document.documentElement;
      const origin = resolveOrigin(originInput);

      const spec = buildThemeRevealSpec(
        origin,
        { width: window.innerWidth, height: window.innerHeight },
        direction
      );
      const transitionBands: HTMLElement[] = [];

      const cleanupTransition = (): void => {
        removeBands(transitionBands);
        if (activeBands === transitionBands) activeBands = [];
        if (active === transition) active = null;
        if (generation === myGeneration) {
          clearFlags();
        }
      };

      let transition: ViewTransitionHandle;
      try {
        transition = starter.call(document, () => {
          if (generation !== myGeneration) return;
          // Guard + new theme + named bands land before the new snapshot so
          // band tokens snap to the incoming theme and stay out of root.
          root.dataset.vtDir = direction;
          apply();
          mountBands(transitionBands);
          activeBands = transitionBands;
        });
      } catch {
        removeBands(transitionBands);
        if (activeBands === transitionBands) activeBands = [];
        clearFlags();
        try {
          apply();
        } catch {
          /* theme callback failed */
        }
        return;
      }
      active = transition;

      const animateLayers = (): void => {
        if (generation !== myGeneration) return;
        for (const layer of spec.layers) {
          try {
            root.animate(
              { clipPath: layer.clipPath },
              {
                duration: layer.duration,
                delay: layer.delay,
                easing: layer.easing,
                fill: 'both',
                pseudoElement: layer.pseudoElement,
              }
            );
          } catch {
            /* pseudo-element animation unsupported; keep the instant theme swap */
          }
        }
      };

      if (transition.ready) {
        transition.ready.then(animateLayers, () => {
          /* skipped before ready */
        });
      } else {
        animateLayers();
      }

      if (transition.finished) {
        transition.finished
          .then(cleanupTransition, cleanupTransition)
          .catch(() => {
            /* ignored */
          });
      } else if (transition.ready) {
        transition.ready.then(
          () => {
            window.setTimeout(cleanupTransition, spec.duration + 32);
          },
          cleanupTransition
        );
      } else {
        cleanupTransition();
      }
    },
  };
}
