export type ServiceCategory = 'Branding' | 'Media sosial' | 'Promosi & cetak';
export type TierIndex = 0 | 1; // 0 = Basic (UMKM), 1 = Standard (Bisnis Berkembang)

export interface TierDetail {
  min: number; // dalam ribuan Rupiah
  max: number; // dalam ribuan Rupiah
  deliverables: string[];
}

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  name: string;
  summary: string;
  basic: TierDetail | null;
  standard: TierDetail;
}

export interface AddonItem {
  id: string;
  name: string;
  min: number; // ribuan Rupiah
  max: number; // ribuan Rupiah
}

export interface PillarItem {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  targetCategory: ServiceCategory | 'Semua';
}

export type PortfolioCategory = 'Semua' | 'Branding & Jersey' | 'Media Sosial' | 'Cetak & Kalender';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'Semua'>;
  scope: string;
  description: string;
  year: string;
  image: string;
  featured?: boolean;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  initials: string;
}

export interface OrderStep {
  number: string;
  title: string;
  description: string;
}

export interface TrackedOrder {
  code: string;
  waLast4: string;
  clientName: string;
  brandName: string;
  tierLabel: string;
  itemsSummary: string[];
  priceRange: string;
  stage: 0 | 1 | 2 | 3; // 0: Brief & Invoice, 1: Proses Desain, 2: Tinjau & Revisi, 3: File Final
  createdAt: string;
  updatedAt: string;
  notes: string[];
  isSample?: boolean;
}

export const STUDIO = {
  name: 'Panrita Design Studio',
  shortName: 'PANRITA',
  tagline: 'Branding & Design Studio',
  location: 'Makassar, ID',
  whatsapp: '6282271368366',
  whatsappDisplay: '+62 822-7136-8366',
  email: 'fajarart2k18@gmail.com',
  instagramUrl: 'https://instagram.com/panrita_crtv',
  instagramHandle: '@panrita_crtv',
  logo: '/assets/panrita/logo.png',
  clientsBanner: '/assets/panrita/clients-banner.jpg',
  clientsAlt:
    'PT HM Sampoerna, Explore Makassar, XL, Bakat Biringkanaya, Chronicles E-Sport, Dispora Makassar',
  clientsList: [
    'PT HM Sampoerna',
    'Explore Makassar',
    'XL',
    'Bakat Biringkanaya',
    'Chronicles E-Sport',
    'Dispora Makassar',
  ],
};

export const TIER_LABELS: [string, string] = [
  'Basic (UMKM)',
  'Standard (Bisnis Berkembang)',
];

export const TIER_SHORT: [string, string] = ['Basic', 'Standard'];

export const SERVICE_CATEGORIES: Array<'Semua' | ServiceCategory> = [
  'Semua',
  'Branding',
  'Media sosial',
  'Promosi & cetak',
];

