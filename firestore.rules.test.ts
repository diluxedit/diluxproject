import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ID_PATTERN,
  sanitizeSlug,
  sanitizeStringList,
  serializeSiteHomePayload,
  serializeSiteContactPayload,
  serializeProjectPayload,
  serializeProductPayload,
  serializeArticleCategoryPayload,
  serializeArticlePayload,
  serializeFounderAchievementPayload,
  serializeGalleryPayload,
  generateContactMessageId,
  serializeContactMessagePayload,
  generateProductOrderId,
  serializeProductOrderPayload,
} from './src/utils/cmsPayloads';
import {
  DEFAULT_BRAND_LOGO_URL,
  DEFAULT_HERO_IMAGE_URL,
  isSafeImageRef,
  sanitizeImageRef,
} from './src/utils/imageMedia';
import {PROJECTS} from './src/data/projects';
import {PRODUCTS} from './src/data/products';
import {ARTICLES} from './src/data/articles';
import {GALLERY_ITEMS} from './src/data/gallery';

const mockTimestamps = {createdAt: 'SERVER_TIME', updatedAt: 'SERVER_TIME'};

test('sanitizeSlug blocks path traversal and enforces valid ID pattern', () => {
  assert.equal(ID_PATTERN.test(sanitizeSlug('bad..id/../../hack')), true);
  assert.equal(sanitizeSlug('My New Project 2026!'), 'my-new-project-2026');
  assert.equal(sanitizeSlug('   ', 'fallback-id'), 'fallback-id');
});

