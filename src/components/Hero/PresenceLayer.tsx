import type { RefObject } from 'react';

interface PresenceLayerProps {
  layerRef: RefObject<HTMLDivElement | null>;
}

/**
 * Empty fixed overlay; PresenceEngine imperatively mounts cursors, boxes and
 * notes inside it and removes them all on destroy().
 */
export function PresenceLayer({ layerRef }: PresenceLayerProps) {
  return <div className="presence" ref={layerRef} aria-hidden="true" />;
}
