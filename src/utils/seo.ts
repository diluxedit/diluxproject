import type {Language} from '../types';
import {DEFAULT_BRAND_LOGO_URL} from './imageMedia';

export const PRIMARY_SITE_URL = 'https://diluxgroup.my.id';

export const DEFAULT_SEO_IMAGE_URL = `${PRIMARY_SITE_URL}${DEFAULT_BRAND_LOGO_URL}`;

export function normalizeCanonicalPath(pathname: string): string {
  const withoutHash = pathname.split('#')[0] || '/';
  const withoutQuery = withoutHash.split('?')[0] || '/';
  const withLeadingSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  if (withLeadingSlash.length > 1 && withLeadingSlash.endsWith('/')) {
    return withLeadingSlash.slice(0, -1);
  }
  return withLeadingSlash || '/';
}

export function buildCanonicalUrl(pathname: string, baseUrl: string = PRIMARY_SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/+$/, '') || PRIMARY_SITE_URL;
  const cleanPath = normalizeCanonicalPath(pathname);
  return `${cleanBase}${cleanPath}`;
}

export function resolveAbsoluteSeoUrl(
  urlOrPath: string | undefined | null,
  baseUrl: string = PRIMARY_SITE_URL
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '') || PRIMARY_SITE_URL;
  const trimmed = typeof urlOrPath === 'string' ? urlOrPath.trim() : '';
  if (!trimmed || trimmed.startsWith('data:')) {
    return `${cleanBase}${DEFAULT_BRAND_LOGO_URL}`;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${cleanBase}${trimmed}`;
  }
  return `${cleanBase}/${trimmed}`;
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(
  items: BreadcrumbEntry[],
  baseUrl: string = PRIMARY_SITE_URL
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, baseUrl),
    })),
  };
}

export function buildWebPageJsonLd(input: {
  title: string;
  description: string;
  path: string;
  language: Language;
  breadcrumbs?: BreadcrumbEntry[];
  extraNode?: Record<string, unknown>;
  baseUrl?: string;
}): Record<string, unknown> {
  const baseUrl = input.baseUrl ?? PRIMARY_SITE_URL;
  const canonicalUrl = buildCanonicalUrl(input.path, baseUrl);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: input.title,
      description: input.description,
      inLanguage: input.language === 'en' ? 'en-US' : 'id-ID',
      isPartOf: {'@id': `${baseUrl}/#website`},
      about: {'@id': `${baseUrl}/#organization`},
    },
  ];

  if (input.breadcrumbs && input.breadcrumbs.length > 0) {
    graph.push(buildBreadcrumbJsonLd(input.breadcrumbs, baseUrl));
  }

  if (input.extraNode) {
    graph.push(input.extraNode);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildArticleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
  publishedAt: string;
  author: string;
  section: string;
  language: Language;
  baseUrl?: string;
}): Record<string, unknown> {
  const baseUrl = input.baseUrl ?? PRIMARY_SITE_URL;
  const canonicalUrl = buildCanonicalUrl(input.path, baseUrl);
  return {
    '@type': 'Article',
    '@id': `${canonicalUrl}#article`,
    headline: input.title,
    description: input.description,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    image: resolveAbsoluteSeoUrl(input.image, baseUrl),
    datePublished: input.publishedAt,
    articleSection: input.section,
    inLanguage: input.language === 'en' ? 'en-US' : 'id-ID',
    author: {
      '@type': 'Person',
      name: input.author,
    },
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
  };
}

export function buildProjectJsonLd(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
  year: string;
  category: string;
  technologies: string[];
  language: Language;
  baseUrl?: string;
}): Record<string, unknown> {
  const baseUrl = input.baseUrl ?? PRIMARY_SITE_URL;
  const canonicalUrl = buildCanonicalUrl(input.path, baseUrl);
  return {
    '@type': 'CreativeWork',
    '@id': `${canonicalUrl}#project`,
    name: input.title,
    description: input.description,
    url: canonicalUrl,
    image: resolveAbsoluteSeoUrl(input.image, baseUrl),
    dateCreated: input.year,
    genre: input.category,
    keywords: input.technologies.join(', '),
    inLanguage: input.language === 'en' ? 'en-US' : 'id-ID',
    creator: {
      '@id': `${baseUrl}/#organization`,
    },
  };
}
