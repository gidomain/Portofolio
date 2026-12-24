export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: string;
  external?: boolean;
}

export interface HeroButton {
  label: string;
  href: string;
  variant: 'solid' | 'ghost';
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
  index: string;
  image: string;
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
  label: string;
  value: string;
  note?: string;
  href?: string;
  external?: boolean;
  icon: string;
}

export interface CtaLine {
  text: string;
  accent?: boolean;
}

/** Resolve a file in public/ against Vite's base (works at domain root and sub-paths). */
export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const marqueeContent = {
  words: [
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
  ],
};

export const navLinks: NavLink[] = [
  { label: 'Beranda', href: '#main' },
  { label: 'Tentang', href: '#about' },
  { label: 'Karya', href: '#work' },
  { label: 'Layanan', href: '#services' },
  { label: 'Keahlian', href: '#skills' },
  { label: 'Karier', href: '#career' },
  { label: 'Kontak', href: '#contact' },
];

export const heroContent = {
  brand: 'Profile',
  giant: 'PORTFOLIO',
  /** Middle letters use the outlined stroke treatment. */
  isStrokeLetter: (index: number, total: number): boolean =>
    index > 0 && index < total - 1,
  label: 'implementator simrs · bogor',
  titleLines: [
    { text: 'Saya rancang.', highlight: false },
    { text: 'Saya bangun.', highlight: false },
    { text: 'Saya dampingi.', highlight: true },
  ],
  intro:
    'Hai, saya Anugrah Muhammad Ramadhan. Saya memimpin implementasi sistem IT skala besar di rumah sakit daerah, dari alur kerja lapangan hingga koordinasi dengan Direksi.',
  buttons: [
    { label: 'Lihat karya', href: '#work', variant: 'solid' },
    { label: 'Mulai proyek', href: '#contact', variant: 'ghost' },
  ] as HeroButton[],
  socials: [
    {
      label: 'Instagram',
      href: 'https://instagram.com/nugist',
      icon: 'fab fa-instagram',
      external: true,
    },
    {
      label: 'Email',
      href: 'mailto:anugrahmramadhan@gmail.com',
      icon: 'fas fa-envelope',
    },
    {
      label: 'WhatsApp',
      href: 'https://wa.me/6281394905300',
      icon: 'fab fa-whatsapp',
      external: true,
    },
  ] as SocialLink[],
  availability: 'Terbuka untuk peluang & kolaborasi',
  scrollLabel: 'scroll',
};

export const aboutContent = {
  eyebrow: '// 01 · TENTANG',
  title: 'Tentang Saya',
  image: 'images/bacio.png',
  imageWebp: 'images/bacio.webp',
  portraitCaption: 'BOGOR, ID · ANUGRAH M. RAMADHAN',
  statement: [
    { text: 'Saya memimpin ' },
    { text: 'implementasi sistem IT skala besar', accent: true },
    { text: ' di berbagai rumah sakit daerah, dari ' },
    { text: 'alur kerja tim', accent: true },
    { text: ' hingga koordinasi dengan jajaran Direksi.' },
  ] as StatementSegment[],
  bioTitle: 'Catatan singkat',
  bio: [
    {
      index: '01',
      text: 'Menempuh pendidikan S1 Ilmu Komputer di Universitas Pakuan (UNPAK) sejak Agustus 2017.',
    },
    {
      index: '02',
      text: 'Lulus dari SMA Negeri 1 Ciawi pada Juni 2015 dengan Jurusan IPA.',
    },
    {
      index: '03',
      text: 'Berlatar belakang Ilmu Komputer dengan pengalaman langsung memimpin implementasi sistem IT skala besar di berbagai rumah sakit daerah.',
    },
    {
      index: '04',
      text: 'Terbiasa menangani operasional lapangan, membuat alur kerja, menyelesaikan masalah teknis, hingga berkoordinasi dengan jajaran manajemen eksekutif (Direksi RS).',
    },
    {
      index: '05',
      text: 'Adaptif dan berorientasi pada target, dengan pengalaman tambahan di bidang penjualan, pengelolaan data, serta industri kreatif.',
    },
  ] as BioPoint[],
  facts: [
    { label: 'Basis', value: 'Bogor, Indonesia' },
    { label: 'Fokus', value: 'Implementasi SIMRS & dukungan sistem' },
    { label: 'Pendidikan', value: 'S1 Ilmu Komputer · UNPAK' },
  ] as AboutFact[],
};

