import type { DestroyFn, EntranceConfig } from './types';

const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
const POWER3 = 'cubic-bezier(0.215, 0.61, 0.355, 1)';

const rise = (): Keyframe[] => [
  { opacity: 0, transform: 'translateY(16px)' },
  { opacity: 1, transform: 'translateY(0)' },
];

/**
 * Hero entrance timeline (Web Animations API only).
 * Returns destroy() that cancels every created Animation.
 */
export function playEntrance(
  root: HTMLElement,
  { animateIntro }: EntranceConfig
): DestroyFn {
  const giantInners = Array.from(
    root.querySelectorAll<HTMLElement>('.vh-ch__in')
  );
  const portrait = root.querySelector<HTMLElement>('.vh-portrait');
  const titleLines = Array.from(
    root.querySelectorAll<HTMLElement>('.vh-line > span')
  );
  const label = root.querySelector<HTMLElement>('.vh-label');
  const intro = root.querySelector<HTMLElement>('.vh-intro');
  const btns = root.querySelector<HTMLElement>('.vh-btns');
  const socials = root.querySelector<HTMLElement>('.vh-socials');
  const metaItems = Array.from(
    root.querySelectorAll<HTMLElement>('.vh-meta > *')
  );

  const animations: Animation[] = [];

  const anim = (
    el: Element | null | undefined,
    frames: Keyframe[],
    options: KeyframeAnimationOptions
  ): void => {
    if (!el) return;
    animations.push(el.animate(frames, { fill: 'both', ...options }));
  };

  // Giant letters rise one by one (80ms stagger, 1.3s expo.out)
  giantInners.forEach((inner, i) => {
    anim(
      inner,
      [{ transform: 'translateY(102%)' }, { transform: 'translateY(0)' }],
      { duration: 1300, delay: i * 80, easing: EXPO }
    );
  });

  // Portrait fades/slides in at 0.25s over 1.6s
  anim(
    portrait,
    [
      { opacity: 0, transform: 'translate(-50%, 28%)' },
      { opacity: 1, transform: 'translate(-50%, 0)' },
    ],
    { duration: 1600, delay: 250, easing: EXPO }
  );

  // Masked title lines (1.1s expo.out, 90ms stagger, start 550ms)
  titleLines.forEach((line, i) => {
    anim(
      line,
      [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
      { duration: 1100, delay: 550 + i * 90, easing: EXPO }
    );
  });

  anim(label, rise(), { duration: 800, delay: 700, easing: POWER3 });

  if (animateIntro) {
    anim(intro, rise(), { duration: 800, delay: 760, easing: POWER3 });
  }

  anim(btns, rise(), { duration: 800, delay: 1500, easing: POWER3 });
  anim(socials, rise(), { duration: 800, delay: 1640, easing: POWER3 });

  metaItems.forEach((item, i) => {
    anim(item, rise(), {
      duration: 800,
      delay: 720 + i * 60,
      easing: POWER3,
    });
  });

  return () => {
    for (const animation of animations) {
      try {
        animation.cancel();
      } catch {
        /* animation already detached */
      }
    }
    animations.length = 0;
  };
}
