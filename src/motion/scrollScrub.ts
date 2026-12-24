import { subscribeScroll } from '../lib/scroll';
import type { DestroyFn, ScrollScrubConfig } from './types';

const PIN_QUERY = '(min-width: 901px)';
const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

/**
 * Sticky scroll-linked hero scrub.
 * Smoothing: current += (target - current) * 0.22 per frame.
 * Layout is measured on resize/mode changes; the scroll path only reads scrollY.
 * All styling is written straight to DOM nodes (zero React state updates).
 */
export function createScrollScrub(
  hero: HTMLElement,
  { reduced, onProgress }: ScrollScrubConfig
): DestroyFn {
  if (reduced) {
    hero.classList.remove('is-pinned');
    onProgress?.(0);
    return () => {};
  }

  const giantChars = Array.from(hero.querySelectorAll<HTMLElement>('.vh-ch'));
  const portraitInner = hero.querySelector<HTMLElement>('.vh-portrait__inner');
  const copy = hero.querySelector<HTMLElement>('.vh-copy');
  const meta = hero.querySelector<HTMLElement>('.vh-meta');
  const pinQuery = window.matchMedia(PIN_QUERY);
  const count = giantChars.length;

  let target = 0;
  let current = 0;
  let running = false;
  let rafId = 0;
  let destroyed = false;
  let pinned = false;
  let heroTop = 0;
  let heroHeight = 1;

  function measure(): void {
    const rect = hero.getBoundingClientRect();
    heroTop = rect.top + window.scrollY;
    heroHeight = Math.max(hero.offsetHeight, 1);
  }

  function syncMode(): void {
    pinned = pinQuery.matches;
    hero.classList.toggle('is-pinned', pinned);
    measure();
  }

  function apply(p: number): void {
    onProgress?.(p);

    giantChars.forEach((ch, i) => {
      const shift = (((i - (count - 1) / 2) * 26 * p) as number).toFixed(2);
      ch.style.transform = `translate3d(${shift}%, 0, 0)`;
      ch.style.opacity = String(1 - 0.88 * p);
    });

    if (portraitInner) {
      portraitInner.style.transform = `translate3d(0, ${(-8 * p).toFixed(2)}%, 0) scale(${(
        1 +
        0.06 * p
      ).toFixed(4)})`;
    }

    const copyFade = clamp((p - 0.3) / 0.45, 0, 1);
    if (copy) {
      copy.style.opacity = String(1 - copyFade);
      copy.style.transform = `translate3d(0, ${(-40 * copyFade).toFixed(2)}%, 0)`;
    }

    const metaFade = clamp((p - 0.25) / 0.35, 0, 1);
    if (meta) meta.style.opacity = String(1 - metaFade);
  }

  function frame(): void {
    if (destroyed) return;
    current += (target - current) * 0.22;
    apply(current);
    if (Math.abs(target - current) > 0.0005) {
      rafId = requestAnimationFrame(frame);
    } else {
      current = target;
      apply(current);
      running = false;
      rafId = 0;
    }
  }

  function onScroll(): void {
    if (destroyed) return;
    const range = pinned
      ? Math.max(heroHeight - window.innerHeight, 1)
      : heroHeight;
    target = clamp(-(heroTop - window.scrollY) / range, 0, 1);
    if (!running) {
      running = true;
      rafId = requestAnimationFrame(frame);
    }
  }

  function onResize(): void {
    syncMode();
    onScroll();
  }

  const unsubscribeScroll = subscribeScroll(onScroll);
  window.addEventListener('resize', onResize, { passive: true });
  pinQuery.addEventListener('change', onResize);
  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    resizeObserver.observe(hero);
  }

  syncMode();
  onScroll();

  return () => {
    destroyed = true;
    running = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    unsubscribeScroll();
    window.removeEventListener('resize', onResize);
    pinQuery.removeEventListener('change', onResize);
    resizeObserver?.disconnect();
    hero.classList.remove('is-pinned');
    giantChars.forEach((ch) => {
      ch.style.transform = '';
      ch.style.opacity = '';
    });
    if (portraitInner) portraitInner.style.transform = '';
    if (copy) {
      copy.style.opacity = '';
      copy.style.transform = '';
    }
    if (meta) meta.style.opacity = '';
    onProgress?.(0);
  };
}
