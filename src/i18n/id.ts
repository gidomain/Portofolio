import type { Dictionary } from './types';

export const id: Dictionary = {
  meta: {
    title: 'Anugrah Muhammad Ramadhan',
  },
  ui: {
    skipToContent: 'Lewati ke konten utama',
    mainNavLabel: 'Navigasi utama',
    brandTag: 'System Analyst · IT Project Lead',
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
      accent: 'Tema Warna',
      accents: {
        lime: 'Volt Grafit',
        signal: 'Sinyal Elektrik',
        stuttgart: 'Warisan Stuttgart',
        northvale: 'Eksekutif Northvale',
        ember: 'Bara & Ek',
        tactical: 'Sabak Taktis',
        champion: 'Balap Champion',
        oxblood: 'Kayu Bakar Oxblood',
        aegean: 'Scarlet Aegea',
        deepspace: 'Rubi Antariksa',
        titanium: 'Titanium Arktik',
      },
    },
    curtain: {
      status: 'Membuka halaman',
    },
    mobileMenu: {
      label: 'Menu navigasi',
      open: 'Buka menu navigasi',
      close: 'Tutup menu navigasi',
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
    brand: 'Gidomain',
    giant: 'PORTFOLIO',
    label: 'System Analyst · IT Project Lead · Bogor',
    titleLines: [
      { text: 'Mengubah alur rumit', highlight: false },
      { text: 'jadi sistem yang jelas', highlight: false },
      { text: 'dan siap dipakai.', highlight: true },
    ],
    intro:
      'Halo, saya Anugrah Muhammad Ramadhan. Sehari-hari saya menangani analisis sistem dan koordinasi proyek Enterprise HIS di beberapa rumah sakit daerah. Dimulai dari membaca cara kerja tiap unit, menyusun spesifikasi untuk tim programmer, menjaga database, sampai melaporkan progres langsung ke Direksi.',
    buttons: [
      { label: 'Lihat karya', href: '#work', variant: 'solid' },
      { label: 'Mulai diskusi', href: '#contact', variant: 'ghost' },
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
    noteText: 'alur klinis dan billing sedang ditinjau ✓',
    youLabel: 'Kamu',
    clickHint: 'Klik',
    ambientNotes: [
      'meninjau spesifikasi',
      'memetakan alur unit',
      'menyiapkan cutover',
      'memeriksa relasi data',
      'meninjau hasil UAT',
      'menguji integrasi',
      'mencatat masukan pengguna',
      'menyiapkan transisi produksi',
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
      { text: 'Buat saya, merancang sistem selalu dimulai dari ' },
      { text: 'mendengarkan orang-orang yang memakainya setiap hari', accent: true },
      { text: ', lalu menjaga agar ' },
      { text: 'data dan koordinasi timnya tetap selaras', accent: true },
      { text: '.' },
    ],
    morph: {
      frameLabel: 'Frame 01 / alur-his',
      tabs: ['01 Alur Klinis', '02 ERD & SQL', '03 HIS UI'],
      noteAuthor: 'Anugrah · System Analyst',
      noteText:
        'Sebelum ada baris kode yang ditulis, saya biasa merapikan kebiasaan tiap unit ke dalam spesifikasi tertulis. Begitu cara pandangnya sama sejak awal, kerja bersama tim teknis dan pengguna jauh lebih tenang.',
      sketchTitle: 'Peta serah terima unit (skema generik)',
      sketchNodes: ['Registrasi', 'Poli / IGD', 'Farmasi & Lab', 'Kasir & Laporan'],
      erdTitle: 'Relasi modul operasional (konseptual)',
      erdTables: [
        { name: 'kunjungan', fields: ['idkunjungan PK', 'idunit FK', 'statuslayanan'] },
        { name: 'tindakan', fields: ['idtindakan PK', 'idkunjungan FK', 'kodetarif'] },
        { name: 'transaksi', fields: ['idtagihan PK', 'idkunjungan FK', 'statusbayar'] },
        { name: 'logaudit', fields: ['idlog PK', 'aktorunit', 'waktucatat'] },
      ],
      uiTitle: 'HIS Rollout Console',
      uiCity: 'Bogor · WIB',
      uiBadge: 'Koordinasi 6 RSUD',
      uiHeadline: 'Siap Transisi',
      uiSubline: 'Kebutuhan unit, kerapian data, dan ritme tim bertemu dalam satu rencana.',
      uiCards: [
        { label: 'Cakupan', value: '6 RSUD' },
        { label: 'Database', value: 'DBA · SQL' },
        { label: 'Tim', value: 'Lintas Fungsi' },
        { label: 'Pelaporan', value: 'Direksi' },
      ],
    },
    bioTitle: 'Sekilas Tentang Saya',
    bio: [
      {
        index: '01',
        text: 'Menempuh pendidikan S1 Ilmu Komputer di Universitas Pakuan (UNPAK) sejak Agustus 2015.',
      },
      {
        index: '02',
        text: 'Lulus dari SMA Negeri 1 Ciawi, Jurusan IPA, pada Juni 2015.',
      },
      {
        index: '03',
        text: 'Pekerjaan utama saya ada di persimpangan System Analysis untuk aplikasi enterprise dan administrasi database (DBA). Saya mengurai kebutuhan operasional yang masih mentah menjadi spesifikasi yang jernih dan siap dikembangkan.',
      },
      {
        index: '04',
        text: 'Di proyek enam rumah sakit daerah, saya mengoordinasikan timeline dan prioritas tim programmer, implementator, serta IT support, lalu membawa perkembangannya langsung ke meja Direksi RSUD.',
      },
      {
        index: '05',
        text: 'Di luar sistem rumah sakit, saya pernah mengurus rekap penjualan, menjalankan usaha sewa properti, sampai mengerjakan desain blog dan fotografi katalog. Pengalaman lintas bidang itu melatih ketelitian sekaligus cara saya berdiskusi dengan berbagai kalangan.',
      },
    ],
    facts: [
      { label: 'Basis', value: 'Bogor, Indonesia' },
      { label: 'Peran', value: 'System Analyst · IT Project Lead' },
      { label: 'Pendidikan', value: 'Ilmu Komputer · UNPAK' },
    ],
  },
  work: {
    eyebrow: '02 · Karya Pilihan',
    title: 'Karya Pilihan',
    intro:
      'Enam pengalaman nyata yang pernah dan sedang saya tangani, dari koordinasi proyek Enterprise HIS dan database sampai desain web serta usaha mandiri. Buka kartunya untuk melihat tantangan dan cara saya mengurainya.',
    tagsAria: 'Teknologi',
    filterAria: 'Filter kategori karya',
    openDossier: 'Lihat detail',
    scrollHint: 'Geser untuk melihat proyek lainnya',
    countStatus: 'Menampilkan {shown} dari {total} proyek',
    filters: [
      { id: 'all', label: 'Semua' },
      { id: 'simrs', label: 'Enterprise HIS' },
      { id: 'web', label: 'Web & Data' },
      { id: 'ops', label: 'Operasional & Kreatif' },
    ],
    dossier: {
      closeLabel: 'Tutup detail',
      nextLabel: 'Proyek berikutnya',
      orgLabel: 'Instansi / Konteks',
      roleLabel: 'Peran',
      periodLabel: 'Periode',
      stackLabel: 'Stack & Metode',
      challengeHeading: 'Tantangan',
      approachHeading: 'Pendekatan Saya',
      deliverablesHeading: 'Ruang Lingkup Kontribusi',
    },
    cards: [
      {
        id: 'simrs',
        index: '01',
        filter: 'simrs',
        period: 'Jul 2023 – Sekarang',
        organization:
          '6 RSUD: Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
        role: 'System Analyst · Project & Implementation Lead',
        status: 'Pengalaman Proyek · Lapangan',
        alt: 'Meja kerja dengan laptop, kamera, kopi, dan tanaman hijau',
        title: 'Koordinasi Proyek & Implementasi Enterprise HIS Lintas RSUD',
        category: 'Koordinasi Proyek & Implementasi',
        summary:
          'Mendampingi proyek Enterprise HIS di enam rumah sakit daerah, menyelaraskan jadwal tiga tim teknis, sekaligus menyampaikan perkembangan langsung ke Direksi.',
        challenge:
          'Rumah sakit tidak pernah berhenti beroperasi. Layanan berjalan 24/7 dengan kebiasaan kerja tiap unit yang berbeda, sehingga peralihan sistem harus direncanakan cermat agar pelayanan pasien tetap mengalir.',
        approach: [
          'Berdiskusi langsung dengan unit-unit layanan sebelum implementasi supaya spesifikasi dan konfigurasi Enterprise HIS selaras dengan rutinitas harian.',
          'Menjaga timeline, urutan prioritas, dan pembagian jadwal antara tim programmer, implementator, serta IT support selama pengembangan hingga masa transisi.',
          'Merangkum progres, risiko lapangan, dan pilihan keputusan untuk dipresentasikan langsung kepada jajaran Direksi RSUD.',
        ],
        deliverables: [
          { tag: 'PROYEK', text: 'Koordinasi timeline dan prioritas kerja lintas tiga tim teknis' },
          { tag: 'ANALISIS', text: 'Pemetaan alur unit dan pendampingan implementasi di enam RSUD' },
          { tag: 'DIREKSI', text: 'Pelaporan progres dan keselarasan keputusan bersama Direksi RSUD' },
        ],
        stack: ['Enterprise HIS', 'SQL Server', 'MySQL', 'PostgreSQL'],
        featured: true,
      },
      {
        id: 'support',
        index: '02',
        filter: 'simrs',
        period: 'Jul 2023 – Sekarang',
        organization: 'Operasional Enterprise HIS Lintas RSUD',
        role: 'System Analyst · IT Project Lead',
        status: 'Pengalaman Proyek · Operasional',
        alt: 'Serutan pensil warna-warni di atas kertas putih',
        title: 'Analisis Sistem, Administrasi Database & Solusi Operasional',
        category: 'System Analysis & DBA',
        summary:
          'Menjaga kesehatan database operasional, merumuskan kebutuhan serta kendala unit menjadi spesifikasi pengembangan, dan menata prioritas penyelesaian teknis.',
        challenge:
          'Di jam layanan yang padat, permintaan fitur baru dan laporan kendala kerap datang bersamaan. Tanpa pemeriksaan data dan spesifikasi yang jelas, antrean kerja tim teknis mudah menumpuk.',
        approach: [
          'Mengurai permintaan dan kendala pengguna unit menjadi spesifikasi teknis yang terstruktur sebelum masuk ke jadwal tim programmer.',
          'Menangani administrasi database dan menelusuri relasi data lewat SQL (SQL Server, MySQL, PostgreSQL) untuk memilah mana persoalan data atau konfigurasi dan mana ubahan kode.',
          'Menentukan prioritas perbaikan lalu memastikan hasilnya dicek ulang bersama tim programmer, implementator, dan IT support.',
        ],
        deliverables: [
          { tag: 'SPESIFIKASI', text: 'Analisis kebutuhan pengguna dan spesifikasi solusi pengembangan sistem' },
          { tag: 'DBA', text: 'Administrasi database operasional dan pemeriksaan integritas data' },
          { tag: 'PRIORITAS', text: 'Pemilahan isu dan penjadwalan perbaikan lintas tim teknis' },
        ],
        stack: ['System Analysis', 'DBA · SQL', 'Koordinasi Tim'],
      },
      {
        id: 'blogger',
        index: '03',
        filter: 'web',
        period: 'Okt 2019 – Mar 2021',
        organization: 'PT. Express Media (Radar Bogor Graha Pena)',
        role: 'Desainer Blog (Tim 3 Orang)',
        status: 'Pengalaman · Produksi',
        alt: 'Laptop dengan buku catatan merah muda dan konfeti warna',
        title: 'Desain Blog Radar Bogor',
        category: 'Desain Web',
        summary:
          'Merancang tata letak dan tampilan blog acara Radar Bogor bersama tim tiga orang supaya informasi kegiatan lebih enak dibaca dan mudah diikuti pembaca muda.',
        challenge:
          'Halaman acara media daerah perlu tampil segar dan cepat dipindai agar tetap mencuri perhatian di tengah arus berita harian.',
        approach: [
          'Menyusun tata letak HTML dan CSS yang rapi agar detail kegiatan langsung terbaca di layar desktop maupun ponsel.',
          'Bekerja bersama dua rekan tim untuk menjaga kesatuan gaya visual di setiap publikasi acara.',
          'Menyesuaikan elemen grafis dengan sasaran partisipasi audiens yang diharapkan redaksi.',
        ],
        deliverables: [
          { tag: 'UI', text: 'Kustomisasi tata letak blog berbasis HTML & CSS' },
          { tag: 'VISUAL', text: 'Aset grafis untuk publikasi dan promosi acara' },
          { tag: 'TIM', text: 'Kolaborasi produksi dalam tim desain tiga orang' },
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
        status: 'Pengalaman · Operasional',
        alt: 'Komposisi serutan pensil warna di atas permukaan putih',
        title: 'Rekap Data & CS Admin Shopee',
        category: 'Administrasi Data',
        summary:
          'Mengurus rekap harian pemasukan dan penjualan toko daring sambil menangani chat pembeli serta tindak lanjut pesanan.',
        challenge:
          'Pesanan harian dan pertanyaan pembeli masuk bersamaan, sehingga pencatatan harus disiplin agar laporan pemasukan cocok setiap tutup hari.',
        approach: [
          'Menyusun rekap pemasukan dan pergerakan penjualan barang secara tertib setiap hari.',
          'Menjawab pertanyaan pembeli, memproses pesanan masuk, dan menjaga kelancaran pengiriman secara responsif.',
          'Mencocokkan catatan transaksi terhadap status pesanan aktual sebelum laporan harian ditutup.',
        ],
        deliverables: [
          { tag: 'REKAP', text: 'Pencatatan data pemasukan dan penjualan harian' },
          { tag: 'CS', text: 'Layanan pelanggan dan tindak lanjut pesanan' },
          { tag: 'AUDIT', text: 'Pencocokan ulang catatan transaksi penjualan' },
        ],
        stack: ['Rekap Data', 'Penjualan', 'Customer Service'],
      },
      {
        id: 'property',
        index: '05',
        filter: 'ops',
        period: 'Feb 2017 – Feb 2019',
        organization: 'BV Properti (Apartemen Bogor Valley)',
        role: 'Pemilik Usaha',
        status: 'Pengalaman · Operasional',
        alt: 'Sudut meja kerja kreatif dengan laptop dan perlengkapan fotografi',
        title: 'Manajemen Properti BV Properti',
        category: 'Bisnis & Operasional',
        summary:
          'Menjalankan usaha penyewaan properti sendiri dan mengelola unit studio berperabot lengkap maupun semi-berperabot di Apartemen Bogor Valley.',
        challenge:
          'Di bisnis sewa apartemen, kepercayaan penghuni bertumpu pada unit yang selalu siap huni, serah terima tepat waktu, dan pelayanan yang konsisten.',
        approach: [
          'Menjaga kondisi fisik dan kelengkapan unit studio berperabot lengkap maupun semi-berperabot agar siap pakai.',
          'Mengatur alur penyewaan mulai dari obrolan awal calon penyewa sampai serah terima kunci.',
          'Merawat komunikasi setelah serah terima supaya penghuni merasa nyaman selama tinggal.',
        ],
        deliverables: [
          { tag: 'ASET', text: 'Pengelolaan unit studio berperabot lengkap dan semi-berperabot' },
          { tag: 'OPS', text: 'Operasional penyewaan harian dari komunikasi awal hingga serah terima' },
          { tag: 'LAYANAN', text: 'Standar komunikasi dan pelayanan penghuni' },
        ],
        stack: ['Manajemen Aset', 'Operasional', 'Pelayanan'],
      },
      {
        id: 'catalog',
        index: '06',
        filter: 'ops',
        period: 'Nov 2013 – Sekarang',
        organization: 'Freelance · Klien Fashion & Komersial',
        role: 'Fotografer & Model Katalog',
        status: 'Pengalaman · Kreatif',
        alt: 'Laptop, buku merah muda, dan konfeti warna di meja terang',
        title: 'Fotografi Katalog & Modeling',
        category: 'Industri Kreatif',
        summary:
          'Memproduksi foto katalog produk, endorsement, dan kebutuhan komersial fashion. Dari sini kepekaan saya terhadap komposisi dan detail visual ikut terasah.',
        challenge:
          'Foto katalog yang baik perlu menampilkan tekstur bahan, proporsi barang, dan karakter merek secara jujur agar pembeli langsung percaya.',
        approach: [
          'Mengatur pencahayaan, sudut bidik, dan komposisi produk (pakaian, sepatu, tas) mengikuti karakter merek klien.',
          'Terlibat langsung di belakang kamera maupun sebagai model katalog agar arahan visual tetap utuh.',
          'Menyiapkan materi visual siap tayang untuk katalog produk, endorsement, dan kebutuhan komersial.',
        ],
        deliverables: [
          { tag: 'FOTO', text: 'Fotografi objek dan katalog produk komersial' },
          { tag: 'TALENT', text: 'Modeling katalog fashion dan kebutuhan endorsement' },
          { tag: 'CRAFT', text: 'Kepekaan komposisi, pencahayaan, dan detail visual' },
        ],
        stack: ['Fotografi Produk', 'Katalog', 'Endorsement'],
        wide: true,
      },
    ],
  },
  playbook: {
    eyebrow: 'Playbook · Cara Kerja',
    titleLead: 'Cara saya menata proyek',
    titleAccent: 'dari awal sampai berjalan.',
    intro:
      'Setiap rumah sakit punya ritme sendiri. Sebelum bicara fitur atau jadwal, saya selalu mulai dari memahami cara tiap unit bekerja, supaya keputusan teknis yang diambil memang menjawab kebutuhan nyata.',
    hospitalTag:
      'Pengalaman proyek: RSUD Ciawi · Bekasi · Cibinong · Kanjuruhan · Genteng · Blambangan',
    steps: [
      {
        n: '01',
        title: 'Memahami Alur Lapangan',
        description:
          'Duduk langsung bersama petugas pendaftaran, layanan klinis, penunjang, dan administrasi untuk melihat cara kerja sehari-hari mereka sebelum membicarakan fitur.',
        tags: ['Observasi Unit', 'Alur Kerja', 'Analisis Kebutuhan'],
      },
      {
        n: '02',
        title: 'Menyusun Spesifikasi & Data',
        description:
          'Temuan lapangan dirumuskan menjadi spesifikasi tertulis, lalu diperiksa kesesuaiannya dengan struktur database (SQL Server, PostgreSQL, MySQL) supaya tim pengembang punya acuan yang pasti.',
        tags: ['Spesifikasi Sistem', 'DBA · SQL', 'PostgreSQL · MySQL · SQL Server'],
      },
      {
        n: '03',
        title: 'Menjaga Ritme Lintas Tim',
        description:
          'Prioritas, jadwal kerja, dan pendampingan lapangan diselaraskan antara programmer, implementator, serta IT support agar pengembangan sampai masa transisi berjalan tertib.',
        tags: ['Timeline & Prioritas', 'Koordinasi Tim', 'Pendampingan'],
      },
      {
        n: '04',
        title: 'Evaluasi & Pelaporan Direksi',
        description:
          'Progres proyek, risiko utama, dan pilihan tindak lanjut saya rangkum secara lugas untuk Direksi RSUD, lalu dievaluasi rutin bersama tim sampai operasional harian mapan.',
        tags: ['Laporan Direksi', 'Stakeholder Alignment', 'Evaluasi Berkala'],
      },
    ],
  },
  services: {
    eyebrow: '03 · Layanan',
    title: 'Layanan',
    intro:
      'Tiga peran yang biasa saya ambil saat membantu instansi merancang, menata, atau mendampingi penerapan sistem operasionalnya.',
    tagsAria: 'Deliverables',
    rows: [
      {
        index: '01',
        title: 'Analisis Sistem & Spesifikasi Enterprise',
        description:
          'Mengubah kebutuhan operasional yang masih tersebar menjadi pemetaan alur kerja, spesifikasi sistem, dan rancangan solusi yang siap dikerjakan tim pengembang.',
        tags: ['System Analysis', 'Spesifikasi Sistem', 'Enterprise Apps', 'HIS'],
      },
      {
        index: '02',
        title: 'Koordinasi Proyek IT & Komunikasi Stakeholder',
        description:
          'Menjaga arah jadwal, urutan prioritas lintas tim teknis, serta penyampaian progres dan opsi keputusan yang jernih sampai ke jajaran pimpinan atau Direksi.',
        tags: [
          'IT Project Lead',
          'Timeline & Prioritas',
          'Koordinasi Lintas Tim',
          'Laporan Direksi',
        ],
      },
      {
        index: '03',
        title: 'Administrasi Database (DBA) & Pengembangan Web',
        description:
          'Menangani administrasi, konfigurasi, dan pemeriksaan integritas database (PostgreSQL, MySQL, SQL Server), membangun antarmuka web (HTML, CSS, JavaScript, React, TypeScript, PHP), serta memakai Rust dengan SQLx untuk sisi backend dan akses data.',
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
    eyebrow: '04 · Keahlian',
    title: 'Keahlian',
    heading: 'Kemampuan Teknis dan Koordinasi',
    summary:
      'Kemampuan saya terbentuk dari praktik langsung di sistem enterprise, memadukan analisis kebutuhan, administrasi database (DBA), pengembangan web, dan koordinasi lintas tim.',
    groups: [
      {
        index: '01',
        title: 'Teknologi & Tools',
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
        title: 'Analisis & Koordinasi Proyek',
        items: [
          'System Analysis',
          'Database Administration (DBA)',
          'IT Project Coordination',
          'Komunikasi Direksi & Stakeholder',
        ],
      },
      {
        index: '03',
        title: 'Operasional & Kreatif',
        items: [
          'Implementasi Sistem',
          'Penjadwalan Lintas Tim',
          'Administrasi Data & Penjualan',
          'Desain Blog & Web',
          'Fotografi & Modeling Katalog',
        ],
      },
    ],
  },
  career: {
    eyebrow: '05 · Karier',
    title: 'Karier',
    heading: 'Perjalanan Karier',
    intro:
      'Sebelum fokus di analisis sistem dan proyek Enterprise HIS di enam RSUD, saya banyak belajar dari pekerjaan kreatif, desain web, administrasi data, hingga mengurus usaha sendiri.',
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
        role: 'System Analyst · Project & Implementation Lead',
        company:
          'Berbagai RSUD: Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan',
        period: 'Jul 2023 – Sekarang',
        scope:
          'Memegang peran System Analyst sekaligus koordinator implementasi Enterprise HIS di enam RSUD. Fokusnya mengurai kebutuhan pengguna menjadi spesifikasi pengembangan, mengelola administrasi database (DBA), menyelaraskan jadwal tim teknis, serta melapor langsung kepada Direksi RSUD.',
      },
      {
        index: '02',
        role: 'Casting Associate / Assistant',
        company: 'Casting',
        period: 'Mei 2022 – Mei 2023',
        scope:
          'Mendampingi Casting Director dalam pencarian talenta dan pengelolaan administrasi audisi.',
      },
      {
        index: '03',
        role: 'Admin Rekap',
        company: 'Garasi Tuniku (Shopee)',
        period: 'Apr 2021 – Mei 2021',
        scope:
          'Mengelola rekap pemasukan dan penjualan harian sambil melayani pertanyaan serta pesanan pelanggan di Garasi Tuniku Shopee.',
      },
      {
        index: '04',
        role: 'Desainer Blog',
        company: 'PT. Express Media (Radar Bogor Graha Pena)',
        period: 'Okt 2019 – Mar 2021',
        scope:
          'Merancang tata letak blog acara bersama tim tiga orang untuk mendukung partisipasi pembaca muda dalam kegiatan redaksi.',
      },
      {
        index: '05',
        role: 'Pemilik Usaha',
        company: 'BV Properti',
        period: 'Feb 2017 – Feb 2019',
        scope:
          'Mengelola usaha penyewaan properti dan unit studio berperabot lengkap maupun semi-berperabot di Apartemen Bogor Valley, dari perawatan unit hingga pelayanan penghuni.',
      },
      {
        index: '06',
        role: 'Fotografer / Model Katalog',
        company: 'Freelance',
        period: 'Nov 2013 – Sekarang',
        scope:
          'Bekerja sebagai model katalog fashion (pakaian, sepatu, tas) sekaligus memotret produk untuk kebutuhan katalog, endorsement, dan materi komersial.',
      },
    ],
  },
  insights: {
    eyebrow: 'Catatan Lapangan · Insights',
    titleLead: 'Yang sering saya temui',
    titleAccent: 'saat proyek berjalan.',
    intro:
      'Pekerjaan di rumah sakit selalu meninggalkan catatan menarik soal alur kerja, data, dan cara mengambil keputusan. Silakan buka salah satu catatan di bawah kalau ingin membaca ceritanya.',
    readMore: 'Baca catatan',
    closeLabel: 'Tutup catatan',
    nextLabel: 'Catatan berikutnya',
    takeawayHeading: 'Poin Utama',
    items: [
      {
        id: 'handoff',
        initial: '01',
        role: 'System Analyst',
        topic: 'Spesifikasi & Alur Kerja',
        badge: 'Analisis Sistem',
        accent: 'coral',
        title: 'Kalau spesifikasi belum satu suara, hari implementasi pasti terasa berat.',
        excerpt:
          'Modul bisa saja berjalan mulus saat diuji di ruang rapat, tapi begitu dipakai di jam layanan malah membuat antrean melambat karena kebiasaan antarunit belum disamakan sejak awal.',
        body: [
          'Di rumah sakit daerah, satu kunjungan pasien melewati pendaftaran, poli, penunjang, dan kasir dengan ritme kerja yang berbeda. Begitu tiap unit memegang tafsir status yang tidak seragam, pelayanan ikut melambat walaupun aplikasinya sendiri sehat.',
          'Karena itu, analisis selalu saya mulai dari melihat langsung kebiasaan di lapangan: mencatat siapa mengisi data apa, kapan status berpindah, dan bagaimana penanganannya saat antrean padat, lalu menuangkannya ke spesifikasi tertulis.',
          'Saat pengguna, programmer, dan tim implementator berangkat dari spesifikasi yang sama sejak hari pertama, konfigurasi Enterprise HIS jauh lebih mudah diterima di hari peralihan.',
        ],
        takeaways: [
          'Amati alur harian unit sebelum mengunci spesifikasi dan konfigurasi modul.',
          'Sepakati batas tanggung jawab data antarunit agar tidak muncul pencatatan ganda.',
          'Pastikan pengguna, programmer, dan implementator membaca spesifikasi yang sama.',
        ],
      },
      {
        id: 'sql-triage',
        initial: '02',
        role: 'Database Administration (DBA)',
        topic: 'Penelusuran Data & Prioritas',
        badge: 'DBA & Analisis',
        accent: 'sky',
        title: 'Periksa datanya dulu sebelum menyimpulkan ada masalah di aplikasi.',
        excerpt:
          'Laporan di jam sibuk sering terdengar seperti kesalahan program, padahal akar persoalannya kerap berada di master tarif, pemetaan unit, atau status transaksi.',
        body: [
          'Saat layanan sedang ramai, pengguna tentu hanya melihat hasil yang keliru di layar atau cetakan. Jika setiap laporan langsung diteruskan ke tim programmer tanpa dicek lebih dulu, jadwal pengembangan cepat terganggu.',
          'Dengan menelusuri kronologi input dan memeriksa relasi tabel lewat SQL (PostgreSQL, MySQL, atau SQL Server), kita bisa memilah mana persoalan konfigurasi master, anomali data, dan mana yang memang butuh ubahan kode.',
          'Pemilahan awal seperti ini menjaga fokus tim programmer dan IT support pada prioritas yang tepat, sekaligus mencegah perubahan kode yang sebenarnya tidak diperlukan.',
        ],
        takeaways: [
          'Catat kronologi kasus dari pengguna unit sebelum menetapkan eskalasi.',
          'Periksa data master dan relasi tabel menggunakan query SQL baca-saja.',
          'Tutup laporan hanya setelah alur kerja diverifikasi kembali bersama pengguna.',
        ],
      },
      {
        id: 'board-alignment',
        initial: '03',
        role: 'IT Project Lead',
        topic: 'Komunikasi Direksi',
        badge: 'Koordinasi Proyek',
        accent: 'mint',
        title: 'Membawa progres teknis ke meja Direksi dalam bahasa keputusan.',
        excerpt:
          'Di ruang rapat Direksi, yang paling membantu adalah gambaran jernih soal unit mana yang siap, risiko apa yang menghambat, dan keputusan manajemen apa yang diperlukan.',
        body: [
          'Implementasi sistem skala rumah sakit membutuhkan dukungan kebijakan, penyesuaian SOP, serta ketegasan prioritas antarunit langsung dari jajaran Direksi.',
          'Supaya diskusi berjalan efektif, saya biasa merangkum dinamika lapangan ke tiga hal sederhana: kesiapan tiap unit, kendala yang membutuhkan keputusan manajemen, dan rencana gerak tim teknis sesudah rapat.',
          'Komunikasi yang lugas dan bertumpu pada fakta memberi tim teknis arah prioritas yang jelas, sekaligus memberi Direksi gambaran objektif kondisi proyek di lapangan.',
        ],
        takeaways: [
          'Sajikan progres per unit dengan status kesiapan yang langsung terbaca.',
          'Sertakan opsi solusi konkret setiap kali mengangkat kendala proyek.',
          'Turunkan keputusan rapat Direksi langsung ke timeline dan jadwal tim teknis.',
        ],
      },
    ],
  },
  contact: {
    eyebrow: '06 · Kontak',
    title: 'Hubungi Saya',
    headline: [
      { text: 'Jika ada hal menarik' },
      { text: 'untuk kita bahas,' },
      { text: 'saya siap mendengar.', accent: true },
    ],
    intro:
      'Entah itu soal merancang sistem, merapikan proyek yang sedang berjalan, atau membicarakan peluang bergabung di tim Anda, pesan singkat lewat email atau WhatsApp sudah cukup untuk memulai.',
    primaryCta: {
      label: 'Kirim email',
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
    faqTitle: 'Pertanyaan Singkat',
    faqs: [
      {
        q: 'Persoalan seperti apa yang biasa saya tangani sekarang?',
        a: 'Sekarang saya fokus sebagai System Analyst sekaligus IT Project Lead untuk Enterprise HIS di beberapa rumah sakit daerah. Sehari-hari saya banyak merapikan alur kerja yang masih tumpang tindih jadi spesifikasi yang jelas, mengurus database (DBA) termasuk saat muncul kendala data, serta memastikan arah tim teknis tetap sejalan dengan Direksi RSUD.',
      },
      {
        q: 'Apakah saya juga menangani database dan pengembangan web?',
        a: 'Ya. Saya menangani administrasi database pada PostgreSQL, MySQL, dan SQL Server, berpengalaman membangun web (HTML, CSS, JavaScript, React, TypeScript, PHP), serta memakai Rust dengan SQLx untuk backend dan akses data.',
      },
      {
        q: 'Kanal mana yang paling cepat untuk mulai berdiskusi?',
        a: 'Untuk koordinasi cepat atau pertanyaan singkat, WhatsApp paling responsif. Untuk detail proyek atau peluang kerja, silakan kirim email ke anugrahmramadhan@gmail.com.',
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
    stickerText: 'system analyst · it project lead · bogor · ',
    giantWord: 'PORTOFOLIO',
    backToTop: {
      label: 'Kembali ke atas',
      href: '#hero',
    },
  },
};