export const workContent = {
  eyebrow: '// 02 · KARYA PILIHAN',
  title: 'Karya Pilihan',
  intro:
    'Enam sorotan pengalaman yang mewakili cara saya bekerja: memimpin implementasi sistem, mendukung operasional lapangan, mengelola data, hingga merancang antarmuka dan konten visual.',
  cards: [
    {
      index: '01',
      image: 'images/work3.jpg',
      alt: 'Meja kerja dengan laptop, kamera, kopi, dan tanaman hijau',
      title: 'Implementasi SIMRS Lintas RSUD',
      category: 'Implementasi Sistem',
      stack: ['SIMRS', 'SQL Server', 'MySQL', 'PostgreSQL'],
      featured: true,
    },
    {
      index: '02',
      image: 'images/work1.jpg',
      alt: 'Serutan pensil warna-warni di atas kertas putih',
      title: 'Dukungan Developer & Troubleshooting',
      category: 'Support Teknis',
      stack: ['Konfigurasi', 'Problem Solving', 'SQL'],
    },
    {
      index: '03',
      image: 'images/work2.jpg',
      alt: 'Laptop dengan buku catatan merah muda dan konfeti warna',
      title: 'Desain Blogger Radar Bogor',
      category: 'Desain Web',
      stack: ['HTML', 'CSS', 'Desain Grafis'],
    },
    {
      index: '04',
      image: 'images/work4.jpg',
      alt: 'Sudut meja kerja kreatif dengan laptop dan perlengkapan fotografi',
      title: 'Manajemen Properti BV Properti',
      category: 'Bisnis & Operasional',
      stack: ['Manajemen Aset', 'Operasional', 'Pelayanan'],
    },
    {
      index: '05',
      image: 'images/work5.jpg',
      alt: 'Komposisi serutan pensil warna di atas permukaan putih',
      title: 'Rekap Data & CS Admin Shopee',
      category: 'Administrasi Data',
      stack: ['Rekap Data', 'Penjualan', 'Customer Service'],
    },
    {
      index: '06',
      image: 'images/work6.jpg',
      alt: 'Laptop, buku merah muda, dan konfeti warna di meja terang',
      title: 'Fotografi Katalog & Modeling',
      category: 'Industri Kreatif',
      stack: ['Fotografi Produk', 'Katalog', 'Endorsement'],
      wide: true,
    },
  ] as WorkCard[],
};

export const servicesContent = {
  eyebrow: '// 03 · LAYANAN',
  title: 'Layanan',
  intro:
    'Tiga area kerja utama saya: implementasi dan dukungan SIMRS di rumah sakit daerah, koordinasi stakeholder serta alur kerja tim, hingga pengembangan web dan pengelolaan basis data.',
  rows: [
    {
      index: '01',
      title: 'Implementasi & Dukungan SIMRS',
      description:
        'Memimpin operasional dan implementasi Sistem Informasi Manajemen Rumah Sakit (SIMRS) skala besar di berbagai RSUD, dari konfigurasi dan dukungan developer hingga memastikan transisi sistem berjalan lancar tanpa mengganggu pelayanan medis.',
      tags: ['SIMRS', 'Implementasi', 'Support Developer', 'Transisi Sistem'],
    },
    {
      index: '02',
      title: 'Koordinasi & Manajemen Operasional',
      description:
        'Mempresentasikan laporan progres dan berkoordinasi langsung dengan jajaran Direksi RSUD, mengelola alur kerja tim lapangan, serta menyelesaikan masalah teknis dengan komunikasi yang jelas.',
      tags: ['Stakeholder Communication', 'Project Management', 'Problem Solving', 'Presentasi'],
    },
    {
      index: '03',
      title: 'Pengembangan Web & Database',
      description:
        'Membangun dan mendesain antarmuka web dengan HTML, CSS, JavaScript, React, TypeScript, dan PHP, serta mengelola basis data operasional dengan MySQL, PostgreSQL, SQLx, dan SQL Server.',
      tags: ['HTML · CSS · JS', 'React', 'TypeScript', 'PHP', 'SQL Server', 'MySQL', 'PostgreSQL'],
    },
  ] as ServiceRow[],
};

export const skillsContent = {
  eyebrow: '// 04 · KEAHLIAN',
  title: 'Keahlian',
  heading: 'Kemampuan dan Pengalaman Saya',
  summary:
    'Berlatar belakang Ilmu Komputer dengan pengalaman langsung memimpin implementasi sistem IT skala besar di berbagai rumah sakit daerah — dari operasional lapangan, penyusunan alur kerja, hingga koordinasi dengan jajaran Direksi.',
  groups: [
    {
      index: '01',
      title: 'Teknis & Database',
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
      title: 'Manajerial & Umum',
      items: [
        'Project Management',
        'Stakeholder Communication',
        'Problem Solving',
        'Microsoft Office',
      ],
    },
    {
      index: '03',
      title: 'Operasional & Kreatif',
      items: [
        'Implementasi Lapangan',
        'Koordinasi Tim',
        'Rekap Data & Penjualan',
        'Desain Blogger',
        'Fotografi & Modeling',
      ],
    },
  ] as SkillGroup[],
};

