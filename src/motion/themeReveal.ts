export const THEME_REVEAL_TO_LIGHT_MS = 620;
export const THEME_REVEAL_TO_DARK_MS = 620;
export const THEME_REVEAL_SAFETY_SCALE = 1.08;
export const THEME_REVEAL_EASING = 'linear';
export const THEME_REVEAL_FRAME_COUNT = 48;
export const THEME_REVEAL_VERTEX_COUNT = 24;
export const THEME_REVEAL_ROTATION_RAD = Math.PI / 7.5;

const HEX_APOTHEM_FACTOR = Math.cos(Math.PI / 6);
const CORNER_ROUNDING = 0.16;

export type ThemeRevealDirection = 'to-light' | 'to-dark';

export interface ThemeRevealOrigin {
  x: number;
  y: number;
}

export interface ThemeRevealViewport {
  width: number;
  height: number;
}

export interface ThemeRevealSpec {
  direction: ThemeRevealDirection;
  pseudoElement: '::view-transition-new(root)' | '::view-transition-old(root)';
  duration: number;
  easing: string;
  radius: number;
  clipPath: string[];
}

type ThemeTransitionListener = (active: boolean) => void;

let transitionActive = false;
const transitionListeners = new Set<ThemeTransitionListener>();

export function isThemeTransitionActive(): boolean {
  return transitionActive;
}

export function setThemeTransitionActive(active: boolean): void {
  if (transitionActive === active) return;
  transitionActive = active;
  for (const listener of transitionListeners) {
    listener(active);
  }
}

export function subscribeThemeTransition(
  listener: ThemeTransitionListener
): () => void {
  transitionListeners.add(listener);
  return () => {
    transitionListeners.delete(listener);
  };
}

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

function easeOutQuartic(progress: number): number {
  return 1 - Math.pow(1 - progress, 4);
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
 * Builds the 48-keyframe liquid hexagon droplet clip-path track.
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
    const eased = easeOutQuartic(timeProgress);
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
 * Directional GPU clip-path choreography:
 * - to-light: liquid hexagon droplet spreads outward on
 *   ::view-transition-new(root) (0 -> R)
 * - to-dark: liquid hexagon droplet contracts inward on
 *   ::view-transition-old(root) (R -> 0)
 */
export function buildThemeRevealSpec(
  origin: ThemeRevealOrigin,
  viewport: ThemeRevealViewport,
  direction: ThemeRevealDirection
): ThemeRevealSpec {
  const radius = revealRadius(origin, viewport);
  const clipPath = buildThemeRevealFrames(origin, viewport, direction);

  if (direction === 'to-light') {
    return {
      direction,
      pseudoElement: '::view-transition-new(root)',
      duration: THEME_REVEAL_TO_LIGHT_MS,
      easing: THEME_REVEAL_EASING,
      radius,
      clipPath,
    };
  }

  return {
    direction,
    pseudoElement: '::view-transition-old(root)',
    duration: THEME_REVEAL_TO_DARK_MS,
    easing: THEME_REVEAL_EASING,
    radius,
    clipPath,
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
    originEl?: Element | null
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

/**
 * Orchestrates two-way Dark <-> Light View Transitions with:
 * - generation token + skipTransition() rapid-click race protection
 * - pre-snapshot html[data-vt-dir] guard disabling @property interpolation
 * - background rAF pause/resume during the transition window
 */
export function createThemeReveal(): ThemeRevealController {
  let active: ViewTransitionHandle | null = null;
  let generation = 0;

  const clearFlags = (): void => {
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.vtDir;
    }
    setThemeTransitionActive(false);
  };

  const skipActive = (): void => {
    if (!active) return;
    const previous = active;
    active = null;
    try {
      previous.skipTransition?.();
    } catch {
      /* transition already finished */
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
      originEl?: Element | null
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

      const myGeneration = generation + 1;
      generation = myGeneration;
      skipActive();

      const root = document.documentElement;
      const rect = originEl?.getBoundingClientRect();
      const origin: ThemeRevealOrigin =
        rect && rect.width > 0 && rect.height > 0
          ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
          : { x: window.innerWidth / 2, y: window.innerHeight / 2 };

      const spec = buildThemeRevealSpec(
        origin,
        { width: window.innerWidth, height: window.innerHeight },
        direction
      );

      root.dataset.vtDir = direction;
      setThemeTransitionActive(true);

      let transition: ViewTransitionHandle;
      try {
        transition = starter.call(document, () => {
          apply();
        });
      } catch {
        clearFlags();
        try {
          apply();
        } catch {
          /* theme callback failed */
        }
        return;
      }
      active = transition;

      const animateRoot = (): void => {
        if (generation !== myGeneration) return;
        try {
          root.animate(
            { clipPath: spec.clipPath },
            {
              duration: spec.duration,
              easing: spec.easing,
              fill: 'forwards',
              pseudoElement: spec.pseudoElement,
            }
          );
        } catch {
          /* pseudo-element animation unsupported; keep the instant theme swap */
        }
      };

      if (transition.ready) {
        transition.ready.then(animateRoot, () => {
          /* skipped before ready */
        });
      } else {
        animateRoot();
      }

      const cleanup = (): void => {
        if (active === transition) active = null;
        if (generation === myGeneration) {
          clearFlags();
        }
      };

      if (transition.finished) {
        transition.finished.then(cleanup, cleanup).catch(() => {
          /* ignored */
        });
      } else {
        cleanup();
      }
    },
  };
}
