import { en } from './en';
import { id } from './id';
import type { Dictionary, Locale } from './types';

export const DICTIONARIES: Record<Locale, Dictionary> = { id, en };

export function detectLocale(lang?: string): Locale {
  const value =
    lang ?? (typeof document !== 'undefined' ? document.documentElement.lang : 'id');
  return value.toLowerCase().startsWith('en') ? 'en' : 'id';
}

export const activeLocale: Locale = detectLocale();
export const dict: Dictionary = DICTIONARIES[activeLocale];

/** Fill simple `{count}` placeholders without pulling in an i18n runtime. */
export function formatCount(template: string, count: number): string {
  return template.replace('{count}', String(count));
}

export type { Dictionary, Locale, SectionId } from './types';
