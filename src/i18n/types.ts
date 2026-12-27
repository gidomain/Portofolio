export type Locale = 'id' | 'en';

export type AccentId =
  | 'lime'
  | 'signal'
  | 'stuttgart'
  | 'northvale'
  | 'ember'
  | 'tactical'
  | 'champion'
  | 'oxblood'
  | 'aegean'
  | 'deepspace'
  | 'titanium';

export type SectionId =
  | 'hero'
  | 'about'
  | 'work'
  | 'services'
  | 'skills'
  | 'career'
  | 'contact';

export type SocialId = 'github' | 'instagram' | 'email' | 'whatsapp';
export type ContactChannelId = 'location' | 'github' | 'whatsapp' | 'email' | 'instagram';

export type WorkId =
  | 'simrs'
  | 'support'
  | 'blogger'
  | 'property'
  | 'shopee'
  | 'catalog';

export type WorkFilterId = 'all' | 'simrs' | 'web' | 'ops';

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

export interface AboutMorph {
  frameLabel: string;
  tabs: [string, string, string];
  noteAuthor: string;
  noteText: string;
  sketchTitle: string;
  sketchNodes: string[];
  erdTitle: string;
  erdTables: Array<{ name: string; fields: string[] }>;
  uiTitle: string;
  uiCity: string;
  uiBadge: string;
  uiHeadline: string;
  uiSubline: string;
  uiCards: Array<{ label: string; value: string }>;
}

export interface WorkFilterItem {
  id: WorkFilterId;
  label: string;
}

export interface WorkDeliverable {
  tag: string;
  text: string;
}

export interface WorkCard {
  id: WorkId;
  index: string;
  filter: Exclude<WorkFilterId, 'all'>;
  period: string;
  organization: string;
  role: string;
  status: string;
  alt: string;
  title: string;
  category: string;
  summary: string;
  challenge: string;
  approach: string[];
  deliverables: WorkDeliverable[];
  stack: string[];
  featured?: boolean;
  wide?: boolean;
}

export interface PlaybookStep {
  n: string;
  title: string;
  description: string;
  tags: string[];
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

export interface InsightNote {
  id: string;
  initial: string;
  role: string;
  topic: string;
  badge: string;
  title: string;
  excerpt: string;
  body: string[];
  takeaways: string[];
  accent: 'coral' | 'sky' | 'mint';
}

export interface ContactFaq {
  q: string;
  a: string;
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
      controls: string;
      core: string;
      theme: string;
      lightMode: string;
      darkMode: string;
      crew: string;
      crewOn: string;
      crewOff: string;
      closeShort: string;
      accent: string;
      accents: Record<AccentId, string>;
    };
    curtain: {
      status: string;
    };
    mobileMenu: {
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
    youLabel: string;
    clickHint: string;
    ambientNotes: string[];
    status: {
      click: string;
      viewing: string;
      typing: string;
      commenting: string;
      drawing: string;
    };
  };
  about: {
    eyebrow: string;
    title: string;
    portraitAlt: string;
    portraitCaption: string;
    statement: StatementSegment[];
    morph: AboutMorph;
    bioTitle: string;
    bio: BioPoint[];
    facts: AboutFact[];
  };
  work: {
    eyebrow: string;
    title: string;
    intro: string;
    tagsAria: string;
    filterAria: string;
    openDossier: string;
    scrollHint: string;
    /** Uses `{shown}` and `{total}` placeholders. */
    countStatus: string;
    filters: WorkFilterItem[];
    dossier: {
      closeLabel: string;
      nextLabel: string;
      orgLabel: string;
      roleLabel: string;
      periodLabel: string;
      stackLabel: string;
      challengeHeading: string;
      approachHeading: string;
      deliverablesHeading: string;
    };
    cards: WorkCard[];
  };
  playbook: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    intro: string;
    hospitalTag: string;
    steps: PlaybookStep[];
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
  insights: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    intro: string;
    readMore: string;
    closeLabel: string;
    nextLabel: string;
    takeawayHeading: string;
    items: InsightNote[];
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
    copyEmail: string;
    copiedEmail: string;
    clockLabel: string;
    faqTitle: string;
    faqs: ContactFaq[];
    infoTitle: string;
    countLabel: string;
    cards: ContactCard[];
  };
  footer: {
    identity: string;
    copyright: string;
    stickerText: string;
    giantWord: string;
    backToTop: {
      label: string;
      href: string;
    };
  };
}
