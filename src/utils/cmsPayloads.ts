import type {
  ArticleCategory,
  ArticleCategoryItem,
  ArticleItem,
  ContactFormValues,
  ContactMessageStatus,
  Division,
  DivisionIconName,
  FounderAchievementItem,
  Language,
  LocalizedText,
  ProductCategory,
  ProductItem,
  ProjectCategory,
  ProjectItem,
  ServiceIconName,
  ServiceItem,
} from '../types';

import {OFFICIAL_CONTACT} from '../data/contact';
import {
  DEFAULT_BRAND_LOGO_URL,
  DEFAULT_HERO_IMAGE_URL,
  sanitizeImageRef,
} from './imageMedia';

export interface SiteHomeSettings {
  heroEyebrowId: string;
  heroEyebrowEn: string;
  heroHeadlineId: string;
  heroHeadlineEn: string;
  heroDescriptionId: string;
  heroDescriptionEn: string;
  introTitleId: string;
  introTitleEn: string;
  introParagraph1Id: string;
  introParagraph1En: string;
  introParagraph2Id: string;
  introParagraph2En: string;
  ctaHeadlineId: string;
  ctaHeadlineEn: string;
  ctaDescriptionId: string;
  ctaDescriptionEn: string;
  brandLogoUrl: string;
  heroImageUrl: string;
}

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function sanitizeSlug(input: string, fallback = 'item'): string {
  const normalized = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  return normalized.length > 0 && ID_PATTERN.test(normalized) ? normalized : fallback;
}

export function clampStr(val: string, maxLen: number, fallback = '-'): string {
  const trimmed = val.trim();
  if (!trimmed) {
    return fallback;
  }
  return trimmed.slice(0, maxLen);
}

