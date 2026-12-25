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
      controls: 'Orbit controls',
      core: 'Orbit core',
      theme: 'Theme',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      crew: 'Crew',
      crewOn: 'ON',
      crewOff: 'OFF',
      closeShort: 'Close',
      accent: 'Accent',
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
      { id: 'github', label: 'GitHub' },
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
    youLabel: 'You',
    clickHint: 'Click',
    ambientNotes: [
      'keep this line',
      'flow makes sense',
      'ready for cutover',
      'schema checks out',
      'UAT passed',
      'endpoints look good',
      'users signed off',
      'ship it',
    ],
    status: {
      click: 'verify',
      viewing: 'review',
      typing: 'typing',
      commenting: 'note',
      drawing: 'drawing',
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
    morph: {
      frameLabel: 'Frame 01 / simrs-flow',
      tabs: ['01 Clinical Flow', '02 ERD & SQL', '03 SIMRS UI'],
      noteAuthor: 'Rafi · System Analyst',
      noteText: 'Map real field handoffs first, then align configuration and SQL schema.',
      sketchTitle: 'Cross-unit handoff map (generic model)',
      sketchNodes: ['Registration', 'Clinic / ER', 'Pharmacy & Lab', 'Cashier & Reports'],
      erdTitle: 'Operational module relations (conceptual)',
      erdTables: [
        { name: 'visits', fields: ['visit_id PK', 'unit_id FK', 'service_status'] },
        { name: 'procedures', fields: ['proc_id PK', 'visit_id FK', 'tariff_code'] },
        { name: 'billing', fields: ['invoice_id PK', 'visit_id FK', 'payment_state'] },
        { name: 'audit_log', fields: ['log_id PK', 'unit_actor', 'recorded_at'] },
      ],
      uiTitle: 'SIMRS Rollout Console',
      uiCity: 'Bogor · WIB',
      uiBadge: '6-Hospital Field Model',
      uiHeadline: 'Cutover Ready',
      uiSubline: 'Clinical units, databases, and field support moving in step.',
      uiCards: [
        { label: 'Scope', value: '6 RSUD' },
        { label: 'Databases', value: 'SQL · PG' },
        { label: 'Coverage', value: '24 / 7' },
        { label: 'Reporting', value: 'Board' },
      ],
    },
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
      'Six field-proven dossiers spanning regional hospital SIMRS rollouts, technical support, web design, and operations. Select any card to inspect the operational context, analysis, and scope.',
    tagsAria: 'Technology',
    filterAria: 'Filter work by category',
    openDossier: 'Open dossier',
    scrollHint: 'Scroll to glide across the rail',
    countStatus: 'Showing {shown} of {total} dossiers',
    filters: [
      { id: 'all', label: 'All' },
      { id: 'simrs', label: 'SIMRS & Systems' },
      { id: 'web', label: 'Web & Data' },
      { id: 'ops', label: 'Operations & Creative' },
    ],
    dossier: {
      closeLabel: 'Close dossier',
      nextLabel: 'Next dossier',
      orgLabel: 'Organization / Context',
      roleLabel: 'Role',
      periodLabel: 'Period',
      stackLabel: 'Stack & Methods',
      challengeHeading: 'Operational challenge',
      approachHeading: 'Analysis & approach',
      deliverablesHeading: 'Artifacts & scope',
    },
    cards: [
      {
        id: 'simrs',
        index: '01',
        filter: 'simrs',
        period: 'Jul 2023 – Present',
        organization:
          '6 Regional Hospitals — Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
        role: 'SIMRS Implementer & Field Lead',
        status: 'Demonstrated · Field',
        alt: 'Desk with a laptop, camera, coffee, and a green plant',
        title: 'Regional Hospital SIMRS Implementation',
        category: 'System Implementation',
        summary:
          'Leading large-scale SIMRS operational rollouts across 6 regional public hospitals, from unit workflow mapping to board-level progress reviews.',
        challenge:
          'Hospital system transitions happen on top of 24/7 clinical operations. Every unit runs distinct handoffs, so rollout changes cannot interrupt patient care.',
        approach: [
          'Mapped cross-unit field workflows before cutover so SIMRS configuration reflects real clinical and administrative routines.',
          'Coordinated daily field teams and supported unit staff hands-on throughout the transition phase.',
          'Prepared and presented regular progress reports directly to hospital executive boards to align operational decisions.',
        ],
        deliverables: [
          { tag: 'FLOW', text: 'Unit workflow mapping and on-site rollout guidance' },
          { tag: 'DATA', text: 'Database configuration support across SQL Server, MySQL, PostgreSQL' },
          { tag: 'BOARD', text: 'Executive progress reporting and stakeholder alignment' },
        ],
        stack: ['SIMRS', 'SQL Server', 'MySQL', 'PostgreSQL'],
        featured: true,
      },
      {
        id: 'support',
        index: '02',
        filter: 'simrs',
        period: 'Jul 2023 – Present',
        organization: 'Multi-Hospital SIMRS Operations',
        role: 'Support Developer & Problem Solver',
        status: 'Demonstrated · Field',
        alt: 'Colorful pencil shavings on white paper',
        title: 'Developer Support & Troubleshooting',
        category: 'Technical Support',
        summary:
          'Bridging front-line hospital issues and engineering teams through structured root-cause triage, configuration fixes, and SQL checks.',
        challenge:
          'Field issue reports arrive during peak service hours as surface symptoms and need fast translation into reproducible technical causes.',
        approach: [
          'Captured clear step-by-step case context from unit operators before escalating issues to the development queue.',
          'Checked system configurations and traced data discrepancies via SQL queries to separate data issues from code defects.',
          'Verified fixes back with field users so recurring workflow friction is closed cleanly.',
        ],
        deliverables: [
          { tag: 'TRIAGE', text: 'Translating field reports into actionable technical briefs' },
          { tag: 'SQL', text: 'Relational data verification and configuration support' },
          { tag: 'HANDOFF', text: 'Cross-team resolution between hospital staff and developers' },
        ],
        stack: ['Configuration', 'Problem Solving', 'SQL'],
      },
      {
        id: 'blogger',
        index: '03',
        filter: 'web',
        period: 'Oct 2019 – Mar 2021',
        organization: 'PT. Express Media — Radar Bogor Graha Pena',
        role: 'Blogger Designer (3-Person Team)',
        status: 'Demonstrated · Live',
        alt: 'Laptop with a pink notebook and colorful confetti',
        title: 'Radar Bogor Blogger Design',
        category: 'Web Design',
        summary:
          'Designed campaign blog layouts and visual graphics within a three-person team to increase youth participation in regional media events.',
        challenge:
          'Event campaign pages needed crisp visual hierarchy to stand out and stay scannable for younger readers on both desktop and mobile.',
        approach: [
          'Built structured HTML and CSS blog templates so key event details surfaced immediately without visual clutter.',
          'Worked inside a three-person design team to keep visual identity consistent across campaigns.',
          'Aligned graphic assets with editorial participation goals for each event release.',
        ],
        deliverables: [
          { tag: 'UI', text: 'Custom HTML and CSS blog layout customization' },
          { tag: 'VISUAL', text: 'Graphic assets for editorial event campaigns' },
          { tag: 'TEAM', text: 'Collaborative production inside a three-person design team' },
        ],
        stack: ['HTML', 'CSS', 'Graphic Design'],
      },
      {
        id: 'shopee',
        index: '04',
        filter: 'web',
        period: 'Apr 2021 – May 2021',
        organization: 'Garasi Tuniku (Shopee)',
        role: 'Data Recap & CS Admin',
        status: 'Demonstrated · Ops',
        alt: 'Colorful pencil shavings on a white surface',
        title: 'Shopee Data Recap & CS Admin',
        category: 'Data Administration',
        summary:
          'Managed daily income and sales data recaps while doubling as front-line customer service admin for an active Shopee store.',
        challenge:
          'Concurrent order traffic and buyer inquiries required disciplined record-keeping so daily revenue recaps stayed accurate.',
        approach: [
          'Compiled daily income and item-level sales recaps in a consistent, auditable format.',
          'Handled customer inquiries, order updates, and follow-ups promptly across store channels.',
          'Cross-checked transaction entries against actual fulfillment statuses before closing daily logs.',
        ],
        deliverables: [
          { tag: 'RECAP', text: 'Daily income and product sales data compilation' },
          { tag: 'CS', text: 'Front-line customer support and order follow-up' },
          { tag: 'CHECK', text: 'Daily cross-checks between order status and sales records' },
        ],
        stack: ['Data Recap', 'Sales', 'Customer Service'],
      },
      {
        id: 'property',
        index: '05',
        filter: 'ops',
        period: 'Feb 2017 – Feb 2019',
        organization: 'BV Properti — Bogor Valley Apartments',
        role: 'Business Owner',
        status: 'Demonstrated · Ops',
        alt: 'Creative desk corner with a laptop and photography gear',
        title: 'BV Properti Property Management',
        category: 'Business & Operations',
        summary:
          'Ran end-to-end rental operations and managed full and semi-furnished studio apartment assets at Bogor Valley Apartments.',
        challenge:
          'Running property rentals requires dependable unit readiness, clear handover schedules, and steady tenant service quality.',
        approach: [
          'Maintained readiness and asset upkeep across full and semi-furnished studio units.',
          'Managed the full rental workflow from tenant inquiry to unit handover.',
          'Upheld responsive post-check-in service to maintain guest satisfaction.',
        ],
        deliverables: [
          { tag: 'ASSETS', text: 'Full and semi-furnished studio unit management' },
          { tag: 'OPS', text: 'End-to-end daily rental operations ownership' },
          { tag: 'SERVICE', text: 'Consistent tenant communication and handover quality' },
        ],
        stack: ['Asset Management', 'Operations', 'Customer Service'],
      },
      {
        id: 'catalog',
        index: '06',
        filter: 'ops',
        period: 'Nov 2013 – Present',
        organization: 'Freelance · Fashion & Commercial Clients',
        role: 'Photographer & Catalog Model',
        status: 'Demonstrated · Craft',
        alt: 'Laptop, pink notebook, and colorful confetti on a bright desk',
        title: 'Catalog Photography & Modeling',
        category: 'Creative Industry',
        summary:
          'Produced product catalog photography, endorsements, and commercial visuals — building a sharp eye for composition and UI presentation.',
        challenge:
          'Commercial catalogs must communicate material texture, proportion, and brand character honestly in every frame.',
        approach: [
          'Directed lighting, angles, and framing for apparel, footwear, and bag catalogs aligned with each client brief.',
          'Worked both behind the camera and as a fashion model to keep visual execution consistent.',
          'Delivered publication-ready imagery for product catalogs, endorsements, and commercial releases.',
        ],
        deliverables: [
          { tag: 'PHOTO', text: 'Commercial product and object catalog photography' },
          { tag: 'TALENT', text: 'Client fashion modeling and endorsement shoots' },
          { tag: 'CRAFT', text: 'Strong visual sense for framing, lighting, and detail' },
        ],
        stack: ['Product Photography', 'Catalog', 'Endorsement'],
        wide: true,
      },
    ],
  },
  playbook: {
    eyebrow: 'Playbook · Field Method',
    titleLead: 'From unit mapping',
    titleAccent: 'to live cutover.',
    intro:
      'Four practical stages I follow when leading hospital SIMRS rollouts so operational transitions stay steady without disrupting patient care.',
    hospitalTag: 'Field sites: RSUD Ciawi · Bekasi · Cibinong · Kanjuruhan · Genteng · Blambangan',
    steps: [
      {
        n: '01',
        title: 'Field Workflow Mapping',
        description:
          'Sit with registration, clinical, support, and billing operators to document how work actually moves between desks before locking configuration.',
        tags: ['unit observation', 'workflow map', 'gap analysis'],
      },
      {
        n: '02',
        title: 'Configuration & SQL Verification',
        description:
          'Align module settings, verify relational table integrity, and isolate data anomalies with developers ahead of cutover day.',
        tags: ['SQL Server', 'PostgreSQL', 'MySQL · SQLx'],
      },
      {
        n: '03',
        title: 'On-Site Rollout & Team Guidance',
        description:
          'Coordinate field staff at high-traffic units during go-live, resolving operational friction on the floor so patient queues keep moving.',
        tags: ['field lead', 'user support', '24/7 transition'],
      },
      {
        n: '04',
        title: 'Board Reporting & Stabilization',
        description:
          'Translate field progress, blockers, and technical follow-ups into clear updates for hospital executive boards until daily operations settle.',
        tags: ['executive briefing', 'developer support', 'steady ops'],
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
          'SQLx', 'Docker', 'Git', 'Linux', 'Rust',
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
  insights: {
    eyebrow: 'Field Notes · Insights',
    titleLead: 'Lessons from',
    titleAccent: 'live rollouts.',
    intro:
      'Three field notes on keeping regional hospital systems reliable under real operational pressure. Select any note to read the full breakdown.',
    readMore: 'Read note',
    closeLabel: 'Close note',
    nextLabel: 'Next note',
    takeawayHeading: 'Practical takeaways',
    items: [
      {
        id: 'handoff',
        initial: '01',
        role: 'SIMRS Implementation',
        topic: 'Cross-Unit Handoffs',
        badge: 'Field Note',
        accent: 'coral',
        title: 'SIMRS rollouts rarely stall in code — they stall at unit handoffs.',
        excerpt:
          'A module can pass every meeting demo and still jam on day one if adjacent units disagree on who updates which status.',
        body: [
          'In regional public hospitals, a single visit crosses registration, clinics, labs, pharmacy, and billing at different speeds. If those units hold mismatched status assumptions, the interface feels slow even when the server is healthy.',
          'That is why pre-cutover work starts on the floor: documenting who enters each record, when status transitions fire, and what fallback path operators follow during peak queues.',
          'Once unit leads and front-line staff agree on the handoff sequence, SIMRS configuration clicks into place and first-week resistance drops sharply.',
        ],
        takeaways: [
          'Observe real desk routines before freezing module configuration.',
          'Clarify data ownership at every handoff to avoid duplicate entry.',
          'Place hands-on support at high-volume units during early transition.',
        ],
      },
      {
        id: 'sql-triage',
        initial: '02',
        role: 'Support Developer',
        topic: 'Data & SQL Triage',
        badge: 'Technical Triage',
        accent: 'sky',
        title: 'Separate data anomalies from code defects before escalating to developers.',
        excerpt:
          'Peak-hour hospital reports often sound like application bugs when the real cause sits in master tariffs, unit mapping, or record states.',
        body: [
          'When clinics are full, staff report what looks wrong on screen or on a printed slip. Forwarding raw screenshots without context stalls both the hospital desk and the engineering queue.',
          'By capturing exact steps from operators and inspecting relational records directly with SQL across PostgreSQL, MySQL, or SQL Server, you can tell configuration drift apart from genuine software bugs.',
          'Clear upfront triage shortens turnaround time and prevents rushed patches that mask underlying master-data issues.',
        ],
        takeaways: [
          'Record concrete reproduction steps from unit staff before escalating.',
          'Verify master data and table links using read-only SQL checks.',
          'Close tickets only after operators confirm the fix in daily flow.',
        ],
      },
      {
        id: 'board-alignment',
        initial: '03',
        role: 'Board Coordination',
        topic: 'Stakeholder Alignment',
        badge: 'Project Delivery',
        accent: 'mint',
        title: 'Turn technical findings into clear operational decisions for hospital boards.',
        excerpt:
          'Hospital directors do not need database jargon — they need to know which units are ready, what blocks transition, and which decision unblocks it.',
        body: [
          'Hospital-wide rollouts cannot succeed through IT effort alone. Adjusting daily routines and SOPs requires visible backing from executive leadership.',
          'Effective progress reviews group field realities into three plain points: unit readiness, blockers requiring management decisions, and the field team follow-up schedule.',
          'When reporting stays concrete and honest, field staff get clear priorities and leadership gains an accurate view of rollout health.',
        ],
        takeaways: [
          'Report readiness per unit with clear, non-technical status markers.',
          'Bring actionable options whenever raising a rollout blocker.',
          'Keep board decisions tightly synced with daily field execution.',
        ],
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
    copyEmail: 'Copy email',
    copiedEmail: 'Email copied',
    clockLabel: 'Local time',
    faqTitle: 'Quick answers',
    faqs: [
      {
        q: 'What kind of roles and systems do I focus on right now?',
        a: 'My main focus is system analysis, regional hospital SIMRS operational rollouts, developer support including SQL troubleshooting, and cross-unit stakeholder coordination.',
      },
      {
        q: 'Do I also work on web interfaces and databases?',
        a: 'Yes. Alongside field implementation, I build web interfaces with HTML, CSS, JavaScript, React, TypeScript, and PHP, and work with MySQL, PostgreSQL, SQLx, and SQL Server.',
      },
      {
        q: 'What is the fastest way to start a conversation?',
        a: 'WhatsApp is fastest for quick coordination. For detailed project briefs or role discussions, email anugrahmramadhan@gmail.com directly.',
      },
    ],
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
        id: 'github',
        label: 'GitHub',
        value: 'github.com/gidomain',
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
    stickerText: 'system analyst · simrs · bogor · ',
    giantWord: 'ANUGRAH',
    backToTop: {
      label: 'Back to top',
      href: '#hero',
    },
  },
};
