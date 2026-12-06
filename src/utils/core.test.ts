import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_LANGUAGE, resolveInitialLanguage, getLocalizedText} from './i18n';
import {
  filterProjectsByCategory,
  filterArticlesByCategory,
  getRelatedArticles,
  filterProductsByCategory,
  filterServicesByDivision,
  filterGalleryByCategory,
} from './filters';
import {
  validateContactForm,
  buildWhatsAppInquiryUrl,
  validateProductOrderForm,
  buildDirectWhatsAppChatUrl,
  buildProductOrderWhatsAppUrl,
} from './validation';
import {
  DEFAULT_BRAND_LOGO_URL,
  DEFAULT_HERO_IMAGE_URL,
  MAX_PRODUCT_GALLERY_IMAGES,
  getProductAllImages,
  isSafeImageRef,
  sanitizeImageRef,
  sanitizeImageRefList,
} from './imageMedia';
import {
  DEFAULT_ARTICLE_CATEGORIES,
  GALLERY_CATEGORY_MAP,
  buildMailtoUrl,
  getSelectableArticleCategories,
  normalizeTikTokUrl,
  normalizeWhatsAppUrl,
  resolveArticleCategoryLabel,
  serializeArticleCategoryPayload,
  serializeFounderAchievementPayload,
  serializeGalleryPayload,
  serializeSiteContactPayload,
  serializeSiteHomePayload,
  validateArticleCategory,
  validateFounderAchievement,
  validateGalleryItem,
  validateSiteContactSettings,
} from './cmsPayloads';
import {
  computeStaggerDelayMs,
  getEntranceTimings,
  isElementInRevealRange,
  shouldPlayInitialEntrance,
} from './entrance';
import {
  PRIMARY_SITE_URL,
  buildArticleJsonLd,
  buildCanonicalUrl,
  buildProjectJsonLd,
  buildWebPageJsonLd,
  normalizeCanonicalPath,
  resolveAbsoluteSeoUrl,
} from './seo';
import type {ArticleItem, GalleryItem, ProductItem, ProjectItem, ServiceItem} from '../types';

test('resolveInitialLanguage defaults to Indonesian and accepts valid codes', () => {
  assert.equal(DEFAULT_LANGUAGE, 'id');
  assert.equal(resolveInitialLanguage(null), 'id');
  assert.equal(resolveInitialLanguage(undefined), 'id');
  assert.equal(resolveInitialLanguage('fr'), 'id');
  assert.equal(resolveInitialLanguage('en'), 'en');
  assert.equal(resolveInitialLanguage('id'), 'id');
});

test('getLocalizedText returns matching language text', () => {
  const sample = {id: 'Teknologi', en: 'Technology'};
  assert.equal(getLocalizedText(sample, 'id'), 'Teknologi');
  assert.equal(getLocalizedText(sample, 'en'), 'Technology');
});

test('filterProjectsByCategory filters accurately', () => {
  const projects = [
    {id: '1', category: 'Website'},
    {id: '2', category: 'Networking'},
    {id: '3', category: 'Website'},
  ] as ProjectItem[];

  assert.equal(filterProjectsByCategory(projects, 'All').length, 3);
  assert.equal(filterProjectsByCategory(projects, 'Website').length, 2);
  assert.equal(filterProjectsByCategory(projects, 'Networking').length, 1);
  assert.equal(filterProjectsByCategory(projects, 'Software').length, 0);
});

test('filterArticlesByCategory and getRelatedArticles behave deterministically', () => {
  const articles = [
    {id: 'a1', slug: 'one', category: 'Software'},
    {id: 'a2', slug: 'two', category: 'Networking'},
    {id: 'a3', slug: 'three', category: 'Software'},
    {id: 'a4', slug: 'four', category: 'Hardware'},
  ] as ArticleItem[];

  assert.equal(filterArticlesByCategory(articles, 'Software').length, 2);
  const related = getRelatedArticles(articles, 'one', 2);
  assert.equal(related.length, 2);
  assert.equal(related[0].slug, 'three');
  assert.equal(related.some((item) => item.slug === 'one'), false);
});

test('filterProductsByCategory and filterServicesByDivision filter cleanly', () => {
  const products = [
    {id: 'p1', category: 'Software'},
    {id: 'p2', category: 'Digital Tools'},
  ] as ProductItem[];
  assert.equal(filterProductsByCategory(products, 'Digital Tools').length, 1);

  const services = [
    {id: 's1', divisionId: 'dilux-development'},
    {id: 's2', divisionId: 'dilux-creative'},
  ] as ServiceItem[];
  assert.equal(filterServicesByDivision(services, 'dilux-creative').length, 1);
});

