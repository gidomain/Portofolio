import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { CREW, CREW_DEFAULT_ON, CREW_STORAGE_KEY } from '../data/crew';
import { dict, formatCount } from '../i18n';
import { createPresenceEngine } from '../motion/presenceEngine';

interface PresenceOptions {
  layerRef: RefObject<HTMLDivElement | null>;
  introRef: RefObject<HTMLElement | null>;
  heroRef: RefObject<HTMLElement | null>;
  scrubRef: RefObject<number>;
  reduced: boolean;
  supported: boolean;
  /** Re-create the engine when the active page swaps so hero refs stay fresh. */
  pageKey: string;
}

export interface PresenceState {
  enabled: boolean;
  label: string;
  pressed: boolean;
  disabled: boolean;
  toggle: () => void;
}

function readStored(): boolean | null {
  try {
    const value = localStorage.getItem(CREW_STORAGE_KEY);
    if (value === 'on') return true;
    if (value === 'off') return false;
  } catch {
    /* storage unavailable */
  }
  return null;
}

/** Engine lifecycle + `anugrah:presence` persistence. State changes on click only. */
export function usePresence({
  layerRef,
  introRef,
  heroRef,
  scrubRef,
  reduced,
  supported,
  pageKey,
}: PresenceOptions): PresenceState {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (reduced) return false;
    return readStored() ?? CREW_DEFAULT_ON;
  });
  const hasStartedRef = useRef(false);

  // Create the engine and attach listeners only while cursors are enabled.
  // Disabling or unmounting destroys the engine, timers, observers and listeners.
  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!enabled || !supported || reduced || !layer) return;

    const engine = createPresenceEngine({
      container: layer,
      intro: introRef.current,
      hero: heroRef.current,
      crew: CREW,
      getScrubProgress: () => scrubRef.current ?? 0,
      messages: {
        note: dict.presence.noteText,
        you: dict.presence.youLabel,
        clickHint: dict.presence.clickHint,
        ambientNotes: dict.presence.ambientNotes,
        ...dict.presence.status,
      },
    });
    const playIntro = !hasStartedRef.current;
    hasStartedRef.current = true;
    engine.enable(playIntro);

    return () => {
      engine.destroy();
    };
  }, [enabled, supported, reduced, layerRef, introRef, heroRef, scrubRef, pageKey]);

  const toggle = useCallback(() => {
    if (reduced || !supported) return;
    setEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(CREW_STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }, [reduced, supported]);

  const active = enabled && !reduced && supported;
  return {
    enabled: active,
    label: active
      ? formatCount(dict.presence.activeLabel, CREW.length)
      : dict.presence.inactiveLabel,
    pressed: active,
    disabled: reduced || !supported,
    toggle,
  };
}
