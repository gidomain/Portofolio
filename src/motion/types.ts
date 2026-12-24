import type { CrewPerson } from '../data/crew';

/** Cleanup contract returned by every imperative motion module. */
export type DestroyFn = () => void;

/** Cached layout rectangle (never read from the DOM inside the rAF loop). */
export interface CachedRect {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export interface EntranceConfig {
  /** Animate the intro paragraph as a block (when the typing presence is off). */
  animateIntro: boolean;
}

export interface ScrollScrubConfig {
  reduced: boolean;
  /** Receives the smoothed scrub progress 0..1 on every applied frame. */
  onProgress?: (progress: number) => void;
}

export interface PresenceEngineConfig {
  container: HTMLElement;
  intro: HTMLElement | null;
  crew: readonly CrewPerson[];
  /** Shared scrub progress so cursor boxes never stick to faded hero copy. */
  getScrubProgress: () => number;
  messages: {
    note: string;
    click: string;
    viewing: string;
    typing: string;
    commenting: string;
  };
}

export interface PresenceController {
  enable: (playIntro: boolean) => void;
  disable: () => void;
  destroy: DestroyFn;
}

/** DOM contract for the hero tree (queried once per motion setup). */
export interface HeroMotionRefs {
  hero: HTMLElement;
  layer: HTMLElement;
  intro: HTMLElement;
}
