export type TransitionOwner = 'theme' | 'curtain';

type TransitionListener = (active: boolean) => void;

let activeOwner: TransitionOwner | null = null;
let token = 0;
const listeners = new Set<TransitionListener>();

export function isTransitionActive(): boolean {
  return activeOwner !== null;
}

export function getTransitionOwner(): TransitionOwner | null {
  return activeOwner;
}

function emit(active: boolean): void {
  for (const listener of [...listeners]) {
    listener(active);
  }
}

/**
 * Acquires the single transition lock. Same-owner calls replace the previous
 * token so an older release cannot unlock the newer transition.
 */
export function acquireTransition(
  owner: TransitionOwner
): (() => void) | null {
  if (activeOwner !== null && activeOwner !== owner) return null;
  const wasActive = activeOwner !== null;
  activeOwner = owner;
  const myToken = ++token;
  if (!wasActive) emit(true);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (activeOwner !== owner || token !== myToken) return;
    activeOwner = null;
    emit(false);
  };
}

export function subscribeTransition(
  listener: TransitionListener
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
