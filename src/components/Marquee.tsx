import { useEffect, useRef } from 'react';
import { MARQUEE_WORDS } from '../data/site';
import { subscribeScroll } from '../lib/scroll';
import {
  isThemeTransitionActive,
  subscribeThemeTransition,
} from '../motion/themeReveal';

interface MarqueeProps {
  items?: readonly string[];
  tone?: 'lime' | 'ink';
}

const BASE_SPEED = 54; // px per second
const MAX_BOOST = 460;

/**
 * Scroll-velocity reactive tilted marquee.
 * Auto-pauses when off-screen or under prefers-reduced-motion; zero React state per frame.
 */
export function Marquee({ items = MARQUEE_WORDS, tone = 'lime' }: MarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stars = Array.from(track.querySelectorAll<HTMLElement>('.marquee__star'));
    let halfWidth = Math.max(track.scrollWidth / 2, 1);
    let offset = 0;
    let dir = -1;
    let boost = 0;
    let inView = true;
    let visible = !document.hidden;
    let rafId = 0;
    let lastNow = 0;
    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();

    const measure = (): void => {
      halfWidth = Math.max(track.scrollWidth / 2, 1);
    };

    const tick = (now: number): void => {
      if (!inView || !visible || isThemeTransitionActive()) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;

      const speed = BASE_SPEED + boost;
      offset += dir * speed * dt;
      boost *= Math.exp(-5.5 * dt);
      if (boost < 0.25) boost = 0;

      if (offset <= -halfWidth) offset += halfWidth;
      if (offset > 0) offset -= halfWidth;

      track.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      const deg = (offset * 0.34).toFixed(1);
      for (const star of stars) {
        star.style.transform = `rotate(${deg}deg)`;
      }
    };

    const syncLoop = (): void => {
      if (inView && visible && !isThemeTransitionActive()) {
        if (!rafId) {
          lastNow = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const unsubscribeTheme = subscribeThemeTransition(() => {
      syncLoop();
    });

    const unsubscribeScroll = subscribeScroll(() => {
      const now = performance.now();
      const y = window.scrollY;
      const dy = y - lastScrollY;
      const dt = Math.max(now - lastScrollT, 16);
      lastScrollY = y;
      lastScrollT = now;
      if (Math.abs(dy) < 0.5) return;
      dir = dy > 0 ? -1 : 1;
      const velocity = (Math.abs(dy) / dt) * 1000;
      boost = Math.min(MAX_BOOST, Math.max(boost, velocity * 0.22));
    });

    const onVisibility = (): void => {
      visible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          syncLoop();
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(root);
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(track);
    }
    window.addEventListener('resize', measure, { passive: true });

    measure();
    syncLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      unsubscribeTheme();
      unsubscribeScroll();
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      track.style.transform = '';
      for (const star of stars) star.style.transform = '';
    };
  }, [items]);

  return (
    <div className={`marquee marquee--${tone}`} ref={rootRef}>
      <p className="sr-only">{items.join(', ')}</p>
      <div className="marquee__track" ref={trackRef} aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="marquee__group" key={copy}>
            {items.map((word) => (
              <span className="marquee__item" key={word}>
                <span className="marquee__word">{word}</span>
                <span className="marquee__star">
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
                  </svg>
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
