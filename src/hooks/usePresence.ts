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
import type { PresenceController } from '../motion/types';

interface PresenceOptions {
  layerRef: RefObject<HTMLDivElement | null>;
  introRef: RefObject<HTMLElement | null>;
  scrubRef: RefObject<number>;
  reduced: boolean;
  supported: boolean;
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
  scrubRef,
  reduced,
  supported,
}: PresenceOptions): PresenceState {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (reduced) return false;
    return readStored() ?? CREW_DEFAULT_ON;
  });
  const engineRef = useRef<PresenceController | null>(null);
  const hasStartedRef = useRef(false);

  // Create / destroy the imperative engine with the layer (StrictMode-safe).
  // Under reduced motion no cursor nodes are mounted at all.
  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!supported || reduced || !layer) {
      hasStartedRef.current = false;
      return;
    }
    const engine = createPresenceEngine({
      container: layer,
      intro: introRef.current,
      crew: CREW,
      getScrubProgress: () => scrubRef.current ?? 0,
      messages: {
        note: dict.presence.noteText,
        ...dict.presence.status,
      },
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
      hasStartedRef.current = false;
    };
  }, [supported, reduced, layerRef, introRef, scrubRef]);

  // Sync the enabled flag with the engine (only on user toggles / media changes).
  useLayoutEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (enabled && !reduced && supported) {
      const playIntro = !hasStartedRef.current;
      hasStartedRef.current = true;
      engine.enable(playIntro);
    } else {
      hasStartedRef.current = true;
      engine.disable();
    }
  }, [enabled, reduced, supported]);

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
