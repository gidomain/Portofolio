import type { SectionId } from '../i18n/types';

export type RouteAlias = 'playbook' | 'insights';

export interface RouteTarget {
  page: SectionId;
  alias: RouteAlias | null;
  hash: string;
}

const SECTION_IDS: readonly SectionId[] = [
  'hero',
  'about',
  'work',
  'services',
  'skills',
  'career',
  'contact',
];

/**
 * Hash → single page route. Empty/`#hero`/`#playbook`/`#insights` render the
 * full home showcase (aliases scroll to their section after mount); the six
 * remaining section ids render only that focused section.
 */
export function parseRoute(rawHash: string): RouteTarget | null {
  const hash = rawHash.startsWith('#') || rawHash === '' ? rawHash : `#${rawHash}`;
  const key = hash.slice(1).toLowerCase();

  if (key === '' || key === 'hero') {
    return { page: 'hero', alias: null, hash };
  }
  if (key === 'playbook' || key === 'insights') {
    return { page: 'hero', alias: key, hash };
  }
  if (key === 'content') return null;
  if ((SECTION_IDS as readonly string[]).includes(key)) {
    return { page: key as SectionId, alias: null, hash };
  }
  return null;
}

export function pageIndex(page: SectionId): number {
  return SECTION_IDS.indexOf(page);
}
