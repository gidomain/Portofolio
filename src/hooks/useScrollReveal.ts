import { useLayoutEffect, type RefObject } from 'react';
import { subscribeScroll } from '../lib/scroll';

const REVEAL_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const REVEAL_SELECTOR = '[data-aos], [data-reveal]';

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

function readType(el: HTMLElement): string {
  return el.dataset.aos || el.dataset.reveal || 'fade-up';
}

function showNow(el: HTMLElement): void {
  el.style.opacity = '1';
  el.style.transform = 'none';
}

function clear(el: HTMLElement): void {
  el.style.opacity = '';
  el.style.transform = '';
}

/**
 * Lightweight AOS replacement: IntersectionObserver + WAAPI, no dependency,
 * no React state. Handles `[data-reveal]` and legacy `[data-aos]` elements.
 * Anything already inside or above the viewport at mount, after an anchor
 * jump, or after any instant scroll is revealed immediately (opacity 1,
 * transform none) so content can never stay stuck invisible. Reduced motion
 * skips animation entirely.
 */
export function useScrollReveal(
  rootRef: RefObject<HTMLElement | null>,
  reduced: boolean
): void {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)
    );
    if (!nodes.length) return;

    if (reduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach(clear);
      return;
    }

    const animations = new Map<HTMLElement, Animation>();
    const pending = new Set<HTMLElement>();
    const rafIds = new Set<number>();
    let disposed = false;
    let observer: IntersectionObserver | null = null;

    const queueRaf = (callback: () => void): void => {
      const id = requestAnimationFrame(() => {
        rafIds.delete(id);
        if (!disposed) callback();
      });
      rafIds.add(id);
    };

    const cancelAnim = (el: HTMLElement): void => {
      const animation = animations.get(el);
      if (!animation) return;
      animations.delete(el);
      try {
        animation.cancel();
      } catch {
        /* animation already detached */
      }
    };

    const reveal = (el: HTMLElement, animate: boolean): void => {
      pending.delete(el);
      observer?.unobserve(el);
      cancelAnim(el);

      if (!animate) {
        showNow(el);
        return;
      }

      const duration = Number(el.dataset.aosDuration) || 460;
      const delay = Number(el.dataset.aosDelay) || 0;
      const from = revealFrom(readType(el));
      // Keep the settled inline state explicit even if the animation is cancelled.
      showNow(el);
      const animation = el.animate(
        [
          { opacity: 0, transform: from },
          { opacity: 1, transform: 'none' },
        ],
        { duration, delay, easing: REVEAL_EASING, fill: 'both' }
      );
      animations.set(el, animation);
      const settle = (): void => {
        if (animations.get(el) !== animation) return;
        animations.delete(el);
        showNow(el);
        try {
          animation.cancel();
        } catch {
          /* animation already detached */
        }
      };
      animation.finished.then(settle, () => {
        /* cancelled elsewhere */
      });
    };

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          if (pending.has(el)) reveal(el, true);
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
    );

    const mountLimit = window.innerHeight * 0.96;
    for (const el of nodes) {
      if (el.getBoundingClientRect().top <= mountLimit) {
        showNow(el);
      } else {
        el.style.opacity = '0';
        el.style.transform = revealFrom(readType(el));
        pending.add(el);
        observer.observe(el);
      }
    }

    // rAF-throttled sweep for instant jumps (anchor clicks, hashchange, fast scroll).
    const sweep = (): void => {
      if (disposed || !pending.size) return;
      const limit = window.innerHeight * 0.96;
      for (const el of Array.from(pending)) {
        if (!el.isConnected) {
          pending.delete(el);
          observer?.unobserve(el);
          continue;
        }
        if (el.getBoundingClientRect().top <= limit) reveal(el, false);
      }
    };

    const schedule = (): void => {
      if (!disposed && rafIds.size === 0) queueRaf(sweep);
    };

    const onAnchorClick = (event: Event): void => {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest('a[href^="#"]')) {
        return;
      }
      queueRaf(() => {
        schedule();
        queueRaf(schedule);
      });
    };

    const unsubscribeScroll = subscribeScroll(schedule);
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('hashchange', schedule);
    document.addEventListener('click', onAnchorClick);

    return () => {
      disposed = true;
      observer?.disconnect();
      for (const id of rafIds) cancelAnimationFrame(id);
      rafIds.clear();
      unsubscribeScroll();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      document.removeEventListener('click', onAnchorClick);
      for (const animation of animations.values()) {
        try {
          animation.cancel();
        } catch {
          /* animation already detached */
        }
      }
      animations.clear();
      pending.clear();
      nodes.forEach(clear);
    };
  }, [reduced, rootRef]);
}
