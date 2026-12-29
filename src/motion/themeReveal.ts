import {
  acquireTransition,
  isTransitionActive,
  subscribeTransition,
} from './transitionLock.ts';

export const THEME_REVEAL_BASE_SIZE = 512;
export const THEME_REVEAL_ENTER_LAYER_MS = 360;
export const THEME_REVEAL_ENTER_STAGGER_MS = 60;
export const THEME_REVEAL_ENTER_MS =
  THEME_REVEAL_ENTER_LAYER_MS + THEME_REVEAL_ENTER_STAGGER_MS * 2;
export const THEME_REVEAL_SWAP_MS = 490;
export const THEME_REVEAL_EXIT_START_MS = 510;
export const THEME_REVEAL_EXIT_LAYER_MS = 300;
export const THEME_REVEAL_EXIT_STAGGER_MS = 55;
export const THEME_REVEAL_TOTAL_MS =
  THEME_REVEAL_EXIT_START_MS +
  THEME_REVEAL_EXIT_LAYER_MS +
  THEME_REVEAL_EXIT_STAGGER_MS * 2;
export const THEME_REVEAL_TO_LIGHT_MS = THEME_REVEAL_TOTAL_MS;
export const THEME_REVEAL_TO_DARK_MS = THEME_REVEAL_TOTAL_MS;
export const THEME_REVEAL_SAFETY_SCALE = 1.08;
export const THEME_REVEAL_CURVE = [0.76, 0, 0.24, 1] as const;
export const THEME_REVEAL_EASING = 'cubic-bezier(0.76, 0, 0.24, 1)';
export const THEME_REVEAL_VERTEX_COUNT = 24;
export const THEME_REVEAL_ROTATION_DEG = 24;
export const THEME_REVEAL_ROTATION_RAD =
  (THEME_REVEAL_ROTATION_DEG * Math.PI) / 180;
export const THEME_REVEAL_LAYER_COUNT = 3;
export const THEME_REVEAL_MIN_SCALE = 0.0001;

const SVG_NS = 'http://www.w3.org/2000/svg';
const HEX_APOTHEM_FACTOR = Math.cos(Math.PI / 6);
const CORNER_ROUNDING = 0.16;

export type ThemeRevealDirection = 'to-light' | 'to-dark';
export type ThemeRevealLayerId = 'hexa-back' | 'hexa-mid' | 'hexa-front';
export type ThemeRevealLayerToken =
  | '--accent-surface'
  | '--accent-2-surface'
  | '--bg-ink';

export interface ThemeRevealOrigin {
  x: number;
  y: number;
}

