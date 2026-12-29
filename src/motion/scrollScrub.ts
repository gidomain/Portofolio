import { subscribeScroll } from '../lib/scroll';
import {
  isThemeTransitionActive,
  subscribeThemeTransition,
} from './themeReveal';
import type { DestroyFn, ScrollScrubConfig } from './types';

const PIN_QUERY = '(min-width: 901px)';
const POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

/**
 * Sticky scroll-linked hero scrub + smooth desktop 3D pointer parallax.
 * Writes directly to element transforms with zero React state. Pointer
 * parallax targets individual elements instead of inherited CSS variables on
 * the hero stage, so moving the pointer does not invalidate the whole hero
 * subtree every frame.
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

  const stage = hero.querySelector<HTMLElement>('.vh-stage');
  const giantLayers = Array.from(hero.querySelectorAll<HTMLElement>('.vh-giant')).map(
    (layer) => Array.from(layer.querySelectorAll<HTMLElement>('.vh-ch'))
  );
  const portraitInner = hero.querySelector<HTMLElement>('.vh-portrait__inner');
  const copy = hero.querySelector<HTMLElement>('.vh-copy');
  const meta = hero.querySelector<HTMLElement>('.vh-meta');
  // `.vh-quantum` is owned by the intro WAAPI animation and its rings are
  // hidden, and `.vh-portrait__inner::after` is transparent via CSS guard.
  // Only these five visible layers follow the pointer parallax.
  const parallax = {
    giantBack: stage?.querySelector<HTMLElement>('.vh-giant--back') ?? null,
    giantFront: stage?.querySelector<HTMLElement>('.vh-giant--front') ?? null,
    portraitTilt: stage?.querySelector<HTMLElement>('.vh-portrait__tilt') ?? null,
    lead: stage?.querySelector<HTMLElement>('.vh-lead') ?? null,
    side: stage?.querySelector<HTMLElement>('.vh-side') ?? null,
  };
  const pinQuery = window.matchMedia(PIN_QUERY);
  const pointerQuery = window.matchMedia(POINTER_QUERY);

  let target = 0;
  let current = 0;
  let running = false;
  let rafId = 0;
  let lastFrameTime = 0;
  let destroyed = false;
  let transitionActive = isThemeTransitionActive();
  let pinned = false;
  let heroTop = 0;
  let heroHeight = 1;

  // Pointer 3D parallax state (desktop hover/fine only, auto-sleeps when settled)
  let ptrTargetX = 0;
  let ptrTargetY = 0;
  let ptrX = 0;
  let ptrY = 0;
  let ptrRaf = 0;
  let lastPtrTime = 0;
  let stageRect: DOMRect | null = null;

  function measure(): void {
    const rect = hero.getBoundingClientRect();
    heroTop = rect.top + window.scrollY;
    heroHeight = Math.max(hero.offsetHeight, 1);
    stageRect = stage ? stage.getBoundingClientRect() : null;
  }

  function syncMode(): void {
    pinned = pinQuery.matches;
    hero.classList.toggle('is-pinned', pinned);
    measure();
  }

  function apply(p: number): void {
    onProgress?.(p);

    for (const chars of giantLayers) {
      const count = chars.length;
      chars.forEach((ch, i) => {
        const shift = ((i - (count - 1) / 2) * 26 * p).toFixed(2);
        ch.style.transform = `translate3d(${shift}%, 0, 0)`;
        ch.style.opacity = String(1 - 0.88 * p);
      });
    }

    if (portraitInner) {
      portraitInner.style.transform = `translate3d(0, ${(-8 * p).toFixed(2)}%, 0) scale(${(
        1 +
        0.065 * p
      ).toFixed(4)})`;
    }

    const copyFade = clamp((p - 0.28) / 0.44, 0, 1);
    if (copy) {
      copy.style.opacity = String(1 - copyFade);
      copy.style.transform = `translate3d(0, ${(-38 * copyFade).toFixed(2)}%, 0)`;
    }

    const metaFade = clamp((p - 0.22) / 0.35, 0, 1);
    if (meta) meta.style.opacity = String(1 - metaFade);

    if (p > 0.65 && (ptrTargetX !== 0 || ptrTargetY !== 0)) {
      ptrTargetX = 0;
      ptrTargetY = 0;
      schedulePointer();
    }
  }

  function frame(now: number = performance.now()): void {
    if (destroyed || transitionActive) {
      rafId = 0;
      running = false;
      lastFrameTime = 0;
      return;
    }
    const dt = lastFrameTime ? Math.min(Math.max((now - lastFrameTime) / 1000, 0.001), 0.05) : 1 / 60;
    lastFrameTime = now;
    const alpha = 1 - Math.exp(-18 * dt);
    current += (target - current) * alpha;
    apply(current);
    if (Math.abs(target - current) > 0.0005) {
      rafId = requestAnimationFrame(frame);
    } else {
      current = target;
      apply(current);
      running = false;
      rafId = 0;
      lastFrameTime = 0;
    }
  }

  function onScroll(): void {
    if (destroyed) return;
    const range = pinned
      ? Math.max(heroHeight - window.innerHeight, 1)
      : heroHeight;
    target = clamp(-(heroTop - window.scrollY) / range, 0, 1);
    if (!transitionActive && !running) {
      running = true;
      rafId = requestAnimationFrame(frame);
    }
  }

  function applyPointerParallax(x: number, y: number): void {
    if (parallax.giantBack) {
      parallax.giantBack.style.transform = `translate3d(${(-12 * x).toFixed(4)}px, ${(-8 * y).toFixed(4)}px, 0)`;
    }
    if (parallax.giantFront) {
      parallax.giantFront.style.transform = `translate3d(${(10 * x).toFixed(4)}px, ${(6 * y).toFixed(4)}px, 0)`;
    }
    if (parallax.portraitTilt) {
      parallax.portraitTilt.style.transform =
        `translate3d(${(14 * x).toFixed(4)}px, ${(9 * y).toFixed(4)}px, 0) ` +
        `rotateX(${(-3.2 * y).toFixed(4)}deg) rotateY(${(3.8 * x).toFixed(4)}deg)`;
    }
    if (parallax.lead) {
      parallax.lead.style.transform = `translate3d(${(6 * x).toFixed(4)}px, ${(4 * y).toFixed(4)}px, 0)`;
    }
    if (parallax.side) {
      parallax.side.style.transform = `translate3d(${(6 * x).toFixed(4)}px, ${(4 * y).toFixed(4)}px, 0)`;
    }
  }

  function pointerFrame(now: number = performance.now()): void {
    ptrRaf = 0;
    if (destroyed || transitionActive || !stage) return;
    const dt = lastPtrTime
      ? Math.min(Math.max((now - lastPtrTime) / 1000, 0.001), 0.05)
      : 1 / 60;
    lastPtrTime = now;
    const alpha = 1 - Math.exp(-7.2 * dt);
    ptrX += (ptrTargetX - ptrX) * alpha;
    ptrY += (ptrTargetY - ptrY) * alpha;
    const settled =
      Math.abs(ptrTargetX - ptrX) <= 0.0015 &&
      Math.abs(ptrTargetY - ptrY) <= 0.0015;
    if (settled) {
      ptrX = ptrTargetX;
      ptrY = ptrTargetY;
      lastPtrTime = 0;
    }
    applyPointerParallax(ptrX, ptrY);
    if (!settled) ptrRaf = requestAnimationFrame(pointerFrame);
  }

  function schedulePointer(): void {
    if (!ptrRaf && stage && !transitionActive) {
      lastPtrTime = 0;
      ptrRaf = requestAnimationFrame(pointerFrame);
    }
  }

  // shortcut: pointer parallax runs only on fine desktop pointers while hero is active; revisit if touch gyro parallax is requested.
  function onPointerEnter(): void {
    if (!stage || !pointerQuery.matches) return;
    stageRect = stage.getBoundingClientRect();
  }

  function onPointerMove(event: PointerEvent): void {
    if (!stage || !pointerQuery.matches || !pinned || current > 0.65) return;
    if (!stageRect || !stageRect.width || !stageRect.height) {
      stageRect = stage.getBoundingClientRect();
    }
    if (!stageRect.width || !stageRect.height) return;
    const nx = clamp(((event.clientX - stageRect.left) / stageRect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((event.clientY - stageRect.top) / stageRect.height - 0.5) * 2, -1, 1);
    ptrTargetX = nx;
    ptrTargetY = ny;
    schedulePointer();
  }

  function onPointerLeave(): void {
    ptrTargetX = 0;
    ptrTargetY = 0;
    schedulePointer();
  }

  function onResize(): void {
    syncMode();
    onScroll();
  }

  const unsubscribeScroll = subscribeScroll(onScroll);
  const unsubscribeTransition = subscribeThemeTransition((active) => {
    transitionActive = active;
    if (active) {
      running = false;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(ptrRaf);
      rafId = 0;
      ptrRaf = 0;
      lastFrameTime = 0;
      lastPtrTime = 0;
      return;
    }
    onScroll();
    if (ptrTargetX !== 0 || ptrTargetY !== 0) schedulePointer();
  });
  window.addEventListener('resize', onResize, { passive: true });
  pinQuery.addEventListener('change', onResize);
  stage?.addEventListener('pointerenter', onPointerEnter, { passive: true });
  stage?.addEventListener('pointermove', onPointerMove, { passive: true });
  stage?.addEventListener('pointerleave', onPointerLeave, { passive: true });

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
    cancelAnimationFrame(ptrRaf);
    rafId = 0;
    ptrRaf = 0;
    unsubscribeScroll();
    unsubscribeTransition();
    window.removeEventListener('resize', onResize);
    pinQuery.removeEventListener('change', onResize);
    stage?.removeEventListener('pointerenter', onPointerEnter);
    stage?.removeEventListener('pointermove', onPointerMove);
    stage?.removeEventListener('pointerleave', onPointerLeave);
    resizeObserver?.disconnect();
    hero.classList.remove('is-pinned');
    for (const el of Object.values(parallax)) el?.style.removeProperty('transform');
    for (const chars of giantLayers) {
      chars.forEach((ch) => {
        ch.style.transform = '';
        ch.style.opacity = '';
      });
    }
    if (portraitInner) portraitInner.style.transform = '';
    if (copy) {
      copy.style.opacity = '';
      copy.style.transform = '';
    }
    if (meta) meta.style.opacity = '';
    onProgress?.(0);
  };
}
