export const OCTAGON_TOTAL_FRAMES = 15;
export const OCTAGON_POLYGON_SIDES = 8;
export const OCTAGON_DURATION_MS = 750;

export interface OctagonOrigin {
  x: number;
  y: number;
}

export interface OctagonViewport {
  width: number;
  height: number;
}

/** Furthest corner distance * 1.1 so the final octagon always covers the viewport. */
export function octagonRadius(
  origin: OctagonOrigin,
  viewport: OctagonViewport
): number {
  const farthest = Math.hypot(
    Math.max(origin.x, viewport.width - origin.x),
    Math.max(origin.y, viewport.height - origin.y)
  );
  return farthest * 1.1;
}

/** 16 keyframes (i = 0..15) of an 8-point rotating, wobbling polygon. */
export function buildOctagonFrames(
  origin: OctagonOrigin,
  viewport: OctagonViewport
): string[] {
  const radius = octagonRadius(origin, viewport);
  const frames: string[] = [];
  for (let i = 0; i <= OCTAGON_TOTAL_FRAMES; i += 1) {
    const progress = i / OCTAGON_TOTAL_FRAMES;
    const easeOut = 1 - Math.pow(1 - progress, 4);
    const rotation = progress * (Math.PI / 4);
    const wobble = 30 * (1 - progress);
    const currentR = radius * easeOut;
    const points: string[] = [];
    for (let j = 0; j < OCTAGON_POLYGON_SIDES; j += 1) {
      const angle = rotation + (j * Math.PI * 2) / OCTAGON_POLYGON_SIDES;
      const r = currentR + Math.sin(angle * 2 + progress * 3) * wobble;
      const x = origin.x + Math.cos(angle) * r;
      const y = origin.y + Math.sin(angle) * r;
      points.push(`${x.toFixed(2)}px ${y.toFixed(2)}px`);
    }
    frames.push(`polygon(${points.join(', ')})`);
  }
  return frames;
}

interface ViewTransitionHandle {
  ready?: Promise<void>;
  finished?: Promise<void>;
  skipTransition?: () => void;
}

type ViewTransitionStarter = (
  callback: () => void | Promise<void>
) => ViewTransitionHandle;

export interface OctagonRevealController {
  run: (apply: () => void, originEl?: Element | null) => void;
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
 * Orchestrates the View Transition API with a generation token so re-clicks
 * skip the running transition instead of stacking animations.
 */
export function createOctagonReveal(): OctagonRevealController {
  let active: ViewTransitionHandle | null = null;
  let generation = 0;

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
    },
    run(apply: () => void, originEl?: Element | null): void {
      // shortcut: no clip-path fallback when View Transitions are unsupported;
      // revisit if older-browser reveal parity becomes a requirement.
      const starter = (
        document as Document & { startViewTransition?: ViewTransitionStarter }
      ).startViewTransition;
      if (prefersReducedMotion() || typeof starter !== 'function') {
        generation += 1;
        skipActive();
        apply();
        return;
      }

      const myGeneration = generation + 1;
      generation = myGeneration;
      skipActive();

      const root = document.documentElement;
      const rect = originEl?.getBoundingClientRect();
      const origin: OctagonOrigin =
        rect && rect.width > 0 && rect.height > 0
          ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
          : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      const frames = buildOctagonFrames(origin, {
        width: window.innerWidth,
        height: window.innerHeight,
      });

      let transition: ViewTransitionHandle;
      try {
        transition = starter.call(document, () => {
          apply();
        });
      } catch {
        try {
          apply();
        } catch {
          /* theme callback failed */
        }
        return;
      }
      active = transition;

      const animateNewRoot = (): void => {
        if (generation !== myGeneration) return;
        try {
          root.animate(
            { clipPath: frames },
            {
              duration: OCTAGON_DURATION_MS,
              easing: 'linear',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        } catch {
          /* pseudo-element animation unsupported; keep the instant theme swap */
        }
      };

      if (transition.ready) {
        transition.ready.then(animateNewRoot, () => {
          /* skipped before ready */
        });
      } else {
        animateNewRoot();
      }

      const cleanup = (): void => {
        if (active === transition) active = null;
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