export const SERVICE_PILLARS: PillarItem[] = [
  {
    number: '01',
    title: 'Brand Strategy',
    subtitle: 'Arah komunikasi & positioning',
    description:
      'Merumuskan tujuan bisnis menjadi posisi brand, narasi, dan karakter visual yang jelas agar mudah diingat audiens.',
    targetCategory: 'Branding',
  },
  {
    number: '02',
    title: 'Visual Identity',
    subtitle: 'Logo, warna & panduan identitas',
    description:
      'Merancang logo, palet warna, tipografi, kartu nama, hingga mini brand guidelines untuk konsistensi di semua media.',
    targetCategory: 'Branding',
  },
  {
    number: '03',
    title: 'Digital Presence',
    subtitle: 'Konten media sosial & kampanye',
    description:
      'Menyusun desain satuan feed/story, paket konten bulanan 12 pos, banner, dan thumbnail yang rapi dan siap tayang.',
    targetCategory: 'Media sosial',
  },
  {
    number: '04',
    title: 'Print Materials',
    subtitle: 'Kemasan, menu & materi cetak',
    description:
      'Menyiapkan poster, flyer, spanduk, X-banner, menu kafe/restoran, dan desain kemasan siap cetak standar CMYK.',
    targetCategory: 'Promosi & cetak',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'desain-logo',
    category: 'Branding',
    name: 'Desain logo',
    summary: 'Identitas visual utama untuk brand baru maupun penyegaran UMKM.',
    basic: {
      min: 150,
      max: 300,
      deliverables: [
        '2 opsi konsep',
        'Revisi maks. 2x',
        'PNG transparan & JPG HD',
        'Estimasi 2–3 hari kerja',
      ],
    },
    standard: {
      min: 500,
      max: 1200,
      deliverables: [
        '3 opsi konsep + filosofi singkat',
        'Revisi maks. 4x',
        'Master AI/CDR/EPS, PDF, PNG, JPG',
        'Bonus palet warna & tipografi',
        'Estimasi 4–7 hari kerja',
      ],
    },
  },
  {
    id: 'kartu-nama',
    category: 'Branding',
    name: 'Kartu nama & kop surat',
    summary: 'Perlengkapan identitas cetak untuk komunikasi bisnis yang rapi.',
    basic: {
      min: 75,
      max: 150,
      deliverables: ['1 desain, 1 sisi', 'Revisi maks. 2x', 'Siap cetak PDF/JPG'],
    },
    standard: {
      min: 200,
      max: 400,
      deliverables: [
        'Kartu nama 2 sisi + kop surat + amplop',
        'Revisi maks. 3x',
        'File siap cetak & master',
      ],
    },
  },
  {
    id: 'brand-guidelines',
    category: 'Branding',
    name: 'Mini brand guidelines',
    summary: 'Buku panduan ringkas penggunaan logo, warna, dan tipografi.',
    basic: null,
    standard: {
      min: 750,
      max: 1500,
      deliverables: [
        'Panduan logo, warna, dan font',
        'Mockup aplikasi dasar',
        'PDF 8–12 halaman',
      ],
    },
  },
  {
    id: 'feed-satuan',
    category: 'Media sosial',
    name: 'Desain satuan feed/story',
    summary: 'Materi promosi cepat untuk pengumuman, promo, atau konten harian.',
    basic: {
      min: 35,
      max: 60,
      deliverables: [
        'Per desain',
        'Revisi minor maks. 1x',
        'PNG/JPG',
        'Estimasi 1 hari kerja',
      ],
    },
    standard: {
      min: 75,
      max: 150,
      deliverables: [
        'Per desain',
        'Riset gaya visual & copywriting ringan',
        'Revisi maks. 2x',
        'PNG/JPG + editable Canva/PSD',
      ],
    },
  },
  {
    id: 'feed-bulanan',
    category: 'Media sosial',
    name: 'Paket feed bulanan (12 konten)',
    summary: 'Solusi konten rutin sebulan agar tampilan grid Instagram konsisten.',
    basic: {
      min: 350,
      max: 550,
      deliverables: [
        '12 single post, template rapi',
        'Revisi minor 1x per desain',
        'Estimasi 7–10 hari kerja',
      ],
    },
    standard: {
      min: 800,
      max: 1500,
      deliverables: [
        '9 single post + 3 carousel (maks. 5 slide)',
        'Grid selaras & 5 ikon highlight',
        'Revisi maks. 2x per desain',
      ],
    },
  },
  {
    id: 'banner-thumbnail',
    category: 'Media sosial',
    name: 'Banner / thumbnail',
    summary: 'Visual utama untuk YouTube, marketplace, atau header kampanye.',
    basic: {
      min: 40,
      max: 75,
      deliverables: ['1 konsep', 'Revisi maks. 1x'],
    },
    standard: {
      min: 100,
      max: 200,
      deliverables: [
        'Manipulasi foto & retouching lebih detail',
        'Revisi maks. 2x + file sumber',
      ],
    },
  },
  {
    id: 'poster-flyer',
    category: 'Promosi & cetak',
    name: 'Poster / flyer',
    summary: 'Media publikasi event, promo toko, atau informasi layanan.',
    basic: {
      min: 60,
      max: 120,
      deliverables: [
        '1 ukuran (A4/A3/feed)',
        'Revisi maks. 2x',
        'JPG/PDF siap cetak',
      ],
    },
    standard: {
      min: 150,
      max: 300,
      deliverables: ['1 konsep, 2 ukuran', 'Revisi maks. 3x + master file'],
    },
  },
  {
    id: 'spanduk-banner',
    category: 'Promosi & cetak',
    name: 'Spanduk / X-banner',
    summary: 'Materi promosi luar ruang dan booth acara yang terbaca dari jauh.',
    basic: {
      min: 75,
      max: 150,
      deliverables: [
        'Layout bersih & informatif',
        'Revisi maks. 2x',
        'Siap cetak CMYK',
      ],
    },
    standard: {
      min: 200,
      max: 350,
      deliverables: [
        'Konsep kustom & retouching produk',
        'Revisi maks. 3x + file sumber',
      ],
    },
  },
  {
    id: 'menu-kafe',
    category: 'Promosi & cetak',
    name: 'Menu kafe / restoran',
    summary: 'Tata letak menu yang memudahkan pelanggan memilih produk unggulan.',
    basic: {
      min: 100,
      max: 200,
      deliverables: ['Per halaman', 'Tanpa foto kustom', 'Revisi maks. 2x'],
    },
    standard: {
      min: 250,
      max: 450,
      deliverables: [
        'Per halaman',
        'Tata letak editorial & retouching foto',
        'Revisi maks. 3x + siap cetak',
      ],
    },
  },
  {
    id: 'desain-kemasan',
    category: 'Promosi & cetak',
    name: 'Desain kemasan',
    summary: 'Label, stiker, box, atau pouch yang siap bersaing di etalase.',
    basic: {
      min: 125,
      max: 250,
      deliverables: [
        'Label/stiker, 1 ukuran',
        'Revisi maks. 2x',
        'File siap cetak',
      ],
    },
    standard: {
      min: 350,
      max: 750,
      deliverables: [
        'Box/pouch depan–belakang + mockup 3D',
        'Revisi maks. 3x + file master',
      ],
    },
  },
];

