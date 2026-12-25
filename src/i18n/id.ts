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
      controls: 'Kontrol orbit',
      core: 'Inti orbit',
      theme: 'Tema',
      lightMode: 'Mode Terang',
      darkMode: 'Mode Gelap',
      crew: 'Kru',
      crewOn: 'ON',
      crewOff: 'OFF',
      closeShort: 'Tutup',
      accent: 'Aksen',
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
      { id: 'github', label: 'GitHub' },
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
    noteText: 'alur poli & billing udah sinkron ✓',
    youLabel: 'Kamu',
    clickHint: 'Klik',
    ambientNotes: [
      'bagian ini pas',
      'alurnya jelas',
      'siap cutover',
      'relasi tabel aman',
      'UAT udah lolos',
      'bridging aman',
      'user poli oke',
      'tinggal naik prod',
    ],
    status: {
      click: 'validasi',
      viewing: 'tinjau',
      typing: 'mengetik',
      commenting: 'catatan',
      drawing: 'menggambar',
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
    morph: {
      frameLabel: 'Frame 01 / alur-simrs',
      tabs: ['01 Alur Klinis', '02 ERD & SQL', '03 SIMRS UI'],
      noteAuthor: 'Rafi · System Analyst',
      noteText: 'Alur lapangan dipetakan dulu, baru konfigurasi & skema data mengikuti.',
      sketchTitle: 'Peta serah terima unit (skema generik)',
      sketchNodes: ['Registrasi', 'Poli / IGD', 'Farmasi & Lab', 'Kasir & Laporan'],
      erdTitle: 'Relasi modul operasional (konseptual)',
      erdTables: [
        { name: 'kunjungan', fields: ['id_kunjungan PK', 'id_unit FK', 'status_layanan'] },
        { name: 'tindakan', fields: ['id_tindakan PK', 'id_kunjungan FK', 'kode_tarif'] },
        { name: 'transaksi', fields: ['id_tagihan PK', 'id_kunjungan FK', 'status_bayar'] },
        { name: 'audit_log', fields: ['id_log PK', 'aktor_unit', 'waktu_catat'] },
      ],
      uiTitle: 'SIMRS Rollout Console',
      uiCity: 'Bogor · WIB',
      uiBadge: 'Model Operasional 6 RSUD',
      uiHeadline: 'Siap Transisi',
      uiSubline: 'Unit klinis, basis data, dan tim lapangan berjalan selaras.',
      uiCards: [
        { label: 'Cakupan', value: '6 RSUD' },
        { label: 'Database', value: 'SQL · PG' },
        { label: 'Layanan', value: '24 / 7' },
        { label: 'Pelaporan', value: 'Direksi' },
      ],
    },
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
      'Enam dossier kerja nyata dari lapangan rumah sakit hingga desain web dan operasional. Klik kartu mana saja untuk membedah tantangan, alur analisis, dan ruang lingkup kerjanya.',
    tagsAria: 'Teknologi',
    filterAria: 'Filter kategori karya',
    openDossier: 'Buka dossier',
    scrollHint: 'Scroll untuk menggeser panggung',
    countStatus: '{shown} dari {total} dossier ditampilkan',
    filters: [
      { id: 'all', label: 'Semua' },
      { id: 'simrs', label: 'SIMRS & Sistem' },
      { id: 'web', label: 'Web & Data' },
      { id: 'ops', label: 'Operasional & Kreatif' },
    ],
    dossier: {
      closeLabel: 'Tutup dossier',
      nextLabel: 'Dossier berikutnya',
      orgLabel: 'Instansi / Konteks',
      roleLabel: 'Peran',
      periodLabel: 'Periode',
      stackLabel: 'Stack & Metode',
      challengeHeading: 'Tantangan operasional',
      approachHeading: 'Analisis & pendekatan',
      deliverablesHeading: 'Artefak & ruang lingkup',
    },
    cards: [
      {
        id: 'simrs',
        index: '01',
        filter: 'simrs',
        period: 'Jul 2023 – Sekarang',
        organization:
          '6 RSUD — Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
        role: 'Implementator SIMRS & Lead Lapangan',
        status: 'Terbukti · Lapangan',
        alt: 'Meja kerja dengan laptop, kamera, kopi, dan tanaman hijau',
        title: 'Implementasi SIMRS Lintas RSUD',
        category: 'Implementasi Sistem',
        summary:
          'Memimpin rollout operasional SIMRS di 6 rumah sakit daerah dari pemetaan alur unit hingga pelaporan progres ke jajaran Direksi.',
        challenge:
          'Transisi sistem di rumah sakit berjalan di atas layanan medis 24/7. Setiap unit memiliki alur berbeda, sehingga perubahan sistem tidak boleh memutus pelayanan pasien.',
        approach: [
          'Memetakan alur kerja antar-unit lapangan sebelum transisi agar konfigurasi SIMRS selaras dengan operasional nyata.',
          'Mengawal koordinasi harian tim lapangan dan mendampingi pengguna unit saat fase peralihan sistem.',
          'Menyusun dan mempresentasikan laporan progres secara berkala kepada jajaran Direksi RSUD untuk menyepakati keputusan operasional.',
        ],
        deliverables: [
          { tag: 'ALUR', text: 'Pemetaan alur kerja & pendampingan unit RSUD' },
          { tag: 'DATA', text: 'Dukungan konfigurasi basis data SQL Server, MySQL, PostgreSQL' },
          { tag: 'DIREKSI', text: 'Laporan progres & koordinasi pemangku kepentingan eksekutif' },
        ],
        stack: ['SIMRS', 'SQL Server', 'MySQL', 'PostgreSQL'],
        featured: true,
      },
      {
        id: 'support',
        index: '02',
        filter: 'simrs',
        period: 'Jul 2023 – Sekarang',
        organization: 'Operasional SIMRS Lintas RSUD',
        role: 'Support Developer & Problem Solver',
        status: 'Terbukti · Lapangan',
        alt: 'Serutan pensil warna-warni di atas kertas putih',
        title: 'Dukungan Developer & Troubleshooting',
        category: 'Support Teknis',
        summary:
          'Menjembatani kendala operasional pengguna rumah sakit dengan tim pengembang lewat investigasi akar masalah dan validasi query SQL.',
        challenge:
          'Laporan kendala dari lapangan sering datang saat jam layanan padat dan hanya berupa gejala di layar, sehingga perlu penerjemahan cepat ke akar masalah teknis.',
        approach: [
          'Mengumpulkan kronologi kasus langsung dari pengguna unit agar reproduksi bug jelas sebelum masuk ke antrean developer.',
          'Memeriksa konfigurasi sistem dan menelusuri anomali data menggunakan query SQL untuk memisahkan isu data dari isu kode.',
          'Memastikan perbaikan terverifikasi kembali bersama tim lapangan agar insiden serupa tidak berulang.',
        ],
        deliverables: [
          { tag: 'TRIAGE', text: 'Translasi laporan pengguna lapangan ke temuan teknis terukur' },
          { tag: 'SQL', text: 'Pemeriksaan data & dukungan konfigurasi relasional' },
          { tag: 'HANDOFF', text: 'Koordinasi perbaikan lintas tim operasional dan developer' },
        ],
        stack: ['Konfigurasi', 'Problem Solving', 'SQL'],
      },
      {
        id: 'blogger',
        index: '03',
        filter: 'web',
        period: 'Okt 2019 – Mar 2021',
        organization: 'PT. Express Media — Radar Bogor Graha Pena',
        role: 'Desain Blogger (Tim 3 Orang)',
        status: 'Terbukti · Produksi',
        alt: 'Laptop dengan buku catatan merah muda dan konfeti warna',
        title: 'Desain Blogger Radar Bogor',
        category: 'Desain Web',
        summary:
          'Merancang tata letak dan tampilan visual blog acara media daerah bersama tim kecil untuk mendorong partisipasi audiens muda.',
        challenge:
          'Halaman blog kampanye perlu tampil segar dan mudah dipindai agar menarik minat audiens muda di tengah padatnya konten media harian.',
        approach: [
          'Merancang struktur tata letak HTML dan CSS yang rapi agar informasi acara langsung terbaca di layar desktop maupun ponsel.',
          'Berkolaborasi dalam tim desain berisi 3 orang untuk menjaga konsistensi identitas visual di setiap publikasi acara.',
          'Menyelaraskan elemen grafis dengan target partisipasi audiens yang ditetapkan redaksi.',
        ],
        deliverables: [
          { tag: 'UI', text: 'Kustomisasi layout blog berbasis HTML & CSS' },
          { tag: 'VISUAL', text: 'Aset desain grafis untuk publikasi dan promosi acara' },
          { tag: 'TIM', text: 'Kolaborasi produksi bersama tim desain 3 orang' },
        ],
        stack: ['HTML', 'CSS', 'Desain Grafis'],
      },
      {
        id: 'shopee',
        index: '04',
        filter: 'web',
        period: 'Apr 2021 – Mei 2021',
        organization: 'Garasi Tuniku (Shopee)',
        role: 'Admin Rekap & Customer Service',
        status: 'Terbukti · Operasional',
        alt: 'Komposisi serutan pensil warna di atas permukaan putih',
        title: 'Rekap Data & CS Admin Shopee',
        category: 'Administrasi Data',
        summary:
          'Mengelola rekapitulasi harian data pemasukan dan penjualan toko daring sekaligus menangani respons layanan pelanggan.',
        challenge:
          'Transaksi harian dan pertanyaan pembeli berjalan bersamaan, menuntut pencatatan yang konsisten agar laporan pemasukan tidak meleset.',
        approach: [
          'Menyusun rekap harian pemasukan dan pergerakan penjualan barang secara rapi dan terstruktur.',
          'Menangani pertanyaan, pesanan, dan tindak lanjut pelanggan secara responsif melalui kanal toko.',
          'Menjaga kesesuaian catatan transaksi dengan status pesanan aktual sebelum laporan ditutup.',
        ],
        deliverables: [
          { tag: 'REKAP', text: 'Pencatatan data pemasukan dan penjualan harian' },
          { tag: 'CS', text: 'Pelayanan pelanggan dan tindak lanjut pesanan' },
          { tag: 'AUDIT', text: 'Pengecekan kesesuaian data transaksi penjualan' },
        ],
        stack: ['Rekap Data', 'Penjualan', 'Customer Service'],
      },
      {
        id: 'property',
        index: '05',
        filter: 'ops',
        period: 'Feb 2017 – Feb 2019',
        organization: 'BV Properti — Apartemen Bogor Valley',
        role: 'Bisnis Owner',
        status: 'Terbukti · Operasional',
        alt: 'Sudut meja kerja kreatif dengan laptop dan perlengkapan fotografi',
        title: 'Manajemen Properti BV Properti',
        category: 'Bisnis & Operasional',
        summary:
          'Memimpin operasional penyewaan serta pengelolaan aset unit studio full dan semi furnished di Apartemen Bogor Valley.',
        challenge:
          'Menjalankan usaha penyewaan unit menuntut kesiapan fisik aset, jadwal serah terima yang rapi, dan standar pelayanan yang konsisten.',
        approach: [
          'Mengelola kesiapan aset unit studio kategori full dan semi furnished agar selalu layak huni.',
          'Mengatur alur operasional penyewaan dari komunikasi calon penyewa hingga serah terima unit.',
          'Menjaga kualitas layanan pasca-sewa untuk mempertahankan kepuasan penghuni.',
        ],
        deliverables: [
          { tag: 'ASET', text: 'Pengelolaan unit studio full dan semi furnished' },
          { tag: 'OPS', text: 'Manajemen operasional penyewaan harian end-to-end' },
          { tag: 'LAYANAN', text: 'Standar komunikasi dan pelayanan penyewa' },
        ],
        stack: ['Manajemen Aset', 'Operasional', 'Pelayanan'],
      },
      {
        id: 'catalog',
        index: '06',
        filter: 'ops',
        period: 'Nov 2013 – Sekarang',
        organization: 'Freelance · Klien Fashion & Komersial',
        role: 'Photographer & Model Katalog',
        status: 'Terbukti · Kreatif',
        alt: 'Laptop, buku merah muda, dan konfeti warna di meja terang',
        title: 'Fotografi Katalog & Modeling',
        category: 'Industri Kreatif',
        summary:
          'Memproduksi foto katalog produk, endorsement, dan kebutuhan komersial fashion yang melatih kepekaan komposisi visual serta detail antarmuka.',
        challenge:
          'Setiap katalog produk harus menampilkan detail material, proporsi, dan karakter merek secara jujur agar kuat saat dipasarkan.',
        approach: [
          'Mengarahkan pencahayaan, sudut pengambilan, dan komposisi objek produk (pakaian, sepatu, tas) sesuai karakter klien.',
          'Berperan langsung sebagai model katalog maupun fotografer untuk menjaga konsistensi arahan visual.',
          'Menghasilkan materi visual siap publikasi untuk katalog produk, endorsement, dan kebutuhan komersial.',
        ],
        deliverables: [
          { tag: 'FOTO', text: 'Fotografi objek dan katalog produk komersial' },
          { tag: 'TALENT', text: 'Modeling katalog fashion klien dan endorsement' },
          { tag: 'CRAFT', text: 'Kepekaan komposisi, pencahayaan, dan detail visual' },
        ],
        stack: ['Fotografi Produk', 'Katalog', 'Endorsement'],
        wide: true,
      },
    ],
  },
  playbook: {
    eyebrow: 'Playbook · Metode Kerja',
    titleLead: 'Dari pemetaan unit',
    titleAccent: 'sampai go-live.',
    intro:
      'Empat langkah kerja yang selalu saya jaga saat memimpin implementasi SIMRS di lapangan—agar peralihan sistem berjalan tertib tanpa mengganggu pelayanan medis.',
    hospitalTag: 'Pengalaman lapangan: RSUD Ciawi · Bekasi · Cibinong · Kanjuruhan · Genteng · Blambangan',
    steps: [
      {
        n: '01',
        title: 'Pemetaan Alur Lapangan',
        description:
          'Duduk bersama pengguna di unit pendaftaran, layanan klinis, penunjang, dan administrasi untuk memetakan kebiasaan kerja asli sebelum konfigurasi dijalankan.',
        tags: ['observasi unit', 'alur kerja', 'identifikasi gap'],
      },
      {
        n: '02',
        title: 'Konfigurasi & Validasi SQL',
        description:
          'Menyelaraskan parameter modul, memeriksa konsistensi struktur tabel relasional, serta menelusuri anomali data bersama tim developer sebelum hari peralihan.',
        tags: ['SQL Server', 'PostgreSQL', 'MySQL · SQLx'],
      },
      {
        n: '03',
        title: 'Pendampingan Transisi & Rollout',
        description:
          'Mengkoordinasikan tim lapangan di titik-titik kritis saat sistem mulai dipakai harian, menyelesaikan kendala langsung di lokasi agar antrean layanan tetap jalan.',
        tags: ['koordinasi tim', 'pendampingan user', 'transisi 24/7'],
      },
      {
        n: '04',
        title: 'Laporan Direksi & Stabilisasi',
        description:
          'Merangkum progres, hambatan lapangan, dan tindak lanjut teknis ke dalam laporan terstruktur bagi jajaran Direksi RSUD sampai operasional harian stabil.',
        tags: ['presentasi direksi', 'support developer', 'evaluasi berkala'],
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
          'SQLx', 'Docker', 'Git', 'Linux', 'Rust',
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
  insights: {
    eyebrow: 'Catatan Lapangan · Insights',
    titleLead: 'Pola nyata dari',
    titleAccent: 'ruang implementasi.',
    intro:
      'Tiga catatan praktis tentang cara menjaga sistem informasi rumah sakit tetap berjalan di dunia nyata. Klik kartu untuk membaca catatan lengkapnya.',
    readMore: 'Baca catatan',
    closeLabel: 'Tutup catatan',
    nextLabel: 'Catatan berikutnya',
    takeawayHeading: 'Poin praktis',
    items: [
      {
        id: 'handoff',
        initial: '01',
        role: 'Implementasi SIMRS',
        topic: 'Alur Antar-Unit',
        badge: 'Catatan Lapangan',
        accent: 'coral',
        title: 'Hambatan SIMRS jarang berawal dari kode—biasanya di serah terima unit.',
        excerpt:
          'Modul bisa lolos uji coba di ruang rapat, lalu macet saat dipakai di jam layanan karena urutan kerja antar-unit belum disepakati.',
        body: [
          'Di rumah sakit daerah, satu kunjungan pasien melewati beberapa unit dengan ritme kerja yang berbeda. Bila pendaftaran, poli, penunjang, dan kasir punya asumsi status yang tidak seragam, layar aplikasi akan terasa lambat walau server sehat.',
          'Karena itu tahap pertama sebelum transisi selalu memetakan titik serah terima nyata di lapangan: siapa mengisi data apa, kapan status berubah, dan bagaimana jalur darurat saat antrean menumpuk.',
          'Saat alur kerja disepakati lebih dulu bersama kepala unit dan operator harian, konfigurasi SIMRS jauh lebih mudah diterima dan tidak menimbulkan penolakan di minggu pertama go-live.',
        ],
        takeaways: [
          'Amati langsung alur harian unit sebelum membekukan konfigurasi modul.',
          'Sepakati titik tanggung jawab data antar-unit agar tidak ada input ganda.',
          'Siapkan pendampingan fisik di unit padat pada masa awal transisi.',
        ],
      },
      {
        id: 'sql-triage',
        initial: '02',
        role: 'Support Developer',
        topic: 'Investigasi Data & SQL',
        badge: 'Triage Teknis',
        accent: 'sky',
        title: 'Pisahkan anomali data dari bug aplikasi sebelum masuk ke antrean developer.',
        excerpt:
          'Laporan lapangan sering terdengar seperti error program, padahal sumbernya bisa berasal dari master tarif, mapping unit, atau status transaksi.',
        body: [
          'Saat layanan rumah sakit sedang ramai, pengguna hanya melihat hasil akhir yang salah di layar atau cetakan. Melempar tangkapan layar mentah ke developer tanpa konteks justru memperlambat penyelesaian.',
          'Dengan memeriksa kronologi input dan mengecek relasi tabel langsung lewat query SQL (PostgreSQL, MySQL, maupun SQL Server), kita bisa memastikan apakah kendala ada pada konfigurasi master, urutan status data, atau memang cacat kode.',
          'Pemilahan awal ini memangkas waktu bolak-balik antara pengguna lapangan dan tim engineering, sekaligus mencegah tambalan kode yang sebenarnya tidak diperlukan.',
        ],
        takeaways: [
          'Catat langkah reproduksi konkret dari pengguna unit sebelum eskalasi.',
          'Verifikasi konfigurasi master dan relasi data lewat query SQL baca-saja.',
          'Tutup tiket hanya setelah alur kerja diverifikasi ulang di sisi pengguna.',
        ],
      },
      {
        id: 'board-alignment',
        initial: '03',
        role: 'Koordinasi Direksi',
        topic: 'Komunikasi Stakeholder',
        badge: 'Manajemen Proyek',
        accent: 'mint',
        title: 'Menerjemahkan temuan teknis menjadi keputusan di meja Direksi.',
        excerpt:
          'Jajaran pimpinan tidak butuh daftar istilah database; mereka butuh tahu unit mana yang siap, risikonya apa, dan keputusan apa yang diperlukan.',
        body: [
          'Implementasi sistem skala rumah sakit tidak pernah selesai hanya oleh tim IT. Perubahan kebiasaan kerja dan penyesuaian SOP membutuhkan dukungan kebijakan dari jajaran Direksi.',
          'Laporan progres yang efektif memisahkan fakta lapangan menjadi tiga hal sederhana: capaian tiap unit, hambatan yang butuh keputusan manajemen, serta jadwal tindak lanjut tim lapangan.',
          'Ketika komunikasi lintas level berjalan jernih, tim lapangan terlindungi dari kebingungan prioritas dan Direksi mendapat gambaran jujur kondisi sistem di lapangan.',
        ],
        takeaways: [
          'Sajikan progres per unit secara ringkas dengan status kesiapan yang jelas.',
          'Bawa opsi solusi saat melaporkan hambatan, bukan hanya daftar masalah.',
          'Jaga keselarasan antara keputusan rapat Direksi dan eksekusi tim lapangan.',
        ],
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
    copyEmail: 'Salin email',
    copiedEmail: 'Email tersalin',
    clockLabel: 'Waktu lokal',
    faqTitle: 'Pertanyaan singkat',
    faqs: [
      {
        q: 'Fokus peran apa yang sedang saya tangani saat ini?',
        a: 'Saya fokus pada analisis sistem, implementasi operasional SIMRS di rumah sakit daerah, dukungan developer (termasuk investigasi SQL), serta koordinasi tim dan pemangku kepentingan.',
      },
      {
        q: 'Apakah saya juga menangani pengembangan antarmuka web dan basis data?',
        a: 'Ya. Selain pekerjaan implementasi lapangan, saya terbiasa membangun antarmuka dengan HTML, CSS, JavaScript, React, TypeScript, dan PHP serta bekerja dengan MySQL, PostgreSQL, SQLx, dan SQL Server.',
      },
      {
        q: 'Kanal mana yang paling cepat untuk memulai diskusi?',
        a: 'Untuk diskusi singkat atau koordinasi cepat, WhatsApp adalah jalur tercepat. Untuk kebutuhan detail proyek atau peluang kerja, silakan kirim email ke anugrahmramadhan@gmail.com.',
      },
    ],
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
      label: 'Kembali ke atas',
      href: '#hero',
    },
  },
};
