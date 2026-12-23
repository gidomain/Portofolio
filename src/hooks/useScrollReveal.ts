import { useLayoutEffect, type RefObject } from 'react';

const REVEAL_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

function revealFrom(type: string): string {
  switch (type) {
    case 'fade-up':
      return 'translate3d(0, 40px, 0)';
    case 'fade-down':
      return 'translate3d(0, -40px, 0)';
    case 'fade-left':
      return 'translate3d(40px, 0, 0)';
    case 'fade-right':
      return 'translate3d(-40px, 0, 0)';
    case 'flip-up':
      return 'perspective(600px) rotateX(45deg)';
    case 'flip-down':
      return 'perspective(600px) rotateX(-45deg)';
    case 'zoom-out-left':
      return 'translate3d(-40px, 0, 0) scale(0.85)';
    case 'zoom-in-right':
      return 'translate3d(40px, 0, 0) scale(0.9)';
    case 'zoom-in':
      return 'scale(0.9)';
    case 'zoom-out':
      return 'scale(1.1)';
    default:
      return 'translate3d(0, 32px, 0)';
  }
}

/**
 * Lightweight AOS replacement: IntersectionObserver + WAAPI, no dependency.
 * Honors `data-aos`, `data-aos-duration`, `data-aos-delay` on legacy sections.
 * Skips everything (content stays visible) when reduced motion is requested.
 */
export function useScrollReveal(
  rootRef: RefObject<HTMLElement | null>,
  reduced: boolean
): void {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>('[data-aos]')
    );
    const clear = (el: HTMLElement): void => {
      el.style.opacity = '';
      el.style.transform = '';
    };

    if (reduced) {
      nodes.forEach(clear);
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach(clear);
      return;
    }

    const animations = new Map<HTMLElement, Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          observer.unobserve(el);
          const duration = Number(el.dataset.aosDuration) || 400;
          const delay = Number(el.dataset.aosDelay) || 0;
          const from = revealFrom(el.dataset.aos ?? 'fade-up');
          clear(el);
          const animation = el.animate(
            [
              { opacity: 0, transform: from },
              { opacity: 1, transform: 'none' },
            ],
            { duration, delay, easing: REVEAL_EASING, fill: 'both' }
          );
          animations.set(el, animation);
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
    );

    for (const el of nodes) {
      el.style.opacity = '0';
      el.style.transform = revealFrom(el.dataset.aos ?? 'fade-up');
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
      for (const animation of animations.values()) {
        try {
          animation.cancel();
        } catch {
          /* animation already detached */
        }
      }
      animations.clear();
      nodes.forEach(clear);
    };
  }, [reduced, rootRef]);
}
