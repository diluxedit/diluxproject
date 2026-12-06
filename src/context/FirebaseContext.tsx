import {
  GoogleAuthProvider,
  type User,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {ARTICLES as SEED_ARTICLES} from '../data/articles';
import {DIVISIONS as SEED_DIVISIONS} from '../data/divisions';
import {GALLERY_ITEMS as SEED_GALLERY_ITEMS} from '../data/gallery';
import {PRODUCTS as SEED_PRODUCTS} from '../data/products';
import {PROJECTS as SEED_PROJECTS} from '../data/projects';
import {SERVICES as SEED_SERVICES} from '../data/services';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';
import {enLocale} from '../locales/en';
import {idLocale} from '../locales/id';
import type {
  ArticleCategoryItem,
  ArticleItem,
  ContactFormValues,
  ContactMessageItem,
  ContactMessageStatus,
  Division,
  DivisionId,
  FounderAchievementItem,
  GalleryCategory,
  GalleryItem,
  Language,
  ProductItem,
  ProductOrderFormValues,
  ProductOrderItem,
  ProductOrderStatus,
  ProjectItem,
  ServiceItem,
} from '../types';
import {
  DEFAULT_ARTICLE_CATEGORIES,
  DEFAULT_SITE_CONTACT_SETTINGS,
  GALLERY_CATEGORY_MAP,
  ID_PATTERN,
  type SiteContactSettings,
  type SiteHomeSettings,
  clampStr,
  generateContactMessageId,
  generateProductOrderId,
  normalizeTikTokUrl,
  normalizeWhatsAppUrl,
  sanitizeEmailAddress,
  sanitizeSlug,
  serializeArticleCategoryPayload,
  serializeArticlePayload,
  serializeContactMessagePayload,
  serializeDivisionPayload,
  serializeFounderAchievementPayload,
  serializeGalleryPayload,
  serializeProductOrderPayload,
  serializeProductPayload,
  serializeProjectPayload,
  serializeServicePayload,
  serializeSiteContactPayload,
  serializeSiteHomePayload,
} from '../utils/cmsPayloads';

import {
  DEFAULT_BRAND_LOGO_URL,
  DEFAULT_HERO_IMAGE_URL,
  MAX_PRODUCT_GALLERY_IMAGES,
  sanitizeImageRef,
  sanitizeImageRefList,
} from '../utils/imageMedia';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'ramdanitomi6@gmail.com';

export interface AdminRecord {
  uid: string;
  email: string;
  label: string;
  createdBy: string;
}

export const DEFAULT_HOME_SETTINGS: SiteHomeSettings = {
  heroEyebrowId: idLocale.home.heroEyebrow,
  heroEyebrowEn: enLocale.home.heroEyebrow,
  heroHeadlineId: idLocale.home.heroHeadline,
  heroHeadlineEn: enLocale.home.heroHeadline,
  heroDescriptionId: idLocale.home.heroDescription,
  heroDescriptionEn: enLocale.home.heroDescription,
  introTitleId: idLocale.home.introTitle,
  introTitleEn: enLocale.home.introTitle,
  introParagraph1Id: idLocale.home.introParagraph1,
  introParagraph1En: enLocale.home.introParagraph1,
  introParagraph2Id: idLocale.home.introParagraph2,
  introParagraph2En: enLocale.home.introParagraph2,
  ctaHeadlineId: idLocale.home.ctaHeadline,
  ctaHeadlineEn: enLocale.home.ctaHeadline,
  ctaDescriptionId: idLocale.home.ctaDescription,
  ctaDescriptionEn: enLocale.home.ctaDescription,
  brandLogoUrl: DEFAULT_BRAND_LOGO_URL,
  heroImageUrl: DEFAULT_HERO_IMAGE_URL,
};

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckReady: boolean;
  redirectAuthErrorCode: string | null;
  clearRedirectAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithGoogleRedirect: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  homeSettings: SiteHomeSettings;
  hasFirestoreHomeSettings: boolean;
  contactSettings: SiteContactSettings;
  hasFirestoreContactSettings: boolean;
  divisions: Division[];
  services: ServiceItem[];
  products: ProductItem[];
  projects: ProjectItem[];
  articles: ArticleItem[];
  articleCategories: ArticleCategoryItem[];
  founderAchievements: FounderAchievementItem[];
  gallery: GalleryItem[];
  admins: AdminRecord[];
  contactMessages: ContactMessageItem[];
  productOrders: ProductOrderItem[];
  firestoreSyncedCounts: {
    siteSettings: number;
    siteContactSettings: number;
    divisions: number;
    services: number;
    products: number;
    projects: number;
    articles: number;
    articleCategories: number;
    founderAchievements: number;
    gallery: number;
  };
  seedInitialDataToFirestore: () => Promise<void>;
  saveHomeSettings: (settings: SiteHomeSettings) => Promise<void>;
  saveContactSettings: (settings: SiteContactSettings) => Promise<void>;
  saveDivision: (division: Division, isNew?: boolean) => Promise<void>;
  saveService: (service: ServiceItem, isNew?: boolean) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  saveProduct: (product: ProductItem, isNew?: boolean) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveProject: (project: ProjectItem, isNew?: boolean) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveArticle: (article: ArticleItem, isNew?: boolean) => Promise<void>;
  deleteArticle: (id: string) => Promise<void>;
  saveArticleCategory: (item: ArticleCategoryItem, isNew?: boolean) => Promise<void>;
  deleteArticleCategory: (id: string) => Promise<void>;
  resetArticleCategoriesToDefault: () => Promise<void>;
  saveFounderAchievement: (item: FounderAchievementItem, isNew?: boolean) => Promise<void>;
  deleteFounderAchievement: (id: string) => Promise<void>;
  saveGalleryItem: (item: GalleryItem, isNew?: boolean) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  addAdminUser: (uid: string, email: string, label: string) => Promise<void>;
  removeAdminUser: (uid: string) => Promise<void>;
  submitContactMessage: (
    values: ContactFormValues,
    language: Language,
    sourcePath?: string
  ) => Promise<string>;
  updateContactMessageStatus: (id: string, status: ContactMessageStatus) => Promise<void>;
  deleteContactMessage: (id: string) => Promise<void>;
  submitProductOrder: (
    product: Pick<ProductItem, 'id' | 'slug' | 'name'>,
    values: ProductOrderFormValues,
    language: Language
  ) => Promise<string>;
  updateProductOrderStatus: (id: string, status: ProductOrderStatus) => Promise<void>;
  deleteProductOrder: (id: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

function parseArticleSections(
  headingStr: string,
  bodyStr: string,
  headingEnStr: string,
  bodyEnStr: string
): ArticleItem['sections'] {
  const idBlocks = bodyStr.split(/\n\n+/).filter(Boolean);
  const enBlocks = bodyEnStr.split(/\n\n+/).filter(Boolean);
  const idHeadings = headingStr.split(' | ').filter(Boolean);
  const enHeadings = headingEnStr.split(' | ').filter(Boolean);

  const count = Math.max(1, idBlocks.length, enBlocks.length);
  return Array.from({length: count}, (_, i) => {
    const rawId = idBlocks[i] || '';
    const rawEn = enBlocks[i] || '';
    const idLines = rawId.split('\n');
    const enLines = rawEn.split('\n');

    const hId = idHeadings[i] || (idLines.length > 1 ? idLines[0] : headingStr || 'Ringkasan');
    const bId = idLines.length > 1 ? idLines.slice(1).join('\n') : rawId || bodyStr;
    const hEn = enHeadings[i] || (enLines.length > 1 ? enLines[0] : headingEnStr || 'Overview');
    const bEn = enLines.length > 1 ? enLines.slice(1).join('\n') : rawEn || bodyEnStr;

    return {
      heading: {id: hId, en: hEn},
      body: {id: bId, en: bEn},
    };
  });
}

export function FirebaseProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckReady, setAdminCheckReady] = useState(false);
  const [redirectAuthErrorCode, setRedirectAuthErrorCode] = useState<string | null>(null);

  const [dbHomeSettings, setDbHomeSettings] = useState<SiteHomeSettings | null>(null);
  const [dbContactSettings, setDbContactSettings] = useState<SiteContactSettings | null>(null);
  const [dbDivisions, setDbDivisions] = useState<Division[]>([]);
  const [dbServices, setDbServices] = useState<ServiceItem[]>([]);
  const [dbProducts, setDbProducts] = useState<ProductItem[]>([]);
  const [dbProjects, setDbProjects] = useState<ProjectItem[]>([]);
  const [dbArticles, setDbArticles] = useState<ArticleItem[]>([]);
  const [dbArticleCategories, setDbArticleCategories] = useState<ArticleCategoryItem[]>([]);
  const [dbFounderAchievements, setDbFounderAchievements] = useState<FounderAchievementItem[]>([]);
  const [dbGalleryItems, setDbGalleryItems] = useState<GalleryItem[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessageItem[]>([]);
  const [productOrders, setProductOrders] = useState<ProductOrderItem[]>([]);

  // Handle Google redirect result if returning from signInWithRedirect
  useEffect(() => {
    getRedirectResult(auth).catch((error: unknown) => {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as {code?: unknown}).code)
          : 'auth/redirect-failed';
      setRedirectAuthErrorCode(code);
    });
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser || !currentUser.emailVerified) {
        setIsAdmin(false);
        setAdminCheckReady(true);
        return;
      }

      if (currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAdminCheckReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAdminCheckReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Public content live listeners
  useEffect(() => {
    if (!authReady) {
      return;
    }

    const unsubHome = onSnapshot(
      doc(db, 'siteSettings', 'home'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setDbHomeSettings({
            heroEyebrowId: d.heroEyebrowId,
            heroEyebrowEn: d.heroEyebrowEn,
            heroHeadlineId: d.heroHeadlineId,
            heroHeadlineEn: d.heroHeadlineEn,
            heroDescriptionId: d.heroDescriptionId,
            heroDescriptionEn: d.heroDescriptionEn,
            introTitleId: d.introTitleId,
            introTitleEn: d.introTitleEn,
            introParagraph1Id: d.introParagraph1Id,
            introParagraph1En: d.introParagraph1En,
            introParagraph2Id: d.introParagraph2Id,
            introParagraph2En: d.introParagraph2En,
            ctaHeadlineId: d.ctaHeadlineId,
            ctaHeadlineEn: d.ctaHeadlineEn,
            ctaDescriptionId: d.ctaDescriptionId,
            ctaDescriptionEn: d.ctaDescriptionEn,
            brandLogoUrl: sanitizeImageRef(d.brandLogoUrl, DEFAULT_BRAND_LOGO_URL),
            heroImageUrl: sanitizeImageRef(d.heroImageUrl, DEFAULT_HERO_IMAGE_URL),
          });
        } else {
          setDbHomeSettings(null);
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'siteSettings/home')
    );

    const unsubContactSettings = onSnapshot(
      doc(db, 'siteContactSettings', 'official'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setDbContactSettings({
            whatsappDisplay: clampStr(
              String(d.whatsappDisplay || ''),
              40,
              DEFAULT_SITE_CONTACT_SETTINGS.whatsappDisplay
            ),
            whatsappUrl: normalizeWhatsAppUrl(
              String(d.whatsappUrl || ''),
              DEFAULT_SITE_CONTACT_SETTINGS.whatsappUrl
            ),
            email: sanitizeEmailAddress(
              String(d.email || ''),
              DEFAULT_SITE_CONTACT_SETTINGS.email
            ),
            tiktokHandle: clampStr(
              String(d.tiktokHandle || ''),
              80,
              DEFAULT_SITE_CONTACT_SETTINGS.tiktokHandle
            ),
            tiktokUrl: normalizeTikTokUrl(
              String(d.tiktokUrl || ''),
              DEFAULT_SITE_CONTACT_SETTINGS.tiktokUrl
            ),
          });
        } else {
          setDbContactSettings(null);
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'siteContactSettings/official')
    );

    const unsubDivisions = onSnapshot(
      collection(db, 'divisions'),
      (snap) => {
        const list: Division[] = snap.docs.map((item) => {
          const d = item.data();
          return {
            id: item.id as DivisionId,
            slug: d.slug,
            name: d.name,
            shortLabel: {id: d.shortLabelId, en: d.shortLabelEn},
            icon: d.icon,
            description: {id: d.descriptionId, en: d.descriptionEn},
            extendedOverview: {id: d.extendedOverviewId, en: d.extendedOverviewEn},
            methodology: {id: d.methodologyId, en: d.methodologyEn},
            focusAreas: {id: d.focusAreasId || [], en: d.focusAreasEn || []},
            sortOrder: d.sortOrder ?? 0,
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setDbDivisions(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'divisions')
    );

    const unsubServices = onSnapshot(
      collection(db, 'services'),
      (snap) => {
        const list: ServiceItem[] = snap.docs.map((item) => {
          const d = item.data();
          return {
            id: item.id,
            number: d.number,
            divisionId: d.divisionId,
            icon: d.icon,
            name: {id: d.nameId, en: d.nameEn},
            shortDescription: {id: d.shortDescriptionId, en: d.shortDescriptionEn},
            scopeDetails: {id: d.scopeDetailsId || [], en: d.scopeDetailsEn || []},
            featured: Boolean(d.featured),
            sortOrder: d.sortOrder ?? 0,
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setDbServices(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'services')
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list: ProductItem[] = snap.docs.map((item) => {
          const d = item.data();
          const legacyFallbackExtras =
            d.galleryImages === undefined
              ? SEED_PRODUCTS.find((p) => p.id === item.id || p.slug === d.slug)?.galleryImages
              : d.galleryImages;
          return {
            id: item.id,
            slug: d.slug,
            isDemo: Boolean(d.isDemo),
            featured: Boolean(d.featured),
            sortOrder: d.sortOrder ?? 0,
            name: d.name,
            category: d.category,
            categoryLabel: {id: d.categoryLabelId, en: d.categoryLabelEn},
            status: {id: d.statusId, en: d.statusEn},
            image: d.image,
            galleryImages: sanitizeImageRefList(legacyFallbackExtras, MAX_PRODUCT_GALLERY_IMAGES),
            imageAlt: {id: d.imageAltId, en: d.imageAltEn},
            shortDescription: {id: d.shortDescriptionId, en: d.shortDescriptionEn},
            fullDescription: {id: d.fullDescriptionId, en: d.fullDescriptionEn},
            capabilities: {id: d.capabilitiesId || [], en: d.capabilitiesEn || []},
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setDbProducts(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'products')
    );

    const unsubProjects = onSnapshot(
      collection(db, 'projects'),
      (snap) => {
        const list: ProjectItem[] = snap.docs.map((item) => {
          const d = item.data();
          return {
            id: item.id,
            slug: d.slug,
            isDemo: Boolean(d.isDemo),
            featured: Boolean(d.featured),
            sortOrder: d.sortOrder ?? 0,
            title: {id: d.titleId, en: d.titleEn},
            category: d.category,
            categoryLabel: {id: d.categoryLabelId, en: d.categoryLabelEn},
            divisionId: d.divisionId,
            year: d.year,
            status: {id: d.statusId, en: d.statusEn},
            image: d.image,
            imageAlt: {id: d.imageAltId, en: d.imageAltEn},
            shortDescription: {id: d.shortDescriptionId, en: d.shortDescriptionEn},
            overview: {id: d.overviewId, en: d.overviewEn},
            architectureNotes: {id: d.architectureNotesId, en: d.architectureNotesEn},
            technologies: d.technologies || [],
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setDbProjects(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'projects')
    );

    const unsubArticles = onSnapshot(
      collection(db, 'articles'),
      (snap) => {
        const list: ArticleItem[] = snap.docs.map((item) => {
          const d = item.data();
          return {
            id: item.id,
            slug: d.slug,
            isDemo: Boolean(d.isDemo),
            featured: Boolean(d.featured),
            sortOrder: d.sortOrder ?? 0,
            title: {id: d.titleId, en: d.titleEn},
            excerpt: {id: d.excerptId, en: d.excerptEn},
            category: d.category,
            categoryLabel: {id: d.categoryLabelId, en: d.categoryLabelEn},
            publishedAt: d.publishedAt,
            publishedLabel: {id: d.publishedLabelId, en: d.publishedLabelEn},
            readingMinutes: d.readingMinutes ?? 3,
            image: d.image,
            imageAlt: {id: d.imageAltId, en: d.imageAltEn},
            author: d.author,
            sections: parseArticleSections(
              d.sectionHeadingId || '',
              d.sectionBodyId || '',
              d.sectionHeadingEn || '',
              d.sectionBodyEn || ''
            ),
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setDbArticles(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'articles')
    );

    const unsubArticleCategories = onSnapshot(
      collection(db, 'articleCategories'),
      (snap) => {
        const list: ArticleCategoryItem[] = snap.docs.map((item) => {
          const d = item.data();
          const fallbackOrder = item.id === 'all' ? 0 : 1;
          return {
            id: item.id,
            key: String(d.key || item.id),
            label: {
              id: String(d.labelId || d.key || item.id),
              en: String(d.labelEn || d.labelId || d.key || item.id),
            },
            sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : fallbackOrder,
          };
        });
        list.sort((a, b) => {
          if (a.id === 'all' || a.key === 'All') {
            return -1;
          }
          if (b.id === 'all' || b.key === 'All') {
            return 1;
          }
          const orderDiff = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
          if (orderDiff !== 0) {
            return orderDiff;
          }
          return a.label.id.localeCompare(b.label.id);
        });
        setDbArticleCategories(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'articleCategories')
    );

    const unsubFounderAchievements = onSnapshot(
      collection(db, 'founderAchievements'),
      (snap) => {
        const list: FounderAchievementItem[] = snap.docs.map((item) => {
          const d = item.data();
          return {
            id: item.id,
            title: {id: String(d.titleId || ''), en: String(d.titleEn || '')},
            organizer: {id: String(d.organizerId || ''), en: String(d.organizerEn || '')},
            category: {id: String(d.categoryId || ''), en: String(d.categoryEn || '')},
            year: String(d.year || '2026'),
            description: {id: String(d.descriptionId || ''), en: String(d.descriptionEn || '')},
            sortOrder: d.sortOrder ?? 0,
          };
        });
        list.sort((a, b) => {
          const orderDiff = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
          if (orderDiff !== 0) {
            return orderDiff;
          }
          return b.year.localeCompare(a.year);
        });
        setDbFounderAchievements(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'founderAchievements')
    );

    const unsubGallery = onSnapshot(
      collection(db, 'gallery'),
      (snap) => {
        const list: GalleryItem[] = snap.docs.map((item) => {
          const d = item.data();
          const category =
            typeof d.category === 'string' && d.category in GALLERY_CATEGORY_MAP
              ? (d.category as GalleryCategory)
              : 'Activities & Team';
          const mappedLabel = GALLERY_CATEGORY_MAP[category];
          return {
            id: item.id,
            title: {id: String(d.titleId || ''), en: String(d.titleEn || '')},
            caption: {id: String(d.captionId || ''), en: String(d.captionEn || '')},
            category,
            categoryLabel: {
              id: String(d.categoryLabelId || mappedLabel.id),
              en: String(d.categoryLabelEn || mappedLabel.en),
            },
            capturedDate: String(d.capturedDate || '2026'),
            location: String(d.location || 'DILUX GROUP Studio'),
            image: sanitizeImageRef(
              String(d.image || ''),
              '/src/assets/images/gallery_software_studio_1796540416441.jpg'
            ),
            imageAlt: {
              id: String(d.imageAltId || d.titleId || 'Foto DILUX GROUP'),
              en: String(d.imageAltEn || d.titleEn || 'DILUX GROUP photo'),
            },
            featured: Boolean(d.featured),
            sortOrder: d.sortOrder ?? 0,
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setDbGalleryItems(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'gallery')
    );

    return () => {
      unsubHome();
      unsubContactSettings();
      unsubDivisions();
      unsubServices();
      unsubProducts();
      unsubProjects();
      unsubArticles();
      unsubArticleCategories();
      unsubFounderAchievements();
      unsubGallery();
    };
  }, [authReady]);

  // Admin-only collection listeners (only attached when authenticated as Admin)
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAdmins([]);
      setContactMessages([]);
      setProductOrders([]);
      return;
    }

    const unsubAdmins = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        setAdmins(
          snap.docs.map((item) => {
            const d = item.data();
            return {
              uid: d.uid,
              email: d.email,
              label: d.label,
              createdBy: d.createdBy,
            };
          })
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'admins')
    );

    const unsubMessages = onSnapshot(
      collection(db, 'contactMessages'),
      (snap) => {
        const list: ContactMessageItem[] = snap.docs.map((item) => {
          const d = item.data();
          const createdTs = d.createdAt as {toMillis?: () => number} | undefined;
          const updatedTs = d.updatedAt as {toMillis?: () => number} | undefined;
          return {
            id: item.id,
            fullName: d.fullName || '',
            email: d.email || '',
            subject: d.subject || '',
            message: d.message || '',
            language: d.language === 'en' ? 'en' : 'id',
            sourcePath: d.sourcePath || '/contact',
            status: d.status || 'new',
            createdAtMillis: createdTs?.toMillis ? createdTs.toMillis() : 0,
            updatedAtMillis: updatedTs?.toMillis ? updatedTs.toMillis() : 0,
          };
        });
        list.sort((a, b) => b.createdAtMillis - a.createdAtMillis);
        setContactMessages(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'contactMessages')
    );

    const unsubOrders = onSnapshot(
      collection(db, 'productOrders'),
      (snap) => {
        const list: ProductOrderItem[] = snap.docs.map((item) => {
          const d = item.data();
          const createdTs = d.createdAt as {toMillis?: () => number} | undefined;
          const updatedTs = d.updatedAt as {toMillis?: () => number} | undefined;
          return {
            id: item.id,
            productId: String(d.productId || ''),
            productSlug: String(d.productSlug || ''),
            productName: String(d.productName || ''),
            customerName: String(d.customerName || ''),
            customerEmail: String(d.customerEmail || ''),
            customerWhatsapp: String(d.customerWhatsapp || ''),
            quantity: typeof d.quantity === 'number' ? d.quantity : 1,
            notes: String(d.notes || ''),
            language: d.language === 'en' ? 'en' : 'id',
            status: (d.status as ProductOrderStatus) || 'new',
            createdAtMillis: createdTs?.toMillis ? createdTs.toMillis() : 0,
            updatedAtMillis: updatedTs?.toMillis ? updatedTs.toMillis() : 0,
          };
        });
        list.sort((a, b) => b.createdAtMillis - a.createdAtMillis);
        setProductOrders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'productOrders')
    );

    return () => {
      unsubAdmins();
      unsubMessages();
      unsubOrders();
    };
  }, [authReady, user, isAdmin]);

  const signInWithGoogle = async () => {
    setRedirectAuthErrorCode(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({prompt: 'select_account'});
    await signInWithPopup(auth, provider);
  };

  const signInWithGoogleRedirect = async () => {
    setRedirectAuthErrorCode(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({prompt: 'select_account'});
    await signInWithRedirect(auth, provider);
  };

  const clearRedirectAuthError = () => {
    setRedirectAuthErrorCode(null);
  };

  const signOutAdmin = async () => {
    await signOut(auth);
  };

  const requireAdminUid = (): string => {
    if (!auth.currentUser || !isAdmin) {
      throw new Error('Admin authentication required.');
    }
    return auth.currentUser.uid;
  };

  const seedInitialDataToFirestore = async () => {
    const uid = requireAdminUid();
    const batch = writeBatch(db);
    const now = serverTimestamp();

    if (!dbHomeSettings) {
      batch.set(
        doc(db, 'siteSettings', 'home'),
        serializeSiteHomePayload(DEFAULT_HOME_SETTINGS, uid, {createdAt: now, updatedAt: now})
      );
    }

    if (!dbContactSettings) {
      batch.set(
        doc(db, 'siteContactSettings', 'official'),
        serializeSiteContactPayload(DEFAULT_SITE_CONTACT_SETTINGS, uid, {
          createdAt: now,
          updatedAt: now,
        })
      );
    }

    if (dbDivisions.length === 0) {
      SEED_DIVISIONS.forEach((div, idx) => {
        batch.set(
          doc(db, 'divisions', div.id),
          serializeDivisionPayload({...div, sortOrder: idx}, uid, {createdAt: now, updatedAt: now})
        );
      });
    }

    if (dbServices.length === 0) {
      SEED_SERVICES.forEach((svc, idx) => {
        batch.set(
          doc(db, 'services', svc.id),
          serializeServicePayload(
            {...svc, featured: idx < 4, sortOrder: idx},
            uid,
            {createdAt: now, updatedAt: now}
          )
        );
      });
    }

    if (dbProducts.length === 0) {
      SEED_PRODUCTS.forEach((prod, idx) => {
        batch.set(
          doc(db, 'products', prod.id),
          serializeProductPayload(
            {...prod, featured: idx < 2, sortOrder: idx},
            uid,
            {createdAt: now, updatedAt: now}
          )
        );
      });
    }

    if (dbProjects.length === 0) {
      SEED_PROJECTS.forEach((proj, idx) => {
        batch.set(
          doc(db, 'projects', proj.id),
          serializeProjectPayload(
            {...proj, featured: idx < 3, sortOrder: idx},
            uid,
            {createdAt: now, updatedAt: now}
          )
        );
      });
    }

    if (dbArticles.length === 0) {
      SEED_ARTICLES.forEach((art, idx) => {
        batch.set(
          doc(db, 'articles', art.id),
          serializeArticlePayload(
            {...art, featured: idx < 3, sortOrder: idx},
            uid,
            {createdAt: now, updatedAt: now}
          )
        );
      });
    }

    if (dbArticleCategories.length === 0) {
      DEFAULT_ARTICLE_CATEGORIES.forEach((cat) => {
        batch.set(
          doc(db, 'articleCategories', cat.id),
          serializeArticleCategoryPayload(cat, uid, {createdAt: now, updatedAt: now})
        );
      });
    }

    if (dbGalleryItems.length === 0) {
      SEED_GALLERY_ITEMS.forEach((item, idx) => {
        batch.set(
          doc(db, 'gallery', item.id),
          serializeGalleryPayload(
            {...item, featured: item.featured ?? idx < 4, sortOrder: item.sortOrder ?? idx},
            uid,
            {createdAt: now, updatedAt: now}
          )
        );
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
    }
  };

  const saveHomeSettings = async (settings: SiteHomeSettings) => {
    const uid = requireAdminUid();
    const docRef = doc(db, 'siteSettings', 'home');
    try {
      const existingSnap = await getDoc(docRef);
      const timestamps = existingSnap.exists()
        ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
        : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeSiteHomePayload(settings, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/home');
    }
  };

  const saveContactSettings = async (settings: SiteContactSettings) => {
    const uid = requireAdminUid();
    const docRef = doc(db, 'siteContactSettings', 'official');
    try {
      const existingSnap = await getDoc(docRef);
      const timestamps = existingSnap.exists()
        ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
        : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeSiteContactPayload(settings, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteContactSettings/official');
    }
  };

  const saveDivision = async (division: Division, isNew = false) => {
    const uid = requireAdminUid();
    const id = sanitizeSlug(division.id, 'division');
    const docRef = doc(db, 'divisions', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeDivisionPayload(division, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `divisions/${id}`);
    }
  };

  const saveService = async (service: ServiceItem, isNew = false) => {
    const uid = requireAdminUid();
    const id = sanitizeSlug(service.id, `service-${Date.now()}`);
    const docRef = doc(db, 'services', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeServicePayload(service, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `services/${id}`);
    }
  };

  const deleteService = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'services', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
    }
  };

  const saveProduct = async (product: ProductItem, isNew = false) => {
    const uid = requireAdminUid();
    const id = sanitizeSlug(product.id || product.slug, `product-${Date.now()}`);
    const docRef = doc(db, 'products', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeProductPayload({...product, slug: product.slug || id}, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
    }
  };

  const deleteProduct = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const saveProject = async (project: ProjectItem, isNew = false) => {
    const uid = requireAdminUid();
    const id = sanitizeSlug(project.id || project.slug, `project-${Date.now()}`);
    const docRef = doc(db, 'projects', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeProjectPayload({...project, slug: project.slug || id}, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `projects/${id}`);
    }
  };

  const deleteProject = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
    }
  };

  const saveArticle = async (article: ArticleItem, isNew = false) => {
    const uid = requireAdminUid();
    const id = sanitizeSlug(article.id || article.slug, `article-${Date.now()}`);
    const docRef = doc(db, 'articles', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeArticlePayload({...article, slug: article.slug || id}, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `articles/${id}`);
    }
  };

  const deleteArticle = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'articles', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `articles/${id}`);
    }
  };

  const saveArticleCategory = async (item: ArticleCategoryItem, isNew = false) => {
    const uid = requireAdminUid();
    const isAll = item.id === 'all' || item.key === 'All';
    const rawBase = item.id || item.label.id || item.label.en || item.key;
    const baseId = isAll ? 'all' : sanitizeSlug(rawBase, `kategori-${Date.now()}`);
    const existingList =
      dbArticleCategories.length > 0 ? dbArticleCategories : DEFAULT_ARTICLE_CATEGORIES;
    const existingIds = new Set(existingList.map((cat) => cat.id));
    const existingKeys = new Set(existingList.map((cat) => cat.key));
    const hasCollision =
      isNew && !isAll && (existingIds.has(baseId) || existingKeys.has(item.key || baseId));
    const id = hasCollision
      ? `${baseId}-${Date.now().toString().slice(-4)}`.slice(0, 100)
      : baseId;
    const normalizedItem: ArticleCategoryItem = {
      ...item,
      id,
      key: isAll
        ? 'All'
        : hasCollision
          ? id
          : item.key && item.key !== 'All'
            ? item.key
            : id,
    };

    if (dbArticleCategories.length === 0) {
      const batch = writeBatch(db);
      const now = serverTimestamp();
      let replacedDefault = false;
      DEFAULT_ARTICLE_CATEGORIES.forEach((cat) => {
        const entry = cat.id === id ? normalizedItem : cat;
        if (cat.id === id) {
          replacedDefault = true;
        }
        batch.set(
          doc(db, 'articleCategories', entry.id),
          serializeArticleCategoryPayload(entry, uid, {createdAt: now, updatedAt: now})
        );
      });
      if (!replacedDefault) {
        batch.set(
          doc(db, 'articleCategories', id),
          serializeArticleCategoryPayload(normalizedItem, uid, {createdAt: now, updatedAt: now})
        );
      }
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `articleCategories/${id}`);
      }
      return;
    }

    const docRef = doc(db, 'articleCategories', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeArticleCategoryPayload(normalizedItem, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `articleCategories/${id}`);
    }
  };

  const deleteArticleCategory = async (id: string) => {
    const uid = requireAdminUid();
    if (id === 'all') {
      throw new Error('Kategori utama "Semua" tidak dapat dihapus.');
    }
    if (dbArticleCategories.length === 0) {
      const batch = writeBatch(db);
      const now = serverTimestamp();
      DEFAULT_ARTICLE_CATEGORIES.filter((cat) => cat.id !== id).forEach((cat) => {
        batch.set(
          doc(db, 'articleCategories', cat.id),
          serializeArticleCategoryPayload(cat, uid, {createdAt: now, updatedAt: now})
        );
      });
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `articleCategories/${id}`);
      }
      return;
    }
    try {
      await deleteDoc(doc(db, 'articleCategories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `articleCategories/${id}`);
    }
  };

  const resetArticleCategoriesToDefault = async () => {
    const uid = requireAdminUid();
    try {
      const existingSnaps = await Promise.all(
        DEFAULT_ARTICLE_CATEGORIES.map((cat) => getDoc(doc(db, 'articleCategories', cat.id)))
      );
      const batch = writeBatch(db);
      const now = serverTimestamp();
      const defaultIds = new Set(DEFAULT_ARTICLE_CATEGORIES.map((cat) => cat.id));

      dbArticleCategories.forEach((cat) => {
        if (!defaultIds.has(cat.id) && cat.id !== 'all') {
          batch.delete(doc(db, 'articleCategories', cat.id));
        }
      });

      DEFAULT_ARTICLE_CATEGORIES.forEach((cat, idx) => {
        const existingSnap = existingSnaps[idx];
        const timestamps = existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: now}
          : {createdAt: now, updatedAt: now};
        batch.set(
          doc(db, 'articleCategories', cat.id),
          serializeArticleCategoryPayload(cat, uid, timestamps)
        );
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'articleCategories/reset');
    }
  };

  const saveFounderAchievement = async (item: FounderAchievementItem, isNew = false) => {
    const uid = requireAdminUid();
    const id = sanitizeSlug(
      item.id || item.title.id || item.title.en,
      `prestasi-${Date.now()}`
    );
    const docRef = doc(db, 'founderAchievements', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeFounderAchievementPayload(item, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `founderAchievements/${id}`);
    }
  };

  const deleteFounderAchievement = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'founderAchievements', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `founderAchievements/${id}`);
    }
  };

  const saveGalleryItem = async (item: GalleryItem, isNew = false) => {
    const uid = requireAdminUid();
    const id = sanitizeSlug(item.id || item.title.id || item.title.en, `galeri-${Date.now()}`);
    const docRef = doc(db, 'gallery', id);
    try {
      const existingSnap = isNew ? null : await getDoc(docRef);
      const timestamps =
        existingSnap && existingSnap.exists()
          ? {createdAt: existingSnap.data().createdAt, updatedAt: serverTimestamp()}
          : {createdAt: serverTimestamp(), updatedAt: serverTimestamp()};
      await setDoc(docRef, serializeGalleryPayload({...item, id}, uid, timestamps));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `gallery/${id}`);
    }
  };

  const deleteGalleryItem = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'gallery', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
    }
  };

  const addAdminUser = async (targetUid: string, email: string, label: string) => {
    const uid = requireAdminUid();
    const cleanUid = targetUid.trim();
    if (!cleanUid || cleanUid.length > 128 || !ID_PATTERN.test(cleanUid)) {
      throw new Error('UID tidak valid.');
    }
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: clampStr(email, 200),
        label: clampStr(label, 120, 'Admin'),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
    }
  };

  const removeAdminUser = async (targetUid: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'admins', targetUid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${targetUid}`);
    }
  };

  const submitContactMessage = async (
    values: ContactFormValues,
    language: Language,
    sourcePath = '/contact'
  ): Promise<string> => {
    const id = generateContactMessageId();
    const now = serverTimestamp();
    const payload = serializeContactMessagePayload(values, language, sourcePath, 'new', {
      createdAt: now,
      updatedAt: now,
    });
    try {
      await setDoc(doc(db, 'contactMessages', id), payload);
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
    }
  };

  const updateContactMessageStatus = async (id: string, status: ContactMessageStatus) => {
    requireAdminUid();
    try {
      await updateDoc(doc(db, 'contactMessages', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${id}`);
    }
  };

  const deleteContactMessage = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `contactMessages/${id}`);
    }
  };

  const submitProductOrder = async (
    product: Pick<ProductItem, 'id' | 'slug' | 'name'>,
    values: ProductOrderFormValues,
    language: Language
  ): Promise<string> => {
    const id = generateProductOrderId();
    const now = serverTimestamp();
    const payload = serializeProductOrderPayload(product, values, language, 'new', {
      createdAt: now,
      updatedAt: now,
    });
    try {
      await setDoc(doc(db, 'productOrders', id), payload);
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `productOrders/${id}`);
    }
  };

  const updateProductOrderStatus = async (id: string, status: ProductOrderStatus) => {
    requireAdminUid();
    try {
      await updateDoc(doc(db, 'productOrders', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `productOrders/${id}`);
    }
  };

  const deleteProductOrder = async (id: string) => {
    requireAdminUid();
    try {
      await deleteDoc(doc(db, 'productOrders', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `productOrders/${id}`);
    }
  };

  const effectiveDivisions = dbDivisions.length > 0 ? dbDivisions : SEED_DIVISIONS;
  const effectiveServices =
    dbServices.length > 0
      ? dbServices
      : SEED_SERVICES.map((s, i) => ({...s, featured: i < 4, sortOrder: i}));
  const effectiveProducts =
    dbProducts.length > 0
      ? dbProducts
      : SEED_PRODUCTS.map((p, i) => ({...p, featured: i < 2, sortOrder: i}));
  const effectiveProjects =
    dbProjects.length > 0
      ? dbProjects
      : SEED_PROJECTS.map((p, i) => ({...p, featured: i < 3, sortOrder: i}));
  const effectiveArticles =
    dbArticles.length > 0
      ? dbArticles
      : SEED_ARTICLES.map((a, i) => ({...a, featured: i < 3, sortOrder: i}));
  const effectiveGallery =
    dbGalleryItems.length > 0
      ? dbGalleryItems
      : SEED_GALLERY_ITEMS.map((g, i) => ({...g, sortOrder: g.sortOrder ?? i}));

  const effectiveArticleCategories = useMemo<ArticleCategoryItem[]>(() => {
    if (dbArticleCategories.length === 0) {
      return DEFAULT_ARTICLE_CATEGORIES;
    }
    const hasAll = dbArticleCategories.some((c) => c.id === 'all' || c.key === 'All');
    const combined = hasAll
      ? [...dbArticleCategories]
      : [DEFAULT_ARTICLE_CATEGORIES[0], ...dbArticleCategories];
    combined.sort((a, b) => {
      if (a.id === 'all' || a.key === 'All') {
        return -1;
      }
      if (b.id === 'all' || b.key === 'All') {
        return 1;
      }
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });
    return combined;
  }, [dbArticleCategories]);

  const value = useMemo<FirebaseContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      adminCheckReady,
      redirectAuthErrorCode,
      clearRedirectAuthError,
      signInWithGoogle,
      signInWithGoogleRedirect,
      signOutAdmin,
      homeSettings: dbHomeSettings ?? DEFAULT_HOME_SETTINGS,
      hasFirestoreHomeSettings: Boolean(dbHomeSettings),
      contactSettings: dbContactSettings ?? DEFAULT_SITE_CONTACT_SETTINGS,
      hasFirestoreContactSettings: Boolean(dbContactSettings),
      divisions: effectiveDivisions,
      services: effectiveServices,
      products: effectiveProducts,
      projects: effectiveProjects,
      articles: effectiveArticles,
      articleCategories: effectiveArticleCategories,
      founderAchievements: dbFounderAchievements,
      gallery: effectiveGallery,
      admins,
      contactMessages,
      productOrders,
      firestoreSyncedCounts: {
        siteSettings: dbHomeSettings ? 1 : 0,
        siteContactSettings: dbContactSettings ? 1 : 0,
        divisions: dbDivisions.length,
        services: dbServices.length,
        products: dbProducts.length,
        projects: dbProjects.length,
        articles: dbArticles.length,
        articleCategories: dbArticleCategories.length,
        founderAchievements: dbFounderAchievements.length,
        gallery: dbGalleryItems.length,
      },
      seedInitialDataToFirestore,
      saveHomeSettings,
      saveContactSettings,
      saveDivision,
      saveService,
      deleteService,
      saveProduct,
      deleteProduct,
      saveProject,
      deleteProject,
      saveArticle,
      deleteArticle,
      saveArticleCategory,
      deleteArticleCategory,
      resetArticleCategoriesToDefault,
      saveFounderAchievement,
      deleteFounderAchievement,
      saveGalleryItem,
      deleteGalleryItem,
      addAdminUser,
      removeAdminUser,
      submitContactMessage,
      updateContactMessageStatus,
      deleteContactMessage,
      submitProductOrder,
      updateProductOrderStatus,
      deleteProductOrder,
    }),
    [
      user,
      authReady,
      isAdmin,
      adminCheckReady,
      redirectAuthErrorCode,
      dbHomeSettings,
      dbContactSettings,
      effectiveDivisions,
      effectiveServices,
      effectiveProducts,
      effectiveProjects,
      effectiveArticles,
      effectiveArticleCategories,
      dbFounderAchievements,
      effectiveGallery,
      admins,
      contactMessages,
      productOrders,
      dbDivisions.length,
      dbServices.length,
      dbProducts.length,
      dbProjects.length,
      dbArticles.length,
      dbArticleCategories.length,
      dbGalleryItems.length,
    ]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
