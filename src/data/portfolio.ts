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

export interface SkillBar {
  name: string;
  percent: number;
  className: string;
  infoDelay: number;
  lineDelay: number;
}

export interface ServiceCard {
  title: string;
  icon: string;
  description: string;
  aos: string;
  delay: number;
}

export interface WorkCard {
  image: string;
  alt: string;
  aos: string;
  delay: number;
}

export interface ContactCard {
  title: string;
  value: string;
  icon: string;
}

export interface ContactLinkItem {
  icon: string;
  text?: string;
  link?: { label: string; href: string };
}

/** Resolve a file in public/ against Vite's base (works at domain root and sub-paths). */
export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const navLinks: NavLink[] = [
  { label: 'Beranda', href: '#main' },
  { label: 'Tentang', href: '#about' },
  { label: 'Keahlian', href: '#skills' },
  { label: 'Layanan', href: '#services' },
  { label: 'Karya', href: '#work' },
  { label: 'Kontak', href: '#contact' },
];

export const heroContent = {
  brand: 'Profile',
  giant: 'PORTFOLIO',
  /** Middle letters use the outlined stroke treatment. */
  isStrokeLetter: (index: number, total: number): boolean =>
    index > 0 && index < total - 1,
  label: 'web developer · bogor',
  titleLines: [
    { text: 'Saya rancang.', highlight: false },
    { text: 'Saya bangun.', highlight: false },
    { text: 'Saya kirim.', highlight: true },
  ],
  intro:
    'Hai, saya Anugrah Muhammad Ramadhan. Saya membangun aplikasi web, sistem rumah sakit, dan antarmuka yang enak dipakai.',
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
      label: 'TikTok',
      href: 'https://tiktok.com/@nugist',
      icon: 'fab fa-tiktok',
      external: true,
    },
    {
      label: 'Twitter',
      href: 'https://twitter.com/lilbacio',
      icon: 'fab fa-twitter',
      external: true,
    },
  ] as SocialLink[],
  availability: 'Tersedia untuk proyek baru',
  scrollLabel: 'scroll',
};

export const aboutContent = {
  title: 'Tentang Saya',
  image: 'images/bacio.png',
  heading: 'Hai! Saya Anugrah Muhammad Ramadhan.',
  paragraphs: [
    'Lahir di Bogor pada tanggal 24 Desember 1996, saya lulusan SMA Negri 1 Ciawi pada tahun 2015 dengan Jurusan IPA.',
    'pernah menjalani pendidikan di Universitas Pakuan Siliwangi Bogor (UNPAK) dengan Jurusan Ilmu Komputer.',
    'Saya seorang yang teliti dan ambisius serta jujur dan disiplin.',
    'Saya mampu mengoperasikan program komputer dan desain grafis (desain web/blogger), Ms. Office, mampu persentasi di lingkungan professional, dapat bekerja secara tim maupun individu.',
  ],
  buttonLabel: 'Selengkapnya',
  buttonHref: '#',
};

export const skillsContent = {
  title: 'Keahlian Saya',
  heading: 'Kemampuan dan Pengalaman Saya',
  paragraph:
    'Sebagai seorang Implementator dan Support Developer yang berpengalaman di berbagai RSUD (Ciawi, Bekasi, Cibinong, Kanjuruhan, Genteng, Blambangan), keahlian saya meliputi implementasi sistem, konfigurasi, pemecahan masalah teknis, pemeliharaan sistem, dan dukungan pengguna untuk berbagai aplikasi rumah sakit. mencakup perancangan antarmuka pengguna dengan HTML, CSS, dan JavaScript, pengembangan logika backend menggunakan PHP, serta implementasi dan pengelolaan database menggunakan berbagai sistem seperti MySQL, PostgreSQL, dan SQL Server. Saya juga mahir dalam memberikan dukungan teknis untuk memastikan kelancaran operasional sistem. Pengalaman terakhir saya sebagai Implementator dan Support Developer Di RSUD Ciawi, RSUD Bekasi, RSUD Cibinong, RSUD Kanjuruhan, RSUD Genteng, Serta RSUD Blambangan.',
  buttonLabel: 'Selengkapnya',
  buttonHref: '#',
  bars: [
    { name: 'HTML', percent: 80, className: 'html', infoDelay: 100, lineDelay: 140 },
    { name: 'CSS', percent: 75, className: 'css', infoDelay: 200, lineDelay: 240 },
    {
      name: 'Javascript',
      percent: 75,
      className: 'javascript',
      infoDelay: 300,
      lineDelay: 340,
    },
    { name: 'Python', percent: 70, className: 'python', infoDelay: 400, lineDelay: 440 },
    { name: 'PHP', percent: 75, className: 'php', infoDelay: 500, lineDelay: 540 },
  ] as SkillBar[],
};

const serviceBlurb =
  'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ';

export const servicesContent = {
  title: 'Layanan',
  intro:
    'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  cards: [
    {
      title: 'Web Design',
      icon: 'fas fa-palette',
      description: serviceBlurb,
      aos: 'fade-right',
      delay: 400,
    },
    {
      title: 'Motion Graphic Design',
      icon: 'fas fa-object-group',
      description: serviceBlurb,
      aos: 'fade-up',
      delay: 400,
    },
    {
      title: 'Web Development',
      icon: 'fas fa-file-code',
      description: serviceBlurb,
      aos: 'fade-left',
      delay: 400,
    },
  ] as ServiceCard[],
};

export const workContent = {
  title: 'Pekerjaan Saya',
  cards: [
    { image: 'images/work1.jpg', alt: '', aos: 'fade-right', delay: 200 },
    { image: 'images/work2.jpg', alt: '', aos: 'fade-up', delay: 200 },
    { image: 'images/work3.jpg', alt: '', aos: 'fade-left', delay: 200 },
    { image: 'images/work4.jpg', alt: '', aos: 'fade-right', delay: 400 },
    { image: 'images/work5.jpg', alt: '', aos: 'fade-up', delay: 400 },
    { image: 'images/work6.jpg', alt: '', aos: 'fade-left', delay: 400 },
  ] as WorkCard[],
};

export const contactContent = {
  title: 'Hubungi Saya',
  cards: [
    { title: 'Alamat', value: 'Bogor, Indonesia', icon: 'fas fa-map-marker-alt' },
    { title: 'Whatsapps', value: '+6281394905300', icon: 'fas fa-phone' },
    { title: 'Email', value: 'Anugrahmramadhan@icloud.com', icon: 'fas fa-envelope' },
    {
      title: 'Website',
      value: 'https://www.instagram.com/nugist/',
      icon: 'fas fa-globe',
    },
  ] as ContactCard[],
  contactListTitle: 'Kontak',
  contactList: [
    { icon: 'fas fa-phone', text: '0813-9490-5300' },
    { icon: 'fas fa-envelope', text: 'anugrahmramadhan@gmail.com' },
    {
      icon: 'fab fa-instagram',
      link: { label: 'nugist', href: 'https://instagram.com/nugist' },
    },
    { icon: 'fas fa-map-marker-alt', text: 'Bogor, Indonesia' },
  ] as ContactLinkItem[],
};

export const footerContent = {
  title: 'Bacio',
  copyright: 'Copyright @2025 ',
  linkLabel: 'Bacio',
  linkHref: '#',
  rights: '. All Rights Reserved.',
};
