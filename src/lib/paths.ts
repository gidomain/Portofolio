import { BASE_URL } from '../config/site';
import { resolveAsset } from './asset';
import type { Locale } from '../i18n/types';

export const asset = (path: string): string => resolveAsset(path, BASE_URL);

/** Public URL for the Indonesian or English static entry. */
export const localePageHref = (locale: Locale): string =>
  locale === 'en' ? `${BASE_URL}en/` : BASE_URL;