export function sanitizeStringList(items: string[], maxItems: number, maxItemLen: number): string[] {
  return items
    .map((item) => item.trim().slice(0, maxItemLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function serializeSiteHomePayload(
  input: SiteHomeSettings,
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  return {
    heroEyebrowId: clampStr(input.heroEyebrowId, 120, 'Digital Luxury Group'),
    heroEyebrowEn: clampStr(input.heroEyebrowEn, 120, 'Digital Luxury Group'),
    heroHeadlineId: clampStr(input.heroHeadlineId, 200, 'Teknologi Melampaui Batas Biasa.'),
    heroHeadlineEn: clampStr(input.heroHeadlineEn, 200, 'Technology Beyond Ordinary.'),
    heroDescriptionId: clampStr(input.heroDescriptionId, 500),
    heroDescriptionEn: clampStr(input.heroDescriptionEn, 500),
    introTitleId: clampStr(input.introTitleId, 150, 'Siapa Kami'),
    introTitleEn: clampStr(input.introTitleEn, 150, 'Who We Are'),
    introParagraph1Id: clampStr(input.introParagraph1Id, 1000),
    introParagraph1En: clampStr(input.introParagraph1En, 1000),
    introParagraph2Id: clampStr(input.introParagraph2Id, 1000),
    introParagraph2En: clampStr(input.introParagraph2En, 1000),
    ctaHeadlineId: clampStr(input.ctaHeadlineId, 200),
    ctaHeadlineEn: clampStr(input.ctaHeadlineEn, 200),
    ctaDescriptionId: clampStr(input.ctaDescriptionId, 500),
    ctaDescriptionEn: clampStr(input.ctaDescriptionEn, 500),
    brandLogoUrl: sanitizeImageRef(input.brandLogoUrl, DEFAULT_BRAND_LOGO_URL),
    heroImageUrl: sanitizeImageRef(input.heroImageUrl, DEFAULT_HERO_IMAGE_URL),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export interface SiteContactSettings {
  whatsappDisplay: string;
  whatsappUrl: string;
  email: string;
  tiktokHandle: string;
  tiktokUrl: string;
}

export const DEFAULT_SITE_CONTACT_SETTINGS: SiteContactSettings = {
  whatsappDisplay: OFFICIAL_CONTACT.whatsappDisplay,
  whatsappUrl: OFFICIAL_CONTACT.whatsappUrl,
  email: OFFICIAL_CONTACT.email,
  tiktokHandle: OFFICIAL_CONTACT.tiktokHandle,
  tiktokUrl: OFFICIAL_CONTACT.tiktokUrl,
};

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HTTPS_URL_REGEX = /^https:\/\/[^\s]+$/;

export function sanitizeEmailAddress(
  input: string,
  fallback: string = OFFICIAL_CONTACT.email
): string {
  const trimmed = input.trim().slice(0, 200);
  return trimmed.length >= 5 && SIMPLE_EMAIL_REGEX.test(trimmed) ? trimmed : fallback;
}

export function buildMailtoUrl(email: string): string {
  return `mailto:${sanitizeEmailAddress(email)}`;
}

export function normalizeHttpsUrl(input: string, fallback: string): string {
  const trimmed = input.trim().slice(0, 250);
  return trimmed.length >= 10 && HTTPS_URL_REGEX.test(trimmed) ? trimmed : fallback;
}

export function normalizeWhatsAppUrl(
  phoneOrUrl: string,
  fallback: string = OFFICIAL_CONTACT.whatsappUrl
): string {
  const trimmed = phoneOrUrl.trim();
  if (trimmed.length >= 10 && trimmed.length <= 250 && HTTPS_URL_REGEX.test(trimmed)) {
    return trimmed;
  }
  const digits = trimmed.replace(/\D+/g, '');
  if (digits.length >= 8 && digits.length <= 18) {
    const intl = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    return `https://wa.me/${intl}`;
  }
  return fallback;
}

export function normalizeTikTokUrl(
  handleOrUrl: string,
  fallback: string = OFFICIAL_CONTACT.tiktokUrl
): string {
  const trimmed = handleOrUrl.trim();
  if (trimmed.length >= 10 && trimmed.length <= 250 && HTTPS_URL_REGEX.test(trimmed)) {
    return trimmed;
  }
  const cleanHandle = trimmed.replace(/^@+/, '').replace(/\s+/g, '').slice(0, 80);
  if (cleanHandle.length >= 2) {
    return `https://www.tiktok.com/@${cleanHandle}`;
  }
  return fallback;
}

export type SiteContactValidationErrors = Partial<Record<keyof SiteContactSettings, string>>;

export function validateSiteContactSettings(
  input: SiteContactSettings,
  lang: Language
): {isValid: boolean; errors: SiteContactValidationErrors} {
  const errors: SiteContactValidationErrors = {};
  const whatsappDisplay = input.whatsappDisplay.trim();
  const whatsappUrl = input.whatsappUrl.trim();
  const email = input.email.trim();
  const tiktokHandle = input.tiktokHandle.trim();
  const tiktokUrl = input.tiktokUrl.trim();

  if (whatsappDisplay.length < 5 || whatsappDisplay.length > 40) {
    errors.whatsappDisplay =
      lang === 'id'
        ? 'Nomor tampilan WhatsApp harus 5–40 karakter.'
        : 'WhatsApp display number must be 5–40 characters.';
  }

  if (whatsappUrl.length < 10 || whatsappUrl.length > 250 || !HTTPS_URL_REGEX.test(whatsappUrl)) {
    errors.whatsappUrl =
      lang === 'id'
        ? 'Tautan WhatsApp harus berupa URL https:// yang valid (tanpa spasi).'
        : 'WhatsApp link must be a valid https:// URL without spaces.';
  }

  if (email.length < 5 || email.length > 200 || !SIMPLE_EMAIL_REGEX.test(email)) {
    errors.email =
      lang === 'id'
        ? 'Masukkan alamat email resmi yang valid (maksimal 200 karakter).'
        : 'Please enter a valid official email address (max 200 characters).';
  }

  if (tiktokHandle.length < 2 || tiktokHandle.length > 80) {
    errors.tiktokHandle =
      lang === 'id'
        ? 'Username TikTok harus 2–80 karakter.'
        : 'TikTok handle must be 2–80 characters.';
  }

  if (tiktokUrl.length < 10 || tiktokUrl.length > 250 || !HTTPS_URL_REGEX.test(tiktokUrl)) {
    errors.tiktokUrl =
      lang === 'id'
        ? 'Tautan TikTok harus berupa URL https:// yang valid (tanpa spasi).'
        : 'TikTok URL must be a valid https:// URL without spaces.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function serializeSiteContactPayload(
  input: SiteContactSettings,
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  return {
    whatsappDisplay: clampStr(input.whatsappDisplay, 40, OFFICIAL_CONTACT.whatsappDisplay).padEnd(
      5,
      '0'
    ),
    whatsappUrl: normalizeWhatsAppUrl(input.whatsappUrl, OFFICIAL_CONTACT.whatsappUrl),
    email: sanitizeEmailAddress(input.email, OFFICIAL_CONTACT.email),
    tiktokHandle: clampStr(input.tiktokHandle, 80, OFFICIAL_CONTACT.tiktokHandle),
    tiktokUrl: normalizeTikTokUrl(input.tiktokUrl, OFFICIAL_CONTACT.tiktokUrl),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export function serializeProjectPayload(
  project: ProjectItem & {featured?: boolean; sortOrder?: number},
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  return {
    slug: sanitizeSlug(project.slug, 'project-item'),
    isDemo: Boolean(project.isDemo),
    featured: Boolean(project.featured),
    titleId: clampStr(project.title.id, 200),
    titleEn: clampStr(project.title.en, 200),
    category: project.category as ProjectCategory,
    categoryLabelId: clampStr(project.categoryLabel.id, 80),
    categoryLabelEn: clampStr(project.categoryLabel.en, 80),
    divisionId: sanitizeSlug(project.divisionId, 'dilux-development'),
    year: clampStr(project.year, 16, '2026').padStart(4, '2'),
    statusId: clampStr(project.status.id, 80),
    statusEn: clampStr(project.status.en, 80),
    image: sanitizeImageRef(project.image, '/src/assets/images/project_web_platform_1795578912321.jpg'),
    imageAltId: clampStr(project.imageAlt.id, 240),
    imageAltEn: clampStr(project.imageAlt.en, 240),
    shortDescriptionId: clampStr(project.shortDescription.id, 600),
    shortDescriptionEn: clampStr(project.shortDescription.en, 600),
    overviewId: clampStr(project.overview.id, 3000),
    overviewEn: clampStr(project.overview.en, 3000),
    architectureNotesId: clampStr(project.architectureNotes.id, 3000),
    architectureNotesEn: clampStr(project.architectureNotes.en, 3000),
    technologies: sanitizeStringList(project.technologies, 12, 80),
    sortOrder: Math.max(0, Math.min(1000, Number(project.sortOrder ?? 0))),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export function serializeProductPayload(
  product: ProductItem & {featured?: boolean; sortOrder?: number},
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  return {
    slug: sanitizeSlug(product.slug, 'product-item'),
    isDemo: Boolean(product.isDemo),
    featured: Boolean(product.featured),
    name: clampStr(product.name, 160),
    category: product.category as ProductCategory,
    categoryLabelId: clampStr(product.categoryLabel.id, 80),
    categoryLabelEn: clampStr(product.categoryLabel.en, 80),
    statusId: clampStr(product.status.id, 80),
    statusEn: clampStr(product.status.en, 80),
    image: sanitizeImageRef(product.image, '/src/assets/images/project_web_platform_1795578912321.jpg'),
    imageAltId: clampStr(product.imageAlt.id, 240),
    imageAltEn: clampStr(product.imageAlt.en, 240),
    shortDescriptionId: clampStr(product.shortDescription.id, 600),
    shortDescriptionEn: clampStr(product.shortDescription.en, 600),
    fullDescriptionId: clampStr(product.fullDescription.id, 3000),
    fullDescriptionEn: clampStr(product.fullDescription.en, 3000),
    capabilitiesId: sanitizeStringList(product.capabilities.id, 12, 240),
    capabilitiesEn: sanitizeStringList(product.capabilities.en, 12, 240),
    sortOrder: Math.max(0, Math.min(1000, Number(product.sortOrder ?? 0))),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export function serializeArticlePayload(
  article: ArticleItem & {featured?: boolean; sortOrder?: number},
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  const firstSection = article.sections[0] || {
    heading: {id: 'Ringkasan', en: 'Overview'},
    body: {id: article.excerpt.id, en: article.excerpt.en},
  };
  const combinedHeadingId = article.sections.map((s) => s.heading.id).join(' | ');
  const combinedHeadingEn = article.sections.map((s) => s.heading.en).join(' | ');
  const combinedBodyId = article.sections
    .map((s) => `${s.heading.id}\n${s.body.id}`)
    .join('\n\n');
  const combinedBodyEn = article.sections
    .map((s) => `${s.heading.en}\n${s.body.en}`)
    .join('\n\n');

  return {
    slug: sanitizeSlug(article.slug, 'article-item'),
    isDemo: Boolean(article.isDemo),
    featured: Boolean(article.featured),
    titleId: clampStr(article.title.id, 240),
    titleEn: clampStr(article.title.en, 240),
    excerptId: clampStr(article.excerpt.id, 600),
    excerptEn: clampStr(article.excerpt.en, 600),
    category: clampStr(article.category === 'All' ? 'Technology' : article.category, 80, 'Technology'),
    categoryLabelId: clampStr(article.categoryLabel.id, 80),
    categoryLabelEn: clampStr(article.categoryLabel.en, 80),
    publishedAt: clampStr(article.publishedAt, 32, '2026-11-01'),
    publishedLabelId: clampStr(article.publishedLabel.id, 64),
    publishedLabelEn: clampStr(article.publishedLabel.en, 64),
    readingMinutes: Math.max(1, Math.min(120, Number(article.readingMinutes || 3))),
    image: sanitizeImageRef(article.image, '/src/assets/images/insight_engineering_arch_1795578912165.jpg'),
    imageAltId: clampStr(article.imageAlt.id, 240),
    imageAltEn: clampStr(article.imageAlt.en, 240),
    author: clampStr(article.author, 120, 'DILUX EDITORIAL'),
    sectionHeadingId: clampStr(combinedHeadingId || firstSection.heading.id, 200),
    sectionHeadingEn: clampStr(combinedHeadingEn || firstSection.heading.en, 200),
    sectionBodyId: clampStr(combinedBodyId || firstSection.body.id, 6000),
    sectionBodyEn: clampStr(combinedBodyEn || firstSection.body.en, 6000),
    sortOrder: Math.max(0, Math.min(1000, Number(article.sortOrder ?? 0))),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export function serializeDivisionPayload(
  division: Division & {sortOrder?: number},
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  return {
    slug: sanitizeSlug(division.slug, 'division-item'),
    name: clampStr(division.name, 120),
    shortLabelId: clampStr(division.shortLabel.id, 160),
    shortLabelEn: clampStr(division.shortLabel.en, 160),
    icon: division.icon as DivisionIconName,
    descriptionId: clampStr(division.description.id, 600),
    descriptionEn: clampStr(division.description.en, 600),
    extendedOverviewId: clampStr(division.extendedOverview.id, 2000),
    extendedOverviewEn: clampStr(division.extendedOverview.en, 2000),
    methodologyId: clampStr(division.methodology.id, 1000),
    methodologyEn: clampStr(division.methodology.en, 1000),
    focusAreasId: sanitizeStringList(division.focusAreas.id, 12, 120),
    focusAreasEn: sanitizeStringList(division.focusAreas.en, 12, 120),
    sortOrder: Math.max(0, Math.min(1000, Number(division.sortOrder ?? 0))),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export function serializeServicePayload(
  service: ServiceItem & {featured?: boolean; sortOrder?: number},
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  return {
    number: clampStr(service.number, 10, '01'),
    divisionId: sanitizeSlug(service.divisionId, 'dilux-development'),
    icon: service.icon as ServiceIconName,
    nameId: clampStr(service.name.id, 160),
    nameEn: clampStr(service.name.en, 160),
    shortDescriptionId: clampStr(service.shortDescription.id, 600),
    shortDescriptionEn: clampStr(service.shortDescription.en, 600),
    scopeDetailsId: sanitizeStringList(service.scopeDetails.id, 10, 160),
    scopeDetailsEn: sanitizeStringList(service.scopeDetails.en, 10, 160),
    featured: Boolean(service.featured),
    sortOrder: Math.max(0, Math.min(1000, Number(service.sortOrder ?? 0))),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export function generateContactMessageId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `msg-${ts}-${rand}`;
}

export function serializeContactMessagePayload(
  input: ContactFormValues,
  language: Language,
  sourcePath: string,
  status: ContactMessageStatus,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  return {
    fullName: clampStr(input.fullName, 120),
    email: clampStr(input.email, 200),
    subject: clampStr(input.subject, 200),
    message: clampStr(input.message, 4000),
    language: language === 'en' ? 'en' : 'id',
    sourcePath: clampStr(sourcePath, 120, '/contact'),
    status,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export type FounderAchievementValidationErrors = Partial<
  Record<'title' | 'organizer' | 'category' | 'year' | 'description', string>
>;

export function validateFounderAchievement(
  item: FounderAchievementItem,
  lang: Language
): {isValid: boolean; errors: FounderAchievementValidationErrors} {
  const errors: FounderAchievementValidationErrors = {};
  const titleId = item.title.id.trim();
  const titleEn = item.title.en.trim();
  const organizerId = item.organizer.id.trim();
  const organizerEn = item.organizer.en.trim();
  const categoryId = item.category.id.trim();
  const categoryEn = item.category.en.trim();
  const year = item.year.trim();
  const descId = item.description.id.trim();
  const descEn = item.description.en.trim();

  if (Math.max(titleId.length, titleEn.length) < 2) {
    errors.title =
      lang === 'id'
        ? 'Judul prestasi minimal 2 karakter.'
        : 'Achievement title must be at least 2 characters.';
  }

  if (Math.max(organizerId.length, organizerEn.length) < 2) {
    errors.organizer =
      lang === 'id'
        ? 'Penyelenggara atau tingkat prestasi minimal 2 karakter.'
        : 'Organizer or level must be at least 2 characters.';
  }

  if (Math.max(categoryId.length, categoryEn.length) < 2) {
    errors.category =
      lang === 'id'
        ? 'Kategori prestasi minimal 2 karakter.'
        : 'Category must be at least 2 characters.';
  }

  if (year.length < 4 || year.length > 16) {
    errors.year =
      lang === 'id' ? 'Tahun harus 4–16 karakter (mis. 2026).' : 'Year must be 4–16 characters.';
  }

  if (Math.max(descId.length, descEn.length) < 4) {
    errors.description =
      lang === 'id'
        ? 'Deskripsi singkat prestasi minimal 4 karakter.'
        : 'Brief achievement description must be at least 4 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function serializeFounderAchievementPayload(
  item: FounderAchievementItem,
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  const titlePrimary = item.title.id.trim() || item.title.en.trim();
  const titleSecondary = item.title.en.trim() || item.title.id.trim();
  const orgPrimary = item.organizer.id.trim() || item.organizer.en.trim();
  const orgSecondary = item.organizer.en.trim() || item.organizer.id.trim();
  const catPrimary = item.category.id.trim() || item.category.en.trim();
  const catSecondary = item.category.en.trim() || item.category.id.trim();
  const descPrimary = item.description.id.trim() || item.description.en.trim();
  const descSecondary = item.description.en.trim() || item.description.id.trim();

  return {
    titleId: clampStr(titlePrimary, 200),
    titleEn: clampStr(titleSecondary, 200),
    organizerId: clampStr(orgPrimary, 160),
    organizerEn: clampStr(orgSecondary, 160),
    categoryId: clampStr(catPrimary, 80, 'Penghargaan'),
    categoryEn: clampStr(catSecondary, 80, 'Achievement'),
    year: clampStr(item.year, 16, '2026').padStart(4, '2'),
    descriptionId: clampStr(descPrimary, 600),
    descriptionEn: clampStr(descSecondary, 600),
    sortOrder: Math.max(0, Math.min(1000, Number(item.sortOrder ?? 0))),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

export const DEFAULT_ARTICLE_CATEGORIES: ArticleCategoryItem[] = [
  {id: 'all', key: 'All', label: {id: 'Semua', en: 'All'}, sortOrder: 0},
  {id: 'technology', key: 'Technology', label: {id: 'Teknologi', en: 'Technology'}, sortOrder: 1},
  {id: 'networking', key: 'Networking', label: {id: 'Jaringan', en: 'Networking'}, sortOrder: 2},
  {id: 'software', key: 'Software', label: {id: 'Perangkat Lunak', en: 'Software'}, sortOrder: 3},
  {id: 'hardware', key: 'Hardware', label: {id: 'Perangkat Keras', en: 'Hardware'}, sortOrder: 4},
  {
    id: 'digital-innovation',
    key: 'Digital Innovation',
    label: {id: 'Inovasi Digital', en: 'Digital Innovation'},
    sortOrder: 5,
  },
  {id: 'tutorials', key: 'Tutorials', label: {id: 'Tutorial', en: 'Tutorials'}, sortOrder: 6},
];

export function getSelectableArticleCategories(
  categories: ArticleCategoryItem[]
): ArticleCategoryItem[] {
  return categories.filter((cat) => cat.id !== 'all' && cat.key !== 'All');
}

export function resolveArticleCategoryLabel(
  article: Pick<ArticleItem, 'category' | 'categoryLabel'>,
  categories: ArticleCategoryItem[]
): LocalizedText {
  const matched = categories.find(
    (cat) => cat.id !== 'all' && cat.key !== 'All' && cat.key === article.category
  );
  return matched ? matched.label : article.categoryLabel;
}

export type ArticleCategoryValidationErrors = Partial<Record<'labelId' | 'labelEn', string>>;

export function validateArticleCategory(
  item: ArticleCategoryItem,
  lang: Language
): {isValid: boolean; errors: ArticleCategoryValidationErrors} {
  const errors: ArticleCategoryValidationErrors = {};
  const labelId = item.label.id.trim();
  const labelEn = item.label.en.trim();

  if (Math.max(labelId.length, labelEn.length) < 2) {
    errors.labelId =
      lang === 'id'
        ? 'Nama kategori minimal 2 karakter.'
        : 'Category name must be at least 2 characters.';
  } else if (labelId.length > 80) {
    errors.labelId =
      lang === 'id' ? 'Nama kategori maksimal 80 karakter.' : 'Category name max 80 characters.';
  }

  if (labelEn.length > 80) {
    errors.labelEn =
      lang === 'id'
        ? 'Nama kategori (EN) maksimal 80 karakter.'
        : 'English category name max 80 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function serializeArticleCategoryPayload(
  item: ArticleCategoryItem,
  uid: string,
  timestamps: {createdAt: unknown; updatedAt: unknown}
) {
  const primaryLabel = item.label.id.trim() || item.label.en.trim();
  const secondaryLabel = item.label.en.trim() || item.label.id.trim();
  const isAll = item.id === 'all' || item.key === 'All';
  const resolvedKey = isAll
    ? 'All'
    : clampStr(
        item.key && item.key !== 'All' ? item.key : sanitizeSlug(primaryLabel, 'category'),
        80,
        'category'
      );

  return {
    key: resolvedKey,
    labelId: clampStr(primaryLabel, 80, isAll ? 'Semua' : 'Kategori'),
    labelEn: clampStr(secondaryLabel, 80, isAll ? 'All' : 'Category'),
    sortOrder: isAll ? 0 : Math.max(1, Math.min(1000, Number(item.sortOrder ?? 1))),
    updatedBy: uid,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
}

