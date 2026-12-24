import type { ContactChannelId, SocialId, WorkId } from '../i18n/types';

export const SOCIAL_LINKS: Record<
  SocialId,
  { href: string; external?: boolean }
> = {
  instagram: { href: 'https://instagram.com/nugist', external: true },
  email: { href: 'mailto:anugrahmramadhan@gmail.com' },
  whatsapp: { href: 'https://wa.me/6281394905300', external: true },
};

export const CONTACT_LINKS: Record<
  ContactChannelId,
  { href?: string; external?: boolean }
> = {
  location: {},
  whatsapp: { href: 'https://wa.me/6281394905300', external: true },
  email: { href: 'mailto:anugrahmramadhan@gmail.com' },
  instagram: { href: 'https://instagram.com/nugist', external: true },
};

export const PORTRAIT = {
  png: 'images/bacio.png',
  webp: 'images/bacio.webp',
} as const;

export const WORK_IMAGES: Record<WorkId, string> = {
  simrs: 'images/work3.jpg',
  support: 'images/work1.jpg',
  blogger: 'images/work2.jpg',
  property: 'images/work4.jpg',
  shopee: 'images/work5.jpg',
  catalog: 'images/work6.jpg',
};

export const MARQUEE_WORDS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'TypeScript',
  'PHP',
  'SQL',
  'MySQL',
  'PostgreSQL',
  'SQL Server',
] as const;