test('validateContactForm catches invalid inputs and passes valid inputs', () => {
  const invalid = validateContactForm(
    {fullName: 'A', email: 'bad-email', subject: 'Hi', message: 'short'},
    'id'
  );
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm(
    {
      fullName: 'Budi Santoso',
      email: 'budi@example.com',
      subject: 'Kolaborasi Pengembangan Web',
      message: 'Kami ingin mendiskusikan pembuatan aplikasi web korporasi.',
    },
    'id'
  );
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildWhatsAppInquiryUrl encodes official number, custom URL, and message payload', () => {
  const url = buildWhatsAppInquiryUrl(
    {
      fullName: 'Rina',
      email: 'rina@example.com',
      subject: 'Infrastruktur Jaringan',
      message: 'Halo, kami butuh konsultasi jaringan kantor.',
    },
    'en'
  );
  assert.ok(url.startsWith('https://wa.me/6285900423380?text='));
  assert.ok(url.includes('Rina'));
  assert.ok(url.includes('Infrastruktur%20Jaringan'));

  const customUrl = buildWhatsAppInquiryUrl(
    {
      fullName: 'Budi',
      email: 'budi@example.com',
      subject: 'Konsultasi',
      message: 'Butuh penawaran proyek web baru.',
    },
    'id',
    'https://wa.me/628111222333'
  );
  assert.ok(customUrl.startsWith('https://wa.me/628111222333?text='));
});

test('validateContactForm rejects oversized fields beyond database limits', () => {
  const oversized = validateContactForm(
    {
      fullName: 'A'.repeat(125),
      email: `${'a'.repeat(195)}@example.com`,
      subject: 'S'.repeat(205),
      message: 'M'.repeat(4010),
    },
    'en'
  );
  assert.equal(oversized.isValid, false);
  assert.ok(oversized.errors.fullName);
  assert.ok(oversized.errors.email);
  assert.ok(oversized.errors.subject);
  assert.ok(oversized.errors.message);
});

test('isSafeImageRef and sanitizeImageRef allow raster/URLs and reject dangerous URIs', () => {
  assert.equal(isSafeImageRef(DEFAULT_BRAND_LOGO_URL), true);
  assert.equal(isSafeImageRef('https://cdn.diluxgroup.my.id/logo.webp'), true);
  assert.equal(isSafeImageRef('data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA='), true);

  assert.equal(isSafeImageRef('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='), false);
  assert.equal(isSafeImageRef('javascript:alert(1)'), false);
  assert.equal(isSafeImageRef('//evil.example/img.png'), false);
  assert.equal(isSafeImageRef(''), false);

  assert.equal(
    sanitizeImageRef('data:image/svg+xml;base64,PHN2Zz4=', DEFAULT_HERO_IMAGE_URL),
    DEFAULT_HERO_IMAGE_URL
  );
});

test('serializeSiteHomePayload preserves valid brandLogoUrl/heroImageUrl and falls back on unsafe URLs', () => {
  const safePayload = serializeSiteHomePayload(
    {
      heroEyebrowId: 'E',
      heroEyebrowEn: 'E',
      heroHeadlineId: 'H',
      heroHeadlineEn: 'H',
      heroDescriptionId: 'D',
      heroDescriptionEn: 'D',
      introTitleId: 'T',
      introTitleEn: 'T',
      introParagraph1Id: 'P1',
      introParagraph1En: 'P1',
      introParagraph2Id: 'P2',
      introParagraph2En: 'P2',
      ctaHeadlineId: 'CH',
      ctaHeadlineEn: 'CH',
      ctaDescriptionId: 'CD',
      ctaDescriptionEn: 'CD',
      brandLogoUrl: 'javascript:alert(1)',
      heroImageUrl: 'https://diluxgroup.my.id/hero.jpg',
    },
    'admin-uid-1',
    {createdAt: 'CREATED', updatedAt: 'UPDATED'}
  );
  assert.equal(safePayload.brandLogoUrl, DEFAULT_BRAND_LOGO_URL);
  assert.equal(safePayload.heroImageUrl, 'https://diluxgroup.my.id/hero.jpg');
});

