import type { Dictionary } from './types';

export const en: Dictionary = {
  meta: {
    title: 'Anugrah Muhammad Ramadhan',
  },
  ui: {
    skipToContent: 'Skip to main content',
    mainNavLabel: 'Main navigation',
    brandTag: 'System Analyst · IT Project Lead',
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
      label: 'Quick navigation menu',
      open: 'Open quick navigation menu',
      close: 'Close quick navigation menu',
      controls: 'Orbit controls',
      core: 'Orbit core',
      theme: 'Theme',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      crew: 'Crew',
      crewOn: 'ON',
      crewOff: 'OFF',
      closeShort: 'Close',
      accent: 'Color Theme',
      accents: {
        lime: 'Volt Graphite',
        signal: 'Electric Signal',
        stuttgart: 'Stuttgart Heritage',
        northvale: 'Northvale Executive',
        ember: 'Ember & Oak',
        tactical: 'Tactical Slate',
        champion: 'Champion Racing',
        oxblood: 'Burnt Wood Oxblood',
        aegean: 'Aegean Scarlet',
        deepspace: 'Deep Space Ruby',
        titanium: 'Arctic Titanium',
      },
    },
    curtain: {
      status: 'Opening page',
    },
    mobileMenu: {
      label: 'Navigation menu',
      open: 'Open navigation menu',
      close: 'Close navigation menu',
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
    label: 'System Analyst · IT Project Lead · Bogor',
    titleLines: [
      { text: 'Turning complex flows', highlight: false },
      { text: 'into clear systems', highlight: false },
      { text: 'ready for daily use.', highlight: true },
    ],
    intro:
      "Hi, I'm Anugrah Muhammad Ramadhan. Most of my days go into Enterprise HIS projects across regional hospitals. I start by reading how each unit actually works, write clear specs for developers, look after operational databases, and update hospital boards directly.",
    buttons: [
      { label: 'View work', href: '#work', variant: 'solid' },
      { label: 'Start a conversation', href: '#contact', variant: 'ghost' },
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
    noteText: 'reviewing clinical and billing flows ✓',
    youLabel: 'You',
    clickHint: 'Click',
    ambientNotes: [
      'reviewing specifications',
      'mapping unit workflows',
      'preparing for cutover',
      'checking data relations',
      'reviewing UAT results',
      'testing integrations',
      'collecting user feedback',
      'preparing production rollout',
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
      { text: 'For me, designing a system starts with ' },
      { text: 'listening to the people who use it every day', accent: true },
      { text: ', then keeping ' },
      { text: 'the data and the teams behind it aligned', accent: true },
      { text: '.' },
    ],
    morph: {
      frameLabel: 'Frame 01 / his-flow',
      tabs: ['01 Clinical Flow', '02 ERD & SQL', '03 HIS UI'],
      noteAuthor: 'Anugrah · System Analyst',
      noteText:
        "Before anyone writes code, I put each unit's real routine into a written spec. Once users and engineers share that same reference, working together through rollout gets far calmer.",
      sketchTitle: 'Cross-unit handoff map (generic model)',
      sketchNodes: ['Registration', 'Clinic / ER', 'Pharmacy & Lab', 'Cashier & Reports'],
      erdTitle: 'Operational module relations (conceptual)',
      erdTables: [
        { name: 'visits', fields: ['visit_id PK', 'unit_id FK', 'service_status'] },
        { name: 'procedures', fields: ['proc_id PK', 'visit_id FK', 'tariff_code'] },
        { name: 'billing', fields: ['invoice_id PK', 'visit_id FK', 'payment_state'] },
        { name: 'audit_log', fields: ['log_id PK', 'unit_actor', 'recorded_at'] },
      ],
      uiTitle: 'HIS Rollout Console',
      uiCity: 'Bogor · WIB',
      uiBadge: '6-Hospital Coordination',
      uiHeadline: 'Cutover Ready',
      uiSubline: 'Unit needs, clean data, and team schedules brought into one clear plan.',
      uiCards: [
        { label: 'Scope', value: '6 RSUD' },
        { label: 'Database', value: 'DBA · SQL' },
        { label: 'Teams', value: 'Cross-Team' },
        { label: 'Reporting', value: 'Board' },
      ],
    },
    bioTitle: 'A Little Background',
    bio: [
      {
        index: '01',
        text: 'Studied Computer Science at Pakuan University (UNPAK), starting August 2015.',
      },
      {
        index: '02',
        text: 'Graduated from SMA Negeri 1 Ciawi in June 2015, majoring in Natural Sciences.',
      },
      {
        index: '03',
        text: 'My core work sits between enterprise System Analysis and database administration (DBA). I unpack messy operational requests into clear specifications that engineering teams can act on cleanly.',
      },
      {
        index: '04',
        text: 'Across projects at six regional public hospitals, I coordinate timelines and priorities for programmer, implementation, and IT support teams while updating hospital boards directly.',
      },
      {
        index: '05',
        text: 'Outside hospital systems, I have also handled sales recaps, managed apartment rentals, and worked on blog design and catalog photography. That mix sharpened my eye for detail and how I converse with people outside tech.',
      },
    ],
    facts: [
      { label: 'Base', value: 'Bogor, Indonesia' },
      { label: 'Role', value: 'System Analyst · IT Project Lead' },
      { label: 'Education', value: 'Computer Science · UNPAK' },
    ],
  },
  work: {
    eyebrow: '02 · Selected Work',
    title: 'Selected Work',
    intro:
      'Six real chapters from my work, spanning Enterprise HIS rollouts and database administration alongside web design and running a rental business. Open any card to see the challenge and how I worked through it.',
    tagsAria: 'Technology',
    filterAria: 'Filter work by category',
    openDossier: 'View details',
    scrollHint: 'Scroll to browse more projects',
    countStatus: 'Showing {shown} of {total} projects',
    filters: [
      { id: 'all', label: 'All' },
      { id: 'simrs', label: 'Enterprise HIS' },
      { id: 'web', label: 'Web & Data' },
      { id: 'ops', label: 'Operations & Creative' },
    ],
    dossier: {
      closeLabel: 'Close details',
      nextLabel: 'Next project',
      orgLabel: 'Organization / Context',
      roleLabel: 'Role',
      periodLabel: 'Period',
      stackLabel: 'Stack & Methods',
      challengeHeading: 'Challenge',
      approachHeading: 'My Approach',
      deliverablesHeading: 'Scope of Contribution',
    },
    cards: [
      {
        id: 'simrs',
        index: '01',
        filter: 'simrs',
        period: 'Jul 2023 – Present',
        organization:
          '6 Regional Hospitals: Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
        role: 'System Analyst · Project & Implementation Lead',
        status: 'Field Experience',
        alt: 'Desk with a laptop, camera, coffee, and a green plant',
        title: 'Multi-Hospital Enterprise HIS Project & Implementation Coordination',
        category: 'Project & Implementation Lead',
        summary:
          'Coordinating Enterprise HIS rollouts across six regional public hospitals, keeping three technical teams aligned, and updating hospital boards directly along the way.',
        challenge:
          'Public hospitals never close. Care runs 24/7 across units with very different routines, so system transitions demand careful planning to keep patient services moving smoothly.',
        approach: [
          'Walk through daily routines with each hospital unit ahead of rollout so Enterprise HIS specs and settings reflect real floor operations.',
          'Keep timelines, task priorities, and schedules coordinated across developers, implementation specialists, and IT support throughout delivery and transition.',
          'Distill project progress, field risks, and decision options for direct reviews with hospital executive boards.',
        ],
        deliverables: [
          { tag: 'PROJECT', text: 'Timeline, priorities, and schedule coordination across three technical teams' },
          { tag: 'ANALYSIS', text: 'Unit workflow mapping and rollout guidance across six regional hospitals' },
          { tag: 'BOARD', text: 'Direct progress reporting and decision alignment with hospital boards' },
        ],
        stack: ['Enterprise HIS', 'SQL Server', 'MySQL', 'PostgreSQL'],
        featured: true,
      },
      {
        id: 'support',
        index: '02',
        filter: 'simrs',
        period: 'Jul 2023 – Present',
        organization: 'Multi-Hospital Enterprise HIS Operations',
        role: 'System Analyst · IT Project Lead',
        status: 'Operations Experience',
        alt: 'Colorful pencil shavings on white paper',
        title: 'System Analysis, Database Administration & Issue Resolution',
        category: 'System Analysis & DBA',
        summary:
          'Looking after operational databases, turning unit requests and field issues into clear development specs, and setting steady priorities for technical fixes.',
        challenge:
          'During peak hospital hours, feature requests and operational issues often arrive side by side. Without checking the data and clarifying requirements first, technical queues back up fast.',
        approach: [
          'Unpack user requests and incident reports into clear technical specifications before putting work on the developer schedule.',
          'Handle database administration and inspect relational data with SQL (SQL Server, MySQL, PostgreSQL) to tell data or configuration issues apart from software defects.',
          'Set fix priorities and verify completed updates together with developers, implementation specialists, and IT support.',
        ],
        deliverables: [
          { tag: 'SPECS', text: 'User requirements analysis and clear development specifications' },
          { tag: 'DBA', text: 'Operational database administration and data integrity checks' },
          { tag: 'PRIORITY', text: 'Issue triage and scheduling across technical teams' },
        ],
        stack: ['System Analysis', 'DBA · SQL', 'Team Coordination'],
      },
      {
        id: 'blogger',
        index: '03',
        filter: 'web',
        period: 'Oct 2019 – Mar 2021',
        organization: 'PT. Express Media (Radar Bogor Graha Pena)',
        role: 'Blog Designer (3-Person Team)',
        status: 'Production Work',
        alt: 'Laptop with a pink notebook and colorful confetti',
        title: 'Radar Bogor Event Blog Design',
        category: 'Web Design',
        summary:
          'Designed layouts and visual themes for regional media event blogs in a three-person team so event coverage felt easier for younger readers to explore.',
        challenge:
          'Event pages needed a fresh, scannable layout so key details stood out amid fast-moving daily news.',
        approach: [
          'Built clean HTML and CSS templates so event details read clearly on both desktop and mobile.',
          'Collaborated with two teammates to keep visual identity consistent across recurring event campaigns.',
          'Aligned page graphics with the audience participation goals set by the editorial desk.',
        ],
        deliverables: [
          { tag: 'UI', text: 'Custom HTML and CSS blog layouts' },
          { tag: 'VISUAL', text: 'Graphic assets for event publications and promotion' },
          { tag: 'TEAM', text: 'Production collaboration within a three-person design team' },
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
        status: 'Operational Work',
        alt: 'Colorful pencil shavings on a white surface',
        title: 'Shopee Data Recap & CS Admin',
        category: 'Data Administration',
        summary:
          'Handled daily revenue and sales recaps for an online shop while answering buyer questions and following up on orders.',
        challenge:
          'Orders and buyer messages came in simultaneously, requiring steady record-keeping so daily revenue numbers matched at close.',
        approach: [
          'Compiled daily income and item-level sales recaps in a clean, consistent log.',
          'Answered buyer inquiries, tracked incoming orders, and followed up on deliveries promptly.',
          'Cross-checked transaction records against actual order statuses before closing daily reports.',
        ],
        deliverables: [
          { tag: 'RECAP', text: 'Daily income and product sales tracking' },
          { tag: 'CS', text: 'Customer support and order follow-up' },
          { tag: 'CHECK', text: 'Daily reconciliation between orders and sales logs' },
        ],
        stack: ['Data Recap', 'Sales', 'Customer Service'],
      },
      {
        id: 'property',
        index: '05',
        filter: 'ops',
        period: 'Feb 2017 – Feb 2019',
        organization: 'BV Properti (Bogor Valley Apartment)',
        role: 'Business Owner',
        status: 'Operational Work',
        alt: 'Creative desk corner with a laptop and photography gear',
        title: 'BV Properti Rental Management',
        category: 'Business & Operations',
        summary:
          'Ran my own rental operations and managed full and semi-furnished studio units at Bogor Valley Apartment.',
        challenge:
          'In apartment rentals, tenant trust rests on move-in-ready units, punctual handovers, and steady day-to-day service.',
        approach: [
          'Maintained physical readiness and upkeep across full and semi-furnished studio inventory.',
          'Managed the rental cycle from initial inquiries right through key handover.',
          'Kept communication open after move-in so tenants felt comfortable throughout their stay.',
        ],
        deliverables: [
          { tag: 'ASSETS', text: 'Full and semi-furnished studio unit management' },
          { tag: 'OPS', text: 'Daily rental operations from inquiry to handover' },
          { tag: 'SERVICE', text: 'Consistent tenant communication and service standards' },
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
        status: 'Creative Work',
        alt: 'Laptop, pink notebook, and colorful confetti on a bright desk',
        title: 'Catalog Photography & Modeling',
        category: 'Creative Industry',
        summary:
          'Produced product catalog photography, endorsements, and commercial fashion visuals. That work sharpened how I look at visual balance and fine detail.',
        challenge:
          'Good catalog photography needs to represent fabric texture, proportion, and brand character honestly so buyers trust what they see.',
        approach: [
          'Directed lighting, angles, and framing for apparel, footwear, and bags to fit each client brief.',
          'Worked both behind the camera and as a catalog model to keep visual direction consistent.',
          'Delivered ready-to-publish imagery for product catalogs, endorsements, and commercial campaigns.',
        ],
        deliverables: [
          { tag: 'PHOTO', text: 'Commercial product and object catalog photography' },
          { tag: 'TALENT', text: 'Client fashion modeling and endorsement shoots' },
          { tag: 'CRAFT', text: 'Attention to framing, lighting, and visual detail' },
        ],
        stack: ['Product Photography', 'Catalog', 'Endorsement'],
        wide: true,
      },
    ],
  },
  playbook: {
    eyebrow: 'Playbook · How I Work',
    titleLead: 'How I guide a project',
    titleAccent: 'from day one to daily use.',
    intro:
      'Every hospital moves at its own pace. Before discussing features or timelines, I start by understanding how each unit works, so technical decisions actually answer real daily needs.',
    hospitalTag:
      'Project sites: RSUD Ciawi · Bekasi · Cibinong · Kanjuruhan · Genteng · Blambangan',
    steps: [
      {
        n: '01',
        title: 'Understanding the Floor',
        description:
          'Sit directly with staff across registration, clinics, diagnostics, and billing to see how daily work actually moves before talking about features.',
        tags: ['Unit Discovery', 'Workflow Mapping', 'Requirements'],
      },
      {
        n: '02',
        title: 'Writing Specs & Checking Data',
        description:
          'Turn field findings into written specifications, then check them against database structures and configurations (SQL Server, PostgreSQL, MySQL) so developers have a dependable reference.',
        tags: ['System Specs', 'DBA · SQL', 'PostgreSQL · MySQL · SQL Server'],
      },
      {
        n: '03',
        title: 'Keeping Teams in Sync',
        description:
          'Balance priorities, schedules, and on-site rollout support across developers, implementation specialists, and IT support so delivery and transition stay orderly.',
        tags: ['Timeline & Priorities', 'Team Alignment', 'Rollout Guidance'],
      },
      {
        n: '04',
        title: 'Executive Updates & Follow-Through',
        description:
          'Bring clear updates on progress, key risks, and practical next steps directly to hospital boards, then review outcomes regularly with the team until daily operations settle.',
        tags: ['Executive Reporting', 'Stakeholder Alignment', 'Ongoing Review'],
      },
    ],
  },
  services: {
    eyebrow: '03 · Services',
    title: 'Services',
    intro:
      'Three roles I usually take on when helping an institution design, coordinate, or transition its operational systems.',
    tagsAria: 'Deliverables',
    rows: [
      {
        index: '01',
        title: 'Enterprise System Analysis & Specifications',
        description:
          'Turning scattered operational needs into clear workflow maps, system specifications, and build-ready solution designs for enterprise applications and HIS.',
        tags: ['System Analysis', 'System Specs', 'Enterprise Apps', 'HIS'],
      },
      {
        index: '02',
        title: 'IT Project Coordination & Stakeholder Alignment',
        description:
          'Keeping schedules and priorities aligned across technical teams while giving executive leadership clear progress updates and actionable decision points.',
        tags: [
          'IT Project Lead',
          'Timeline & Priorities',
          'Cross-Team Coordination',
          'Executive Reporting',
        ],
      },
      {
        index: '03',
        title: 'Database Administration (DBA) & Web Development',
        description:
          'Administering and validating operational databases (PostgreSQL, MySQL, SQL Server), building web interfaces (HTML, CSS, JavaScript, React, TypeScript, PHP), and working with Rust and SQLx for backend and database access.',
        tags: [
          'DBA',
          'PostgreSQL',
          'MySQL',
          'SQL Server',
          'React',
          'TypeScript',
          'Rust · SQLx',
        ],
      },
    ],
  },
  skills: {
    eyebrow: '04 · Skills',
    title: 'Skills',
    heading: 'Technical and Coordination Capabilities',
    summary:
      'These capabilities grew out of hands-on enterprise system work, combining requirements analysis, database administration (DBA), web development, and cross-team coordination.',
    groups: [
      {
        index: '01',
        title: 'Technical Tools',
        items: [
          'HTML',
          'CSS',
          'JavaScript',
          'React',
          'TypeScript',
          'PHP',
          'MySQL',
          'PostgreSQL',
          'SQL Server',
          'Rust',
          'SQLx',
          'Docker',
          'Git',
          'Linux',
        ],
      },
      {
        index: '02',
        title: 'Analysis & Project Coordination',
        items: [
          'System Analysis',
          'Database Administration (DBA)',
          'IT Project Coordination',
          'Executive & Stakeholder Communication',
        ],
      },
      {
        index: '03',
        title: 'Operations & Creative',
        items: [
          'System Implementation',
          'Cross-Team Scheduling',
          'Data & Sales Administration',
          'Blog & Web Design',
          'Catalog Photography & Modeling',
        ],
      },
    ],
  },
  career: {
    eyebrow: '05 · Career',
    title: 'Career',
    heading: 'Career History',
    intro:
      'Before focusing on system analysis and Enterprise HIS projects across six regional hospitals, I learned a lot from creative work, web design, data administration, and running my own rental business.',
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
        role: 'System Analyst · Project & Implementation Lead',
        company:
          'Regional Hospitals: Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
        period: 'Jul 2023 – Present',
        scope:
          'Serve as System Analyst and implementation coordinator for Enterprise HIS rollouts across six regional public hospitals. Translate user needs into development specs, manage operational databases (DBA), align technical team schedules, and report directly to hospital boards.',
      },
      {
        index: '02',
        role: 'Casting Associate / Assistant',
        company: 'Casting',
        period: 'May 2022 – May 2023',
        scope: 'Supported the Casting Director with talent sourcing and audition administration.',
      },
      {
        index: '03',
        role: 'Data Recap Admin',
        company: 'Garasi Tuniku (Shopee)',
        period: 'Apr 2021 – May 2021',
        scope:
          'Managed daily revenue and sales recaps while handling buyer inquiries and orders for Garasi Tuniku on Shopee.',
      },
      {
        index: '04',
        role: 'Blog Designer',
        company: 'PT. Express Media (Radar Bogor Graha Pena)',
        period: 'Oct 2019 – Mar 2021',
        scope:
          'Designed event blog layouts in a three-person team to attract younger readers and support editorial participation goals.',
      },
      {
        index: '05',
        role: 'Business Owner',
        company: 'BV Properti',
        period: 'Feb 2017 – Feb 2019',
        scope:
          'Managed a property rental business and full/semi-furnished studio units at Bogor Valley Apartment, from unit readiness to tenant service.',
      },
      {
        index: '06',
        role: 'Photographer / Model',
        company: 'Freelance',
        period: 'Nov 2013 – Present',
        scope:
          'Modeled for fashion client catalogs (apparel, shoes, bags) and shot product photography for catalogs, endorsements, and commercial releases.',
      },
    ],
  },
  insights: {
    eyebrow: 'Field Notes · Insights',
    titleLead: 'What keeps coming up',
    titleAccent: 'on real projects.',
    intro:
      "Hospital projects always leave behind useful notes on workflows, data, and how decisions actually get made. Open any note below if you'd like to read my take on it.",
    readMore: 'Read note',
    closeLabel: 'Close note',
    nextLabel: 'Next note',
    takeawayHeading: 'Key Takeaways',
    items: [
      {
        id: 'handoff',
        initial: '01',
        role: 'System Analyst',
        topic: 'Specs & Workflows',
        badge: 'System Analysis',
        accent: 'coral',
        title: "When specs aren't clear early on, rollout day gets heavy fast.",
        excerpt:
          'A module can run smoothly in a meeting room and still slow down live queues on day one, usually because adjacent units were never aligned on who updates what.',
        body: [
          'In regional hospitals, one patient visit crosses registration, clinics, diagnostics, and billing at different speeds. The moment units hold conflicting assumptions about record statuses, daily service slows down even when the application itself is healthy.',
          'That is why I start analysis on the floor: noting who enters each record, when status changes fire, and how staff handle peak queues, then turning those findings into written specifications.',
          'When users, programmers, and implementers work from the same specification from day one, Enterprise HIS configuration lands cleanly during transition.',
        ],
        takeaways: [
          'Observe daily unit routines before locking down module specs and settings.',
          'Define clear data ownership across units to avoid duplicate entries.',
          'Keep users, programmers, and implementers reading the same specification.',
        ],
      },
      {
        id: 'sql-triage',
        initial: '02',
        role: 'Database Administration (DBA)',
        topic: 'Data Triage & Priorities',
        badge: 'DBA & Triage',
        accent: 'sky',
        title: 'Check the data first before assuming the problem sits in the application.',
        excerpt:
          'Peak-hour hospital reports often sound like software bugs when the root cause lives in master tariffs, unit mappings, or transaction states.',
        body: [
          'During busy service hours, staff naturally only see an unexpected result on screen or on a printed slip. Forwarding every report straight to developers without checking the data quickly disrupts the whole delivery schedule.',
          'I trace the steps reported by users and inspect relational tables directly with SQL (PostgreSQL, MySQL, or SQL Server) to distinguish master-data or configuration issues from defects that actually need code changes.',
          'Upfront data verification keeps developer and IT support priorities focused while preventing unnecessary code edits.',
        ],
        takeaways: [
          'Capture concrete steps from unit staff before deciding on escalation.',
          'Verify master records and table relations using read-only SQL checks.',
          'Close reports only after confirming the workflow again with users.',
        ],
      },
      {
        id: 'board-alignment',
        initial: '03',
        role: 'IT Project Lead',
        topic: 'Executive Reporting',
        badge: 'Project Leadership',
        accent: 'mint',
        title: 'Presenting technical progress in the language of executive decisions.',
        excerpt:
          'In board meetings, what helps most is a clear picture of unit readiness, core risks, and the management decisions needed to keep momentum.',
        body: [
          'Hospital-wide rollouts rely on policy backing, SOP updates, and clear unit priorities set directly by executive leadership.',
          'To keep reviews productive, I group field updates into three clear parts: unit readiness, blockers that need a management call, and the technical team follow-up plan right after the meeting.',
          'Candid, fact-based reporting protects technical teams from shifting priorities while giving leadership an honest view of project readiness.',
        ],
        takeaways: [
          'Report progress per unit with clear, easy-to-read readiness status.',
          'Bring practical options whenever raising a project blocker.',
          'Translate board decisions directly into updated team timelines and schedules.',
        ],
      },
    ],
  },
  contact: {
    eyebrow: '06 · Contact',
    title: 'Get in Touch',
    headline: [
      { text: 'Have something' },
      { text: 'worth talking through?' },
      { text: "I'm glad to listen.", accent: true },
    ],
    intro:
      "Whether it's designing a system, untangling an ongoing rollout, or exploring a role on your team, a quick email or WhatsApp message is enough to get started.",
    primaryCta: {
      label: 'Send email',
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
    faqTitle: 'Quick Answers',
    faqs: [
      {
        q: 'What kinds of problems do I usually work on right now?',
        a: 'Right now I focus on Enterprise HIS projects across regional hospitals as a System Analyst and IT Project Lead. In practice, that means untangling overlapping workflows into clear specifications, looking after operational databases (DBA) when data issues come up, and keeping technical teams and hospital boards moving on the same track.',
      },
      {
        q: 'Do I also handle databases and web development?',
        a: 'Yes. I handle database administration with PostgreSQL, MySQL, and SQL Server, build web interfaces (HTML, CSS, JavaScript, React, TypeScript, PHP), and work with Rust and SQLx for backend and database access.',
      },
      {
        q: 'What is the fastest way to start a conversation?',
        a: 'WhatsApp is fastest for quick coordination or brief questions. For detailed project scopes or formal role discussions, email anugrahmramadhan@gmail.com directly.',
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
    stickerText: 'system analyst · it project lead · bogor · ',
    giantWord: 'ANUGRAH',
    backToTop: {
      label: 'Back to top',
      href: '#hero',
    },
  },
};