test('isSafeImageRef accepts valid paths, https URLs, and raster base64 data URIs while blocking XSS payloads', () => {
  assert.equal(isSafeImageRef(DEFAULT_BRAND_LOGO_URL), true);
  assert.equal(isSafeImageRef('https://example.com/photo.webp'), true);
  assert.equal(isSafeImageRef('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isSafeImageRef('data:image/png;base64,iVBORw0KGgo='), true);

  assert.equal(isSafeImageRef(''), false);
  assert.equal(isSafeImageRef('//evil.com/x.png'), false);
  assert.equal(isSafeImageRef('javascript:alert(1)'), false);
  assert.equal(isSafeImageRef('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeImageRef('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(
    sanitizeImageRef('javascript:alert(1)', DEFAULT_HERO_IMAGE_URL),
    DEFAULT_HERO_IMAGE_URL
  );
});

test('serializeSiteHomePayload preserves valid custom brandLogoUrl and heroImageUrl and rejects unsafe ones', () => {
  const payload = serializeSiteHomePayload(
    {
      heroEyebrowId: 'Digital Luxury Group',
      heroEyebrowEn: 'Digital Luxury Group',
      heroHeadlineId: 'Judul',
      heroHeadlineEn: 'Headline',
      heroDescriptionId: 'Desc ID',
      heroDescriptionEn: 'Desc EN',
      introTitleId: 'Siapa Kami',
      introTitleEn: 'Who We Are',
      introParagraph1Id: 'P1',
      introParagraph1En: 'P1',
      introParagraph2Id: 'P2',
      introParagraph2En: 'P2',
      ctaHeadlineId: 'CTA',
      ctaHeadlineEn: 'CTA',
      ctaDescriptionId: 'CTA Desc',
      ctaDescriptionEn: 'CTA Desc',
      brandLogoUrl: 'https://cdn.example.com/logo.png',
      heroImageUrl: 'data:image/svg+xml;base64,PHN2Zz4=',
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(payload.brandLogoUrl, 'https://cdn.example.com/logo.png');
  assert.equal(payload.heroImageUrl, DEFAULT_HERO_IMAGE_URL);
});

test('serializeProjectPayload enforces max field lengths and bounded arrays', () => {
  const oversizedTechnologies = Array.from({length: 25}, (_, i) => `Tech-${i}`);
  const payload = serializeProjectPayload(
    {
      ...PROJECTS[0],
      technologies: oversizedTechnologies,
      featured: true,
      sortOrder: 9999,
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(payload.technologies.length, 12);
  assert.equal(payload.sortOrder, 1000);
  assert.equal(payload.featured, true);
  assert.equal(payload.updatedBy, 'admin-uid-1');
});

test('serializeProductPayload enforces capabilities bounds, galleryImages safety/caps, and exact schema keys', () => {
  const largeBase64Chunk = `data:image/webp;base64,${'A'.repeat(220000)}`;
  const payload = serializeProductPayload(
    {
      ...PRODUCTS[0],
      featured: true,
      image: '/src/assets/images/project_web_platform_1795578912321.jpg',
      galleryImages: [
        '/src/assets/images/project_web_platform_1795578912321.jpg', // duplicate of primary should be dropped
        'javascript:alert(1)', // unsafe URI should be dropped
        '/src/assets/images/gallery_software_studio_1796540416441.jpg',
        largeBase64Chunk,
        'https://cdn.diluxgroup.my.id/extra-2.webp',
        'https://cdn.diluxgroup.my.id/extra-3.webp',
        'https://cdn.diluxgroup.my.id/extra-4.webp',
        'https://cdn.diluxgroup.my.id/extra-5.webp',
        'https://cdn.diluxgroup.my.id/extra-6-over-cap.webp',
      ],
      capabilities: {
        id: Array.from({length: 20}, (_, i) => `Cap ID ${i}`),
        en: Array.from({length: 20}, (_, i) => `Cap EN ${i}`),
      },
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(payload.capabilitiesId.length, 12);
  assert.equal(payload.capabilitiesEn.length, 12);
  assert.equal(payload.featured, true);
  assert.ok(payload.galleryImages.length <= 5);
  assert.equal(payload.galleryImages.includes(payload.image), false);
  assert.equal(payload.galleryImages.includes('javascript:alert(1)'), false);
  assert.deepEqual(Object.keys(payload).sort(), [
    'capabilitiesEn',
    'capabilitiesId',
    'category',
    'categoryLabelEn',
    'categoryLabelId',
    'createdAt',
    'featured',
    'fullDescriptionEn',
    'fullDescriptionId',
    'galleryImages',
    'image',
    'imageAltEn',
    'imageAltId',
    'isDemo',
    'name',
    'shortDescriptionEn',
    'shortDescriptionId',
    'slug',
    'sortOrder',
    'statusEn',
    'statusId',
    'updatedAt',
    'updatedBy',
  ]);

  const ceilingPayload = serializeProductPayload(
    {
      ...PRODUCTS[0],
      image: largeBase64Chunk,
      galleryImages: [
        `data:image/webp;base64,${'B'.repeat(220000)}`,
        `data:image/webp;base64,${'C'.repeat(220000)}`,
        `data:image/webp;base64,${'D'.repeat(220000)}`,
        `data:image/webp;base64,${'E'.repeat(220000)}`,
      ],
    },
    'admin-uid-1',
    mockTimestamps
  );
  const totalImageChars =
    ceilingPayload.image.length +
    ceilingPayload.galleryImages.reduce((sum, img) => sum + img.length, 0);
  assert.ok(totalImageChars <= 850000);
});

test('serializeArticlePayload clamps readingMinutes, body size, and supports custom categories while blocking All', () => {
  const payload = serializeArticlePayload(
    {
      ...ARTICLES[0],
      category: 'cloud-devops',
      categoryLabel: {id: 'Cloud & DevOps', en: 'Cloud & DevOps'},
      readingMinutes: 500,
      featured: false,
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(payload.category, 'cloud-devops');
  assert.equal(payload.readingMinutes, 120);
  assert.equal(payload.featured, false);
  assert.ok(payload.sectionBodyId.length <= 6000);

  const rejectedAllPayload = serializeArticlePayload(
    {
      ...ARTICLES[0],
      category: 'All',
    },
    'admin-uid-1',
    mockTimestamps
  );
  assert.equal(rejectedAllPayload.category, 'Technology');
});

test('sanitizeStringList trims empty entries', () => {
  assert.deepEqual(sanitizeStringList([' React ', '', '   ', 'TypeScript'], 5, 50), [
    'React',
    'TypeScript',
  ]);
});

test('generateContactMessageId generates valid Firestore document IDs', () => {
  const id = generateContactMessageId();
  assert.equal(ID_PATTERN.test(id), true);
  assert.ok(id.startsWith('msg-'));
  assert.ok(id.length <= 128);
});

test('serializeContactMessagePayload enforces field lengths and schema keys', () => {
  const payload = serializeContactMessagePayload(
    {
      fullName: '  Rani Wijaya  '.repeat(20),
      email: 'rani@example.com',
      subject: 'Subjek Proyek '.repeat(30),
      message: 'Isi pesan panjang '.repeat(400),
    },
    'id',
    '/contact',
    'new',
    mockTimestamps
  );

  assert.ok(payload.fullName.length <= 120);
  assert.ok(payload.email.length <= 200);
  assert.ok(payload.subject.length <= 200);
  assert.ok(payload.message.length <= 4000);
  assert.equal(payload.language, 'id');
  assert.equal(payload.status, 'new');
  assert.deepEqual(Object.keys(payload).sort(), [
    'createdAt',
    'email',
    'fullName',
    'language',
    'message',
    'sourcePath',
    'status',
    'subject',
    'updatedAt',
  ]);
});

test('serializeSiteContactPayload guarantees firestore.rules schema keys, lengths, and https URLs', () => {
  const safePayload = serializeSiteContactPayload(
    {
      whatsappDisplay: '085900423380',
      whatsappUrl: 'javascript:alert(1)',
      email: 'team@diluxgroup.my.id',
      tiktokHandle: '@diluxofficial',
      tiktokUrl: 'javascript:evil()',
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(safePayload.email, 'team@diluxgroup.my.id');
  assert.ok(safePayload.whatsappUrl.startsWith('https://'));
  assert.ok(safePayload.tiktokUrl.startsWith('https://'));
  assert.deepEqual(Object.keys(safePayload).sort(), [
    'createdAt',
    'email',
    'tiktokHandle',
    'tiktokUrl',
    'updatedAt',
    'updatedBy',
    'whatsappDisplay',
    'whatsappUrl',
  ]);
});

test('serializeFounderAchievementPayload enforces firestore.rules schema keys, lengths, and sortOrder', () => {
  const payload = serializeFounderAchievementPayload(
    {
      id: 'juara-it',
      title: {id: 'T'.repeat(250), en: 'E'.repeat(250)},
      organizer: {id: 'O'.repeat(200), en: 'P'.repeat(200)},
      category: {id: 'C'.repeat(100), en: 'D'.repeat(100)},
      year: '2026',
      description: {id: 'X'.repeat(700), en: 'Y'.repeat(700)},
      sortOrder: 5000,
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(payload.titleId.length, 200);
  assert.equal(payload.titleEn.length, 200);
  assert.equal(payload.organizerId.length, 160);
  assert.equal(payload.organizerEn.length, 160);
  assert.equal(payload.categoryId.length, 80);
  assert.equal(payload.categoryEn.length, 80);
  assert.equal(payload.descriptionId.length, 600);
  assert.equal(payload.descriptionEn.length, 600);
  assert.equal(payload.sortOrder, 1000);
  assert.equal(payload.updatedBy, 'admin-uid-1');
  assert.deepEqual(Object.keys(payload).sort(), [
    'categoryEn',
    'categoryId',
    'createdAt',
    'descriptionEn',
    'descriptionId',
    'organizerEn',
    'organizerId',
    'sortOrder',
    'titleEn',
    'titleId',
    'updatedAt',
    'updatedBy',
    'year',
  ]);
});

test('serializeArticleCategoryPayload enforces firestore.rules schema keys, lengths, and all-filter bounds', () => {
  const allPayload = serializeArticleCategoryPayload(
    {
      id: 'all',
      key: 'All',
      label: {id: 'Semua Artikel', en: 'All Insights'},
      sortOrder: 99,
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(allPayload.key, 'All');
  assert.equal(allPayload.labelId, 'Semua Artikel');
  assert.equal(allPayload.labelEn, 'All Insights');
  assert.equal(allPayload.sortOrder, 0);
  assert.deepEqual(Object.keys(allPayload).sort(), [
    'createdAt',
    'key',
    'labelEn',
    'labelId',
    'sortOrder',
    'updatedAt',
    'updatedBy',
  ]);

  const customPayload = serializeArticleCategoryPayload(
    {
      id: 'ai-engineering',
      key: 'ai-engineering',
      label: {id: 'K'.repeat(120), en: ''},
      sortOrder: 5000,
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(customPayload.labelId.length, 80);
  assert.equal(customPayload.labelEn.length, 80);
  assert.equal(customPayload.sortOrder, 1000);
  assert.equal(customPayload.updatedBy, 'admin-uid-1');
});

test('serializeGalleryPayload enforces firestore.rules schema keys, field clamping, image safety, and sortOrder', () => {
  const payload = serializeGalleryPayload(
    {
      ...GALLERY_ITEMS[0],
      title: {id: 'J'.repeat(250), en: 'T'.repeat(250)},
      caption: {id: 'K'.repeat(700), en: 'C'.repeat(700)},
      location: 'L'.repeat(200),
      image: 'javascript:alert(1)',
      featured: true,
      sortOrder: 4096,
    },
    'admin-uid-1',
    mockTimestamps
  );

  assert.equal(payload.titleId.length, 200);
  assert.equal(payload.titleEn.length, 200);
  assert.equal(payload.captionId.length, 600);
  assert.equal(payload.captionEn.length, 600);
  assert.equal(payload.location.length, 160);
  assert.equal(payload.image, '/src/assets/images/gallery_software_studio_1796540416441.jpg');
  assert.equal(payload.featured, true);
  assert.equal(payload.sortOrder, 1000);
  assert.equal(payload.updatedBy, 'admin-uid-1');
  assert.deepEqual(Object.keys(payload).sort(), [
    'captionEn',
    'captionId',
    'capturedDate',
    'category',
    'categoryLabelEn',
    'categoryLabelId',
    'createdAt',
    'featured',
    'image',
    'imageAltEn',
    'imageAltId',
    'location',
    'sortOrder',
    'titleEn',
    'titleId',
    'updatedAt',
    'updatedBy',
  ]);
});

test('generateProductOrderId generates valid Firestore document IDs', () => {
  const id = generateProductOrderId();
  assert.equal(ID_PATTERN.test(id), true);
  assert.ok(id.startsWith('ord-'));
  assert.ok(id.length <= 128);
});

test('serializeProductOrderPayload clamps fields and matches firestore.rules isValidProductOrder schema', () => {
  const payload = serializeProductOrderPayload(
    {
      id: 'dilux-erp-id',
      slug: '../bad/slug',
      name: 'N'.repeat(200),
    },
    {
      customerName: 'Budi '.repeat(40),
      customerEmail: 'budi@diluxgroup.my.id',
      customerWhatsapp: '0812-3456-7890-9999'.repeat(4),
      quantity: 5000,
      notes: 'Kebutuhan '.repeat(300),
    },
    'id',
    'new',
    mockTimestamps
  );

  assert.equal(ID_PATTERN.test(payload.productId), true);
  assert.equal(ID_PATTERN.test(payload.productSlug), true);
  assert.equal(payload.productName.length, 160);
  assert.ok(payload.customerName.length <= 120);
  assert.ok(payload.customerEmail.length <= 200);
  assert.ok(payload.customerWhatsapp.length <= 40);
  assert.equal(payload.quantity, 1000);
  assert.ok(payload.notes.length <= 2000);
  assert.equal(payload.language, 'id');
  assert.equal(payload.status, 'new');
  assert.deepEqual(Object.keys(payload).sort(), [
    'createdAt',
    'customerEmail',
    'customerName',
    'customerWhatsapp',
    'language',
    'notes',
    'productId',
    'productName',
    'productSlug',
    'quantity',
    'status',
    'updatedAt',
  ]);
});