export interface ThemeRevealViewport {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface ThemeRevealLayerDefinition {
  id: ThemeRevealLayerId;
  token: ThemeRevealLayerToken;
  cssVar: '--hexa-back' | '--hexa-mid' | '--hexa-front';
  className: string;
  zIndex: number;
  enterDuration: number;
  enterDelay: number;
  exitDuration: number;
  exitDelay: number;
}

/**
 * Three compositor-only SVG hexagon layers mirroring PageCurtain's exact token stack:
 * back (--accent-surface) -> mid (--accent-2-surface) -> front (--bg-ink).
 * Equal per-layer durations keep the two colored bands wide and distinct on
 * both Enter and Exit without catching up mid-flight.
 */
export const THEME_REVEAL_LAYERS: readonly ThemeRevealLayerDefinition[] = [
  {
    id: 'hexa-back',
    token: '--accent-surface',
    cssVar: '--hexa-back',
    className: 'theme-hexa__layer theme-hexa__layer--back',
    zIndex: 1,
    enterDuration: THEME_REVEAL_ENTER_LAYER_MS,
    enterDelay: 0,
    exitDuration: THEME_REVEAL_EXIT_LAYER_MS,
    exitDelay: THEME_REVEAL_EXIT_STAGGER_MS * 2,
  },
  {
    id: 'hexa-mid',
    token: '--accent-2-surface',
    cssVar: '--hexa-mid',
    className: 'theme-hexa__layer theme-hexa__layer--mid',
    zIndex: 2,
    enterDuration: THEME_REVEAL_ENTER_LAYER_MS,
    enterDelay: THEME_REVEAL_ENTER_STAGGER_MS,
    exitDuration: THEME_REVEAL_EXIT_LAYER_MS,
    exitDelay: THEME_REVEAL_EXIT_STAGGER_MS,
  },
  {
    id: 'hexa-front',
    token: '--bg-ink',
    cssVar: '--hexa-front',
    className: 'theme-hexa__layer theme-hexa__layer--front',
    zIndex: 3,
    enterDuration: THEME_REVEAL_ENTER_LAYER_MS,
    enterDelay: THEME_REVEAL_ENTER_STAGGER_MS * 2,
    exitDuration: THEME_REVEAL_EXIT_LAYER_MS,
    exitDelay: 0,
  },
];

export interface ThemeRevealPhaseTrack {
  fromTransform: string;
  toTransform: string;
  duration: number;
  delay: number;
  easing: string;
}

export interface ThemeRevealLayerSpec {
  id: ThemeRevealLayerId;
  token: ThemeRevealLayerToken;
  cssVar: '--hexa-back' | '--hexa-mid' | '--hexa-front';
  className: string;
  zIndex: number;
  enter: ThemeRevealPhaseTrack;
  exit: ThemeRevealPhaseTrack;
}

export interface ThemeRevealSpec {
  direction: ThemeRevealDirection;
  duration: number;
  enterMs: number;
  swapMs: number;
  exitStartMs: number;
  easing: string;
  baseSize: number;
  radius: number;
  targetScale: number;
  enterRotationDeg: number;
  exitRotationDeg: number;
  polygonPoints: string;
  layers: ThemeRevealLayerSpec[];
}

export const isThemeTransitionActive = isTransitionActive;
export const subscribeThemeTransition = subscribeTransition;

/**
 * Farthest corner distance divided by the hexagon apothem factor (cos 30deg),
 * with an 8% safety margin so a rotated rounded hexagon encloses all 4 corners.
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

function rotatePoint(radius: number, angle: number): Point {
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}

/**
 * 24-vertex rounded liquid hexagon (6 sides x 4 quadratic Bezier samples).
 * Rendered once as a lightweight vector <polygon>; animated strictly via GPU transform.
 */
export function projectHexagonPolygon(
  origin: ThemeRevealOrigin,
  cornerRadius: number,
  rotationRad: number
): Point[] {
  const points: Point[] = [];
  const corners: Point[] = [];
  for (let index = 0; index < 6; index += 1) {
    corners.push(
      rotatePoint(cornerRadius, rotationRad + (index * Math.PI) / 3)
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
      points.push({ x: origin.x + bx, y: origin.y + by });
    }
  }
  return points;
}

function buildStaticSvgPolygonPoints(): string {
  const points = projectHexagonPolygon({ x: 50, y: 50 }, 50, 0);
  return points
    .map((point) => `${point.x.toFixed(3)},${point.y.toFixed(3)}`)
    .join(' ');
}

export const THEME_REVEAL_POLYGON_POINTS = buildStaticSvgPolygonPoints();

function formatTransform(scale: number, rotationDeg: number): string {
  return `translate3d(0, 0, 0) scale(${scale.toFixed(4)}) rotate(${rotationDeg.toFixed(2)}deg)`;
}

/**
 * Builds the 2-beat GPU compositor spec (Enter cover -> silent theme swap ->
 * Exit reveal) using the exact PageCurtain S-curve cubic-bezier(0.76, 0, 0.24, 1).
 */
export function buildThemeRevealSpec(
  origin: ThemeRevealOrigin,
  viewport: ThemeRevealViewport,
  direction: ThemeRevealDirection
): ThemeRevealSpec {
  const radius = revealRadius(origin, viewport);
  const targetScale = (radius * 2) / THEME_REVEAL_BASE_SIZE;
  const twistSign = direction === 'to-light' ? 1 : -1;
  const enterRotationDeg = twistSign * THEME_REVEAL_ROTATION_DEG;
  const exitRotationDeg = twistSign * THEME_REVEAL_ROTATION_DEG * 2;

  const enterStart = formatTransform(THEME_REVEAL_MIN_SCALE, 0);
  const covered = formatTransform(targetScale, enterRotationDeg);
  const exitEnd = formatTransform(THEME_REVEAL_MIN_SCALE, exitRotationDeg);

  const layers: ThemeRevealLayerSpec[] = THEME_REVEAL_LAYERS.map((layer) => ({
    id: layer.id,
    token: layer.token,
    cssVar: layer.cssVar,
    className: layer.className,
    zIndex: layer.zIndex,
    enter: {
      fromTransform: enterStart,
      toTransform: covered,
      duration: layer.enterDuration,
      delay: layer.enterDelay,
      easing: THEME_REVEAL_EASING,
    },
    exit: {
      fromTransform: covered,
      toTransform: exitEnd,
      duration: layer.exitDuration,
      delay: layer.exitDelay,
      easing: THEME_REVEAL_EASING,
    },
  }));

  return {
    direction,
    duration: THEME_REVEAL_TOTAL_MS,
    enterMs: THEME_REVEAL_ENTER_MS,
    swapMs: THEME_REVEAL_SWAP_MS,
    exitStartMs: THEME_REVEAL_EXIT_START_MS,
    easing: THEME_REVEAL_EASING,
    baseSize: THEME_REVEAL_BASE_SIZE,
    radius,
    targetScale,
    enterRotationDeg,
    exitRotationDeg,
    polygonPoints: THEME_REVEAL_POLYGON_POINTS,
    layers,
  };
}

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

function createHexaLayerSvg(
  layer: ThemeRevealLayerSpec,
  polygonPoints: string,
  sizePx: string,
  leftPx: string,
  topPx: string
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', layer.className);
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.dataset.hexaLayer = layer.id;
  svg.style.width = sizePx;
  svg.style.height = sizePx;
  svg.style.left = leftPx;
  svg.style.top = topPx;
  svg.style.transform = layer.enter.fromTransform;

  const polygon = document.createElementNS(SVG_NS, 'polygon');
  polygon.setAttribute('points', polygonPoints);
  polygon.setAttribute('fill', 'currentColor');
  svg.appendChild(polygon);

  return svg;
}

/**
 * Orchestrates silky 60/120/144Hz GPU-composited Dark <-> Light transitions:
 * - Zero View Transition snapshot stall and zero clip-path mask passes
 * - 3 staggered inline-SVG liquid hexagon layers matching PageCurtain tokens & S-curve
 * - Outgoing palette pinned on overlay so the mid-veil theme swap has zero flash
 * - Shared transition lock + generation token + background rAF pause/resume
 */
export function createThemeReveal(): ThemeRevealController {
  let activeOverlay: HTMLElement | null = null;
  let activeAnimations: Animation[] = [];
  let timers: number[] = [];
  let generation = 0;
  let releaseLock: (() => void) | null = null;

  const releaseCurrentLock = (): void => {
    const release = releaseLock;
    releaseLock = null;
    release?.();
  };

  const clearTimers = (): void => {
    for (const id of timers) {
      window.clearTimeout(id);
    }
    timers = [];
  };

  const cancelAnimations = (): void => {
    for (const animation of activeAnimations) {
      try {
        animation.cancel();
      } catch {
        /* already detached */
      }
    }
    activeAnimations = [];
  };

  const removeOverlay = (): void => {
    if (activeOverlay) {
      try {
        activeOverlay.remove();
      } catch {
        /* already detached */
      }
      activeOverlay = null;
    }
    if (typeof document !== 'undefined') {
      for (const stray of document.querySelectorAll<HTMLElement>(
        '.theme-hexa'
      )) {
        stray.remove();
      }
    }
  };

  const clearFlags = (): void => {
    clearTimers();
    cancelAnimations();
    removeOverlay();
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.vtDir;
    }
    releaseCurrentLock();
  };

