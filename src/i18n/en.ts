import type { Dictionary } from './types';

export const en: Dictionary = {
  meta: {
    title: 'Anugrah Muhammad Ramadhan',
  },
  ui: {
    skipToContent: 'Skip to main content',
    mainNavLabel: 'Main navigation',
    brandTag: 'SIMRS · Healthcare IT',
    clockCity: 'Bogor',
    languageSwitch: {
      label: 'Bahasa Indonesia',
      ariaLabel: 'Read the Indonesian version',
    },
    themeToggle: {
      toLight: 'Switch to light mode',
      toDark: 'Switch to dark mode',
    },
    orb: {
      label: 'Quick command navigation',
      open: 'Open quick navigation',
      close: 'Close quick navigation',
    },
  },
  nav: [
    { id: 'hero', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'services', label: 'Services' },
    { id: 'skills', label: 'Skills' },
    { id: 'career', label: 'Career' },
    { id: 'contact', label: 'Contact' },
  ],
  hero: {
    brand: 'Anugrah',
    giant: 'PORTFOLIO',
    label: 'system analyst · simrs implementation · bogor',
    titleLines: [
      { text: 'I design.', highlight: false },
      { text: 'I build.', highlight: false },
      { text: 'I support.', highlight: true },
    ],
    intro:
      "Hi, I'm Anugrah Muhammad Ramadhan. I lead large-scale IT system implementations at regional hospitals, from field workflows to coordination with hospital leadership.",
    buttons: [
      { label: 'View work', href: '#work', variant: 'solid' },
      { label: 'Start a project', href: '#contact', variant: 'ghost' },
    ],
    socials: [
      { id: 'instagram', label: 'Instagram' },
      { id: 'email', label: 'Email' },
      { id: 'whatsapp', label: 'WhatsApp' },
    ],
    availability: 'Open to opportunities & collaboration',
    scrollLabel: 'scroll',
    portraitAlt: 'Anugrah Muhammad Ramadhan',
  },
  presence: {
    activeLabel: '{count} live',
    inactiveLabel: 'Cursors off',
    showTitle: 'Show live team cursors',
    hideTitle: 'Hide live team cursors',
    noteText: 'clinical & billing flow synced ✓',
    status: {
      click: 'verify',
      viewing: 'review',
      typing: 'typing',
      commenting: 'note',
    },
  },
  about: {
    eyebrow: '01 · About',
    title: 'About Me',
    portraitAlt: 'Anugrah Muhammad Ramadhan',
    portraitCaption: 'BOGOR, ID · ANUGRAH M. RAMADHAN',
    statement: [
      { text: 'I lead ' },
      { text: 'large-scale IT system implementations', accent: true },
      { text: ' across regional hospitals, from ' },
      { text: 'team workflows', accent: true },
      { text: ' to coordination with hospital leadership.' },
    ],
    bioTitle: 'Short notes',
    bio: [
      {
        index: '01',
        text: 'Studied Computer Science at Pakuan University (UNPAK), starting August 2017.',
      },
      {
        index: '02',
        text: 'Graduated from SMA Negeri 1 Ciawi in June 2015 with a Natural Science major.',
      },
      {
        index: '03',
        text: 'Computer Science background with hands-on experience leading large-scale IT system implementations across regional hospitals.',
      },
      {
        index: '04',
        text: 'Experienced in field operations, workflow design, technical troubleshooting, and coordination with executive management (hospital board).',
      },
      {
        index: '05',
        text: 'Adaptive and target-driven, with additional experience in sales, data management, and the creative industry.',
      },
    ],
    facts: [
      { label: 'Base', value: 'Bogor, Indonesia' },
      { label: 'Focus', value: 'SIMRS implementation & system support' },
      { label: 'Education', value: 'S1 Computer Science · UNPAK' },
    ],
  },
  work: {
    eyebrow: '02 · Selected Work',
    title: 'Selected Work',
    intro:
      'Six projects from different stages of my career: hospital system rollouts, technical support, web design, property operations, data administration, and catalog photography.',
    tagsAria: 'Technology',
    cards: [
      {
        id: 'simrs',
        index: '01',
        alt: 'Desk with a laptop, camera, coffee, and a green plant',
        title: 'Regional Hospital SIMRS Implementation',
        category: 'System Implementation',
        stack: ['SIMRS', 'SQL Server', 'MySQL', 'PostgreSQL'],
        featured: true,
      },
      {
        id: 'support',
        index: '02',
        alt: 'Colorful pencil shavings on white paper',
        title: 'Developer Support & Troubleshooting',
        category: 'Technical Support',
        stack: ['Configuration', 'Problem Solving', 'SQL'],
      },
      {
        id: 'blogger',
        index: '03',
        alt: 'Laptop with a pink notebook and colorful confetti',
        title: 'Radar Bogor Blogger Design',
        category: 'Web Design',
        stack: ['HTML', 'CSS', 'Graphic Design'],
      },
      {
        id: 'property',
        index: '04',
        alt: 'Creative desk corner with a laptop and photography gear',
        title: 'BV Properti Property Management',
        category: 'Business & Operations',
        stack: ['Asset Management', 'Operations', 'Customer Service'],
      },
      {
        id: 'shopee',
        index: '05',
        alt: 'Colorful pencil shavings on a white surface',
        title: 'Shopee Data Recap & CS Admin',
        category: 'Data Administration',
        stack: ['Data Recap', 'Sales', 'Customer Service'],
      },
      {
        id: 'catalog',
        index: '06',
        alt: 'Laptop, pink notebook, and colorful confetti on a bright desk',
        title: 'Catalog Photography & Modeling',
        category: 'Creative Industry',
        stack: ['Product Photography', 'Catalog', 'Endorsement'],
        wide: true,
      },
    ],
  },
  services: {
    eyebrow: '03 · Services',
    title: 'Services',
    intro:
      'Three main areas of work: SIMRS implementation and support at regional hospitals, stakeholder and team workflow coordination, and web development with database management.',
    tagsAria: 'Deliverables',
    rows: [
      {
        index: '01',
        title: 'SIMRS Implementation & Support',
        description:
          'Lead large-scale Hospital Management Information System (SIMRS) operations and implementations across regional hospitals, from configuration and developer support to smooth system transitions without interrupting clinical services.',
        tags: ['SIMRS', 'Implementation', 'Developer Support', 'System Transition'],
      },
      {
        index: '02',
        title: 'Coordination & Operations Management',
        description:
          'Present progress reports and coordinate directly with hospital leadership, manage field team workflows, and resolve technical issues with clear communication.',
        tags: [
          'Stakeholder Communication',
          'Project Management',
          'Problem Solving',
          'Presentation',
        ],
      },
      {
        index: '03',
        title: 'Web Development & Databases',
        description:
          'Build and design web interfaces with HTML, CSS, JavaScript, React, TypeScript, and PHP, and manage operational databases with MySQL, PostgreSQL, SQLx, and SQL Server.',
        tags: [
          'HTML · CSS · JS',
          'React',
          'TypeScript',
          'PHP',
          'SQL Server',
          'MySQL',
          'PostgreSQL',
        ],
      },
    ],
  },
  skills: {
    eyebrow: '04 · Skills',
    title: 'Skills',
    heading: 'My Skills and Experience',
    summary:
      'A Computer Science background and direct experience leading large-scale IT system implementations across regional hospitals, from field operations and workflow design to coordination with hospital leadership.',
    groups: [
      {
        index: '01',
        title: 'Technical & Database',
        items: [
          'HTML',
          'CSS',
          'JavaScript',
          'React',
          'TypeScript',
          'PHP',
          'MySQL',
          'PostgreSQL',
          'SQLx',
          'SQL Server',
        ],
      },
      {
        index: '02',
        title: 'Managerial & General',
        items: [
          'Project Management',
          'Stakeholder Communication',
          'Problem Solving',
          'Microsoft Office',
        ],
      },
      {
        index: '03',
        title: 'Operations & Creative',
        items: [
          'Field Implementation',
          'Team Coordination',
          'Data Recap & Sales',
          'Blogger Design',
          'Photography & Modeling',
        ],
      },
    ],
  },
  career: {
    eyebrow: '05 · Career',
    title: 'Career',
    heading: 'Career History',
    intro:
      'Career path from the creative industry and web design to data administration and leading SIMRS implementations across regional hospitals.',
    countLabel: '{count} Roles',
    columns: {
      index: 'No',
      role: 'Role',
      company: 'Organization',
      scope: 'Scope of Work',
    },
    entries: [
      {
        index: '01',
        role: 'SIMRS Implementer & Support Developer',
        company:
          'Regional Hospitals — Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
        period: 'Jul 2023 – Present',
        scope:
          'Lead large-scale SIMRS operations and implementations at regional hospitals, present progress reports, and coordinate directly with hospital leadership so systems meet standards. Manage field team workflows and keep system transitions smooth without interrupting clinical services.',
      },
      {
        index: '02',
        role: 'Casting Associate / Assistant',
        company: 'Casting',
        period: 'May 2022 – May 2023',
        scope: 'Assisted the Casting Director with talent search and audition administration.',
      },
      {
        index: '03',
        role: 'Data Recap Admin',
        company: 'Garasi Tuniku (Shopee)',
        period: 'Apr 2021 – May 2021',
        scope:
          'Handled income and sales data recaps and worked as a customer service admin for Garasi Tuniku on Shopee.',
      },
      {
        index: '04',
        role: 'Blogger Designer',
        company: 'PT. Express Media — Radar Bogor Graha Pena',
        period: 'Oct 2019 – Mar 2021',
        scope:
          'Designed blogs as part of a three-person team, using creative ideas to increase youth participation in events and meet targets.',
      },
      {
        index: '05',
        role: 'Business Owner',
        company: 'BV Properti',
        period: 'Feb 2017 – Feb 2019',
        scope:
          'Led operations for a property rental business, managed studio unit assets (full/semi furnished) at Bogor Valley Apartments, and maintained service quality.',
      },
      {
        index: '06',
        role: 'Photographer / Model',
        company: 'Freelance',
        period: 'Nov 2013 – Present',
        scope:
          'Worked as a fashion model for product catalogs (clothing, shoes, bags, etc.), photographed products, and produced catalog, endorsement, and other commercial images professionally.',
      },
    ],
  },
  contact: {
    eyebrow: '06 · Contact',
    title: 'Get in Touch',
    headline: [
      { text: 'Have a project or' },
      { text: 'a system need?' },
      { text: "Let's talk.", accent: true },
    ],
    intro:
      'Open to discussions about system implementation, technical support, data management, and project collaboration. Pick the channel that works best for you.',
    primaryCta: {
      label: 'Send Email',
      href: 'mailto:anugrahmramadhan@gmail.com',
    },
    secondaryCta: {
      label: 'Chat on WhatsApp',
      href: 'https://wa.me/6281394905300',
      external: true,
    },
    infoTitle: 'Contact Details',
    countLabel: '{count} Channels',
    cards: [
      {
        id: 'location',
        label: 'Location',
        value: 'Bogor, Indonesia',
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp / Phone',
        value: '+62 813-9490-5300',
        note: '0813-9490-5300',
      },
      {
        id: 'email',
        label: 'Email',
        value: 'anugrahmramadhan@gmail.com',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        value: '@nugist',
      },
    ],
  },
  footer: {
    identity: 'Anugrah Muhammad Ramadhan · Bogor',
    copyright: 'Copyright © 2026 Anugrah Muhammad Ramadhan. All Rights Reserved.',
    backToTop: {
      label: 'Back to top',
      href: '#hero',
    },
  },
};
