import type { ContactChannelId, SocialId, WorkId } from '../i18n/types';

export const SOCIAL_LINKS: Record<
  SocialId,
  { href: string; external?: boolean }
> = {
  github: { href: 'https://github.com/gidomain', external: true },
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
  github: { href: 'https://github.com/gidomain', external: true },
  instagram: { href: 'https://instagram.com/nugist', external: true },
};

export const HERO_PARALLAX = {
  userIdle: 'images/parallax/user-idle.png',
  sky: 'images/parallax/sky-base.jpg',
  clouds: 'images/parallax/clouds-mid.png',
  orbRed: 'images/parallax/orb-red.png',
  orbBlue: 'images/parallax/orb-blue.png',
  debris: 'images/parallax/debris-fg.png',
  userPose: 'images/parallax/user-pose.png',
  gojoPose: 'images/parallax/gojo-pose.png',
} as const;

export const WORK_IMAGES: Record<WorkId, string> = {
  simrs: 'images/work3.jpg',
  support: 'images/work1.jpg',
  blogger: 'images/work2.jpg',
  property: 'images/work4.jpg',
  shopee: 'images/work5.jpg',
  catalog: 'images/work6.jpg',
};

export interface WorkReelSlot {
  video?: string;
  poster?: string;
}

/** Optional 16:10 video reel slots (ready for sanitized Gi-Healthcare .mp4 + .webp in Phase 4). */
export const WORK_REELS: Partial<Record<WorkId, WorkReelSlot>> = {};

/** Decorative card accent tokens synchronized with active 11-combo primary & secondary accents. */
export const WORK_TINTS: Record<WorkId, string> = {
  simrs: 'var(--accent)',
  support: 'var(--accent-2)',
  blogger: 'color-mix(in srgb, var(--accent) 56%, var(--accent-2))',
  shopee: 'var(--accent-2)',
  property: 'var(--accent)',
  catalog: 'color-mix(in srgb, var(--accent-2) 58%, var(--accent))',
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
  'SQL Server', 'Rust', 'Docker', 'Git', 'Linux',
] as const;

export const DOMAIN_MARQUEE_WORDS = [
  'Enterprise HIS',
  'System Analysis',
  'Workflow Mapping',
  'PostgreSQL',
  'SQL Server',
  'MySQL',
  'SQLx',
  'Hospital Cutover',
  'Stakeholder Alignment',
  'Developer Support', 'Rust', 'Docker', 'Git', 'Linux',
] as const;