  return {
    cancel(): void {
      generation += 1;
      clearFlags();
    },
    run(
      apply: () => void,
      direction: ThemeRevealDirection,
      originInput?: Element | ThemeRevealOrigin | null
    ): void {
      const canAnimate =
        typeof Element !== 'undefined' &&
        typeof Element.prototype.animate === 'function';

      if (prefersReducedMotion() || !canAnimate) {
        generation += 1;
        clearFlags();
        apply();
        return;
      }

      const release = acquireTransition('theme');
      if (!release) return;
      releaseLock = release;

      const myGeneration = generation + 1;
      generation = myGeneration;
      clearTimers();
      cancelAnimations();
      removeOverlay();

      const root = document.documentElement;
      const origin = resolveOrigin(originInput);
      const spec = buildThemeRevealSpec(
        origin,
        { width: window.innerWidth, height: window.innerHeight },
        direction
      );

      // Pin outgoing palette tokens on the overlay before the hidden swap so
      // the veil stays rock-solid while the page underneath switches theme.
      const computed = window.getComputedStyle(root);
      const overlay = document.createElement('div');
      overlay.className = 'theme-hexa';
      overlay.dataset.direction = direction;
      overlay.dataset.phase = 'enter';
      overlay.setAttribute('aria-hidden', 'true');

      for (const layer of spec.layers) {
        const resolved = computed.getPropertyValue(layer.token).trim();
        if (resolved) {
          overlay.style.setProperty(layer.cssVar, resolved);
        }
      }

      const leftPx = `${(origin.x - spec.baseSize / 2).toFixed(2)}px`;
      const topPx = `${(origin.y - spec.baseSize / 2).toFixed(2)}px`;
      const sizePx = `${spec.baseSize}px`;

      const layerElements = spec.layers.map((layer) => {
        const element = createHexaLayerSvg(
          layer,
          spec.polygonPoints,
          sizePx,
          leftPx,
          topPx
        );
        overlay.appendChild(element);
        return { layer, element };
      });

      root.dataset.vtDir = direction;
      document.body.appendChild(overlay);
      activeOverlay = overlay;

      const finishIfCurrent = (): void => {
        if (generation !== myGeneration) return;
        clearFlags();
      };

      try {
        const enterAnims = layerElements.map(({ layer, element }) =>
          element.animate(
            [
              { transform: layer.enter.fromTransform },
              { transform: layer.enter.toTransform },
            ],
            {
              duration: layer.enter.duration,
              delay: layer.enter.delay,
              easing: layer.enter.easing,
              fill: 'both',
            }
          )
        );
        activeAnimations = enterAnims;
      } catch {
        clearFlags();
        apply();
        return;
      }

      const swapTimer = window.setTimeout(() => {
        if (generation !== myGeneration) return;
        try {
          apply();
        } catch {
          clearFlags();
        }
      }, spec.swapMs);

      const exitTimer = window.setTimeout(() => {
        if (generation !== myGeneration) return;
        overlay.dataset.phase = 'exit';
        const previousAnims = activeAnimations;
        const exitAnims: Animation[] = [];
        try {
          for (const { layer, element } of layerElements) {
            element.style.transform = layer.exit.fromTransform;
            exitAnims.push(
              element.animate(
                [
                  { transform: layer.exit.fromTransform },
                  { transform: layer.exit.toTransform },
                ],
                {
                  duration: layer.exit.duration,
                  delay: layer.exit.delay,
                  easing: layer.exit.easing,
                  fill: 'both',
                }
              )
            );
          }
          for (const prev of previousAnims) {
            try {
              prev.cancel();
            } catch {
              /* ignored */
            }
          }
          activeAnimations = exitAnims;
        } catch {
          finishIfCurrent();
          return;
        }

        Promise.allSettled(
          exitAnims.map((animation) => animation.finished)
        ).then(finishIfCurrent, finishIfCurrent);
      }, spec.exitStartMs);

      const safetyTimer = window.setTimeout(
        finishIfCurrent,
        spec.duration + 120
      );
      timers.push(swapTimer, exitTimer, safetyTimer);
    },
  };
}
