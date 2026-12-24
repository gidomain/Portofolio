export type Locale = 'id' | 'en';

export type SectionId =
  | 'hero'
  | 'about'
  | 'work'
  | 'services'
  | 'skills'
  | 'career'
  | 'contact';

export type SocialId = 'instagram' | 'email' | 'whatsapp';
export type ContactChannelId = 'location' | 'whatsapp' | 'email' | 'instagram';

export type WorkId =
  | 'simrs'
  | 'support'
  | 'blogger'
  | 'property'
  | 'shopee'
  | 'catalog';

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface HeroButton {
  label: string;
  href: string;
  variant: 'solid' | 'ghost';
}

export interface SocialItem {
  id: SocialId;
  label: string;
}

export interface StatementSegment {
  text: string;
  accent?: boolean;
}

export interface BioPoint {
  index: string;
  text: string;
}

export interface AboutFact {
  label: string;
  value: string;
}

export interface WorkCard {
  id: WorkId;
  index: string;
  alt: string;
  title: string;
  category: string;
  stack: string[];
  featured?: boolean;
  wide?: boolean;
}

export interface ServiceRow {
  index: string;
  title: string;
  description: string;
  tags: string[];
}

export interface SkillGroup {
  index: string;
  title: string;
  items: string[];
}

export interface CareerEntry {
  index: string;
  role: string;
  company: string;
  period: string;
  scope: string;
}

export interface ContactCard {
  id: ContactChannelId;
  label: string;
  value: string;
  note?: string;
}

export interface CtaLine {
  text: string;
  accent?: boolean;
}

export interface Dictionary {
  meta: {
    title: string;
  };
  ui: {
    skipToContent: string;
    mainNavLabel: string;
    brandTag: string;
    clockCity: string;
    languageSwitch: {
      label: string;
      ariaLabel: string;
    };
    themeToggle: {
      toLight: string;
      toDark: string;
    };
    orb: {
      label: string;
      open: string;
      close: string;
    };
  };
  nav: NavItem[];
  hero: {
    brand: string;
    giant: string;
    label: string;
    titleLines: Array<{ text: string; highlight?: boolean }>;
    intro: string;
    buttons: HeroButton[];
    socials: SocialItem[];
    availability: string;
    scrollLabel: string;
    portraitAlt: string;
  };
  presence: {
    /** Use `{count}` where the crew size is interpolated. */
    activeLabel: string;
    inactiveLabel: string;
    showTitle: string;
    hideTitle: string;
    noteText: string;
    status: {
      click: string;
      viewing: string;
      typing: string;
      commenting: string;
    };
  };
  about: {
    eyebrow: string;
    title: string;
    portraitAlt: string;
    portraitCaption: string;
    statement: StatementSegment[];
    bioTitle: string;
    bio: BioPoint[];
    facts: AboutFact[];
  };
  work: {
    eyebrow: string;
    title: string;
    intro: string;
    tagsAria: string;
    cards: WorkCard[];
  };
  services: {
    eyebrow: string;
    title: string;
    intro: string;
    tagsAria: string;
    rows: ServiceRow[];
  };
  skills: {
    eyebrow: string;
    title: string;
    heading: string;
    summary: string;
    groups: SkillGroup[];
  };
  career: {
    eyebrow: string;
    title: string;
    heading: string;
    intro: string;
    countLabel: string;
    columns: {
      index: string;
      role: string;
      company: string;
      scope: string;
    };
    entries: CareerEntry[];
  };
  contact: {
    eyebrow: string;
    title: string;
    headline: CtaLine[];
    intro: string;
    primaryCta: {
      label: string;
      href: string;
    };
    secondaryCta: {
      label: string;
      href: string;
      external: boolean;
    };
    infoTitle: string;
    countLabel: string;
    cards: ContactCard[];
  };
  footer: {
    identity: string;
    copyright: string;
    backToTop: {
      label: string;
      href: string;
    };
  };
}
