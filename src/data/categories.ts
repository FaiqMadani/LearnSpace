import { Category } from '../types/learning';

export const HERO_IMAGE = '/src/assets/images/hero_learnspace_1798360151887.jpg';

export const CATEGORIES: Category[] = [
  {
    id: 'teknologi-digital',
    name: 'Teknologi dan Digital',
    shortName: 'Teknologi',
    description:
      'Literasi digital, keamanan data pribadi, serta pemahaman dasar bagaimana web dan perangkat modern bekerja.',
    coverImage: '/src/assets/images/cat_teknologi_1798360152772.jpg',
    plateTone: 'var(--plate-tech)',
  },
  {
    id: 'pengembangan-diri',
    name: 'Pengembangan Diri',
    shortName: 'Pengembangan Diri',
    description:
      'Strategi fokus, pengelolaan waktu yang manusiawi, serta cara berpikir jernih saat mengambil keputusan.',
    coverImage: '/src/assets/images/cat_pengembangan_diri_1798360152931.jpg',
    plateTone: 'var(--plate-self)',
  },
  {
    id: 'bahasa-komunikasi',
    name: 'Bahasa dan Komunikasi',
    shortName: 'Bahasa & Komunikasi',
    description:
      'Keterampilan berbicara di depan umum, menyusun tulisan yang rapi, dan mendengar secara aktif.',
    coverImage: '/src/assets/images/cat_bahasa_1798360153266.jpg',
    plateTone: 'var(--plate-lang)',
  },
  {
    id: 'bisnis-kewirausahaan',
    name: 'Bisnis dan Kewirausahaan',
    shortName: 'Bisnis & Usaha',
    description:
      'Fondasi merintis usaha kecil, memvalidasi kebutuhan pelanggan, dan mencatat arus kas secara sehat.',
    coverImage: '/src/assets/images/cat_bisnis_1798360153606.jpg',
    plateTone: 'var(--plate-biz)',
  },
  {
    id: 'pengetahuan-umum',
    name: 'Pengetahuan Umum',
    shortName: 'Pengetahuan Umum',
    description:
      'Wawasan sains populer, lingkungan, sejarah ringkas, serta literasi finansial untuk keseharian.',
    coverImage: '/src/assets/images/cat_pengetahuan_umum_1798360153464.jpg',
    plateTone: 'var(--plate-general)',
  },
];

export const CATEGORY_MAP: Record<Category['id'], Category> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<Category['id'], Category>,
);