test('shouldPlayInitialEntrance, getEntranceTimings, and computeStaggerDelayMs enforce restraint and accessibility', () => {
  assert.equal(
    shouldPlayInitialEntrance({reducedMotion: false, alreadySeen: false, search: ''}),
    true
  );
  assert.equal(
    shouldPlayInitialEntrance({reducedMotion: true, alreadySeen: false, search: ''}),
    false
  );
  assert.equal(
    shouldPlayInitialEntrance({reducedMotion: false, alreadySeen: true, search: ''}),
    false
  );
  assert.equal(
    shouldPlayInitialEntrance({reducedMotion: false, alreadySeen: false, search: '?skipIntro=1'}),
    false
  );

  const activeTimings = getEntranceTimings(true);
  assert.ok(activeTimings.curtainTotalMs <= 1200);
  assert.equal(getEntranceTimings(false).curtainTotalMs, 0);

  assert.equal(computeStaggerDelayMs(0, 100, 75, 420), 100);
  assert.equal(computeStaggerDelayMs(3, 100, 75, 420), 325);
  assert.equal(computeStaggerDelayMs(99, 100, 75, 420), 420);
});

test('isElementInRevealRange defers below-viewport elements and reveals visible or scrolled-past elements', () => {
  assert.equal(isElementInRevealRange(1200, 1500, 900, 36), false);
  assert.equal(isElementInRevealRange(890, 1100, 900, 36), false);
  assert.equal(isElementInRevealRange(864, 1100, 900, 36), true);
  assert.equal(isElementInRevealRange(200, 500, 900, 36), true);
  assert.equal(isElementInRevealRange(-400, -100, 900, 36), true);
});

test('validateSiteContactSettings and normalizers reject invalid inputs and format links cleanly', () => {
  assert.equal(normalizeWhatsAppUrl('081234567890'), 'https://wa.me/6281234567890');
  assert.equal(normalizeWhatsAppUrl('https://wa.me/628199999999'), 'https://wa.me/628199999999');
  assert.equal(normalizeTikTokUrl('@diluxofficial'), 'https://www.tiktok.com/@diluxofficial');
  assert.equal(buildMailtoUrl('hello@diluxgroup.my.id'), 'mailto:hello@diluxgroup.my.id');
  assert.equal(buildMailtoUrl('javascript:alert(1)'), 'mailto:diluxedit@gmail.com');

  const invalid = validateSiteContactSettings(
    {
      whatsappDisplay: '12',
      whatsappUrl: 'http://wa.me/123',
      email: 'not-an-email',
      tiktokHandle: 'a',
      tiktokUrl: 'javascript:alert(1)',
    },
    'id'
  );
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.whatsappDisplay);
  assert.ok(invalid.errors.whatsappUrl);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.tiktokHandle);
  assert.ok(invalid.errors.tiktokUrl);

  const validPayload = serializeSiteContactPayload(
    {
      whatsappDisplay: '0812-3456-7890',
      whatsappUrl: 'https://wa.me/6281234567890',
      email: 'hello@diluxgroup.my.id',
      tiktokHandle: '@diluxgroup',
      tiktokUrl: 'https://www.tiktok.com/@diluxgroup',
    },
    'admin-uid-1',
    {createdAt: 'CREATED', updatedAt: 'UPDATED'}
  );
  assert.equal(validPayload.email, 'hello@diluxgroup.my.id');
  assert.equal(validPayload.whatsappUrl, 'https://wa.me/6281234567890');
  assert.equal(validPayload.updatedBy, 'admin-uid-1');
});

test('validateFounderAchievement catches invalid fields and accepts Indonesian-only entries with English fallback', () => {
  const invalid = validateFounderAchievement(
    {
      id: 'prestasi-1',
      title: {id: 'A', en: ''},
      organizer: {id: '', en: ''},
      category: {id: '', en: ''},
      year: '26',
      description: {id: 'ok', en: ''},
      sortOrder: 0,
    },
    'id'
  );
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.organizer);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.year);
  assert.ok(invalid.errors.description);

  const valid = validateFounderAchievement(
    {
      id: 'lks-jabar',
      title: {id: 'Finalis LKS Teknologi Web', en: ''},
      organizer: {id: 'Dinas Pendidikan Provinsi', en: ''},
      category: {id: 'Kompetisi TI', en: ''},
      year: '2026',
      description: {id: 'Merancang platform web modern dalam kompetisi tingkat provinsi.', en: ''},
      sortOrder: 1,
    },
    'id'
  );
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});

  const serialized = serializeFounderAchievementPayload(
    {
      id: 'lks-jabar',
      title: {id: 'Finalis LKS Teknologi Web', en: ''},
      organizer: {id: 'Dinas Pendidikan Provinsi', en: ''},
      category: {id: 'Kompetisi TI', en: ''},
      year: '2026',
      description: {id: 'Merancang platform web modern dalam kompetisi tingkat provinsi.', en: ''},
      sortOrder: 1,
    },
    'admin-uid-1',
    {createdAt: 'CREATED', updatedAt: 'UPDATED'}
  );
  assert.equal(serialized.titleId, 'Finalis LKS Teknologi Web');
  assert.equal(serialized.titleEn, 'Finalis LKS Teknologi Web');
  assert.equal(serialized.organizerEn, 'Dinas Pendidikan Provinsi');
  assert.equal(serialized.categoryEn, 'Kompetisi TI');
});