export const careerContent = {
  eyebrow: '// 05 · KARIER',
  title: 'Karier',
  heading: 'Riwayat Karier',
  intro:
    'Perjalanan karier dari industri kreatif, desain web, administrasi data, hingga memimpin implementasi SIMRS di berbagai rumah sakit daerah.',
  columns: {
    index: 'No',
    role: 'Peran',
    company: 'Instansi',
    scope: 'Cakupan Kerja',
  },
  entries: [
    {
      index: '01',
      role: 'Implementator SIMRS & Support Developer',
      company:
        'Berbagai RSUD — Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
      period: 'Jul 2023 – Sekarang',
      scope:
        'Memimpin operasional dan implementasi SIMRS RSUD berskala besar, mempresentasikan laporan progres, serta berkoordinasi langsung dengan jajaran Direksi agar sistem berjalan sesuai standar. Mengelola alur kerja tim lapangan dan memastikan transisi sistem berjalan lancar tanpa mengganggu pelayanan medis.',
    },
    {
      index: '02',
      role: 'Casting Associate / Assistant',
      company: 'Casting',
      period: 'Mei 2022 – Mei 2023',
      scope:
        'Membantu Casting Director dalam proses pencarian dan administrasi audisi.',
    },
    {
      index: '03',
      role: 'Admin Rekap',
      company: 'Garasi Tuniku (Shopee)',
      period: 'Apr 2021 – Mei 2021',
      scope:
        'Menjadi admin rekap data pemasukan dan penjualan barang, sekaligus multifungsi sebagai CS admin di Garasi Tuniku Shopee.',
    },
    {
      index: '04',
      role: 'Desain Blogger',
      company: 'PT. Express Media — Radar Bogor Graha Pena',
      period: 'Okt 2019 – Mar 2021',
      scope:
        'Mendesain blogger secara tim (3 orang) dengan kreativitas tinggi untuk meningkatkan partisipasi pemuda dalam acara dan mencapai target.',
    },
    {
      index: '05',
      role: 'Bisnis Owner',
      company: 'BV Properti',
      period: 'Feb 2017 – Feb 2019',
      scope:
        'Memimpin operasional bisnis penyewaan properti, mengelola aset unit studio (full/semi furnished) di Apartemen Bogor Valley, serta menjaga kualitas pelayanan.',
    },
    {
      index: '06',
      role: 'Photographer / Model',
      company: 'Freelance',
      period: 'Nov 2013 – Sekarang',
      scope:
        'Menjadi model fashion client untuk katalog produk (baju, sepatu, tas, dll.), memotret objek, serta membuat foto katalog produk, endorsement, dan kebutuhan komersial lain secara profesional.',
    },
  ] as CareerEntry[],
};

export const contactContent = {
  eyebrow: '// 06 · KONTAK',
  title: 'Hubungi Saya',
  headline: [
    { text: 'Ada proyek atau' },
    { text: 'kebutuhan sistem?' },
    { text: 'Mari bicarakan.', accent: true },
  ] as CtaLine[],
  intro:
    'Terbuka untuk diskusi implementasi sistem, dukungan teknis, pengelolaan data, maupun kolaborasi proyek. Pilih kanal yang paling nyaman untuk Anda.',
  primaryCta: {
    label: 'Kirim Email',
    href: 'mailto:anugrahmramadhan@gmail.com',
  },
  secondaryCta: {
    label: 'Chat WhatsApp',
    href: 'https://wa.me/6281394905300',
    external: true,
  },
  infoTitle: 'Detail Kontak',
  cards: [
    {
      label: 'Lokasi',
      value: 'Bogor, Indonesia',
      icon: 'fas fa-map-marker-alt',
    },
    {
      label: 'WhatsApp / Ponsel',
      value: '+62 813-9490-5300',
      note: '0813-9490-5300',
      href: 'https://wa.me/6281394905300',
      external: true,
      icon: 'fab fa-whatsapp',
    },
    {
      label: 'Email',
      value: 'anugrahmramadhan@gmail.com',
      href: 'mailto:anugrahmramadhan@gmail.com',
      icon: 'fas fa-envelope',
    },
    {
      label: 'Instagram',
      value: '@nugist',
      href: 'https://instagram.com/nugist',
      external: true,
      icon: 'fab fa-instagram',
    },
  ] as ContactCard[],
};

export const footerContent = {
  identity: 'Anugrah Muhammad Ramadhan · Bogor',
  copyright: 'Copyright © 2026 Anugrah Muhammad Ramadhan. All Rights Reserved.',
  backToTop: {
    label: 'Kembali ke atas',
    href: '#main',
  },
};
