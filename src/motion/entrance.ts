import type { DestroyFn, EntranceConfig } from './types';

const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
const POWER3 = 'cubic-bezier(0.215, 0.61, 0.355, 1)';

const rise = (): Keyframe[] => [
  { opacity: 0, transform: 'translate3d(0, 18px, 0)' },
  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
];

/**
 * Hero entrance timeline (Web Animations API only).
 * Synchronizes back & front giant letter layers by letter index.
 */
export function playEntrance(
  root: HTMLElement,
  { animateIntro }: EntranceConfig
): DestroyFn {
  const giantLayers = Array.from(root.querySelectorAll<HTMLElement>('.vh-giant'));
  const quantum = root.querySelector<HTMLElement>('.vh-quantum');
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
  const cleanups: Array<() => void> = [];

  const anim = (
    el: Element | null | undefined,
    frames: Keyframe[],
    options: KeyframeAnimationOptions
  ): void => {
    if (!el) return;
    animations.push(el.animate(frames, { fill: 'both', ...options }));
  };

  anim(
    quantum,
    [
      { opacity: 0, transform: 'scale(0.92)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
    { duration: 1200, delay: 80, easing: EXPO }
  );

  // Sync back + front giant letter layers by letter index (65ms stagger)
  for (const layer of giantLayers) {
    const inners = Array.from(layer.querySelectorAll<HTMLElement>('.vh-ch__in'));
    inners.forEach((inner, i) => {
      anim(
        inner,
        [{ transform: 'translate3d(0, 104%, 0)' }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: 1150, delay: i * 65, easing: EXPO }
      );
    });
  }

  if (portrait) {
    const mobilePortraitQuery = window.matchMedia('(max-width: 900px)');
    const portraitX = mobilePortraitQuery.matches ? '0px' : '-50%';
    const portraitAnim = portrait.animate(
      [
        { opacity: 0, transform: 'translate3d(' + portraitX + ', 22%, 0)' },
        { opacity: 1, transform: 'translate3d(' + portraitX + ', 0, 0)' },
      ],
      { fill: 'both', duration: 1350, delay: 160, easing: EXPO }
    );
    animations.push(portraitAnim);
    const releasePortraitFill = (): void => {
      try {
        portraitAnim.cancel();
      } catch {
        /* animation already detached */
      }
    };
    void portraitAnim.finished.then(releasePortraitFill, () => {});
    mobilePortraitQuery.addEventListener('change', releasePortraitFill);
    cleanups.push(() =>
      mobilePortraitQuery.removeEventListener('change', releasePortraitFill)
    );
  }

  titleLines.forEach((line, i) => {
    anim(
      line,
      [{ transform: 'translate3d(0, 112%, 0)' }, { transform: 'translate3d(0, 0, 0)' }],
      { duration: 950, delay: 300 + i * 80, easing: EXPO }
    );
  });

  anim(label, rise(), { duration: 680, delay: 380, easing: POWER3 });

  if (animateIntro) {
    anim(intro, rise(), { duration: 720, delay: 440, easing: POWER3 });
  }

  anim(btns, rise(), { duration: 720, delay: 620, easing: POWER3 });
  anim(socials, rise(), { duration: 720, delay: 720, easing: POWER3 });

  metaItems.forEach((item, i) => {
    anim(item, rise(), {
      duration: 680,
      delay: 460 + i * 60,
      easing: POWER3,
    });
  });

  return () => {
    for (const cleanup of cleanups) cleanup();
    cleanups.length = 0;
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