export const ADDONS: AddonItem[] = [
  { id: 'revisi-minor', name: 'Revisi minor tambahan', min: 25, max: 50 },
  { id: 'file-master', name: 'File master (jika belum termasuk)', min: 50, max: 150 },
  { id: 'adaptasi-ukuran', name: 'Adaptasi ukuran tambahan', min: 25, max: 50 },
];

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'Semua',
  'Branding & Jersey',
  'Media Sosial',
  'Cetak & Kalender',
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'chronicles-esport',
    title: 'Chronicles E-Sport',
    category: 'Branding & Jersey',
    scope: 'Branding visual & produksi jersey',
    description: 'Identitas visual tim e-sport lengkap dengan perancangan dan produksi jersey tanding.',
    year: '2026',
    image: '/assets/panrita/work-chronicles.jpg',
    featured: true,
  },
  {
    id: 'esport-makassar',
    title: 'E-Sport Makassar',
    category: 'Branding & Jersey',
    scope: 'Logo, branding visual & produksi jersey',
    description: 'Pengembangan logo komunitas, sistem warna visual, serta desain jersey resmi.',
    year: '2026',
    image: '/assets/panrita/work-esport-makassar.jpg',
  },
  {
    id: 'ayam-penyet-perintis',
    title: 'Ayam Penyet Perintis',
    category: 'Media Sosial',
    scope: 'Branding media sosial & menu',
    description: 'Penyegaran tampilan konten harian Instagram dan tata letak daftar menu siap cetak.',
    year: '2026',
    image: '/assets/panrita/work-ayam-penyet.jpg',
  },
  {
    id: 'lavenza-laundry',
    title: 'Lavenza Laundry',
    category: 'Media Sosial',
    scope: 'Branding media sosial',
    description: 'Arah visual bersih dan ramah untuk konten promo, edukasi layanan, dan feed bulanan.',
    year: '2026',
    image: '/assets/panrita/work-lavenza.jpg',
  },
  {
    id: 'kalender-bppk',
    title: 'Kalender BPPK Makassar',
    category: 'Cetak & Kalender',
    scope: 'Desain kalender 2027',
    description: 'Perancangan tata letak kalender tahunan 2027 yang informatif dan selaras identitas instansi.',
    year: '2027',
    image: '/assets/panrita/work-kalender-bppk.jpg',
  },
  {
    id: 'bakat-biringkanaya',
    title: 'Bakat Biringkanaya',
    category: 'Branding & Jersey',
    scope: 'Branding media sosial & kaos',
    description: 'Konsep visual kampanye media sosial sekaligus desain apparel resmi komunitas.',
    year: '2026',
    image: '/assets/panrita/work-bakat-biringkanaya.jpg',
  },
];

