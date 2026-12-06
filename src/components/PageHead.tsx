import {useEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {useLanguage} from '../context/LanguageContext';
import {
  buildCanonicalUrl,
  buildWebPageJsonLd,
  normalizeCanonicalPath,
  resolveAbsoluteSeoUrl,
} from '../utils/seo';

interface PageHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  image?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown>;
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) {
      el.setAttribute('hreflang', hreflang);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const ROUTE_JSONLD_SCRIPT_ID = 'dilux-route-jsonld';

export function PageHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  image,
  noIndex = false,
  structuredData,
}: PageHeadProps) {
  const {language} = useLanguage();
  const {pathname} = useLocation();
  const resolvedPath = normalizeCanonicalPath(canonicalPath ?? pathname);
  const serializedStructuredData = structuredData ? JSON.stringify(structuredData) : '';

  useEffect(() => {
    document.title = title;
    document.documentElement.lang = language;

    const canonicalUrl = buildCanonicalUrl(resolvedPath);
    const resolvedImage = resolveAbsoluteSeoUrl(image);

    upsertMetaTag('name', 'description', description);
    upsertMetaTag(
      'name',
      'robots',
      noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    upsertLinkTag('canonical', canonicalUrl);
    upsertLinkTag('alternate', canonicalUrl, 'id');
    upsertLinkTag('alternate', canonicalUrl, 'x-default');

    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:image', resolvedImage);
    upsertMetaTag('property', 'og:locale', language === 'en' ? 'en_US' : 'id_ID');

    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', resolvedImage);

    const existingScript = document.getElementById(ROUTE_JSONLD_SCRIPT_ID);
    if (noIndex) {
      if (existingScript) {
        existingScript.remove();
      }
      return;
    }

    const payload =
      serializedStructuredData ||
      JSON.stringify(
        buildWebPageJsonLd({
          title,
          description,
          path: resolvedPath,
          language,
        })
      );

    if (existingScript) {
      existingScript.textContent = payload;
    } else {
      const scriptEl = document.createElement('script');
      scriptEl.id = ROUTE_JSONLD_SCRIPT_ID;
      scriptEl.type = 'application/ld+json';
      scriptEl.textContent = payload;
      document.head.appendChild(scriptEl);
    }
  }, [title, description, resolvedPath, ogType, image, noIndex, language, serializedStructuredData]);

  return null;
}
