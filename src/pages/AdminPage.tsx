import {
  Award,
  Camera,
  Check,
  Copy,
  Database,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Newspaper,
  Package,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import firebaseConfig from '../../firebase-applet-config.json';
import {ImagePickerField} from '../components/ImagePickerField';
import {PageHead} from '../components/PageHead';
import {SafeImage} from '../components/SafeImage';
import {BOOTSTRAPPED_ADMIN_EMAIL, useFirebase} from '../context/FirebaseContext';
import {useLanguage} from '../context/LanguageContext';
import type {
  ArticleCategoryItem,
  ArticleItem,
  ContactMessageStatus,
  Division,
  DivisionIconName,
  FounderAchievementItem,
  GalleryCategory,
  GalleryItem,
  ProductCategory,
  ProductItem,
  ProductOrderStatus,
  ProjectCategory,
  ProjectItem,
  ServiceIconName,
  ServiceItem,
} from '../types';
import {
  type ArticleCategoryValidationErrors,
  DEFAULT_SITE_CONTACT_SETTINGS,
  type FounderAchievementValidationErrors,
  GALLERY_CATEGORY_MAP,
  type GalleryValidationErrors,
  type SiteContactSettings,
  type SiteContactValidationErrors,
  type SiteHomeSettings,
  buildMailtoUrl,
  getSelectableArticleCategories,
  normalizeTikTokUrl,
  normalizeWhatsAppUrl,
  resolveArticleCategoryLabel,
  sanitizeSlug,
  validateArticleCategory,
  validateFounderAchievement,
  validateGalleryItem,
  validateSiteContactSettings,
} from '../utils/cmsPayloads';
import {
  DEFAULT_BRAND_LOGO_URL,
  DEFAULT_HERO_IMAGE_URL,
  MAX_PRODUCT_GALLERY_IMAGES,
  PRESET_IMAGE_ASSETS,
  getProductAllImages,
} from '../utils/imageMedia';
import {buildDirectWhatsAppChatUrl} from '../utils/validation';

type AdminTab =
  | 'home'
  | 'contact'
  | 'founder'
  | 'media'
  | 'projects'
  | 'products'
  | 'orders'
  | 'gallery'
  | 'insights'
  | 'divisions'
  | 'messages'
  | 'admins';

const PROJECT_CATEGORY_MAP: Record<ProjectCategory, {id: string; en: string}> = {
  Website: {id: 'Website', en: 'Website'},
  Software: {id: 'Perangkat Lunak', en: 'Software'},
  Networking: {id: 'Jaringan', en: 'Networking'},
  'Creative Design': {id: 'Desain Kreatif', en: 'Creative Design'},
  'Digital Innovation': {id: 'Inovasi Digital', en: 'Digital Innovation'},
};

const PRODUCT_CATEGORY_MAP: Record<ProductCategory, {id: string; en: string}> = {
  Software: {id: 'Perangkat Lunak', en: 'Software'},
  'Web Applications': {id: 'Aplikasi Web', en: 'Web Applications'},
  'Digital Tools': {id: 'Perangkat Digital', en: 'Digital Tools'},
  'Technology Products': {id: 'Produk Teknologi', en: 'Technology Products'},
};

const SERVICE_ICONS: ServiceIconName[] = [
  'Globe',
  'AppWindow',
  'Terminal',
  'Network',
  'Router',
  'Headphones',
  'Cpu',
  'Layout',
  'PenTool',
  'Sparkles',
];

const DIVISION_ICONS: DivisionIconName[] = ['Code2', 'Server', 'Palette', 'Compass'];

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function createEmptyProject(): ProjectItem {
  const ts = Date.now().toString().slice(-4);
  return {
    id: `proyek-baru-${ts}`,
    slug: `proyek-baru-${ts}`,
    isDemo: false,
    featured: true,
    sortOrder: 0,
    title: {id: '', en: ''},
    category: 'Website',
    categoryLabel: {id: 'Website', en: 'Website'},
    divisionId: 'dilux-development',
    year: '2026',
    status: {id: 'Aktif', en: 'Active'},
    image: PRESET_IMAGE_ASSETS[2].value,
    imageAlt: {id: 'Pratinjau proyek DILUX GROUP', en: 'DILUX GROUP project preview'},
    shortDescription: {id: '', en: ''},
    overview: {id: '', en: ''},
    architectureNotes: {id: '', en: ''},
    technologies: ['TypeScript', 'React'],
  };
}

function createEmptyProduct(): ProductItem {
  const ts = Date.now().toString().slice(-4);
  return {
    id: `produk-baru-${ts}`,
    slug: `produk-baru-${ts}`,
    isDemo: false,
    featured: true,
    sortOrder: 0,
    name: '',
    category: 'Web Applications',
    categoryLabel: {id: 'Aplikasi Web', en: 'Web Applications'},
    status: {id: 'Rilis Aktif', en: 'Active Release'},
    image: PRESET_IMAGE_ASSETS[2].value,
    galleryImages: [],
    imageAlt: {id: 'Pratinjau produk digital DILUX GROUP', en: 'DILUX GROUP digital product preview'},
    shortDescription: {id: '', en: ''},
    fullDescription: {id: '', en: ''},
    capabilities: {id: [''], en: ['']},
  };
}

function createEmptyArticle(selectableCategories: ArticleCategoryItem[] = []): ArticleItem {
  const ts = Date.now().toString().slice(-4);
  const firstCategory = selectableCategories[0] ?? {
    id: 'technology',
    key: 'Technology',
    label: {id: 'Teknologi', en: 'Technology'},
    sortOrder: 1,
  };
  return {
    id: `artikel-baru-${ts}`,
    slug: `artikel-baru-${ts}`,
    isDemo: false,
    featured: true,
    sortOrder: 0,
    title: {id: '', en: ''},
    excerpt: {id: '', en: ''},
    category: firstCategory.key,
    categoryLabel: {...firstCategory.label},
    publishedAt: new Date().toISOString().slice(0, 10),
    publishedLabel: {id: 'November 2026', en: 'November 2026'},
    readingMinutes: 4,
    image: PRESET_IMAGE_ASSETS[5].value,
    imageAlt: {id: 'Ilustrasi artikel DILUX GROUP', en: 'DILUX GROUP article illustration'},
    author: 'DILUX EDITORIAL',
    sections: [
      {
        heading: {id: 'Ringkasan Utama', en: 'Core Overview'},
        body: {id: '', en: ''},
      },
    ],
  };
}

function createEmptyArticleCategory(nextOrder = 1): ArticleCategoryItem {
  const ts = Date.now().toString().slice(-4);
  return {
    id: `kategori-${ts}`,
    key: '',
    label: {id: '', en: ''},
    sortOrder: Math.max(1, nextOrder),
  };
}

function createEmptyService(): ServiceItem {
  const ts = Date.now().toString().slice(-3);
  return {
    id: `layanan-${ts}`,
    number: '11',
    divisionId: 'dilux-development',
    icon: 'Globe',
    name: {id: '', en: ''},
    shortDescription: {id: '', en: ''},
    scopeDetails: {id: [''], en: ['']},
    featured: false,
    sortOrder: 10,
  };
}

function createEmptyAchievement(nextOrder = 0): FounderAchievementItem {
  const ts = Date.now().toString().slice(-4);
  return {
    id: `prestasi-${ts}`,
    title: {id: '', en: ''},
    organizer: {id: '', en: ''},
    category: {id: 'Kompetisi & Penghargaan', en: 'Competition & Award'},
    year: String(new Date().getFullYear()),
    description: {id: '', en: ''},
    sortOrder: nextOrder,
  };
}

function createEmptyGalleryItem(nextOrder = 0): GalleryItem {
  const ts = Date.now().toString().slice(-4);
  const category: GalleryCategory = 'Activities & Team';
  return {
    id: `galeri-${ts}`,
    title: {id: '', en: ''},
    caption: {id: '', en: ''},
    category,
    categoryLabel: {...GALLERY_CATEGORY_MAP[category]},
    capturedDate: new Date().toISOString().slice(0, 7),
    location: 'Studio DILUX · Banjar',
    image: PRESET_IMAGE_ASSETS[6].value,
    imageAlt: {id: 'Dokumentasi DILUX GROUP', en: 'DILUX GROUP visual documentation'},
    featured: true,
    sortOrder: nextOrder,
  };
}

const inputClass =
  'w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white/85 backdrop-blur-sm border border-slate-200/90 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB]';
const labelClass = 'block text-xs font-semibold text-[#0F172A] mb-1.5';

export function AdminPage() {
  const {language, t, localize} = useLanguage();
  const {
    user,
    authReady,
    isAdmin,
    adminCheckReady,
    redirectAuthErrorCode,
    clearRedirectAuthError,
    signInWithGoogle,
    signInWithGoogleRedirect,
    signOutAdmin,
    homeSettings,
    contactSettings,
    divisions,
    services,
    products,
    projects,
    articles,
    articleCategories,
    founderAchievements,
    gallery,
    admins,
    contactMessages,
    productOrders,
    firestoreSyncedCounts,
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
    updateContactMessageStatus,
    deleteContactMessage,
    updateProductOrderStatus,
    deleteProductOrder,
  } = useFirebase();

  const selectableArticleCategories = getSelectableArticleCategories(articleCategories);

  const [activeTab, setActiveTab] = useState<AdminTab>('home');
  const [messageStatusFilter, setMessageStatusFilter] = useState<'all' | ContactMessageStatus>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | ProductOrderStatus>('all');
  const [authError, setAuthError] = useState('');
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{type: 'success' | 'error'; text: string} | null>(
    null
  );
  const [busyAction, setBusyAction] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Home settings draft
  const [homeDraft, setHomeDraft] = useState<SiteHomeSettings>(homeSettings);
  useEffect(() => {
    setHomeDraft(homeSettings);
  }, [homeSettings]);

  // Contact & Email settings draft
  const [contactDraft, setContactDraft] = useState<SiteContactSettings>(contactSettings);
  const [contactErrors, setContactErrors] = useState<SiteContactValidationErrors>({});
  useEffect(() => {
    setContactDraft(contactSettings);
    setContactErrors({});
  }, [contactSettings]);

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [projectTechText, setProjectTechText] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [productCapIdText, setProductCapIdText] = useState('');
  const [productCapEnText, setProductCapEnText] = useState('');

  // Article editor state
  const [editingArticle, setEditingArticle] = useState<ArticleItem | null>(null);
  const [isNewArticle, setIsNewArticle] = useState(false);
  const [articleHeadingId, setArticleHeadingId] = useState('');
  const [articleHeadingEn, setArticleHeadingEn] = useState('');
  const [articleBodyId, setArticleBodyId] = useState('');
  const [articleBodyEn, setArticleBodyEn] = useState('');

  // Article category editor state
  const [editingArticleCategory, setEditingArticleCategory] = useState<ArticleCategoryItem | null>(
    null
  );
  const [isNewArticleCategory, setIsNewArticleCategory] = useState(false);
  const [articleCategoryErrors, setArticleCategoryErrors] =
    useState<ArticleCategoryValidationErrors>({});

  // Division & Service editor state
  const [editingDivision, setEditingDivision] = useState<Division | null>(null);
  const [divFocusIdText, setDivFocusIdText] = useState('');
  const [divFocusEnText, setDivFocusEnText] = useState('');

  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isNewService, setIsNewService] = useState(false);
  const [serviceScopeIdText, setServiceScopeIdText] = useState('');
  const [serviceScopeEnText, setServiceScopeEnText] = useState('');

  // Founder achievement editor state
  const [editingAchievement, setEditingAchievement] = useState<FounderAchievementItem | null>(null);
  const [isNewAchievement, setIsNewAchievement] = useState(false);
  const [achievementErrors, setAchievementErrors] =
    useState<FounderAchievementValidationErrors>({});

  // Gallery item editor state
  const [editingGalleryItem, setEditingGalleryItem] = useState<GalleryItem | null>(null);
  const [isNewGalleryItem, setIsNewGalleryItem] = useState(false);
  const [galleryErrors, setGalleryErrors] = useState<GalleryValidationErrors>({});

  // Admin management state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');

  // Quick image drafts for the Media & Images manager tab
  const [mediaDrafts, setMediaDrafts] = useState<Record<string, string>>({});
  const getMediaDraft = (key: string, currentValue: string) =>
    key in mediaDrafts ? mediaDrafts[key] : currentValue;
  const setMediaDraft = (key: string, nextValue: string) => {
    setMediaDrafts((prev) => ({...prev, [key]: nextValue}));
  };

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusMessage({type, text});
  };

  const hasUnseededCollections =
    firestoreSyncedCounts.siteSettings === 0 ||
    firestoreSyncedCounts.siteContactSettings === 0 ||
    firestoreSyncedCounts.divisions === 0 ||
    firestoreSyncedCounts.services === 0 ||
    firestoreSyncedCounts.products === 0 ||
    firestoreSyncedCounts.projects === 0 ||
    firestoreSyncedCounts.articles === 0 ||
    firestoreSyncedCounts.articleCategories === 0 ||
    firestoreSyncedCounts.gallery === 0;

  const isInIframe =
    typeof window !== 'undefined' &&
    (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

  const formatAuthError = (code: string): string => {
    switch (code) {
      case 'auth/popup-blocked':
        return t.admin.loginErrorPopupBlocked;
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return t.admin.loginErrorPopupClosed;
      case 'auth/unauthorized-domain':
        return `${t.admin.loginErrorUnauthorizedDomain} (${
          typeof window !== 'undefined' ? window.location.hostname : ''
        })`;
      case 'auth/network-request-failed':
        return t.admin.loginErrorNetwork;
      case 'auth/operation-not-allowed':
        return t.admin.loginErrorNotAllowed;
      default:
        return `${t.admin.loginError} (${code})`;
    }
  };

  const effectiveAuthError =
    authError || (redirectAuthErrorCode ? formatAuthError(redirectAuthErrorCode) : '');
  const effectiveAuthErrorCode = authErrorCode || redirectAuthErrorCode;
  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const officialAdminUrl =
    'https://ais-pre-ucdnkyf5hf4s56scm2hx4k-481567574201.asia-northeast1.run.app/admin';
  const firebaseAuthSettingsUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

  const handleCopyHostname = async () => {
    if (!currentHostname || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(currentHostname);
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthErrorCode(null);
    clearRedirectAuthError();
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as {code?: unknown}).code)
          : 'auth/unknown';
      if (code === 'auth/popup-blocked' && !isInIframe) {
        try {
          await signInWithGoogleRedirect();
          return;
        } catch (redirectErr: unknown) {
          const rCode =
            typeof redirectErr === 'object' && redirectErr !== null && 'code' in redirectErr
              ? String((redirectErr as {code?: unknown}).code)
              : code;
          setAuthErrorCode(rCode);
          setAuthError(formatAuthError(rCode));
        }
      } else {
        setAuthErrorCode(code);
        setAuthError(formatAuthError(code));
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleRedirectLogin = async () => {
    setAuthError('');
    setAuthErrorCode(null);
    clearRedirectAuthError();
    setAuthLoading(true);
    try {
      await signInWithGoogleRedirect();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as {code?: unknown}).code)
          : 'auth/redirect-failed';
      setAuthErrorCode(code);
      setAuthError(formatAuthError(code));
      setAuthLoading(false);
    }
  };

  const handleSeedData = async () => {
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await seedInitialDataToFirestore();
      notify('success', t.admin.seedSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveHomeSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await saveHomeSettings(homeDraft);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveContactSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSiteContactSettings(contactDraft, language);
    if (!validation.isValid) {
      setContactErrors(validation.errors);
      return;
    }
    setContactErrors({});
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await saveContactSettings({
        whatsappDisplay: contactDraft.whatsappDisplay.trim(),
        whatsappUrl: contactDraft.whatsappUrl.trim(),
        email: contactDraft.email.trim(),
        tiktokHandle: contactDraft.tiktokHandle.trim(),
        tiktokUrl: contactDraft.tiktokUrl.trim(),
      });
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditAchievement = (item: FounderAchievementItem, asNew = false) => {
    setEditingAchievement({
      id: item.id,
      title: {...item.title},
      organizer: {...item.organizer},
      category: {...item.category},
      year: item.year,
      description: {...item.description},
      sortOrder: item.sortOrder ?? 0,
    });
    setIsNewAchievement(asNew);
    setAchievementErrors({});
    setStatusMessage(null);
  };

  const handleSaveAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAchievement) {
      return;
    }
    const validation = validateFounderAchievement(editingAchievement, language);
    if (!validation.isValid) {
      setAchievementErrors(validation.errors);
      return;
    }
    setAchievementErrors({});
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const cleanId = sanitizeSlug(
        isNewAchievement
          ? editingAchievement.title.id || editingAchievement.title.en || editingAchievement.id
          : editingAchievement.id,
        `prestasi-${Date.now()}`
      );
      await saveFounderAchievement(
        {
          ...editingAchievement,
          id: isNewAchievement ? cleanId : editingAchievement.id,
        },
        isNewAchievement
      );
      setEditingAchievement(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditProject = (proj: ProjectItem, asNew = false) => {
    setEditingProject({...proj});
    setIsNewProject(asNew);
    setProjectTechText(proj.technologies.join(', '));
    setStatusMessage(null);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) {
      return;
    }
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const cleanSlug = sanitizeSlug(editingProject.slug || editingProject.title.en || 'project');
      const technologies = projectTechText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      await saveProject(
        {
          ...editingProject,
          id: isNewProject ? cleanSlug : editingProject.id,
          slug: cleanSlug,
          technologies: technologies.length > 0 ? technologies : ['TypeScript'],
        },
        isNewProject
      );
      setEditingProject(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditProduct = (prod: ProductItem, asNew = false) => {
    setEditingProduct({
      ...prod,
      galleryImages: [...(prod.galleryImages || [])],
    });
    setIsNewProduct(asNew);
    setProductCapIdText(prod.capabilities.id.join('\n'));
    setProductCapEnText(prod.capabilities.en.join('\n'));
    setStatusMessage(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) {
      return;
    }
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const cleanSlug = sanitizeSlug(editingProduct.slug || editingProduct.name || 'product');
      await saveProduct(
        {
          ...editingProduct,
          id: isNewProduct ? cleanSlug : editingProduct.id,
          slug: cleanSlug,
          galleryImages: (editingProduct.galleryImages || [])
            .map((img) => img.trim())
            .filter(Boolean)
            .slice(0, MAX_PRODUCT_GALLERY_IMAGES),
          capabilities: {
            id: splitLines(productCapIdText),
            en: splitLines(productCapEnText),
          },
        },
        isNewProduct
      );
      setEditingProduct(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditArticle = (art: ArticleItem, asNew = false) => {
    setEditingArticle({...art});
    setIsNewArticle(asNew);
    setArticleHeadingId(art.sections.map((s) => s.heading.id).join(' | '));
    setArticleHeadingEn(art.sections.map((s) => s.heading.en).join(' | '));
    setArticleBodyId(art.sections.map((s) => s.body.id).join('\n\n'));
    setArticleBodyEn(art.sections.map((s) => s.body.en).join('\n\n'));
    setStatusMessage(null);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) {
      return;
    }
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const cleanSlug = sanitizeSlug(editingArticle.slug || editingArticle.title.en || 'article');
      await saveArticle(
        {
          ...editingArticle,
          id: isNewArticle ? cleanSlug : editingArticle.id,
          slug: cleanSlug,
          sections: [
            {
              heading: {
                id: articleHeadingId.trim() || 'Ringkasan',
                en: articleHeadingEn.trim() || 'Overview',
              },
              body: {
                id: articleBodyId.trim() || editingArticle.excerpt.id,
                en: articleBodyEn.trim() || editingArticle.excerpt.en,
              },
            },
          ],
        },
        isNewArticle
      );
      setEditingArticle(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditArticleCategory = (cat: ArticleCategoryItem, asNew = false) => {
    setEditingArticleCategory({
      id: cat.id,
      key: cat.key,
      label: {...cat.label},
      sortOrder: cat.sortOrder ?? (cat.id === 'all' ? 0 : 1),
    });
    setIsNewArticleCategory(asNew);
    setArticleCategoryErrors({});
    setStatusMessage(null);
  };

  const handleSaveArticleCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticleCategory) {
      return;
    }
    const validation = validateArticleCategory(editingArticleCategory, language);
    if (!validation.isValid) {
      setArticleCategoryErrors(validation.errors);
      return;
    }
    setArticleCategoryErrors({});
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const isAll = editingArticleCategory.id === 'all' || editingArticleCategory.key === 'All';
      const cleanId = isAll
        ? 'all'
        : sanitizeSlug(
            isNewArticleCategory
              ? editingArticleCategory.label.id || editingArticleCategory.label.en
              : editingArticleCategory.id,
            `kategori-${Date.now()}`
          );
      const cleanKey = isAll
        ? 'All'
        : editingArticleCategory.key && editingArticleCategory.key !== 'All'
          ? editingArticleCategory.key
          : cleanId;
      await saveArticleCategory(
        {
          ...editingArticleCategory,
          id: cleanId,
          key: cleanKey,
        },
        isNewArticleCategory
      );
      setEditingArticleCategory(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleResetArticleCategories = async () => {
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await resetArticleCategoriesToDefault();
      setEditingArticleCategory(null);
      setConfirmDeleteKey(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditDivision = (div: Division) => {
    setEditingDivision({...div});
    setDivFocusIdText(div.focusAreas.id.join('\n'));
    setDivFocusEnText(div.focusAreas.en.join('\n'));
    setStatusMessage(null);
  };

  const handleSaveDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDivision) {
      return;
    }
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await saveDivision(
        {
          ...editingDivision,
          focusAreas: {
            id: splitLines(divFocusIdText),
            en: splitLines(divFocusEnText),
          },
        },
        false
      );
      setEditingDivision(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditService = (svc: ServiceItem, asNew = false) => {
    setEditingService({...svc});
    setIsNewService(asNew);
    setServiceScopeIdText(svc.scopeDetails.id.join('\n'));
    setServiceScopeEnText(svc.scopeDetails.en.join('\n'));
    setStatusMessage(null);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) {
      return;
    }
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const cleanId = sanitizeSlug(editingService.id || editingService.name.en || 'service');
      await saveService(
        {
          ...editingService,
          id: isNewService ? cleanId : editingService.id,
          scopeDetails: {
            id: splitLines(serviceScopeIdText),
            en: splitLines(serviceScopeEnText),
          },
        },
        isNewService
      );
      setEditingService(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) {
      return;
    }
    setBusyAction(true);
    setStatusMessage(null);
    try {
      await addAdminUser(newAdminUid.trim(), newAdminEmail.trim(), newAdminLabel.trim() || 'Admin');
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminLabel('');
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const toggleProjectFeatured = async (proj: ProjectItem) => {
    setBusyAction(true);
    try {
      await saveProject({...proj, featured: !proj.featured}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const toggleProductFeatured = async (prod: ProductItem) => {
    setBusyAction(true);
    try {
      await saveProduct({...prod, featured: !prod.featured}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const toggleServiceFeatured = async (svc: ServiceItem) => {
    setBusyAction(true);
    try {
      await saveService({...svc, featured: !svc.featured}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const toggleArticleFeatured = async (art: ArticleItem) => {
    setBusyAction(true);
    try {
      await saveArticle({...art, featured: !art.featured}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveProjectImage = async (proj: ProjectItem) => {
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const nextImage = getMediaDraft(`proj:${proj.id}`, proj.image);
      await saveProject({...proj, image: nextImage}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveProductImage = async (prod: ProductItem) => {
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const nextImage = getMediaDraft(`prod:${prod.id}`, prod.image);
      await saveProduct({...prod, image: nextImage}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveArticleImage = async (art: ArticleItem) => {
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const nextImage = getMediaDraft(`art:${art.id}`, art.image);
      await saveArticle({...art, image: nextImage}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const startEditGalleryItem = (item: GalleryItem, asNew = false) => {
    setEditingGalleryItem({
      ...item,
      title: {...item.title},
      caption: {...item.caption},
      categoryLabel: {...item.categoryLabel},
      imageAlt: {...item.imageAlt},
    });
    setIsNewGalleryItem(asNew);
    setGalleryErrors({});
    setStatusMessage(null);
  };

  const handleSaveGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGalleryItem) {
      return;
    }
    const validation = validateGalleryItem(editingGalleryItem, language);
    if (!validation.isValid) {
      setGalleryErrors(validation.errors);
      return;
    }
    setGalleryErrors({});
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const cleanId = sanitizeSlug(
        isNewGalleryItem
          ? editingGalleryItem.title.id || editingGalleryItem.title.en || editingGalleryItem.id
          : editingGalleryItem.id,
        `galeri-${Date.now()}`
      );
      await saveGalleryItem(
        {
          ...editingGalleryItem,
          id: isNewGalleryItem ? cleanId : editingGalleryItem.id,
        },
        isNewGalleryItem
      );
      setEditingGalleryItem(null);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const toggleGalleryFeatured = async (item: GalleryItem) => {
    setBusyAction(true);
    try {
      await saveGalleryItem({...item, featured: !item.featured}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveGalleryImage = async (item: GalleryItem) => {
    setBusyAction(true);
    setStatusMessage(null);
    try {
      const nextImage = getMediaDraft(`gal:${item.id}`, item.image);
      await saveGalleryItem({...item, image: nextImage}, false);
      notify('success', t.admin.saveSuccess);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : t.admin.actionError);
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <>
      <PageHead title={t.admin.pageTitle} description={t.admin.pageDescription} noIndex />

      <section className="dilux-glass-canvas-dark text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#60A5FA] mb-2">
              {t.admin.headerKicker}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {t.admin.headerTitle}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              {t.admin.headerSubtitle}
            </p>
          </div>

          {user && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-200 border border-white/20 rounded-xl hover:bg-white/10 transition-colors"
              >
                <span>{t.admin.backToSite}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white liquid-glass-control-dark rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.admin.signOut}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="py-10 sm:py-14 dilux-glass-canvas-light min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Loading */}
          {(!authReady || !adminCheckReady) && (
            <div className="liquid-glass-light rounded-2xl p-10 flex items-center justify-center gap-3 text-sm text-[#64748B]">
              <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" aria-hidden="true" />
              <span>{t.admin.loadingStatus}</span>
            </div>
          )}

          {/* Signed Out -> Login View */}
          {authReady && adminCheckReady && !user && (
            <div className="max-w-xl mx-auto liquid-glass-light rounded-2xl p-8 sm:p-10">
              <div className="w-12 h-12 rounded-xl bg-[#0B1428] text-[#60A5FA] flex items-center justify-center mb-5 shadow-md">
                <Lock className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                {t.admin.loginTitle}
              </h2>
              <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
                {t.admin.loginDescription}
              </p>

              {isInIframe && (
                <div className="mt-5 p-4 rounded-xl bg-white/65 border border-white/80 ring-1 ring-slate-900/5 space-y-3">
                  <p className="text-xs text-[#0F172A] leading-relaxed">{t.admin.iframeNotice}</p>
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '/admin'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1428] hover:bg-[#142B4D] rounded-lg transition-colors"
                  >
                    <span>{t.admin.openNewTabButton}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              {effectiveAuthError && (
                <div
                  role="alert"
                  className="mt-5 p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed space-y-3"
                >
                  <p className="font-semibold">{effectiveAuthError}</p>
                  {effectiveAuthErrorCode === 'auth/unauthorized-domain' && (
                    <div className="pt-2 border-t border-red-200/80 space-y-3">
                      <p className="text-red-700">{t.admin.unauthorizedDomainHelp}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        {currentHostname && (
                          <button
                            type="button"
                            onClick={() => void handleCopyHostname()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white hover:bg-slate-50 border border-red-200 rounded-lg cursor-pointer"
                          >
                            {copiedDomain ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {copiedDomain
                                ? t.admin.copiedDomainLabel
                                : `${t.admin.copyDomainButton}: ${currentHostname}`}
                            </span>
                          </button>
                        )}
                        <a
                          href={firebaseAuthSettingsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1428] hover:bg-[#142B4D] rounded-lg transition-colors"
                        >
                          <span>{t.admin.openFirebaseConsoleButton}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={officialAdminUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
                        >
                          <span>{t.admin.openOfficialAdminButton}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleGoogleLogin()}
                  disabled={authLoading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {authLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{t.admin.loginButton}</span>
                </button>

                {!isInIframe && (
                  <button
                    type="button"
                    onClick={() => void handleGoogleRedirectLogin()}
                    disabled={authLoading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span>{t.admin.loginRedirectButton}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Signed In -> Not Admin */}
          {authReady && adminCheckReady && user && !isAdmin && (
            <div className="max-w-xl mx-auto liquid-glass-light border-red-200/80 rounded-2xl p-8 sm:p-10 space-y-5">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                  {t.admin.deniedTitle}
                </h2>
                <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                  {t.admin.deniedDescription}
                </p>
              </div>
              <div className="rounded-xl bg-white/70 border border-slate-200/80 p-4 text-xs space-y-1.5">
                <p className="text-[#0F172A]">
                  <span className="font-semibold">{t.admin.signedInAs}:</span>{' '}
                  {user.email || '-'}
                </p>
                <p className="text-[#64748B] font-mono-tabular break-all">
                  <span className="font-semibold text-[#0F172A]">{t.admin.uidLabel}:</span>{' '}
                  {user.uid}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1428] hover:bg-[#142B4D] rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{t.admin.signOut}</span>
              </button>
            </div>
          )}

          {/* Authorized Admin Dashboard */}
          {authReady && adminCheckReady && user && isAdmin && (
            <div className="space-y-6">
              {/* Account & Firestore Seed Banner */}
              <div className="liquid-glass-light rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                      <Database className="w-3.5 h-3.5" aria-hidden="true" />
                      {hasUnseededCollections ? t.admin.seedBannerTitle : t.admin.seedSyncedTitle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.admin.signedInAs}: <strong className="text-[#0F172A]">{user.email}</strong>
                    </span>
                  </div>
                  <p className="text-sm text-[#64748B] max-w-2xl">
                    {hasUnseededCollections
                      ? t.admin.seedBannerDescription
                      : t.admin.seedSyncedDescription}
                  </p>
                  <p className="text-xs text-[#64748B] font-mono-tabular">
                    Home: {firestoreSyncedCounts.siteSettings} · Kontak:{' '}
                    {firestoreSyncedCounts.siteContactSettings} · Prestasi:{' '}
                    {firestoreSyncedCounts.founderAchievements} · Divisi:{' '}
                    {firestoreSyncedCounts.divisions} · Layanan: {firestoreSyncedCounts.services} ·
                    Produk: {firestoreSyncedCounts.products} · Pesanan: {productOrders.length} ·
                    Proyek: {firestoreSyncedCounts.projects} · Galeri:{' '}
                    {firestoreSyncedCounts.gallery} · Wawasan: {firestoreSyncedCounts.articles} ·
                    Kat. Wawasan: {firestoreSyncedCounts.articleCategories} · Pesan:{' '}
                    {contactMessages.length}
                  </p>
                </div>

                {hasUnseededCollections && (
                  <button
                    type="button"
                    onClick={() => void handleSeedData()}
                    disabled={busyAction}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-60 shrink-0 shadow-sm"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${busyAction ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{busyAction ? t.admin.seedingButton : t.admin.seedButton}</span>
                  </button>
                )}
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className={`rounded-2xl border backdrop-blur-md px-4 py-3 text-sm flex items-center justify-between gap-3 ${
                    statusMessage.type === 'success'
                      ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                      : 'bg-red-50/90 border-red-200 text-red-800'
                  }`}
                >
                  <span>{statusMessage.text}</span>
                  <button
                    type="button"
                    onClick={() => setStatusMessage(null)}
                    className="text-xs font-semibold underline cursor-pointer"
                  >
                    {t.admin.cancelButton}
                  </button>
                </div>
              )}

              {/* Navigation Tabs */}
              <div className="liquid-glass-control rounded-2xl p-1.5 overflow-x-auto">
                <div className="flex items-center gap-1 min-w-max">
                  {(
                    [
                      {id: 'home', label: t.admin.tabs.home, icon: LayoutDashboard},
                      {id: 'contact', label: t.admin.tabs.contact, icon: Phone},
                      {id: 'founder', label: t.admin.tabs.founder, icon: Award},
                      {id: 'media', label: t.admin.tabs.media, icon: ImageIcon},
                      {id: 'projects', label: t.admin.tabs.projects, icon: FolderKanban},
                      {id: 'products', label: t.admin.tabs.products, icon: Package},
                      {
                        id: 'orders',
                        label:
                          productOrders.filter((o) => o.status === 'new').length > 0
                            ? `${t.admin.tabs.orders} (${productOrders.filter((o) => o.status === 'new').length})`
                            : t.admin.tabs.orders,
                        icon: ShoppingBag,
                      },
                      {id: 'gallery', label: t.admin.tabs.gallery, icon: Camera},
                      {id: 'insights', label: t.admin.tabs.insights, icon: Newspaper},
                      {id: 'divisions', label: t.admin.tabs.divisionsServices, icon: Layers},
                      {
                        id: 'messages',
                        label:
                          contactMessages.filter((m) => m.status === 'new').length > 0
                            ? `${t.admin.tabs.messages} (${contactMessages.filter((m) => m.status === 'new').length})`
                            : t.admin.tabs.messages,
                        icon: Mail,
                      },
                      {id: 'admins', label: t.admin.tabs.admins, icon: Users},
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setConfirmDeleteKey(null);
                        }}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#0B1428] text-white shadow-sm'
                            : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white/60'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TAB 1: HOME & FEATURED */}
              {activeTab === 'home' && (
                <div className="space-y-8">
                  <form
                    onSubmit={(e) => void handleSaveHomeSettings(e)}
                    className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                  >
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200/70 pb-4">
                      <h2 className="font-display text-xl font-bold text-[#0F172A]">
                        {t.admin.homeForm.sectionCopyTitle}
                      </h2>
                      <button
                        type="submit"
                        disabled={busyAction}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>{busyAction ? t.admin.savingButton : t.admin.saveButton}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.heroEyebrowId}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.heroEyebrowId}
                          onChange={(e) => setHomeDraft({...homeDraft, heroEyebrowId: e.target.value})}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.heroEyebrowEn}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.heroEyebrowEn}
                          onChange={(e) => setHomeDraft({...homeDraft, heroEyebrowEn: e.target.value})}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.admin.homeForm.heroHeadlineId}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.heroHeadlineId}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, heroHeadlineId: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.heroHeadlineEn}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.heroHeadlineEn}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, heroHeadlineEn: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.admin.homeForm.heroDescriptionId}</label>
                        <textarea
                          rows={2}
                          required
                          value={homeDraft.heroDescriptionId}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, heroDescriptionId: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.heroDescriptionEn}</label>
                        <textarea
                          rows={2}
                          required
                          value={homeDraft.heroDescriptionEn}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, heroDescriptionEn: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.admin.homeForm.introTitleId}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.introTitleId}
                          onChange={(e) => setHomeDraft({...homeDraft, introTitleId: e.target.value})}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.introTitleEn}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.introTitleEn}
                          onChange={(e) => setHomeDraft({...homeDraft, introTitleEn: e.target.value})}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.admin.homeForm.introParagraph1Id}</label>
                        <textarea
                          rows={3}
                          required
                          value={homeDraft.introParagraph1Id}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, introParagraph1Id: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.introParagraph1En}</label>
                        <textarea
                          rows={3}
                          required
                          value={homeDraft.introParagraph1En}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, introParagraph1En: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.admin.homeForm.introParagraph2Id}</label>
                        <textarea
                          rows={3}
                          required
                          value={homeDraft.introParagraph2Id}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, introParagraph2Id: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.introParagraph2En}</label>
                        <textarea
                          rows={3}
                          required
                          value={homeDraft.introParagraph2En}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, introParagraph2En: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.admin.homeForm.ctaHeadlineId}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.ctaHeadlineId}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, ctaHeadlineId: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.ctaHeadlineEn}</label>
                        <input
                          type="text"
                          required
                          value={homeDraft.ctaHeadlineEn}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, ctaHeadlineEn: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.admin.homeForm.ctaDescriptionId}</label>
                        <textarea
                          rows={2}
                          required
                          value={homeDraft.ctaDescriptionId}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, ctaDescriptionId: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t.admin.homeForm.ctaDescriptionEn}</label>
                        <textarea
                          rows={2}
                          required
                          value={homeDraft.ctaDescriptionEn}
                          onChange={(e) =>
                            setHomeDraft({...homeDraft, ctaDescriptionEn: e.target.value})
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </form>

                  {/* Featured Sections Manager */}
                  <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#0F172A]">
                        {t.admin.homeForm.featuredManagerTitle}
                      </h2>
                      <p className="mt-1 text-sm text-[#64748B]">
                        {t.admin.homeForm.featuredManagerDesc}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Featured Projects */}
                      <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {t.admin.homeForm.featuredProjects}
                        </h3>
                        <ul className="divide-y divide-slate-100">
                          {projects.map((proj) => (
                            <li
                              key={proj.id}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] truncate">
                                  {localize(proj.title)}
                                </p>
                                <p className="text-xs text-[#64748B]">
                                  {localize(proj.categoryLabel)} · {proj.year}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void toggleProjectFeatured(proj)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                  proj.featured
                                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                    : 'bg-white border-slate-200 text-[#64748B] hover:text-[#0F172A]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {proj.featured
                                    ? t.admin.featuredBadge
                                    : t.admin.notFeaturedLabel}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Featured Products */}
                      <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {t.admin.homeForm.featuredProducts}
                        </h3>
                        <ul className="divide-y divide-slate-100">
                          {products.map((prod) => (
                            <li
                              key={prod.id}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] truncate">
                                  {prod.name}
                                </p>
                                <p className="text-xs text-[#64748B]">
                                  {localize(prod.categoryLabel)}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void toggleProductFeatured(prod)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                  prod.featured
                                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                    : 'bg-white border-slate-200 text-[#64748B] hover:text-[#0F172A]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {prod.featured
                                    ? t.admin.featuredBadge
                                    : t.admin.notFeaturedLabel}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Featured Services */}
                      <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {t.admin.homeForm.featuredServices}
                        </h3>
                        <ul className="divide-y divide-slate-100">
                          {services.map((svc) => (
                            <li
                              key={svc.id}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] truncate">
                                  {svc.number} · {localize(svc.name)}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void toggleServiceFeatured(svc)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                  svc.featured
                                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                    : 'bg-white border-slate-200 text-[#64748B] hover:text-[#0F172A]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {svc.featured
                                    ? t.admin.featuredBadge
                                    : t.admin.notFeaturedLabel}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Featured Insights */}
                      <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {t.admin.homeForm.featuredInsights}
                        </h3>
                        <ul className="divide-y divide-slate-100">
                          {articles.map((art) => (
                            <li
                              key={art.id}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] truncate">
                                  {localize(art.title)}
                                </p>
                                <p className="text-xs text-[#64748B]">
                                  {localize(art.categoryLabel)}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void toggleArticleFeatured(art)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                  art.featured
                                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                    : 'bg-white border-slate-200 text-[#64748B] hover:text-[#0F172A]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {art.featured
                                    ? t.admin.featuredBadge
                                    : t.admin.notFeaturedLabel}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Featured Gallery */}
                      <div className="border border-slate-200 rounded-xl p-4 space-y-3 lg:col-span-2">
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {t.admin.homeForm.featuredGallery}
                        </h3>
                        <ul className="divide-y divide-slate-100">
                          {gallery.map((item) => (
                            <li
                              key={item.id}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0F172A] truncate">
                                  {localize(item.title)}
                                </p>
                                <p className="text-xs text-[#64748B]">
                                  {localize(item.categoryLabel)} · {item.capturedDate} ·{' '}
                                  {item.location}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void toggleGalleryFeatured(item)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                  item.featured
                                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                    : 'bg-white border-slate-200 text-[#64748B] hover:text-[#0F172A]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {item.featured
                                    ? t.admin.featuredBadge
                                    : t.admin.notFeaturedLabel}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 1A: CONTACT & EMAIL SETTINGS */}
              {activeTab === 'contact' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={(e) => void handleSaveContactSettings(e)}
                    noValidate
                    className="lg:col-span-7 liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {t.admin.contactTab.title}
                        </h2>
                        <p className="mt-1 text-xs sm:text-sm text-[#64748B] max-w-xl">
                          {t.admin.contactTab.subtitle}
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={busyAction}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-60 shadow-sm shrink-0"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {busyAction ? t.admin.savingButton : t.admin.contactTab.saveButton}
                        </span>
                      </button>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <label htmlFor="admin-contact-email" className={labelClass}>
                          {t.admin.contactTab.emailLabel}
                        </label>
                        <input
                          id="admin-contact-email"
                          type="email"
                          maxLength={200}
                          required
                          placeholder={t.admin.contactTab.emailPlaceholder}
                          value={contactDraft.email}
                          onChange={(e) => {
                            setContactDraft({...contactDraft, email: e.target.value});
                            if (contactErrors.email) {
                              setContactErrors((prev) => ({...prev, email: undefined}));
                            }
                          }}
                          className={inputClass}
                        />
                        <p className="mt-1.5 text-xs text-[#64748B]">
                          {t.admin.contactTab.emailHelper}
                        </p>
                        {contactErrors.email && (
                          <p className="mt-1 text-xs text-red-600">{contactErrors.email}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="admin-contact-wa-display" className={labelClass}>
                            {t.admin.contactTab.whatsappDisplayLabel}
                          </label>
                          <input
                            id="admin-contact-wa-display"
                            type="text"
                            maxLength={40}
                            required
                            placeholder={t.admin.contactTab.whatsappDisplayPlaceholder}
                            value={contactDraft.whatsappDisplay}
                            onChange={(e) => {
                              setContactDraft({...contactDraft, whatsappDisplay: e.target.value});
                              if (contactErrors.whatsappDisplay) {
                                setContactErrors((prev) => ({...prev, whatsappDisplay: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          <p className="mt-1.5 text-xs text-[#64748B]">
                            {t.admin.contactTab.whatsappDisplayHelper}
                          </p>
                          {contactErrors.whatsappDisplay && (
                            <p className="mt-1 text-xs text-red-600">
                              {contactErrors.whatsappDisplay}
                            </p>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <label htmlFor="admin-contact-wa-url" className="text-xs font-semibold text-[#0F172A]">
                              {t.admin.contactTab.whatsappUrlLabel}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const generated = normalizeWhatsAppUrl(
                                  contactDraft.whatsappDisplay,
                                  contactDraft.whatsappUrl
                                );
                                setContactDraft((prev) => ({...prev, whatsappUrl: generated}));
                                setContactErrors((prev) => ({...prev, whatsappUrl: undefined}));
                              }}
                              className="text-[11px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                            >
                              {t.admin.contactTab.syncWhatsappButton}
                            </button>
                          </div>
                          <input
                            id="admin-contact-wa-url"
                            type="url"
                            maxLength={250}
                            required
                            placeholder={t.admin.contactTab.whatsappUrlPlaceholder}
                            value={contactDraft.whatsappUrl}
                            onChange={(e) => {
                              setContactDraft({...contactDraft, whatsappUrl: e.target.value});
                              if (contactErrors.whatsappUrl) {
                                setContactErrors((prev) => ({...prev, whatsappUrl: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          <p className="mt-1.5 text-xs text-[#64748B]">
                            {t.admin.contactTab.whatsappUrlHelper}
                          </p>
                          {contactErrors.whatsappUrl && (
                            <p className="mt-1 text-xs text-red-600">{contactErrors.whatsappUrl}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="admin-contact-tiktok-handle" className={labelClass}>
                            {t.admin.contactTab.tiktokHandleLabel}
                          </label>
                          <input
                            id="admin-contact-tiktok-handle"
                            type="text"
                            maxLength={80}
                            required
                            placeholder={t.admin.contactTab.tiktokHandlePlaceholder}
                            value={contactDraft.tiktokHandle}
                            onChange={(e) => {
                              setContactDraft({...contactDraft, tiktokHandle: e.target.value});
                              if (contactErrors.tiktokHandle) {
                                setContactErrors((prev) => ({...prev, tiktokHandle: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {contactErrors.tiktokHandle && (
                            <p className="mt-1 text-xs text-red-600">{contactErrors.tiktokHandle}</p>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <label htmlFor="admin-contact-tiktok-url" className="text-xs font-semibold text-[#0F172A]">
                              {t.admin.contactTab.tiktokUrlLabel}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const generated = normalizeTikTokUrl(
                                  contactDraft.tiktokHandle,
                                  contactDraft.tiktokUrl
                                );
                                setContactDraft((prev) => ({...prev, tiktokUrl: generated}));
                                setContactErrors((prev) => ({...prev, tiktokUrl: undefined}));
                              }}
                              className="text-[11px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                            >
                              {t.admin.contactTab.syncTiktokButton}
                            </button>
                          </div>
                          <input
                            id="admin-contact-tiktok-url"
                            type="url"
                            maxLength={250}
                            required
                            placeholder={t.admin.contactTab.tiktokUrlPlaceholder}
                            value={contactDraft.tiktokUrl}
                            onChange={(e) => {
                              setContactDraft({...contactDraft, tiktokUrl: e.target.value});
                              if (contactErrors.tiktokUrl) {
                                setContactErrors((prev) => ({...prev, tiktokUrl: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {contactErrors.tiktokUrl && (
                            <p className="mt-1 text-xs text-red-600">{contactErrors.tiktokUrl}</p>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70">
                        <button
                          type="button"
                          onClick={() => {
                            setContactDraft(DEFAULT_SITE_CONTACT_SETTINGS);
                            setContactErrors({});
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] bg-white/75 border border-slate-200 rounded-xl transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.admin.contactTab.resetDefaultButton}</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Live Preview Card */}
                  <div className="lg:col-span-5 dilux-glass-canvas-dark text-white rounded-2xl p-6 sm:p-8 space-y-5 border border-white/10">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#60A5FA]">
                        {t.admin.contactTab.previewTitle}
                      </p>
                      <p className="mt-1 text-xs text-slate-300">
                        {t.admin.contactTab.previewSubtitle}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <a
                        href={normalizeWhatsAppUrl(contactDraft.whatsappUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 p-4 rounded-2xl liquid-glass-dark liquid-glass-dark-interactive"
                      >
                        <span className="inline-flex items-center gap-3 text-sm font-medium text-white">
                          <MessageCircle className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </span>
                        <span className="font-mono-tabular text-sm text-slate-200 truncate">
                          {contactDraft.whatsappDisplay || '-'}
                        </span>
                      </a>

                      <a
                        href={buildMailtoUrl(contactDraft.email)}
                        className="flex items-center justify-between gap-3 p-4 rounded-2xl liquid-glass-dark liquid-glass-dark-interactive"
                      >
                        <span className="inline-flex items-center gap-3 text-sm font-medium text-white">
                          <Mail className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                          <span>Email</span>
                        </span>
                        <span className="text-sm text-slate-200 truncate">
                          {contactDraft.email || '-'}
                        </span>
                      </a>

                      <a
                        href={normalizeTikTokUrl(contactDraft.tiktokUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 p-4 rounded-2xl liquid-glass-dark liquid-glass-dark-interactive"
                      >
                        <span className="inline-flex items-center gap-3 text-sm font-medium text-white">
                          <Share2 className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                          <span>TikTok</span>
                        </span>
                        <span className="text-sm text-slate-200 truncate">
                          {contactDraft.tiktokHandle || '-'}
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 1C: FOUNDER ACHIEVEMENTS */}
              {activeTab === 'founder' && (
                <div className="space-y-6">
                  {editingAchievement ? (
                    <form
                      onSubmit={(e) => void handleSaveAchievement(e)}
                      noValidate
                      className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {isNewAchievement ? t.admin.founderTab.addButton : t.admin.editButton}:{' '}
                          {localize(editingAchievement.title) || editingAchievement.id}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAchievement(null);
                              setAchievementErrors({});
                            }}
                            className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg hover:text-[#0F172A] cursor-pointer"
                          >
                            {t.admin.cancelButton}
                          </button>
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{busyAction ? t.admin.savingButton : t.admin.saveButton}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="admin-founder-title-id" className={labelClass}>
                            {t.admin.founderTab.titleIdLabel}
                          </label>
                          <input
                            id="admin-founder-title-id"
                            type="text"
                            maxLength={200}
                            value={editingAchievement.title.id}
                            onChange={(e) => {
                              setEditingAchievement({
                                ...editingAchievement,
                                title: {...editingAchievement.title, id: e.target.value},
                              });
                              if (achievementErrors.title) {
                                setAchievementErrors((prev) => ({...prev, title: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {achievementErrors.title && (
                            <p className="mt-1 text-xs text-red-600">{achievementErrors.title}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="admin-founder-title-en" className={labelClass}>
                            {t.admin.founderTab.titleEnLabel}
                          </label>
                          <input
                            id="admin-founder-title-en"
                            type="text"
                            maxLength={200}
                            value={editingAchievement.title.en}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                title: {...editingAchievement.title, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label htmlFor="admin-founder-org-id" className={labelClass}>
                            {t.admin.founderTab.organizerIdLabel}
                          </label>
                          <input
                            id="admin-founder-org-id"
                            type="text"
                            maxLength={160}
                            value={editingAchievement.organizer.id}
                            onChange={(e) => {
                              setEditingAchievement({
                                ...editingAchievement,
                                organizer: {...editingAchievement.organizer, id: e.target.value},
                              });
                              if (achievementErrors.organizer) {
                                setAchievementErrors((prev) => ({...prev, organizer: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {achievementErrors.organizer && (
                            <p className="mt-1 text-xs text-red-600">
                              {achievementErrors.organizer}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="admin-founder-org-en" className={labelClass}>
                            {t.admin.founderTab.organizerEnLabel}
                          </label>
                          <input
                            id="admin-founder-org-en"
                            type="text"
                            maxLength={160}
                            value={editingAchievement.organizer.en}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                organizer: {...editingAchievement.organizer, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label htmlFor="admin-founder-cat-id" className={labelClass}>
                            {t.admin.founderTab.categoryIdLabel}
                          </label>
                          <input
                            id="admin-founder-cat-id"
                            type="text"
                            maxLength={80}
                            value={editingAchievement.category.id}
                            onChange={(e) => {
                              setEditingAchievement({
                                ...editingAchievement,
                                category: {...editingAchievement.category, id: e.target.value},
                              });
                              if (achievementErrors.category) {
                                setAchievementErrors((prev) => ({...prev, category: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {achievementErrors.category && (
                            <p className="mt-1 text-xs text-red-600">
                              {achievementErrors.category}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="admin-founder-cat-en" className={labelClass}>
                            {t.admin.founderTab.categoryEnLabel}
                          </label>
                          <input
                            id="admin-founder-cat-en"
                            type="text"
                            maxLength={80}
                            value={editingAchievement.category.en}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                category: {...editingAchievement.category, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label htmlFor="admin-founder-year" className={labelClass}>
                            {t.admin.founderTab.yearLabel}
                          </label>
                          <input
                            id="admin-founder-year"
                            type="text"
                            maxLength={16}
                            value={editingAchievement.year}
                            onChange={(e) => {
                              setEditingAchievement({
                                ...editingAchievement,
                                year: e.target.value,
                              });
                              if (achievementErrors.year) {
                                setAchievementErrors((prev) => ({...prev, year: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {achievementErrors.year && (
                            <p className="mt-1 text-xs text-red-600">{achievementErrors.year}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="admin-founder-sort" className={labelClass}>
                            {t.admin.fields.sortOrder}
                          </label>
                          <input
                            id="admin-founder-sort"
                            type="number"
                            min={0}
                            max={1000}
                            value={editingAchievement.sortOrder ?? 0}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                sortOrder: Number(e.target.value) || 0,
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label htmlFor="admin-founder-desc-id" className={labelClass}>
                            {t.admin.founderTab.descriptionIdLabel}
                          </label>
                          <textarea
                            id="admin-founder-desc-id"
                            rows={3}
                            maxLength={600}
                            value={editingAchievement.description.id}
                            onChange={(e) => {
                              setEditingAchievement({
                                ...editingAchievement,
                                description: {
                                  ...editingAchievement.description,
                                  id: e.target.value,
                                },
                              });
                              if (achievementErrors.description) {
                                setAchievementErrors((prev) => ({
                                  ...prev,
                                  description: undefined,
                                }));
                              }
                            }}
                            className={inputClass}
                          />
                          {achievementErrors.description && (
                            <p className="mt-1 text-xs text-red-600">
                              {achievementErrors.description}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="admin-founder-desc-en" className={labelClass}>
                            {t.admin.founderTab.descriptionEnLabel}
                          </label>
                          <textarea
                            id="admin-founder-desc-en"
                            rows={3}
                            maxLength={600}
                            value={editingAchievement.description.en}
                            onChange={(e) =>
                              setEditingAchievement({
                                ...editingAchievement,
                                description: {
                                  ...editingAchievement.description,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-4">
                        <div>
                          <h2 className="font-display text-xl font-bold text-[#0F172A]">
                            {t.admin.founderTab.title} ({founderAchievements.length})
                          </h2>
                          <p className="mt-1 text-xs sm:text-sm text-[#64748B] max-w-2xl">
                            {t.admin.founderTab.subtitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            startEditAchievement(
                              createEmptyAchievement(founderAchievements.length),
                              true
                            )
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer shadow-sm shrink-0"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{t.admin.founderTab.addButton}</span>
                        </button>
                      </div>

                      {founderAchievements.length === 0 ? (
                        <div className="rounded-xl bg-white/65 border border-slate-200/80 p-6 text-sm text-[#64748B] leading-relaxed">
                          {t.admin.founderTab.empty}
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-200/70">
                          {founderAchievements.map((item) => {
                            const delKey = `founder-${item.id}`;
                            return (
                              <div
                                key={item.id}
                                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1">
                                    <span className="font-semibold text-[#2563EB]">
                                      {localize(item.category)}
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono-tabular font-semibold text-[#0F172A]">
                                      {item.year}
                                    </span>
                                    <span>·</span>
                                    <span>{localize(item.organizer)}</span>
                                  </div>
                                  <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                    {localize(item.title)}
                                  </p>
                                  <p className="text-xs text-[#64748B] line-clamp-1">
                                    {localize(item.description)}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => startEditAchievement(item, false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                                  >
                                    {t.admin.editButton}
                                  </button>
                                  {confirmDeleteKey === delKey ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmDeleteKey(null);
                                          void deleteFounderAchievement(item.id)
                                            .then(() => notify('success', t.admin.deleteSuccess))
                                            .catch((err) =>
                                              notify(
                                                'error',
                                                err instanceof Error
                                                  ? err.message
                                                  : t.admin.actionError
                                              )
                                            );
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.confirmDeleteButton}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(null)}
                                        className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.cancelButton}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(delKey)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{t.admin.deleteButton}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 1B: SITE IMAGES & MEDIA */}
              {activeTab === 'media' && (
                <div className="space-y-8">
                  {/* Global Logo & Hero Showcase */}
                  <form
                    onSubmit={(e) => void handleSaveHomeSettings(e)}
                    className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {t.admin.mediaTab.globalTitle}
                        </h2>
                        <p className="mt-1 text-xs sm:text-sm text-[#64748B] max-w-2xl">
                          {t.admin.mediaTab.globalSubtitle}
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={busyAction}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-60 shadow-sm shrink-0"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {busyAction
                            ? t.admin.savingButton
                            : t.admin.mediaTab.saveGlobalButton}
                        </span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <ImagePickerField
                        label={t.admin.mediaTab.brandLogoLabel}
                        value={homeDraft.brandLogoUrl}
                        onChange={(next) =>
                          setHomeDraft({...homeDraft, brandLogoUrl: next})
                        }
                        defaultValue={DEFAULT_BRAND_LOGO_URL}
                        language={language}
                        maxDimension={420}
                        maxChars={90000}
                        aspectClass="aspect-square max-w-[180px] mx-auto"
                        previewFit="contain"
                        helperText={t.admin.mediaTab.brandLogoHelper}
                        labels={t.admin.imagePicker}
                      />

                      <ImagePickerField
                        label={t.admin.mediaTab.heroImageLabel}
                        value={homeDraft.heroImageUrl}
                        onChange={(next) =>
                          setHomeDraft({...homeDraft, heroImageUrl: next})
                        }
                        defaultValue={DEFAULT_HERO_IMAGE_URL}
                        language={language}
                        maxDimension={1080}
                        maxChars={220000}
                        aspectClass="aspect-[16/10]"
                        helperText={t.admin.mediaTab.heroImageHelper}
                        labels={t.admin.imagePicker}
                      />
                    </div>
                  </form>

                  {/* Projects Photos */}
                  <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#0F172A]">
                      {t.admin.mediaTab.projectsSectionTitle} ({projects.length})
                    </h2>
                    {projects.length === 0 ? (
                      <p className="text-sm text-[#64748B]">{t.admin.mediaTab.emptyItems}</p>
                    ) : (
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        {projects.map((proj) => {
                          const draftKey = `proj:${proj.id}`;
                          const currentVal = getMediaDraft(draftKey, proj.image);
                          const isDirty = currentVal !== proj.image;
                          return (
                            <div
                              key={proj.id}
                              className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 sm:p-5 space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#2563EB]">
                                    {localize(proj.categoryLabel)} · {proj.year}
                                  </p>
                                  <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                    {localize(proj.title)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  disabled={busyAction || !isDirty}
                                  onClick={() => void handleSaveProjectImage(proj)}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors shrink-0 ${
                                    isDirty
                                      ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer shadow-sm'
                                      : 'bg-slate-200/70 text-[#64748B] cursor-not-allowed'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{t.admin.mediaTab.saveItemPhotoButton}</span>
                                </button>
                              </div>
                              <ImagePickerField
                                label={t.admin.fields.image}
                                value={currentVal}
                                onChange={(next) => setMediaDraft(draftKey, next)}
                                language={language}
                                labels={t.admin.imagePicker}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Digital Products Photos */}
                  <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#0F172A]">
                      {t.admin.mediaTab.productsSectionTitle} ({products.length})
                    </h2>
                    {products.length === 0 ? (
                      <p className="text-sm text-[#64748B]">{t.admin.mediaTab.emptyItems}</p>
                    ) : (
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        {products.map((prod) => {
                          const draftKey = `prod:${prod.id}`;
                          const currentVal = getMediaDraft(draftKey, prod.image);
                          const isDirty = currentVal !== prod.image;
                          const totalPhotos = getProductAllImages(prod).length;
                          return (
                            <div
                              key={prod.id}
                              className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 sm:p-5 space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#2563EB]">
                                    {localize(prod.categoryLabel)} · {totalPhotos}{' '}
                                    {t.admin.fields.photoCountSuffix}
                                  </p>
                                  <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                    {prod.name}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      startEditProduct(prod, false);
                                      setActiveTab('products');
                                    }}
                                    className="px-3 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
                                  >
                                    {t.admin.editButton}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyAction || !isDirty}
                                    onClick={() => void handleSaveProductImage(prod)}
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors shrink-0 ${
                                      isDirty
                                        ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer shadow-sm'
                                        : 'bg-slate-200/70 text-[#64748B] cursor-not-allowed'
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.admin.mediaTab.saveItemPhotoButton}</span>
                                  </button>
                                </div>
                              </div>
                              <ImagePickerField
                                label={t.admin.fields.productPrimaryImage}
                                value={currentVal}
                                onChange={(next) => setMediaDraft(draftKey, next)}
                                language={language}
                                labels={t.admin.imagePicker}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Insights Article Cover Photos */}
                  <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#0F172A]">
                      {t.admin.mediaTab.insightsSectionTitle} ({articles.length})
                    </h2>
                    {articles.length === 0 ? (
                      <p className="text-sm text-[#64748B]">{t.admin.mediaTab.emptyItems}</p>
                    ) : (
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        {articles.map((art) => {
                          const draftKey = `art:${art.id}`;
                          const currentVal = getMediaDraft(draftKey, art.image);
                          const isDirty = currentVal !== art.image;
                          return (
                            <div
                              key={art.id}
                              className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 sm:p-5 space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#2563EB]">
                                    {localize(art.categoryLabel)}
                                  </p>
                                  <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                    {localize(art.title)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  disabled={busyAction || !isDirty}
                                  onClick={() => void handleSaveArticleImage(art)}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors shrink-0 ${
                                    isDirty
                                      ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer shadow-sm'
                                      : 'bg-slate-200/70 text-[#64748B] cursor-not-allowed'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{t.admin.mediaTab.saveItemPhotoButton}</span>
                                </button>
                              </div>
                              <ImagePickerField
                                label={t.admin.fields.image}
                                value={currentVal}
                                onChange={(next) => setMediaDraft(draftKey, next)}
                                language={language}
                                labels={t.admin.imagePicker}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Gallery Collection Photos */}
                  <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#0F172A]">
                      {t.admin.mediaTab.gallerySectionTitle} ({gallery.length})
                    </h2>
                    {gallery.length === 0 ? (
                      <p className="text-sm text-[#64748B]">{t.admin.mediaTab.emptyItems}</p>
                    ) : (
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        {gallery.map((item) => {
                          const draftKey = `gal:${item.id}`;
                          const currentVal = getMediaDraft(draftKey, item.image);
                          const isDirty = currentVal !== item.image;
                          return (
                            <div
                              key={item.id}
                              className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 sm:p-5 space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#2563EB]">
                                    {localize(item.categoryLabel)} · {item.capturedDate}
                                  </p>
                                  <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                    {localize(item.title)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  disabled={busyAction || !isDirty}
                                  onClick={() => void handleSaveGalleryImage(item)}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors shrink-0 ${
                                    isDirty
                                      ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer shadow-sm'
                                      : 'bg-slate-200/70 text-[#64748B] cursor-not-allowed'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{t.admin.mediaTab.saveItemPhotoButton}</span>
                                </button>
                              </div>
                              <ImagePickerField
                                label={t.admin.fields.image}
                                value={currentVal}
                                onChange={(next) => setMediaDraft(draftKey, next)}
                                language={language}
                                labels={t.admin.imagePicker}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  {editingProject ? (
                    <form
                      onSubmit={(e) => void handleSaveProject(e)}
                      className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {isNewProject ? t.admin.createNewButton : t.admin.editButton}:{' '}
                          {localize(editingProject.title) || editingProject.slug}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setEditingProject(null)}
                            className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg hover:text-[#0F172A] cursor-pointer"
                          >
                            {t.admin.cancelButton}
                          </button>
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            {busyAction ? t.admin.savingButton : t.admin.saveButton}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className={labelClass}>{t.admin.fields.titleId}</label>
                          <input
                            type="text"
                            required
                            value={editingProject.title.id}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                title: {...editingProject.title, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.titleEn}</label>
                          <input
                            type="text"
                            required
                            value={editingProject.title.en}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                title: {...editingProject.title, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.slug}</label>
                          <input
                            type="text"
                            required
                            value={editingProject.slug}
                            onChange={(e) =>
                              setEditingProject({...editingProject, slug: e.target.value})
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.category}</label>
                          <select
                            value={editingProject.category}
                            onChange={(e) => {
                              const cat = e.target.value as ProjectCategory;
                              setEditingProject({
                                ...editingProject,
                                category: cat,
                                categoryLabel: PROJECT_CATEGORY_MAP[cat],
                              });
                            }}
                            className={inputClass}
                          >
                            {(Object.keys(PROJECT_CATEGORY_MAP) as ProjectCategory[]).map((cat) => (
                              <option key={cat} value={cat}>
                                {language === 'id'
                                  ? PROJECT_CATEGORY_MAP[cat].id
                                  : PROJECT_CATEGORY_MAP[cat].en}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.division}</label>
                          <select
                            value={editingProject.divisionId}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                divisionId: e.target.value as ProjectItem['divisionId'],
                              })
                            }
                            className={inputClass}
                          >
                            {divisions.map((div) => (
                              <option key={div.id} value={div.id}>
                                {div.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.year}</label>
                          <input
                            type="text"
                            required
                            value={editingProject.year}
                            onChange={(e) =>
                              setEditingProject({...editingProject, year: e.target.value})
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.statusId}</label>
                          <input
                            type="text"
                            required
                            value={editingProject.status.id}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                status: {...editingProject.status, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.statusEn}</label>
                          <input
                            type="text"
                            required
                            value={editingProject.status.en}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                status: {...editingProject.status, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2">
                          <ImagePickerField
                            label={t.admin.fields.image}
                            value={editingProject.image}
                            onChange={(next) =>
                              setEditingProject({...editingProject, image: next})
                            }
                            defaultValue={PRESET_IMAGE_ASSETS[2].value}
                            language={language}
                            labels={t.admin.imagePicker}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescId}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingProject.shortDescription.id}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                shortDescription: {
                                  ...editingProject.shortDescription,
                                  id: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescEn}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingProject.shortDescription.en}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                shortDescription: {
                                  ...editingProject.shortDescription,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.overviewId}</label>
                          <textarea
                            rows={4}
                            required
                            value={editingProject.overview.id}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                overview: {...editingProject.overview, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.overviewEn}</label>
                          <textarea
                            rows={4}
                            required
                            value={editingProject.overview.en}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                overview: {...editingProject.overview, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.archNotesId}</label>
                          <textarea
                            rows={3}
                            required
                            value={editingProject.architectureNotes.id}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                architectureNotes: {
                                  ...editingProject.architectureNotes,
                                  id: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.archNotesEn}</label>
                          <textarea
                            rows={3}
                            required
                            value={editingProject.architectureNotes.en}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                architectureNotes: {
                                  ...editingProject.architectureNotes,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.technologies}</label>
                          <input
                            type="text"
                            value={projectTechText}
                            onChange={(e) => setProjectTechText(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.sortOrder}</label>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={editingProject.sortOrder ?? 0}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                sortOrder: Number(e.target.value) || 0,
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2 flex flex-wrap items-center gap-6 pt-2">
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingProject.featured)}
                              onChange={(e) =>
                                setEditingProject({...editingProject, featured: e.target.checked})
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.fields.isFeatured}</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingProject.isDemo)}
                              onChange={(e) =>
                                setEditingProject({...editingProject, isDemo: e.target.checked})
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.fields.isDemo}</span>
                          </label>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {t.admin.tabs.projects} ({projects.length})
                        </h2>
                        <button
                          type="button"
                          onClick={() => startEditProject(createEmptyProject(), true)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer shadow-sm"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{t.admin.createNewButton}</span>
                        </button>
                      </div>

                      <div className="divide-y divide-slate-200/70">
                        {projects.map((proj) => {
                          const delKey = `proj-${proj.id}`;
                          return (
                            <div
                              key={proj.id}
                              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-16 h-11 rounded-lg overflow-hidden bg-[#0B1428] shrink-0 border border-slate-200/80">
                                  <SafeImage
                                    src={proj.image}
                                    alt={localize(proj.imageAlt)}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1">
                                    <span className="font-semibold text-[#2563EB]">
                                      {proj.featured ? t.admin.featuredBadge : t.admin.notFeaturedLabel}
                                    </span>
                                    <span>·</span>
                                    <span>{localize(proj.categoryLabel)}</span>
                                    <span>·</span>
                                    <span className="font-mono-tabular">{proj.year}</span>
                                    {proj.isDemo && (
                                      <>
                                        <span>·</span>
                                        <span>{t.common.demoLabel}</span>
                                      </>
                                    )}
                                  </div>
                                  <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                    {localize(proj.title)}
                                  </p>
                                  <p className="text-xs text-[#64748B] line-clamp-1">
                                    {localize(proj.shortDescription)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditProject(proj, false)}
                                  className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                                >
                                  {t.admin.editButton}
                                </button>
                                {confirmDeleteKey === delKey ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmDeleteKey(null);
                                        void deleteProject(proj.id).then(() =>
                                          notify('success', t.admin.deleteSuccess)
                                        );
                                      }}
                                      className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                    >
                                      {t.admin.confirmDeleteButton}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(null)}
                                      className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                    >
                                      {t.admin.cancelButton}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteKey(delKey)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.admin.deleteButton}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: DIGITAL PRODUCTS */}
              {activeTab === 'products' && (
                <div className="space-y-6">
                  {editingProduct ? (
                    <form
                      onSubmit={(e) => void handleSaveProduct(e)}
                      className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {isNewProduct ? t.admin.createNewButton : t.admin.editButton}:{' '}
                          {editingProduct.name || editingProduct.slug}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(null)}
                            className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                          >
                            {t.admin.cancelButton}
                          </button>
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            {busyAction ? t.admin.savingButton : t.admin.saveButton}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className={labelClass}>{t.admin.fields.name}</label>
                          <input
                            type="text"
                            required
                            value={editingProduct.name}
                            onChange={(e) =>
                              setEditingProduct({...editingProduct, name: e.target.value})
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.slug}</label>
                          <input
                            type="text"
                            required
                            value={editingProduct.slug}
                            onChange={(e) =>
                              setEditingProduct({...editingProduct, slug: e.target.value})
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.category}</label>
                          <select
                            value={editingProduct.category}
                            onChange={(e) => {
                              const cat = e.target.value as ProductCategory;
                              setEditingProduct({
                                ...editingProduct,
                                category: cat,
                                categoryLabel: PRODUCT_CATEGORY_MAP[cat],
                              });
                            }}
                            className={inputClass}
                          >
                            {(Object.keys(PRODUCT_CATEGORY_MAP) as ProductCategory[]).map((cat) => (
                              <option key={cat} value={cat}>
                                {language === 'id'
                                  ? PRODUCT_CATEGORY_MAP[cat].id
                                  : PRODUCT_CATEGORY_MAP[cat].en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.sortOrder}</label>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={editingProduct.sortOrder ?? 0}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                sortOrder: Number(e.target.value) || 0,
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.statusId}</label>
                          <input
                            type="text"
                            required
                            value={editingProduct.status.id}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                status: {...editingProduct.status, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.statusEn}</label>
                          <input
                            type="text"
                            required
                            value={editingProduct.status.en}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                status: {...editingProduct.status, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2 space-y-4">
                          <ImagePickerField
                            label={t.admin.fields.productPrimaryImage}
                            value={editingProduct.image}
                            onChange={(next) =>
                              setEditingProduct({...editingProduct, image: next})
                            }
                            defaultValue={PRESET_IMAGE_ASSETS[2].value}
                            language={language}
                            labels={t.admin.imagePicker}
                          />

                          <div className="rounded-2xl border border-slate-200/90 bg-white/60 p-4 sm:p-5 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="text-xs font-bold text-[#0F172A]">
                                  {t.admin.fields.productGalleryTitle}
                                </p>
                                <p className="mt-0.5 text-xs text-[#64748B]">
                                  {t.admin.fields.productGallerySubtitle}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={
                                  (editingProduct.galleryImages?.length || 0) >=
                                  MAX_PRODUCT_GALLERY_IMAGES
                                }
                                onClick={() => {
                                  const currentExtras = editingProduct.galleryImages || [];
                                  if (currentExtras.length >= MAX_PRODUCT_GALLERY_IMAGES) return;
                                  const nextPreset =
                                    PRESET_IMAGE_ASSETS[
                                      (currentExtras.length + 6) % PRESET_IMAGE_ASSETS.length
                                    ]?.value || PRESET_IMAGE_ASSETS[2].value;
                                  setEditingProduct({
                                    ...editingProduct,
                                    galleryImages: [...currentExtras, nextPreset],
                                  });
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.admin.fields.addProductPhoto}</span>
                              </button>
                            </div>

                            {(editingProduct.galleryImages || []).length > 0 && (
                              <div className="space-y-4">
                                {(editingProduct.galleryImages || []).map((photoUrl, photoIdx) => (
                                  <div
                                    key={`product-extra-photo-${photoIdx}`}
                                    className="rounded-xl border border-slate-200/80 bg-white/80 p-3.5 space-y-3"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-xs font-semibold text-[#0F172A]">
                                        {t.admin.fields.extraPhotoLabel} #{photoIdx + 1}
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const currentExtras = [
                                              ...(editingProduct.galleryImages || []),
                                            ];
                                            const oldPrimary = editingProduct.image;
                                            currentExtras[photoIdx] = oldPrimary;
                                            setEditingProduct({
                                              ...editingProduct,
                                              image: photoUrl,
                                              galleryImages: currentExtras,
                                            });
                                          }}
                                          className="px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] bg-[#EEF3FA] hover:bg-blue-100 rounded-lg cursor-pointer"
                                        >
                                          {t.admin.fields.setAsPrimaryPhoto}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const nextExtras = (
                                              editingProduct.galleryImages || []
                                            ).filter((_, i) => i !== photoIdx);
                                            setEditingProduct({
                                              ...editingProduct,
                                              galleryImages: nextExtras,
                                            });
                                          }}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                        >
                                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                                          <span>{t.admin.fields.removePhoto}</span>
                                        </button>
                                      </div>
                                    </div>
                                    <ImagePickerField
                                      label={`${t.admin.fields.extraPhotoLabel} #${photoIdx + 1}`}
                                      value={photoUrl}
                                      onChange={(nextVal) => {
                                        const nextExtras = [
                                          ...(editingProduct.galleryImages || []),
                                        ];
                                        nextExtras[photoIdx] = nextVal;
                                        setEditingProduct({
                                          ...editingProduct,
                                          galleryImages: nextExtras,
                                        });
                                      }}
                                      maxDimension={900}
                                      maxChars={120000}
                                      language={language}
                                      labels={t.admin.imagePicker}
                                    />
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescId}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingProduct.shortDescription.id}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                shortDescription: {
                                  ...editingProduct.shortDescription,
                                  id: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescEn}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingProduct.shortDescription.en}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                shortDescription: {
                                  ...editingProduct.shortDescription,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.overviewId}</label>
                          <textarea
                            rows={4}
                            required
                            value={editingProduct.fullDescription.id}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                fullDescription: {
                                  ...editingProduct.fullDescription,
                                  id: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.overviewEn}</label>
                          <textarea
                            rows={4}
                            required
                            value={editingProduct.fullDescription.en}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                fullDescription: {
                                  ...editingProduct.fullDescription,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.capabilitiesId}</label>
                          <textarea
                            rows={4}
                            value={productCapIdText}
                            onChange={(e) => setProductCapIdText(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.capabilitiesEn}</label>
                          <textarea
                            rows={4}
                            value={productCapEnText}
                            onChange={(e) => setProductCapEnText(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2 flex flex-wrap items-center gap-6 pt-2">
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingProduct.featured)}
                              onChange={(e) =>
                                setEditingProduct({...editingProduct, featured: e.target.checked})
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.fields.isFeatured}</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingProduct.isDemo)}
                              onChange={(e) =>
                                setEditingProduct({...editingProduct, isDemo: e.target.checked})
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.fields.isDemo}</span>
                          </label>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {t.admin.tabs.products} ({products.length})
                        </h2>
                        <button
                          type="button"
                          onClick={() => startEditProduct(createEmptyProduct(), true)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer shadow-sm"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{t.admin.createNewButton}</span>
                        </button>
                      </div>

                      <div className="divide-y divide-slate-200/70">
                        {products.map((prod) => {
                          const delKey = `prod-${prod.id}`;
                          return (
                            <div
                              key={prod.id}
                              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-16 h-11 rounded-lg overflow-hidden bg-[#0B1428] shrink-0 border border-slate-200/80">
                                  <SafeImage
                                    src={prod.image}
                                    alt={localize(prod.imageAlt)}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1">
                                    <span className="font-semibold text-[#2563EB]">
                                      {prod.featured ? t.admin.featuredBadge : t.admin.notFeaturedLabel}
                                    </span>
                                    <span>·</span>
                                    <span>{localize(prod.categoryLabel)}</span>
                                    <span>·</span>
                                    <span>{localize(prod.status)}</span>
                                    <span>·</span>
                                    <span className="font-mono-tabular">
                                      {getProductAllImages(prod).length}{' '}
                                      {t.admin.fields.photoCountSuffix}
                                    </span>
                                  </div>
                                  <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                    {prod.name}
                                  </p>
                                  <p className="text-xs text-[#64748B] line-clamp-1">
                                    {localize(prod.shortDescription)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditProduct(prod, false)}
                                  className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                                >
                                  {t.admin.editButton}
                                </button>
                                {confirmDeleteKey === delKey ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmDeleteKey(null);
                                        void deleteProduct(prod.id).then(() =>
                                          notify('success', t.admin.deleteSuccess)
                                        );
                                      }}
                                      className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                    >
                                      {t.admin.confirmDeleteButton}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(null)}
                                      className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                    >
                                      {t.admin.cancelButton}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteKey(delKey)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.admin.deleteButton}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3A: PRODUCT ORDERS */}
              {activeTab === 'orders' && (
                <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/70 pb-5">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#0F172A]">
                        {t.admin.ordersTab.title} ({productOrders.length})
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                        {t.admin.ordersTab.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          {id: 'all', label: t.admin.ordersTab.filterAll},
                          {id: 'new', label: t.admin.ordersTab.statusLabels.new},
                          {id: 'contacted', label: t.admin.ordersTab.statusLabels.contacted},
                          {id: 'in_progress', label: t.admin.ordersTab.statusLabels.in_progress},
                          {id: 'completed', label: t.admin.ordersTab.statusLabels.completed},
                          {id: 'archived', label: t.admin.ordersTab.statusLabels.archived},
                        ] as const
                      ).map((flt) => (
                        <button
                          key={flt.id}
                          type="button"
                          onClick={() => setOrderStatusFilter(flt.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            orderStatusFilter === flt.id
                              ? 'bg-[#0B1428] text-white'
                              : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A]'
                          }`}
                        >
                          {flt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const filteredOrders =
                      orderStatusFilter === 'all'
                        ? productOrders
                        : productOrders.filter((item) => item.status === orderStatusFilter);

                    if (filteredOrders.length === 0) {
                      return (
                        <div className="rounded-xl bg-[#F1F5F9] border border-slate-200 p-8 text-center text-sm text-[#64748B]">
                          {t.admin.ordersTab.empty}
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        {filteredOrders.map((ord) => {
                          const delKey = `ord-${ord.id}`;
                          const formattedDate = ord.createdAtMillis
                            ? new Date(ord.createdAtMillis).toLocaleString(
                                language === 'id' ? 'id-ID' : 'en-US',
                                {
                                  dateStyle: 'medium',
                                  timeStyle: 'short',
                                }
                              )
                            : '-';
                          const whatsappHref = buildDirectWhatsAppChatUrl(ord.customerWhatsapp);
                          const mailtoHref = `mailto:${encodeURIComponent(
                            ord.customerEmail
                          )}?subject=${encodeURIComponent(
                            `Re: [${ord.id}] ${ord.productName}`
                          )}`;

                          return (
                            <article
                              key={ord.id}
                              className="border border-slate-200 rounded-xl p-5 space-y-4 bg-white"
                            >
                              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                                <div className="space-y-1.5 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                                    <span
                                      className={`font-semibold px-2 py-0.5 rounded ${
                                        ord.status === 'new'
                                          ? 'bg-[#2563EB] text-white'
                                          : ord.status === 'completed'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : ord.status === 'in_progress'
                                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                          : 'bg-[#F1F5F9] text-[#475569]'
                                      }`}
                                    >
                                      {t.admin.ordersTab.statusLabels[ord.status]}
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono-tabular">{ord.id}</span>
                                    <span>·</span>
                                    <span>
                                      {t.admin.ordersTab.orderedAtLabel}: {formattedDate}
                                    </span>
                                  </div>
                                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A] pt-0.5">
                                    {ord.productName}{' '}
                                    <span className="text-sm font-mono-tabular font-semibold text-[#2563EB]">
                                      ({t.admin.ordersTab.quantityLabel}: {ord.quantity})
                                    </span>
                                  </h3>
                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#475569]">
                                    <span>
                                      <span className="text-[#64748B]">
                                        {t.admin.ordersTab.customerLabel}:{' '}
                                      </span>
                                      <strong className="text-[#0F172A]">{ord.customerName}</strong>{' '}
                                      &lt;{ord.customerEmail}&gt;
                                    </span>
                                    <span>
                                      <span className="text-[#64748B]">
                                        {t.admin.ordersTab.whatsappLabel}:{' '}
                                      </span>
                                      <strong className="font-mono-tabular text-[#0F172A]">
                                        {ord.customerWhatsapp}
                                      </strong>
                                    </span>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <select
                                    aria-label={t.admin.ordersTab.statusUpdateLabel}
                                    value={ord.status}
                                    disabled={busyAction}
                                    onChange={(e) => {
                                      const nextStatus = e.target.value as ProductOrderStatus;
                                      setBusyAction(true);
                                      void updateProductOrderStatus(ord.id, nextStatus)
                                        .then(() => notify('success', t.admin.saveSuccess))
                                        .catch((err) =>
                                          notify(
                                            'error',
                                            err instanceof Error ? err.message : t.admin.actionError
                                          )
                                        )
                                        .finally(() => setBusyAction(false));
                                    }}
                                    className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                  >
                                    <option value="new">
                                      {t.admin.ordersTab.statusLabels.new}
                                    </option>
                                    <option value="contacted">
                                      {t.admin.ordersTab.statusLabels.contacted}
                                    </option>
                                    <option value="in_progress">
                                      {t.admin.ordersTab.statusLabels.in_progress}
                                    </option>
                                    <option value="completed">
                                      {t.admin.ordersTab.statusLabels.completed}
                                    </option>
                                    <option value="archived">
                                      {t.admin.ordersTab.statusLabels.archived}
                                    </option>
                                  </select>

                                  <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1428] hover:bg-[#142B4D] rounded-lg transition-colors"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.admin.ordersTab.chatWhatsappButton}</span>
                                  </a>

                                  <a
                                    href={mailtoHref}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
                                  >
                                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.admin.ordersTab.replyEmailButton}</span>
                                  </a>

                                  {confirmDeleteKey === delKey ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmDeleteKey(null);
                                          setBusyAction(true);
                                          void deleteProductOrder(ord.id)
                                            .then(() => notify('success', t.admin.deleteSuccess))
                                            .catch((err) =>
                                              notify(
                                                'error',
                                                err instanceof Error
                                                  ? err.message
                                                  : t.admin.actionError
                                              )
                                            )
                                            .finally(() => setBusyAction(false));
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.confirmDeleteButton}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(null)}
                                        className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.cancelButton}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(delKey)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{t.admin.deleteButton}</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="rounded-lg bg-[#F1F5F9] border border-slate-200 p-4 text-sm text-[#0F172A] whitespace-pre-wrap leading-relaxed">
                                <p className="text-[11px] font-semibold text-[#64748B] mb-1">
                                  {t.admin.ordersTab.notesLabel}
                                </p>
                                {ord.notes}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* TAB 3B: GALLERY */}
              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  {editingGalleryItem ? (
                    <form
                      onSubmit={(e) => void handleSaveGalleryItem(e)}
                      noValidate
                      className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {isNewGalleryItem
                            ? t.admin.galleryTab.addButton
                            : `${t.admin.editButton}: ${
                                localize(editingGalleryItem.title) || editingGalleryItem.id
                              }`}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGalleryItem(null);
                              setGalleryErrors({});
                            }}
                            className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                          >
                            {t.admin.cancelButton}
                          </button>
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            {busyAction ? t.admin.savingButton : t.admin.saveButton}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="admin-gallery-title-id" className={labelClass}>
                            {t.admin.galleryTab.titleIdLabel}
                          </label>
                          <input
                            id="admin-gallery-title-id"
                            type="text"
                            maxLength={200}
                            value={editingGalleryItem.title.id}
                            onChange={(e) => {
                              setEditingGalleryItem({
                                ...editingGalleryItem,
                                title: {...editingGalleryItem.title, id: e.target.value},
                              });
                              if (galleryErrors.title) {
                                setGalleryErrors((prev) => ({...prev, title: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {galleryErrors.title && (
                            <p className="mt-1 text-xs text-red-600">{galleryErrors.title}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="admin-gallery-title-en" className={labelClass}>
                            {t.admin.galleryTab.titleEnLabel}
                          </label>
                          <input
                            id="admin-gallery-title-en"
                            type="text"
                            maxLength={200}
                            value={editingGalleryItem.title.en}
                            onChange={(e) =>
                              setEditingGalleryItem({
                                ...editingGalleryItem,
                                title: {...editingGalleryItem.title, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label htmlFor="admin-gallery-category" className={labelClass}>
                            {t.admin.galleryTab.categoryLabel}
                          </label>
                          <select
                            id="admin-gallery-category"
                            value={editingGalleryItem.category}
                            onChange={(e) => {
                              const nextCat = e.target.value as GalleryCategory;
                              setEditingGalleryItem({
                                ...editingGalleryItem,
                                category: nextCat,
                                categoryLabel: {...GALLERY_CATEGORY_MAP[nextCat]},
                              });
                            }}
                            className={inputClass}
                          >
                            {(Object.keys(GALLERY_CATEGORY_MAP) as GalleryCategory[]).map((cat) => (
                              <option key={cat} value={cat}>
                                {language === 'id'
                                  ? GALLERY_CATEGORY_MAP[cat].id
                                  : GALLERY_CATEGORY_MAP[cat].en}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="admin-gallery-date" className={labelClass}>
                              {t.admin.galleryTab.capturedDateLabel}
                            </label>
                            <input
                              id="admin-gallery-date"
                              type="text"
                              maxLength={32}
                              value={editingGalleryItem.capturedDate}
                              onChange={(e) => {
                                setEditingGalleryItem({
                                  ...editingGalleryItem,
                                  capturedDate: e.target.value,
                                });
                                if (galleryErrors.capturedDate) {
                                  setGalleryErrors((prev) => ({
                                    ...prev,
                                    capturedDate: undefined,
                                  }));
                                }
                              }}
                              className={inputClass}
                            />
                            {galleryErrors.capturedDate && (
                              <p className="mt-1 text-xs text-red-600">
                                {galleryErrors.capturedDate}
                              </p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="admin-gallery-sort" className={labelClass}>
                              {t.admin.fields.sortOrder}
                            </label>
                            <input
                              id="admin-gallery-sort"
                              type="number"
                              min={0}
                              max={1000}
                              value={editingGalleryItem.sortOrder ?? 0}
                              onChange={(e) =>
                                setEditingGalleryItem({
                                  ...editingGalleryItem,
                                  sortOrder: Number(e.target.value) || 0,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className="md:col-span-2">
                          <label htmlFor="admin-gallery-location" className={labelClass}>
                            {t.admin.galleryTab.locationLabel}
                          </label>
                          <input
                            id="admin-gallery-location"
                            type="text"
                            maxLength={160}
                            value={editingGalleryItem.location}
                            onChange={(e) => {
                              setEditingGalleryItem({
                                ...editingGalleryItem,
                                location: e.target.value,
                              });
                              if (galleryErrors.location) {
                                setGalleryErrors((prev) => ({...prev, location: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {galleryErrors.location && (
                            <p className="mt-1 text-xs text-red-600">{galleryErrors.location}</p>
                          )}
                        </div>

                        <div className="md:col-span-2">
                          <ImagePickerField
                            label={t.admin.fields.image}
                            value={editingGalleryItem.image}
                            onChange={(next) => {
                              setEditingGalleryItem({...editingGalleryItem, image: next});
                              if (galleryErrors.image) {
                                setGalleryErrors((prev) => ({...prev, image: undefined}));
                              }
                            }}
                            defaultValue={PRESET_IMAGE_ASSETS[6].value}
                            language={language}
                            labels={t.admin.imagePicker}
                          />
                          {galleryErrors.image && (
                            <p className="mt-1 text-xs text-red-600">{galleryErrors.image}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="admin-gallery-caption-id" className={labelClass}>
                            {t.admin.galleryTab.captionIdLabel}
                          </label>
                          <textarea
                            id="admin-gallery-caption-id"
                            rows={3}
                            maxLength={600}
                            value={editingGalleryItem.caption.id}
                            onChange={(e) => {
                              setEditingGalleryItem({
                                ...editingGalleryItem,
                                caption: {...editingGalleryItem.caption, id: e.target.value},
                              });
                              if (galleryErrors.caption) {
                                setGalleryErrors((prev) => ({...prev, caption: undefined}));
                              }
                            }}
                            className={inputClass}
                          />
                          {galleryErrors.caption && (
                            <p className="mt-1 text-xs text-red-600">{galleryErrors.caption}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="admin-gallery-caption-en" className={labelClass}>
                            {t.admin.galleryTab.captionEnLabel}
                          </label>
                          <textarea
                            id="admin-gallery-caption-en"
                            rows={3}
                            maxLength={600}
                            value={editingGalleryItem.caption.en}
                            onChange={(e) =>
                              setEditingGalleryItem({
                                ...editingGalleryItem,
                                caption: {...editingGalleryItem.caption, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2 pt-2">
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingGalleryItem.featured)}
                              onChange={(e) =>
                                setEditingGalleryItem({
                                  ...editingGalleryItem,
                                  featured: e.target.checked,
                                })
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.galleryTab.featuredLabel}</span>
                          </label>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-4">
                        <div>
                          <h2 className="font-display text-xl font-bold text-[#0F172A]">
                            {t.admin.galleryTab.title} ({gallery.length})
                          </h2>
                          <p className="mt-1 text-xs sm:text-sm text-[#64748B] max-w-2xl">
                            {t.admin.galleryTab.subtitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            startEditGalleryItem(createEmptyGalleryItem(gallery.length), true)
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer shadow-sm shrink-0"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{t.admin.galleryTab.addButton}</span>
                        </button>
                      </div>

                      {gallery.length === 0 ? (
                        <div className="rounded-xl bg-white/65 border border-slate-200/80 p-6 text-sm text-[#64748B] leading-relaxed">
                          {t.admin.galleryTab.empty}
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-200/70">
                          {gallery.map((item) => {
                            const delKey = `gal-${item.id}`;
                            return (
                              <div
                                key={item.id}
                                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="w-20 h-14 rounded-lg overflow-hidden bg-[#0B1428] shrink-0 border border-slate-200/80">
                                    <SafeImage
                                      src={item.image}
                                      alt={localize(item.imageAlt)}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1">
                                      <span className="font-semibold text-[#2563EB]">
                                        {item.featured
                                          ? t.admin.featuredBadge
                                          : t.admin.notFeaturedLabel}
                                      </span>
                                      <span>·</span>
                                      <span>{localize(item.categoryLabel)}</span>
                                      <span>·</span>
                                      <span className="font-mono-tabular">{item.capturedDate}</span>
                                      <span>·</span>
                                      <span>{item.location}</span>
                                    </div>
                                    <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                      {localize(item.title)}
                                    </p>
                                    <p className="text-xs text-[#64748B] line-clamp-1">
                                      {localize(item.caption)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    aria-label={`${t.admin.editButton} ${localize(item.title)}`}
                                    onClick={() => startEditGalleryItem(item, false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                                  >
                                    {t.admin.editButton}
                                  </button>
                                  {confirmDeleteKey === delKey ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmDeleteKey(null);
                                          void deleteGalleryItem(item.id)
                                            .then(() => notify('success', t.admin.deleteSuccess))
                                            .catch((err) =>
                                              notify(
                                                'error',
                                                err instanceof Error
                                                  ? err.message
                                                  : t.admin.actionError
                                              )
                                            );
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.confirmDeleteButton}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(null)}
                                        className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.cancelButton}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      aria-label={`${t.admin.deleteButton} ${localize(item.title)}`}
                                      onClick={() => setConfirmDeleteKey(delKey)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{t.admin.deleteButton}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: INSIGHTS */}
              {activeTab === 'insights' && (
                <div className="space-y-6">
                  {editingArticle ? (
                    <form
                      onSubmit={(e) => void handleSaveArticle(e)}
                      className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {isNewArticle ? t.admin.createNewButton : t.admin.editButton}:{' '}
                          {localize(editingArticle.title) || editingArticle.slug}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setEditingArticle(null)}
                            className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                          >
                            {t.admin.cancelButton}
                          </button>
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            {busyAction ? t.admin.savingButton : t.admin.saveButton}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className={labelClass}>{t.admin.fields.titleId}</label>
                          <input
                            type="text"
                            required
                            value={editingArticle.title.id}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                title: {...editingArticle.title, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.titleEn}</label>
                          <input
                            type="text"
                            required
                            value={editingArticle.title.en}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                title: {...editingArticle.title, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.slug}</label>
                          <input
                            type="text"
                            required
                            value={editingArticle.slug}
                            onChange={(e) =>
                              setEditingArticle({...editingArticle, slug: e.target.value})
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="admin-article-category" className={labelClass}>
                            {t.admin.fields.category}
                          </label>
                          <select
                            id="admin-article-category"
                            value={editingArticle.category}
                            onChange={(e) => {
                              const nextKey = e.target.value;
                              const picked = selectableArticleCategories.find(
                                (c) => c.key === nextKey
                              );
                              setEditingArticle({
                                ...editingArticle,
                                category: nextKey,
                                categoryLabel: picked ? {...picked.label} : {id: nextKey, en: nextKey},
                              });
                            }}
                            className={inputClass}
                          >
                            {!selectableArticleCategories.some(
                              (c) => c.key === editingArticle.category
                            ) &&
                              editingArticle.category && (
                                <option value={editingArticle.category}>
                                  {localize(editingArticle.categoryLabel) || editingArticle.category}
                                </option>
                              )}
                            {selectableArticleCategories.map((cat) => (
                              <option key={cat.id} value={cat.key}>
                                {localize(cat.label)}
                              </option>
                            ))}
                          </select>
                          {selectableArticleCategories.length === 0 && (
                            <p className="mt-1 text-xs text-amber-700">
                              {t.admin.insightsCategories.emptyCategoryWarning}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.publishedAt}</label>
                          <input
                            type="text"
                            required
                            value={editingArticle.publishedAt}
                            onChange={(e) =>
                              setEditingArticle({...editingArticle, publishedAt: e.target.value})
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>{t.admin.fields.readingMinutes}</label>
                            <input
                              type="number"
                              min={1}
                              max={120}
                              value={editingArticle.readingMinutes}
                              onChange={(e) =>
                                setEditingArticle({
                                  ...editingArticle,
                                  readingMinutes: Number(e.target.value) || 3,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{t.admin.fields.author}</label>
                            <input
                              type="text"
                              required
                              value={editingArticle.author}
                              onChange={(e) =>
                                setEditingArticle({...editingArticle, author: e.target.value})
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.publishedLabelId}</label>
                          <input
                            type="text"
                            required
                            value={editingArticle.publishedLabel.id}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                publishedLabel: {
                                  ...editingArticle.publishedLabel,
                                  id: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.publishedLabelEn}</label>
                          <input
                            type="text"
                            required
                            value={editingArticle.publishedLabel.en}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                publishedLabel: {
                                  ...editingArticle.publishedLabel,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2">
                          <ImagePickerField
                            label={t.admin.fields.image}
                            value={editingArticle.image}
                            onChange={(next) =>
                              setEditingArticle({...editingArticle, image: next})
                            }
                            defaultValue={PRESET_IMAGE_ASSETS[5].value}
                            language={language}
                            labels={t.admin.imagePicker}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.excerptId}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingArticle.excerpt.id}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                excerpt: {...editingArticle.excerpt, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.excerptEn}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingArticle.excerpt.en}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                excerpt: {...editingArticle.excerpt, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.sectionHeadingId}</label>
                          <input
                            type="text"
                            required
                            value={articleHeadingId}
                            onChange={(e) => setArticleHeadingId(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.sectionHeadingEn}</label>
                          <input
                            type="text"
                            required
                            value={articleHeadingEn}
                            onChange={(e) => setArticleHeadingEn(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.sectionBodyId}</label>
                          <textarea
                            rows={6}
                            required
                            value={articleBodyId}
                            onChange={(e) => setArticleBodyId(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.sectionBodyEn}</label>
                          <textarea
                            rows={6}
                            required
                            value={articleBodyEn}
                            onChange={(e) => setArticleBodyEn(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2 flex flex-wrap items-center gap-6 pt-2">
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingArticle.featured)}
                              onChange={(e) =>
                                setEditingArticle({...editingArticle, featured: e.target.checked})
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.fields.isFeatured}</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingArticle.isDemo)}
                              onChange={(e) =>
                                setEditingArticle({...editingArticle, isDemo: e.target.checked})
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.fields.isDemo}</span>
                          </label>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-6">
                      {/* Insights Categories Manager */}
                      <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/70 pb-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Tag className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                                {t.admin.insightsCategories.title} ({articleCategories.length})
                              </h2>
                            </div>
                            <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl">
                              {t.admin.insightsCategories.subtitle}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => void handleResetArticleCategories()}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white/80 hover:bg-white border border-slate-200 rounded-xl cursor-pointer disabled:opacity-60"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.admin.insightsCategories.resetDefaultButton}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                startEditArticleCategory(
                                  createEmptyArticleCategory(articleCategories.length),
                                  true
                                )
                              }
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer shadow-sm"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                              <span>{t.admin.insightsCategories.addButton}</span>
                            </button>
                          </div>
                        </div>

                        {editingArticleCategory && (
                          <form
                            onSubmit={(e) => void handleSaveArticleCategory(e)}
                            className="rounded-xl bg-white/75 border border-slate-200/90 p-5 space-y-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                              <h3 className="font-display text-base font-bold text-[#0F172A]">
                                {isNewArticleCategory
                                  ? t.admin.insightsCategories.addButton
                                  : `${t.admin.editButton}: ${
                                      localize(editingArticleCategory.label) ||
                                      editingArticleCategory.id
                                    }`}
                              </h3>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingArticleCategory(null);
                                    setArticleCategoryErrors({});
                                  }}
                                  className="px-3.5 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                >
                                  {t.admin.cancelButton}
                                </button>
                                <button
                                  type="submit"
                                  disabled={busyAction}
                                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                                >
                                  {busyAction ? t.admin.savingButton : t.admin.saveButton}
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <label htmlFor="admin-artcat-label-id" className={labelClass}>
                                  {t.admin.insightsCategories.labelIdLabel}
                                </label>
                                <input
                                  id="admin-artcat-label-id"
                                  type="text"
                                  maxLength={80}
                                  value={editingArticleCategory.label.id}
                                  onChange={(e) => {
                                    setEditingArticleCategory({
                                      ...editingArticleCategory,
                                      label: {
                                        ...editingArticleCategory.label,
                                        id: e.target.value,
                                      },
                                    });
                                    if (articleCategoryErrors.labelId) {
                                      setArticleCategoryErrors((prev) => ({
                                        ...prev,
                                        labelId: undefined,
                                      }));
                                    }
                                  }}
                                  className={inputClass}
                                />
                                {articleCategoryErrors.labelId && (
                                  <p className="mt-1 text-xs text-red-600">
                                    {articleCategoryErrors.labelId}
                                  </p>
                                )}
                              </div>

                              <div>
                                <label htmlFor="admin-artcat-label-en" className={labelClass}>
                                  {t.admin.insightsCategories.labelEnLabel}
                                </label>
                                <input
                                  id="admin-artcat-label-en"
                                  type="text"
                                  maxLength={80}
                                  value={editingArticleCategory.label.en}
                                  onChange={(e) => {
                                    setEditingArticleCategory({
                                      ...editingArticleCategory,
                                      label: {
                                        ...editingArticleCategory.label,
                                        en: e.target.value,
                                      },
                                    });
                                    if (articleCategoryErrors.labelEn) {
                                      setArticleCategoryErrors((prev) => ({
                                        ...prev,
                                        labelEn: undefined,
                                      }));
                                    }
                                  }}
                                  className={inputClass}
                                />
                                {articleCategoryErrors.labelEn && (
                                  <p className="mt-1 text-xs text-red-600">
                                    {articleCategoryErrors.labelEn}
                                  </p>
                                )}
                              </div>

                              {editingArticleCategory.id !== 'all' &&
                                editingArticleCategory.key !== 'All' && (
                                  <div>
                                    <label htmlFor="admin-artcat-sort" className={labelClass}>
                                      {t.admin.insightsCategories.sortOrderLabel}
                                    </label>
                                    <input
                                      id="admin-artcat-sort"
                                      type="number"
                                      min={1}
                                      max={1000}
                                      value={editingArticleCategory.sortOrder}
                                      onChange={(e) =>
                                        setEditingArticleCategory({
                                          ...editingArticleCategory,
                                          sortOrder: Math.max(1, Number(e.target.value) || 1),
                                        })
                                      }
                                      className={inputClass}
                                    />
                                  </div>
                                )}
                            </div>
                          </form>
                        )}

                        <p className="text-xs text-[#64748B] leading-relaxed">
                          {t.admin.insightsCategories.syncNote}
                        </p>

                        <div className="divide-y divide-slate-200/70">
                          {articleCategories.map((cat) => {
                            const isAll = cat.id === 'all' || cat.key === 'All';
                            const delKey = `artcat-${cat.id}`;
                            return (
                              <div
                                key={cat.id}
                                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1">
                                    <span className="font-mono-tabular px-2 py-0.5 rounded-md bg-slate-100 text-[#0F172A] font-semibold">
                                      #{cat.sortOrder}
                                    </span>
                                    {isAll && (
                                      <span className="font-semibold text-[#2563EB]">
                                        {t.admin.insightsCategories.allBadge}
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-display text-sm sm:text-base font-bold text-[#0F172A]">
                                    {cat.label.id}
                                    {cat.label.en && cat.label.en !== cat.label.id && (
                                      <span className="ml-2 text-xs font-normal text-[#64748B]">
                                        / {cat.label.en}
                                      </span>
                                    )}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    aria-label={`${t.admin.editButton} ${localize(cat.label)}`}
                                    onClick={() => startEditArticleCategory(cat, false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                                  >
                                    {t.admin.editButton}
                                  </button>
                                  {!isAll &&
                                    (confirmDeleteKey === delKey ? (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setConfirmDeleteKey(null);
                                            void deleteArticleCategory(cat.id)
                                              .then(() => notify('success', t.admin.deleteSuccess))
                                              .catch((err) =>
                                                notify(
                                                  'error',
                                                  err instanceof Error
                                                    ? err.message
                                                    : t.admin.actionError
                                                )
                                              );
                                          }}
                                          className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                        >
                                          {t.admin.confirmDeleteButton}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteKey(null)}
                                          className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                        >
                                          {t.admin.cancelButton}
                                        </button>
                                      </>
                                    ) : (
                                      <button
                                        type="button"
                                        aria-label={`${t.admin.deleteButton} ${localize(cat.label)}`}
                                        onClick={() => setConfirmDeleteKey(delKey)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>{t.admin.deleteButton}</span>
                                      </button>
                                    ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Insights Articles List */}
                      <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <h2 className="font-display text-xl font-bold text-[#0F172A]">
                            {t.admin.tabs.insights} ({articles.length})
                          </h2>
                          <button
                            type="button"
                            onClick={() =>
                              startEditArticle(createEmptyArticle(selectableArticleCategories), true)
                            }
                            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer shadow-sm"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            <span>{t.admin.createNewButton}</span>
                          </button>
                        </div>

                        <div className="divide-y divide-slate-200/70">
                          {articles.map((art) => {
                            const delKey = `art-${art.id}`;
                            return (
                              <div
                                key={art.id}
                                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="w-16 h-11 rounded-lg overflow-hidden bg-[#0B1428] shrink-0 border border-slate-200/80">
                                    <SafeImage
                                      src={art.image}
                                      alt={localize(art.imageAlt)}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1">
                                      <span className="font-semibold text-[#2563EB]">
                                        {art.featured
                                          ? t.admin.featuredBadge
                                          : t.admin.notFeaturedLabel}
                                      </span>
                                      <span>·</span>
                                      <span>
                                        {localize(
                                          resolveArticleCategoryLabel(art, articleCategories)
                                        )}
                                      </span>
                                      <span>·</span>
                                      <span>{localize(art.publishedLabel)}</span>
                                    </div>
                                    <p className="font-display text-base font-bold text-[#0F172A] truncate">
                                      {localize(art.title)}
                                    </p>
                                    <p className="text-xs text-[#64748B] line-clamp-1">
                                      {localize(art.excerpt)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => startEditArticle(art, false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                                  >
                                    {t.admin.editButton}
                                  </button>
                                  {confirmDeleteKey === delKey ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmDeleteKey(null);
                                          void deleteArticle(art.id).then(() =>
                                            notify('success', t.admin.deleteSuccess)
                                          );
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.confirmDeleteButton}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(null)}
                                        className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.cancelButton}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(delKey)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{t.admin.deleteButton}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: DIVISIONS & SERVICES */}
              {activeTab === 'divisions' && (
                <div className="space-y-8">
                  {/* Divisions Editor / List */}
                  {editingDivision ? (
                    <form
                      onSubmit={(e) => void handleSaveDivision(e)}
                      className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {t.admin.editButton}: {editingDivision.name}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setEditingDivision(null)}
                            className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                          >
                            {t.admin.cancelButton}
                          </button>
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            {busyAction ? t.admin.savingButton : t.admin.saveButton}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className={labelClass}>{t.admin.fields.name}</label>
                          <input
                            type="text"
                            required
                            value={editingDivision.name}
                            onChange={(e) =>
                              setEditingDivision({...editingDivision, name: e.target.value})
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.icon}</label>
                          <select
                            value={editingDivision.icon}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                icon: e.target.value as DivisionIconName,
                              })
                            }
                            className={inputClass}
                          >
                            {DIVISION_ICONS.map((ic) => (
                              <option key={ic} value={ic}>
                                {ic}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.shortLabelId}</label>
                          <input
                            type="text"
                            required
                            value={editingDivision.shortLabel.id}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                shortLabel: {...editingDivision.shortLabel, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.shortLabelEn}</label>
                          <input
                            type="text"
                            required
                            value={editingDivision.shortLabel.en}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                shortLabel: {...editingDivision.shortLabel, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescId}</label>
                          <textarea
                            rows={3}
                            required
                            value={editingDivision.description.id}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                description: {...editingDivision.description, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescEn}</label>
                          <textarea
                            rows={3}
                            required
                            value={editingDivision.description.en}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                description: {...editingDivision.description, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.overviewId}</label>
                          <textarea
                            rows={3}
                            required
                            value={editingDivision.extendedOverview.id}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                extendedOverview: {
                                  ...editingDivision.extendedOverview,
                                  id: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.overviewEn}</label>
                          <textarea
                            rows={3}
                            required
                            value={editingDivision.extendedOverview.en}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                extendedOverview: {
                                  ...editingDivision.extendedOverview,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.methodologyId}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingDivision.methodology.id}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                methodology: {...editingDivision.methodology, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.methodologyEn}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingDivision.methodology.en}
                            onChange={(e) =>
                              setEditingDivision({
                                ...editingDivision,
                                methodology: {...editingDivision.methodology, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.focusAreasId}</label>
                          <textarea
                            rows={4}
                            value={divFocusIdText}
                            onChange={(e) => setDivFocusIdText(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.focusAreasEn}</label>
                          <textarea
                            rows={4}
                            value={divFocusEnText}
                            onChange={(e) => setDivFocusEnText(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-4">
                      <h2 className="font-display text-xl font-bold text-[#0F172A]">
                        {t.nav.divisions} ({divisions.length})
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {divisions.map((div) => (
                          <div
                            key={div.id}
                            className="border border-slate-200/80 bg-white/60 rounded-xl p-4 flex items-start justify-between gap-4"
                          >
                            <div>
                              <p className="font-display text-base font-bold text-[#0F172A]">
                                {div.name}
                              </p>
                              <p className="text-xs text-[#2563EB] mt-0.5">
                                {localize(div.shortLabel)}
                              </p>
                              <p className="text-xs text-[#64748B] mt-2 line-clamp-2">
                                {localize(div.description)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => startEditDivision(div)}
                              className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer shrink-0"
                            >
                              {t.admin.editButton}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Services Editor / List */}
                  {editingService ? (
                    <form
                      onSubmit={(e) => void handleSaveService(e)}
                      className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {isNewService ? t.admin.createNewButton : t.admin.editButton}:{' '}
                          {localize(editingService.name) || editingService.id}
                        </h2>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setEditingService(null)}
                            className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                          >
                            {t.admin.cancelButton}
                          </button>
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            {busyAction ? t.admin.savingButton : t.admin.saveButton}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className={labelClass}>{t.admin.fields.nameId}</label>
                          <input
                            type="text"
                            required
                            value={editingService.name.id}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                name: {...editingService.name, id: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.nameEn}</label>
                          <input
                            type="text"
                            required
                            value={editingService.name.en}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                name: {...editingService.name, en: e.target.value},
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.division}</label>
                          <select
                            value={editingService.divisionId}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                divisionId: e.target.value as ServiceItem['divisionId'],
                              })
                            }
                            className={inputClass}
                          >
                            {divisions.map((div) => (
                              <option key={div.id} value={div.id}>
                                {div.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className={labelClass}>{t.admin.fields.number}</label>
                            <input
                              type="text"
                              required
                              value={editingService.number}
                              onChange={(e) =>
                                setEditingService({...editingService, number: e.target.value})
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{t.admin.fields.icon}</label>
                            <select
                              value={editingService.icon}
                              onChange={(e) =>
                                setEditingService({
                                  ...editingService,
                                  icon: e.target.value as ServiceIconName,
                                })
                              }
                              className={inputClass}
                            >
                              {SERVICE_ICONS.map((ic) => (
                                <option key={ic} value={ic}>
                                  {ic}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>{t.admin.fields.sortOrder}</label>
                            <input
                              type="number"
                              min={0}
                              max={1000}
                              value={editingService.sortOrder ?? 0}
                              onChange={(e) =>
                                setEditingService({
                                  ...editingService,
                                  sortOrder: Number(e.target.value) || 0,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescId}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingService.shortDescription.id}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                shortDescription: {
                                  ...editingService.shortDescription,
                                  id: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.shortDescEn}</label>
                          <textarea
                            rows={2}
                            required
                            value={editingService.shortDescription.en}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                shortDescription: {
                                  ...editingService.shortDescription,
                                  en: e.target.value,
                                },
                              })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>{t.admin.fields.scopeDetailsId}</label>
                          <textarea
                            rows={4}
                            value={serviceScopeIdText}
                            onChange={(e) => setServiceScopeIdText(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.admin.fields.scopeDetailsEn}</label>
                          <textarea
                            rows={4}
                            value={serviceScopeEnText}
                            onChange={(e) => setServiceScopeEnText(e.target.value)}
                            className={inputClass}
                          />
                        </div>

                        <div className="md:col-span-2 pt-2">
                          <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingService.featured)}
                              onChange={(e) =>
                                setEditingService({...editingService, featured: e.target.checked})
                              }
                              className="w-4 h-4 rounded border-slate-300 text-[#2563EB]"
                            />
                            <span>{t.admin.fields.isFeatured}</span>
                          </label>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {t.nav.services} ({services.length})
                        </h2>
                        <button
                          type="button"
                          onClick={() => startEditService(createEmptyService(), true)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer shadow-sm"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{t.admin.createNewButton}</span>
                        </button>
                      </div>

                      <div className="divide-y divide-slate-200/70">
                        {services.map((svc) => {
                          const delKey = `svc-${svc.id}`;
                          return (
                            <div
                              key={svc.id}
                              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs text-[#64748B] mb-0.5">
                                  <span className="font-mono-tabular font-semibold text-[#0F172A]">
                                    {svc.number}
                                  </span>
                                  <span>·</span>
                                  <span className="font-semibold text-[#2563EB]">
                                    {svc.featured
                                      ? t.admin.featuredBadge
                                      : t.admin.notFeaturedLabel}
                                  </span>
                                </div>
                                <p className="font-display text-sm sm:text-base font-bold text-[#0F172A]">
                                  {localize(svc.name)}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditService(svc, false)}
                                  className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-slate-200 rounded-lg cursor-pointer"
                                >
                                  {t.admin.editButton}
                                </button>
                                {confirmDeleteKey === delKey ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmDeleteKey(null);
                                        void deleteService(svc.id).then(() =>
                                          notify('success', t.admin.deleteSuccess)
                                        );
                                      }}
                                      className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                    >
                                      {t.admin.confirmDeleteButton}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(null)}
                                      className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                    >
                                      {t.admin.cancelButton}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteKey(delKey)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.admin.deleteButton}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: INBOX MESSAGES */}
              {activeTab === 'messages' && (
                <div className="liquid-glass-light rounded-2xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/70 pb-5">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#0F172A]">
                        {t.admin.messagesTab.title} ({contactMessages.length})
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                        {t.admin.messagesTab.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          {id: 'all', label: t.admin.messagesTab.filterAll},
                          {id: 'new', label: t.admin.messagesTab.statusLabels.new},
                          {id: 'read', label: t.admin.messagesTab.statusLabels.read},
                          {id: 'replied', label: t.admin.messagesTab.statusLabels.replied},
                          {id: 'archived', label: t.admin.messagesTab.statusLabels.archived},
                        ] as const
                      ).map((flt) => (
                        <button
                          key={flt.id}
                          type="button"
                          onClick={() => setMessageStatusFilter(flt.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            messageStatusFilter === flt.id
                              ? 'bg-[#0B1428] text-white'
                              : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A]'
                          }`}
                        >
                          {flt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const filteredMessages =
                      messageStatusFilter === 'all'
                        ? contactMessages
                        : contactMessages.filter((item) => item.status === messageStatusFilter);

                    if (filteredMessages.length === 0) {
                      return (
                        <div className="rounded-xl bg-[#F1F5F9] border border-slate-200 p-8 text-center text-sm text-[#64748B]">
                          {t.admin.messagesTab.empty}
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        {filteredMessages.map((msg) => {
                          const delKey = `msg-${msg.id}`;
                          const formattedDate = msg.createdAtMillis
                            ? new Date(msg.createdAtMillis).toLocaleString(
                                language === 'id' ? 'id-ID' : 'en-US',
                                {
                                  dateStyle: 'medium',
                                  timeStyle: 'short',
                                }
                              )
                            : '-';
                          const replySubject = `Re: ${msg.subject}`;
                          const mailtoHref = `mailto:${encodeURIComponent(
                            msg.email
                          )}?subject=${encodeURIComponent(replySubject)}`;

                          return (
                            <article
                              key={msg.id}
                              className="border border-slate-200 rounded-xl p-5 space-y-4 bg-white"
                            >
                              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                                    <span
                                      className={`font-semibold px-2 py-0.5 rounded ${
                                        msg.status === 'new'
                                          ? 'bg-[#2563EB] text-white'
                                          : msg.status === 'replied'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-[#F1F5F9] text-[#475569]'
                                      }`}
                                    >
                                      {t.admin.messagesTab.statusLabels[msg.status]}
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono-tabular">{msg.id}</span>
                                    <span>·</span>
                                    <span>
                                      {t.admin.messagesTab.receivedAtLabel}: {formattedDate}
                                    </span>
                                  </div>
                                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A] pt-1">
                                    {msg.subject}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-[#475569]">
                                    <span className="text-[#64748B]">
                                      {t.admin.messagesTab.senderLabel}:{' '}
                                    </span>
                                    <span className="font-semibold text-[#0F172A]">
                                      {msg.fullName}
                                    </span>{' '}
                                    &lt;{msg.email}&gt;
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <select
                                    aria-label={t.admin.messagesTab.statusUpdateLabel}
                                    value={msg.status}
                                    disabled={busyAction}
                                    onChange={(e) => {
                                      const nextStatus = e.target.value as ContactMessageStatus;
                                      setBusyAction(true);
                                      void updateContactMessageStatus(msg.id, nextStatus)
                                        .then(() => notify('success', t.admin.saveSuccess))
                                        .catch((err) =>
                                          notify(
                                            'error',
                                            err instanceof Error ? err.message : t.admin.actionError
                                          )
                                        )
                                        .finally(() => setBusyAction(false));
                                    }}
                                    className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                  >
                                    <option value="new">
                                      {t.admin.messagesTab.statusLabels.new}
                                    </option>
                                    <option value="read">
                                      {t.admin.messagesTab.statusLabels.read}
                                    </option>
                                    <option value="replied">
                                      {t.admin.messagesTab.statusLabels.replied}
                                    </option>
                                    <option value="archived">
                                      {t.admin.messagesTab.statusLabels.archived}
                                    </option>
                                  </select>

                                  <a
                                    href={mailtoHref}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
                                  >
                                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.admin.messagesTab.replyEmailButton}</span>
                                  </a>

                                  {confirmDeleteKey === delKey ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmDeleteKey(null);
                                          setBusyAction(true);
                                          void deleteContactMessage(msg.id)
                                            .then(() => notify('success', t.admin.deleteSuccess))
                                            .catch((err) =>
                                              notify(
                                                'error',
                                                err instanceof Error
                                                  ? err.message
                                                  : t.admin.actionError
                                              )
                                            )
                                            .finally(() => setBusyAction(false));
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.confirmDeleteButton}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(null)}
                                        className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.cancelButton}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(delKey)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{t.admin.deleteButton}</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="rounded-lg bg-[#F1F5F9] border border-slate-200 p-4 text-sm text-[#0F172A] whitespace-pre-wrap leading-relaxed">
                                {msg.message}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* TAB 7: ADMINS */}
              {activeTab === 'admins' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-6">
                    <div className="liquid-glass-light rounded-2xl p-6 space-y-3">
                      <h2 className="font-display text-lg font-bold text-[#0F172A]">
                        {t.admin.adminsTab.primaryTitle}
                      </h2>
                      <div className="rounded-xl bg-white/70 border border-slate-200/80 p-4 text-sm space-y-1">
                        <p className="font-semibold text-[#0F172A]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
                        <p className="text-xs text-[#64748B] font-mono-tabular break-all">
                          {t.admin.uidLabel}: {user.uid}
                        </p>
                      </div>
                    </div>

                    <div className="liquid-glass-light rounded-2xl p-6 space-y-4">
                      <h2 className="font-display text-lg font-bold text-[#0F172A]">
                        {t.admin.adminsTab.additionalTitle} ({admins.length})
                      </h2>
                      {admins.length === 0 ? (
                        <p className="text-sm text-[#64748B]">{t.admin.adminsTab.emptyAdditional}</p>
                      ) : (
                        <div className="divide-y divide-slate-200/70">
                          {admins.map((item) => {
                            const delKey = `adm-${item.uid}`;
                            return (
                              <div
                                key={item.uid}
                                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#0F172A]">
                                    {item.label} — {item.email}
                                  </p>
                                  <p className="text-xs text-[#64748B] font-mono-tabular break-all">
                                    UID: {item.uid}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  {confirmDeleteKey === delKey ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmDeleteKey(null);
                                          void removeAdminUser(item.uid).then(() =>
                                            notify('success', t.admin.deleteSuccess)
                                          );
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.confirmDeleteButton}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteKey(null)}
                                        className="px-3 py-1.5 text-xs font-semibold text-[#64748B] border border-slate-200 rounded-lg cursor-pointer"
                                      >
                                        {t.admin.cancelButton}
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteKey(delKey)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{t.admin.deleteButton}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => void handleAddAdmin(e)}
                    className="lg:col-span-5 liquid-glass-light rounded-2xl p-6 space-y-4 self-start"
                  >
                    <h2 className="font-display text-lg font-bold text-[#0F172A]">
                      {t.admin.adminsTab.addTitle}
                    </h2>
                    <p className="text-xs text-[#64748B] leading-relaxed">
                      {t.admin.adminsTab.addDesc}
                    </p>
                    <div>
                      <label className={labelClass}>{t.admin.fields.adminUid}</label>
                      <input
                        type="text"
                        required
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>{t.admin.fields.adminEmail}</label>
                      <input
                        type="email"
                        required
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>{t.admin.fields.adminLabel}</label>
                      <input
                        type="text"
                        required
                        value={newAdminLabel}
                        onChange={(e) => setNewAdminLabel(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busyAction}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{t.admin.adminsTab.addButton}</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