test('validateArticleCategory, getSelectableArticleCategories, and resolveArticleCategoryLabel handle custom and renamed categories', () => {
  const invalid = validateArticleCategory(
    {id: 'x', key: 'x', label: {id: 'A', en: ''}, sortOrder: 1},
    'id'
  );
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.labelId);

  const valid = validateArticleCategory(
    {id: 'keamanan-siber', key: 'keamanan-siber', label: {id: 'Keamanan Siber', en: ''}, sortOrder: 7},
    'id'
  );
  assert.equal(valid.isValid, true);

  const serializedCustom = serializeArticleCategoryPayload(
    {id: 'keamanan-siber', key: '', label: {id: 'Keamanan Siber', en: ''}, sortOrder: 7},
    'admin-uid-1',
    {createdAt: 'CREATED', updatedAt: 'UPDATED'}
  );
  assert.equal(serializedCustom.key, 'keamanan-siber');
  assert.equal(serializedCustom.labelId, 'Keamanan Siber');
  assert.equal(serializedCustom.labelEn, 'Keamanan Siber');
  assert.equal(serializedCustom.sortOrder, 7);

  const selectable = getSelectableArticleCategories(DEFAULT_ARTICLE_CATEGORIES);
  assert.equal(selectable.some((c) => c.id === 'all' || c.key === 'All'), false);
  assert.equal(selectable.length, 6);

  const renamedCategories = DEFAULT_ARTICLE_CATEGORIES.map((c) =>
    c.key === 'Technology' ? {...c, label: {id: 'AI & Teknologi', en: 'AI & Technology'}} : c
  );
  const articleSample = {
    id: 'a1',
    slug: 'one',
    category: 'Technology',
    categoryLabel: {id: 'Teknologi', en: 'Technology'},
  } as ArticleItem;

  assert.deepEqual(resolveArticleCategoryLabel(articleSample, renamedCategories), {
    id: 'AI & Teknologi',
    en: 'AI & Technology',
  });

  const orphanArticle = {
    id: 'a2',
    slug: 'two',
    category: 'legacy-topic',
    categoryLabel: {id: 'Topik Lama', en: 'Legacy Topic'},
  } as ArticleItem;
  assert.deepEqual(resolveArticleCategoryLabel(orphanArticle, renamedCategories), {
    id: 'Topik Lama',
    en: 'Legacy Topic',
  });

  assert.equal(filterArticlesByCategory([articleSample, orphanArticle], 'legacy-topic').length, 1);
  assert.equal(filterArticlesByCategory([articleSample, orphanArticle], 'All').length, 2);
});