export const ORDER_STEPS: OrderStep[] = [
  {
    number: '01',
    title: 'Ceritakan Idemu',
    description:
      'Pilih layanan di katalog atau kirim nama brand, kebutuhan desain, deadline, dan referensi lewat WhatsApp.',
  },
  {
    number: '02',
    title: 'Sepakati Biaya & DP 50%',
    description:
      'Kami kirim ringkasan brief, jadwal kerja, serta invoice DP minimal 50% untuk mulai pengerjaan konsep.',
  },
  {
    number: '03',
    title: 'Tinjau Desain di Portal Klien',
    description:
      'Pantau progres menggunakan kode proyek di menu Lacak Pesanan, lalu ajukan revisi minor sesuai paket.',
  },
  {
    number: '04',
    title: 'Pelunasan & File Final',
    description:
      'Setelah disetujui dan lunas, file final resolusi tinggi tanpa watermark siap dikirim dan diunduh.',
  },
];

export const TRACKING_STAGES = [
  {
    label: 'Brief & Invoice',
    description: 'Diskusi kebutuhan dan konfirmasi DP 50%.',
  },
  {
    label: 'Proses Desain',
    description: 'Eksplorasi konsep dan penyusunan aset visual.',
  },
  {
    label: 'Tinjau & Revisi',
    description: 'Preview desain untuk pengecekan & revisi minor.',
  },
  {
    label: 'File Final',
    description: 'File resolusi tinggi tanpa watermark siap dikirim.',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Rias R.',
    role: 'Brand Strategy',
    bio: 'Mengubah tujuan bisnis menjadi posisi brand, narasi, dan arah kerja yang jelas.',
    initials: 'RR',
  },
  {
    name: 'Fajar A.',
    role: 'Graphic Designer',
    bio: 'Menerjemahkan strategi menjadi tipografi, identitas, dan aset visual.',
    initials: 'FA',
  },
];

export const TERMS_TEXT =
  'Revisi hanya untuk perubahan minor (teks, warna, posisi). Ganti konsep dari awal dihitung sebagai proyek baru. Desainer berhak menampilkan karya di portofolio, kecuali ada perjanjian kerahasiaan (NDA).';

export const formatRupiah = (ribuan: number): string =>
  'Rp' + Math.round(ribuan * 1000).toLocaleString('id-ID');

export const formatRange = (min: number, max: number): string =>
  `${formatRupiah(min)} – ${formatRupiah(max)}`;

export const STORAGE_KEY_ORDERS = 'panrita_tracked_orders_v1';
export const STORAGE_KEY_THEME = 'panrita_theme_v1';

export const SAMPLE_DEMO_ORDER: TrackedOrder = {
  code: 'PRJ-1024',
  waLast4: '8366',
  clientName: 'Contoh Klien',
  brandName: 'Kopi Senja Perintis (Demo)',
  tierLabel: 'Basic (UMKM)',
  itemsSummary: ['1× Desain logo', '1× Menu kafe / restoran'],
  priceRange: 'Rp250.000 – Rp500.000',
  stage: 2,
  createdAt: '12 Mei 2026',
  updatedAt: '15 Mei 2026',
  notes: ['Mohon warna hijau tua pada logo sedikit lebih hangat.'],
  isSample: true,
};

export function loadStoredOrders(): TrackedOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredOrders(orders: TrackedOrder[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent(message)}`;
}
