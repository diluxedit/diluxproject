import type {GalleryItem} from '../types';

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'studio-rekayasa-dilux-banjar',
    title: {
      id: 'Studio Rekayasa Perangkat Lunak DILUX',
      en: 'DILUX Software Engineering Studio',
    },
    caption: {
      id: 'Sesi perancangan arsitektur aplikasi web dan pengembangan antarmuka sistem internal divisi Dilux Development pada malam hari.',
      en: 'Architecture design and interface engineering session for internal web systems at Dilux Development.',
    },
    category: 'Activities & Team',
    categoryLabel: {id: 'Aktivitas & Tim', en: 'Activities & Team'},
    capturedDate: '2026-11',
    location: 'Studio DILUX · Banjar',
    image: '/src/assets/images/gallery_software_studio_1796540416441.jpg',
    imageAlt: {
      id: 'Ruang kerja rekayasa perangkat lunak modern DILUX GROUP',
      en: 'Modern software engineering studio workspace at DILUX GROUP',
    },
    featured: true,
    sortOrder: 0,
  },
  {
    id: 'topologi-rack-infrastruktur-jaringan',
    title: {
      id: 'Rak Server & Pengkabelan Fiber Optik',
      en: 'Core Server Rack & Structured Fiber Cabling',
    },
    caption: {
      id: 'Penataan jalur patch fiber optik dan switch inti untuk simulasi jaringan berkecepatan tinggi di laboratorium Dilux Technology.',
      en: 'Structured fiber optic patch routing and core switching rack inside the Dilux Technology network laboratory.',
    },
    category: 'Infrastructure & Lab',
    categoryLabel: {id: 'Infrastruktur & Lab', en: 'Infrastructure & Lab'},
    capturedDate: '2026-10',
    location: 'Lab Jaringan · SMKN 2 Banjar',
    image: '/src/assets/images/gallery_network_rack_1796540417052.jpg',
    imageAlt: {
      id: 'Rak jaringan server dengan kabel fiber optik biru terstruktur',
      en: 'Enterprise server rack with structured blue fiber optic patch cables',
    },
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'kolaborasi-desain-uiux-kreatif',
    title: {
      id: 'Lokakarya Kolaborasi Produk & UI/UX',
      en: 'Product & UI/UX Design Collaboration',
    },
    caption: {
      id: 'Diskusi lintas divisi antara desainer antarmuka Dilux Creative dan engineer untuk menyelaraskan sistem grid dan komponen Liquid Glass.',
      en: 'Cross-division workshop aligning grid systems, visual hierarchy, and Liquid Glass components across Dilux Creative and engineering.',
    },
    category: 'Creative Works',
    categoryLabel: {id: 'Karya Kreatif', en: 'Creative Works'},
    capturedDate: '2026-10',
    location: 'Ruang Kolaborasi DILUX',
    image: '/src/assets/images/gallery_creative_workshop_1796540417100.jpg',
    imageAlt: {
      id: 'Tim teknologi berkolaborasi membahas desain antarmuka di studio',
      en: 'Technology and design team collaborating around UI wireframes',
    },
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'purwarupa-perangkat-keras-iot',
    title: {
      id: 'Purwarupa Modul Sensor & Perangkat IoT',
      en: 'Embedded IoT Sensor Module Prototype',
    },
    caption: {
      id: 'Pengujian papan mikrokontroler dan penutup aluminium untuk eksperimen telemetri lingkungan dari divisi Dilux Innovation.',
      en: 'Bench testing of a custom microcontroller board and brushed aluminum enclosure built by Dilux Innovation.',
    },
    category: 'Infrastructure & Lab',
    categoryLabel: {id: 'Infrastruktur & Lab', en: 'Infrastructure & Lab'},
    capturedDate: '2026-09',
    location: 'Meja Riset Hardware DILUX',
    image: '/src/assets/images/gallery_hardware_iot_1796540418040.jpg',
    imageAlt: {
      id: 'Prototipe papan mikrokontroler IoT dan sensor aluminium di meja riset',
      en: 'Embedded IoT microcontroller prototype board and sensor enclosure',
    },
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'panggung-ekspose-inovasi-digital',
    title: {
      id: 'Presentasi Ekosistem Digital Luxury Group',
      en: 'Digital Luxury Group Innovation Showcase',
    },
    caption: {
      id: 'Pemaparan visi teknologi, prototipe perangkat lunak, dan arah pengembangan solusi digital DILUX GROUP di hadapan mitra.',
      en: 'Keynote showcase presenting DILUX GROUP technology vision, software prototypes, and digital innovation roadmap.',
    },
    category: 'Events & Milestones',
    categoryLabel: {id: 'Acara & Pencapaian', en: 'Events & Milestones'},
    capturedDate: '2026-11',
    location: 'Auditorium Teknologi',
    image: '/src/assets/images/gallery_digital_showcase_1796540420000.jpg',
    imageAlt: {
      id: 'Auditorium modern dengan layar presentasi teknologi DILUX GROUP',
      en: 'Modern technology auditorium displaying DILUX GROUP keynote presentation',
    },
    featured: false,
    sortOrder: 4,
  },
  {
    id: 'sistem-desain-produk-digital',
    title: {
      id: 'Eksplorasi Sistem Antarmuka Platform Web',
      en: 'Web Platform Interface System Exploration',
    },
    caption: {
      id: 'Dokumentasi visual komponen antarmuka modern dan modul identitas merek digital yang dikembangkan oleh Dilux Creative.',
      en: 'Visual documentation of modern interface modules and digital brand design systems crafted by Dilux Creative.',
    },
    category: 'Products & UI',
    categoryLabel: {id: 'Produk & UI', en: 'Products & UI'},
    capturedDate: '2026-08',
    location: 'Dilux Creative Lab',
    image: '/src/assets/images/project_brand_system_1795578912566.jpg',
    imageAlt: {
      id: 'Dokumentasi sistem antarmuka dan identitas visual digital',
      en: 'Digital brand and interface design system documentation',
    },
    featured: false,
    sortOrder: 5,
  },
];