test('filterGalleryByCategory and validateGalleryItem validate photos and filter accurately', () => {
  const galleryItems = [
    {id: 'g1', category: 'Activities & Team'},
    {id: 'g2', category: 'Infrastructure & Lab'},
    {id: 'g3', category: 'Creative Works'},
  ] as GalleryItem[];

  assert.equal(filterGalleryByCategory(galleryItems, 'All').length, 3);
  assert.equal(filterGalleryByCategory(galleryItems, 'Infrastructure & Lab').length, 1);
  assert.equal(filterGalleryByCategory(galleryItems, 'Events & Milestones').length, 0);

  const invalid = validateGalleryItem(
    {
      id: 'g-bad',
      title: {id: 'A', en: ''},
      caption: {id: 'no', en: ''},
      category: 'Activities & Team',
      categoryLabel: GALLERY_CATEGORY_MAP['Activities & Team'],
      capturedDate: '26',
      location: 'X',
      image: '',
      imageAlt: {id: '', en: ''},
      featured: false,
      sortOrder: 0,
    },
    'id'
  );
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.caption);
  assert.ok(invalid.errors.capturedDate);
  assert.ok(invalid.errors.location);
  assert.ok(invalid.errors.image);

  const valid = validateGalleryItem(
    {
      id: 'studio-photo',
      title: {id: 'Foto Studio DILUX', en: ''},
      caption: {id: 'Dokumentasi sesi rekayasa sistem di studio internal.', en: ''},
      category: 'Activities & Team',
      categoryLabel: GALLERY_CATEGORY_MAP['Activities & Team'],
      capturedDate: '2026-11',
      location: 'Studio DILUX · Banjar',
      image: '/src/assets/images/gallery_software_studio_1796540416441.jpg',
      imageAlt: {id: '', en: ''},
      featured: true,
      sortOrder: 1,
    },
    'id'
  );
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});

  const serialized = serializeGalleryPayload(
    {
      id: 'studio-photo',
      title: {id: 'Foto Studio DILUX', en: ''},
      caption: {id: 'Dokumentasi sesi rekayasa sistem di studio internal.', en: ''},
      category: 'Activities & Team',
      categoryLabel: GALLERY_CATEGORY_MAP['Activities & Team'],
      capturedDate: '2026-11',
      location: 'Studio DILUX · Banjar',
      image: '/src/assets/images/gallery_software_studio_1796540416441.jpg',
      imageAlt: {id: '', en: ''},
      featured: true,
      sortOrder: 1,
    },
    'admin-uid-1',
    {createdAt: 'CREATED', updatedAt: 'UPDATED'}
  );
  assert.equal(serialized.titleEn, 'Foto Studio DILUX');
  assert.equal(serialized.captionEn, 'Dokumentasi sesi rekayasa sistem di studio internal.');
  assert.equal(serialized.imageAltId, 'Foto Studio DILUX');
});

test('sanitizeImageRefList and getProductAllImages deduplicate, filter unsafe URIs, and cap gallery size', () => {
  const mixedList = [
    '/src/assets/images/gallery_software_studio_1796540416441.jpg',
    'javascript:alert(1)',
    'data:image/svg+xml;base64,PHN2Zz4=',
    '/src/assets/images/gallery_software_studio_1796540416441.jpg',
    'https://cdn.diluxgroup.my.id/p1.webp',
    'https://cdn.diluxgroup.my.id/p2.webp',
    'https://cdn.diluxgroup.my.id/p3.webp',
    'https://cdn.diluxgroup.my.id/p4.webp',
    'https://cdn.diluxgroup.my.id/p5-extra-beyond-cap.webp',
  ];

  const cleaned = sanitizeImageRefList(mixedList, MAX_PRODUCT_GALLERY_IMAGES);
  assert.equal(cleaned.length, 5);
  assert.equal(cleaned.includes('javascript:alert(1)'), false);
  assert.equal(cleaned.includes('https://cdn.diluxgroup.my.id/p5-extra-beyond-cap.webp'), false);

  const allPhotos = getProductAllImages({
    image: '/src/assets/images/project_web_platform_1795578912321.jpg',
    galleryImages: [
      '/src/assets/images/project_web_platform_1795578912321.jpg',
      '/src/assets/images/gallery_software_studio_1796540416441.jpg',
      'javascript:evil()',
      'https://cdn.diluxgroup.my.id/p1.webp',
    ],
  });
  assert.deepEqual(allPhotos, [
    '/src/assets/images/project_web_platform_1795578912321.jpg',
    '/src/assets/images/gallery_software_studio_1796540416441.jpg',
    'https://cdn.diluxgroup.my.id/p1.webp',
  ]);
});

