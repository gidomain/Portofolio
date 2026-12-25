import { useEffect, useRef, type RefObject } from 'react';
import { playEntrance } from '../motion/entrance';
import { createHeroPortraitParallax } from '../motion/heroPortraitParallax';
import { createScrollScrub } from '../motion/scrollScrub';

interface HeroMotionOptions {
  heroRef: RefObject<HTMLElement | null>;
  /** Shared with the presence engine so it can skip box targets during scrub. */
  scrubRef: RefObject<number>;
  reduced: boolean;
  /** True when the presence engine owns the intro text (typing reveal). */
  presenceTyping: boolean;
}

/**
 * Wires the imperative entrance timeline, scroll scrub, and 3D portrait
 * parallax to the hero DOM. Every frame mutates styles directly; React never
 * re-renders on scroll or pointer movement.
 */
export function useHeroMotion({
  heroRef,
  scrubRef,
  reduced,
  presenceTyping,
}: HeroMotionOptions): void {
  const presenceTypingRef = useRef(presenceTyping);
  presenceTypingRef.current = presenceTyping;

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    scrubRef.current = 0;
    if (reduced) {
      hero.classList.remove('is-pinned');
      return;
    }

    const destroyEntrance = playEntrance(hero, {
      animateIntro: !presenceTypingRef.current,
    });
    const destroyScrub = createScrollScrub(hero, {
      reduced: false,
      onProgress: (p) => {
        scrubRef.current = p;
      },
    });
    const destroyPortraitParallax = createHeroPortraitParallax(hero, {
      reduced: false,
    });

    return () => {
      destroyPortraitParallax();
      destroyScrub();
      destroyEntrance();
      scrubRef.current = 0;
    };
  }, [reduced, heroRef, scrubRef]);
}
