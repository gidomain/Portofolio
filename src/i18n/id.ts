import type { Dictionary } from './types';

export const id: Dictionary = {
  meta: {
    title: 'Anugrah Muhammad Ramadhan',
  },
  ui: {
    skipToContent: 'Lewati ke konten utama',
    mainNavLabel: 'Navigasi utama',
    brandTag: 'SIMRS · IT Healthcare',
    clockCity: 'Bogor',
    languageSwitch: {
      label: 'English',
      ariaLabel: 'Baca versi bahasa Inggris',
    },
    themeToggle: {
      toLight: 'Ganti ke mode terang',
      toDark: 'Ganti ke mode gelap',
    },
    orb: {
      label: 'Menu navigasi cepat',
      open: 'Buka menu navigasi cepat',
      close: 'Tutup menu navigasi cepat',
    },
  },
  nav: [
    { id: 'hero', label: 'Beranda' },
    { id: 'about', label: 'Tentang' },
    { id: 'work', label: 'Karya' },
    { id: 'services', label: 'Layanan' },
    { id: 'skills', label: 'Keahlian' },
    { id: 'career', label: 'Karier' },
    { id: 'contact', label: 'Kontak' },
  ],
  hero: {
    brand: 'Anugrah',
    giant: 'PORTFOLIO',
    label: 'system analyst · implementator simrs · bogor',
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
    ],
    socials: [
      { id: 'instagram', label: 'Instagram' },
      { id: 'email', label: 'Email' },
      { id: 'whatsapp', label: 'WhatsApp' },
    ],
    availability: 'Terbuka untuk peluang & kolaborasi',
    scrollLabel: 'scroll',
    portraitAlt: 'Anugrah Muhammad Ramadhan',
  },
  presence: {
    activeLabel: '{count} live',
    inactiveLabel: 'Kursor mati',
    showTitle: 'Tampilkan kursor tim live',
    hideTitle: 'Sembunyikan kursor tim live',
    noteText: 'alur klinis & billing sinkron ✓',
    status: {
      click: 'validasi',
      viewing: 'tinjau',
      typing: 'mengetik',
      commenting: 'catatan',
    },
  },
  about: {
    eyebrow: '01 · Tentang',
    title: 'Tentang Saya',
    portraitAlt: 'Anugrah Muhammad Ramadhan',
    portraitCaption: 'BOGOR, ID · ANUGRAH M. RAMADHAN',
    statement: [
      { text: 'Saya memimpin ' },
      { text: 'implementasi sistem IT skala besar', accent: true },
      { text: ' di berbagai rumah sakit daerah, dari ' },
      { text: 'alur kerja tim', accent: true },
      { text: ' hingga koordinasi dengan jajaran Direksi.' },
    ],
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
    ],
    facts: [
      { label: 'Basis', value: 'Bogor, Indonesia' },
      { label: 'Fokus', value: 'Implementasi SIMRS & dukungan sistem' },
      { label: 'Pendidikan', value: 'S1 Ilmu Komputer · UNPAK' },
    ],
  },
  work: {
    eyebrow: '02 · Karya Pilihan',
    title: 'Karya Pilihan',
    intro:
      'Enam sorotan pengalaman yang mewakili cara saya bekerja: memimpin implementasi sistem, mendukung operasional lapangan, mengelola data, hingga merancang antarmuka dan konten visual.',
    tagsAria: 'Teknologi',
    cards: [
      {
        id: 'simrs',
        index: '01',
        alt: 'Meja kerja dengan laptop, kamera, kopi, dan tanaman hijau',
        title: 'Implementasi SIMRS Lintas RSUD',
        category: 'Implementasi Sistem',
        stack: ['SIMRS', 'SQL Server', 'MySQL', 'PostgreSQL'],
        featured: true,
      },
      {
        id: 'support',
        index: '02',
        alt: 'Serutan pensil warna-warni di atas kertas putih',
        title: 'Dukungan Developer & Troubleshooting',
        category: 'Support Teknis',
        stack: ['Konfigurasi', 'Problem Solving', 'SQL'],
      },
      {
        id: 'blogger',
        index: '03',
        alt: 'Laptop dengan buku catatan merah muda dan konfeti warna',
        title: 'Desain Blogger Radar Bogor',
        category: 'Desain Web',
        stack: ['HTML', 'CSS', 'Desain Grafis'],
      },
      {
        id: 'property',
        index: '04',
        alt: 'Sudut meja kerja kreatif dengan laptop dan perlengkapan fotografi',
        title: 'Manajemen Properti BV Properti',
        category: 'Bisnis & Operasional',
        stack: ['Manajemen Aset', 'Operasional', 'Pelayanan'],
      },
      {
        id: 'shopee',
        index: '05',
        alt: 'Komposisi serutan pensil warna di atas permukaan putih',
        title: 'Rekap Data & CS Admin Shopee',
        category: 'Administrasi Data',
        stack: ['Rekap Data', 'Penjualan', 'Customer Service'],
      },
      {
        id: 'catalog',
        index: '06',
        alt: 'Laptop, buku merah muda, dan konfeti warna di meja terang',
        title: 'Fotografi Katalog & Modeling',
        category: 'Industri Kreatif',
        stack: ['Fotografi Produk', 'Katalog', 'Endorsement'],
        wide: true,
      },
    ],
  },
  services: {
    eyebrow: '03 · Layanan',
    title: 'Layanan',
    intro:
      'Tiga area kerja utama saya: implementasi dan dukungan SIMRS di rumah sakit daerah, koordinasi stakeholder serta alur kerja tim, hingga pengembangan web dan pengelolaan basis data.',
    tagsAria: 'Deliverables',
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
        tags: [
          'Stakeholder Communication',
          'Project Management',
          'Problem Solving',
          'Presentasi',
        ],
      },
      {
        index: '03',
        title: 'Pengembangan Web & Database',
        description:
          'Membangun dan mendesain antarmuka web dengan HTML, CSS, JavaScript, React, TypeScript, dan PHP, serta mengelola basis data operasional dengan MySQL, PostgreSQL, SQLx, dan SQL Server.',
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
    eyebrow: '04 · Keahlian',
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
    ],
  },
  career: {
    eyebrow: '05 · Karier',
    title: 'Karier',
    heading: 'Riwayat Karier',
    intro:
      'Perjalanan karier dari industri kreatif, desain web, administrasi data, hingga memimpin implementasi SIMRS di berbagai rumah sakit daerah.',
    countLabel: '{count} Pengalaman',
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
    ],
  },
  contact: {
    eyebrow: '06 · Kontak',
    title: 'Hubungi Saya',
    headline: [
      { text: 'Ada proyek atau' },
      { text: 'kebutuhan sistem?' },
      { text: 'Mari bicarakan.', accent: true },
    ],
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
    countLabel: '{count} Kanal',
    cards: [
      {
        id: 'location',
        label: 'Lokasi',
        value: 'Bogor, Indonesia',
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp / Ponsel',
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
      label: 'Kembali ke atas',
      href: '#hero',
    },
  },
};