test('validateProductOrderForm enforces customer, WhatsApp, integer quantity, and notes rules', () => {
  const invalid = validateProductOrderForm(
    {
      customerName: 'A',
      customerEmail: 'bad-email',
      customerWhatsapp: '0812',
      quantity: 0,
      notes: 'ok',
    },
    'id'
  );
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.customerEmail);
  assert.ok(invalid.errors.customerWhatsapp);
  assert.ok(invalid.errors.quantity);
  assert.ok(invalid.errors.notes);

  const nonInteger = validateProductOrderForm(
    {
      customerName: 'Andi Pratama',
      customerEmail: 'andi@example.com',
      customerWhatsapp: '081234567890',
      quantity: 2.5,
      notes: 'Butuh lisensi operasional tahunan.',
    },
    'en'
  );
  assert.equal(nonInteger.isValid, false);
  assert.ok(nonInteger.errors.quantity);

  const valid = validateProductOrderForm(
    {
      customerName: 'Andi Pratama',
      customerEmail: 'andi@example.com',
      customerWhatsapp: '0812-3456-7890',
      quantity: 3,
      notes: 'Kami butuh implementasi dan pelatihan tim.',
    },
    'id'
  );
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildDirectWhatsAppChatUrl and buildProductOrderWhatsAppUrl format links safely', () => {
  assert.equal(buildDirectWhatsAppChatUrl('0812-3456-7890'), 'https://wa.me/6281234567890');
  assert.equal(buildDirectWhatsAppChatUrl('+62 859-0042-3380'), 'https://wa.me/6285900423380');

  const orderWa = buildProductOrderWhatsAppUrl(
    'DiluxFlow ERP',
    {
      customerName: 'Siti Rahma',
      customerEmail: 'siti@example.com',
      customerWhatsapp: '081234567890',
      quantity: 2,
      notes: 'Ingin aktivasi paket bisnis.',
    },
    'id',
    'https://wa.me/6285900423380',
    'ord-abc-123'
  );
  assert.ok(orderWa.startsWith('https://wa.me/6285900423380?text='));
  assert.ok(orderWa.includes('DiluxFlow%20ERP'));
  assert.ok(orderWa.includes('ord-abc-123'));
  assert.ok(orderWa.includes('Siti%20Rahma'));
});

test('SEO helpers normalize canonical paths, resolve absolute URLs, and build Schema.org JSON-LD for diluxgroup.my.id', () => {
  assert.equal(PRIMARY_SITE_URL, 'https://diluxgroup.my.id');
  assert.equal(normalizeCanonicalPath('/about/?skipIntro=1#founder'), '/about');
  assert.equal(normalizeCanonicalPath('/products/'), '/products');
  assert.equal(normalizeCanonicalPath('/'), '/');

  assert.equal(buildCanonicalUrl('/about?skipIntro=1'), 'https://diluxgroup.my.id/about');
  assert.equal(buildCanonicalUrl('/'), 'https://diluxgroup.my.id/');

  assert.equal(
    resolveAbsoluteSeoUrl('/src/assets/images/hero_dilux_tech_1795578910701.jpg'),
    'https://diluxgroup.my.id/src/assets/images/hero_dilux_tech_1795578910701.jpg'
  );
  assert.equal(
    resolveAbsoluteSeoUrl('data:image/jpeg;base64,/9j/4AAQ='),
    'https://diluxgroup.my.id/assets/aistudio/e234c0e0498930d16df42529266fedc9_tplv-tiktokx-cropcenter_1080_1080_75ba3403.jpeg'
  );

  const articleLd = buildArticleJsonLd({
    title: 'Arsitektur Modular',
    description: 'Panduan arsitektur web.',
    path: '/insights/demo-modular-web-architecture',
    image: '/src/assets/images/project_web_platform_1795578912321.jpg',
    publishedAt: '2026-10-18',
    author: 'DILUX EDITORIAL',
    section: 'Perangkat Lunak',
    language: 'id',
  });
  assert.equal(articleLd['@type'], 'Article');
  assert.equal(
    articleLd.mainEntityOfPage,
    'https://diluxgroup.my.id/insights/demo-modular-web-architecture'
  );

  const projectLd = buildProjectJsonLd({
    title: 'Portal Korporasi',
    description: 'Ringkasan proyek.',
    path: '/projects/demo-corporate-portal',
    year: '2026',
    category: 'Website',
    technologies: ['React', 'TypeScript'],
    language: 'id',
  });
  assert.equal(projectLd['@type'], 'CreativeWork');
  assert.equal(projectLd.url, 'https://diluxgroup.my.id/projects/demo-corporate-portal');

  const graph = buildWebPageJsonLd({
    title: 'Tentang Kami — DILUX GROUP',
    description: 'Profil resmi DiluxGroup.',
    path: '/about',
    language: 'id',
    breadcrumbs: [
      {name: 'Beranda', path: '/'},
      {name: 'Tentang Kami', path: '/about'},
    ],
    extraNode: articleLd,
  });
  assert.equal(graph['@context'], 'https://schema.org');
  assert.equal(Array.isArray(graph['@graph']), true);
  assert.equal((graph['@graph'] as unknown[]).length, 3);
});




