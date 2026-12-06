import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  Mail,
  MessageCircle,
  ShoppingBag,
  X,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {useSearchParams} from 'react-router-dom';
import {Button} from '../components/Button';
import {ProductCard} from '../components/Cards';
import {PageHead} from '../components/PageHead';
import {RevealSection} from '../components/RevealSection';
import {SafeImage} from '../components/SafeImage';
import {useFirebase} from '../context/FirebaseContext';
import {useLanguage} from '../context/LanguageContext';
import type {
  ProductCategory,
  ProductItem,
  ProductOrderFormErrors,
  ProductOrderFormValues,
} from '../types';
import {buildMailtoUrl} from '../utils/cmsPayloads';
import {filterProductsByCategory} from '../utils/filters';
import {getProductAllImages} from '../utils/imageMedia';
import {
  buildProductOrderWhatsAppUrl,
  validateProductOrderForm,
} from '../utils/validation';

const PRODUCT_CATEGORIES: {value: ProductCategory | 'All'; idLabel: string; enLabel: string}[] = [
  {value: 'All', idLabel: 'Semua', enLabel: 'All'},
  {value: 'Software', idLabel: 'Perangkat Lunak', enLabel: 'Software'},
  {value: 'Web Applications', idLabel: 'Aplikasi Web', enLabel: 'Web Applications'},
  {value: 'Digital Tools', idLabel: 'Perangkat Digital', enLabel: 'Digital Tools'},
  {value: 'Technology Products', idLabel: 'Produk Teknologi', enLabel: 'Technology Products'},
];

const INITIAL_ORDER_VALUES: ProductOrderFormValues = {
  customerName: '',
  customerEmail: '',
  customerWhatsapp: '',
  quantity: 1,
  notes: '',
};

export function ProductsPage() {
  const {language, t, localize} = useLanguage();
  const {products, contactSettings, submitProductOrder} = useFirebase();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'All'>('All');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [modalMode, setModalMode] = useState<'details' | 'order'>('details');
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const [orderValues, setOrderValues] = useState<ProductOrderFormValues>(INITIAL_ORDER_VALUES);
  const [orderErrors, setOrderErrors] = useState<ProductOrderFormErrors>({});
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderSubmitError, setOrderSubmitError] = useState('');
  const [submittedOrderId, setSubmittedOrderId] = useState('');

  const openProductModal = (product: ProductItem, mode: 'details' | 'order' = 'details') => {
    setSelectedProduct(product);
    setModalMode(mode);
    setActivePhotoIndex(0);
    setOrderErrors({});
    setOrderSubmitError('');
    setSubmittedOrderId('');
  };

  useEffect(() => {
    const itemSlug = searchParams.get('item');
    const wantsOrder = searchParams.get('order') === '1';
    if (itemSlug) {
      const match = products.find((p) => p.slug === itemSlug);
      if (match) {
        setSelectedProduct(match);
        setModalMode(wantsOrder ? 'order' : 'details');
        setActivePhotoIndex(0);
      }
    }
  }, [searchParams, products]);

  const filteredProducts = filterProductsByCategory(products, activeCategory);

  const closeDetail = () => {
    setSelectedProduct(null);
    setModalMode('details');
    setActivePhotoIndex(0);
    setOrderErrors({});
    setOrderSubmitError('');
    setSubmittedOrderId('');
    if (searchParams.has('item') || searchParams.has('order')) {
      searchParams.delete('item');
      searchParams.delete('order');
      setSearchParams(searchParams, {replace: true});
    }
  };

  const selectedImages = selectedProduct ? getProductAllImages(selectedProduct) : [];
  const safePhotoIdx =
    selectedImages.length > 0 ? Math.min(activePhotoIndex, selectedImages.length - 1) : 0;
  const activeImageSrc = selectedImages[safePhotoIdx] || '';

  const showPrevPhoto = () => {
    if (selectedImages.length <= 1) return;
    setActivePhotoIndex((prev) => (prev - 1 + selectedImages.length) % selectedImages.length);
  };

  const showNextPhoto = () => {
    if (selectedImages.length <= 1) return;
    setActivePhotoIndex((prev) => (prev + 1) % selectedImages.length);
  };

  const handleOrderChange = (
    field: keyof ProductOrderFormValues,
    value: string | number
  ) => {
    setOrderValues((prev) => ({...prev, [field]: value}));
    if (orderErrors[field]) {
      setOrderErrors((prev) => ({...prev, [field]: undefined}));
    }
    if (orderSubmitError) {
      setOrderSubmitError('');
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const result = validateProductOrderForm(orderValues, language);
    if (!result.isValid) {
      setOrderErrors(result.errors);
      return;
    }

    setOrderErrors({});
    setOrderSubmitError('');
    setSubmittingOrder(true);
    try {
      const refId = await submitProductOrder(selectedProduct, orderValues, language);
      setSubmittedOrderId(refId);
    } catch {
      setOrderSubmitError(t.products.orderSubmitError);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const resetOrderFlow = () => {
    setOrderValues(INITIAL_ORDER_VALUES);
    setOrderErrors({});
    setOrderSubmitError('');
    setSubmittedOrderId('');
  };

  const inputClass = (hasError?: boolean) =>
    `w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-white/85 border rounded-xl transition-colors focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2563EB] ${
      hasError ? 'border-red-500 bg-red-50/30' : 'border-slate-200'
    }`;

  return (
    <>
      <PageHead title={t.products.pageTitle} description={t.products.pageDescription} />

      <section className="dilux-glass-canvas-dark text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#60A5FA] mb-3">
            {t.products.headerKicker}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight max-w-3xl">
            {t.products.headerTitle}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            {t.products.headerSubtitle}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 dilux-glass-canvas-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection delayIndex={0}>
            <div className="mb-8 rounded-2xl liquid-glass-light p-4 sm:p-5 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-sm text-[#0F172A] leading-relaxed">{t.products.demoBanner}</p>
            </div>
          </RevealSection>

          <RevealSection delayIndex={1}>
            <div
              role="group"
              aria-label="Product categories"
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 liquid-glass-control rounded-2xl mb-8"
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setActiveCategory(cat.value)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    activeCategory === cat.value
                      ? 'bg-[#0B1428] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white/60'
                  }`}
                >
                  {language === 'id' ? cat.idLabel : cat.enLabel}
                </button>
              ))}
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProducts.map((product, idx) => (
              <RevealSection key={`${activeCategory}-${product.id}`} delayIndex={idx} variant="scale" className="flex">
                <ProductCard
                  product={product}
                  onSelect={(item) => openProductModal(item, 'details')}
                  onOrder={(item) => openProductModal(item, 'order')}
                />
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {selectedProduct &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-detail-title"
            className="fixed inset-0 z-[70] bg-[#0B1428]/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
          >
            <div className="bg-white/95 backdrop-blur-2xl rounded-2xl border border-white/90 max-w-3xl w-full overflow-hidden shadow-2xl ring-1 ring-slate-900/10 max-h-[92vh] flex flex-col">
              {/* Multi-photo hero showcase */}
              <div
                className={`${
                  modalMode === 'order' ? 'h-40 sm:h-48' : 'h-56 sm:h-72'
                } w-full overflow-hidden bg-[#0B1428] relative shrink-0 liquid-glass-sheen transition-all duration-200`}
              >
                <SafeImage
                  src={activeImageSrc}
                  alt={`${localize(selectedProduct.imageAlt)}${
                    selectedImages.length > 1 ? ` (${safePhotoIdx + 1}/${selectedImages.length})` : ''
                  }`}
                  className="w-full h-full object-cover"
                  eager
                />

                {selectedImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevPhoto}
                      aria-label={t.products.prevPhotoLabel}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-xl bg-white/85 backdrop-blur-md border border-white text-[#0F172A] flex items-center justify-center hover:bg-white shadow-md cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNextPhoto}
                      aria-label={t.products.nextPhotoLabel}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-xl bg-white/85 backdrop-blur-md border border-white text-[#0F172A] flex items-center justify-center hover:bg-white shadow-md cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <div className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-[#0B1428]/75 backdrop-blur-md border border-white/20 text-xs font-mono-tabular font-semibold text-white">
                      {safePhotoIdx + 1} / {selectedImages.length}
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={closeDetail}
                  aria-label={`${t.products.closeDetail} (${selectedProduct.name})`}
                  className="absolute top-3 right-3 z-10 w-9 h-9 rounded-xl bg-white/90 backdrop-blur-md border border-white text-[#0F172A] flex items-center justify-center hover:bg-white shadow-md cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Thumbnail Strip when product has > 1 photo */}
              {selectedImages.length > 1 && (
                <div className="px-5 sm:px-6 pt-2.5 pb-2 bg-slate-50/90 border-b border-slate-200/70 flex items-center gap-2 overflow-x-auto shrink-0">
                  {selectedImages.map((imgUrl, idx) => {
                    const isActive = idx === safePhotoIdx;
                    return (
                      <button
                        key={`${selectedProduct.id}-thumb-${idx}`}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`${t.products.selectPhotoLabel} ${idx + 1}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={`w-16 h-10 sm:w-20 sm:h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                          isActive
                            ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25 opacity-100'
                            : 'border-white/80 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={imgUrl}
                          alt={`${selectedProduct.name} ${idx + 1}`}
                          className="w-full h-full object-cover"
                          eager
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="p-5 sm:p-7 overflow-y-auto space-y-5">
              {/* Top product header & Details / Order mode toggle */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1.5">
                    {selectedProduct.isDemo && (
                      <>
                        <span className="font-semibold text-[#2563EB]">{t.common.demoLabel}</span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span>{localize(selectedProduct.categoryLabel)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{localize(selectedProduct.status)}</span>
                    {selectedImages.length > 1 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {selectedImages.length} {t.products.photoCountLabel}
                        </span>
                      </>
                    )}
                  </div>
                  <h2
                    id="product-detail-title"
                    className="font-display text-2xl font-bold text-[#0F172A]"
                  >
                    {selectedProduct.name}
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Product modal view"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0 self-start"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modalMode === 'details'}
                    onClick={() => setModalMode('details')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      modalMode === 'details'
                        ? 'bg-[#0B1428] text-white shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.products.detailsTabLabel}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modalMode === 'order'}
                    onClick={() => setModalMode('order')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      modalMode === 'order'
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.products.orderTabLabel}</span>
                  </button>
                </div>
              </div>

              {modalMode === 'details' ? (
                <>
                  <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                    {localize(selectedProduct.fullDescription)}
                  </p>

                  <div className="pt-5 border-t border-slate-200/70">
                    <h3 className="text-xs font-semibold tracking-wider text-[#0F172A] mb-3">
                      {t.products.capabilitiesTitle}
                    </h3>
                    <ul className="space-y-2">
                      {selectedProduct.capabilities[language].map((cap) => (
                        <li key={cap} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                          <Check className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-end gap-3">
                    <Button variant="outline" onClick={closeDetail}>
                      {t.products.closeDetail}
                    </Button>
                    <Button
                      to={`/contact?subject=${encodeURIComponent(selectedProduct.name)}`}
                      variant="outline"
                    >
                      {t.products.inquireProduct}
                    </Button>
                    <Button
                      variant="primary"
                      onClick={() => setModalMode('order')}
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>{t.products.orderButton}</span>
                    </Button>
                  </div>
                </>
              ) : submittedOrderId ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-5 sm:p-6 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        {t.products.orderSuccessTitle}
                      </h3>
                      <p className="mt-1 text-sm text-[#475569] leading-relaxed">
                        {t.products.orderSuccessBody}
                      </p>
                      <p className="mt-2.5 text-xs font-semibold text-emerald-800 font-mono-tabular">
                        {t.products.orderRefLabel}: {submittedOrderId}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white/85 border border-emerald-200/70 p-4 text-xs sm:text-sm space-y-1.5 text-[#0F172A]">
                    <p>
                      <span className="text-[#64748B]">{t.products.orderNameLabel}:</span>{' '}
                      <strong>{orderValues.customerName}</strong>
                    </p>
                    <p>
                      <span className="text-[#64748B]">{t.products.orderQtyLabel}:</span>{' '}
                      <strong className="font-mono-tabular">{orderValues.quantity}</strong>
                    </p>
                    <p className="text-[#475569]">{orderValues.notes}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildProductOrderWhatsAppUrl(
                        selectedProduct.name,
                        orderValues,
                        language,
                        contactSettings.whatsappUrl,
                        submittedOrderId
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0B1428] hover:bg-[#142B4D] rounded-xl transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{t.products.followUpWhatsapp}</span>
                    </a>
                    <a
                      href={`${buildMailtoUrl(contactSettings.email)}?subject=${encodeURIComponent(
                        `[Order ${submittedOrderId}] ${selectedProduct.name}`
                      )}&body=${encodeURIComponent(
                        `${orderValues.customerName} (${orderValues.customerWhatsapp})\nQty: ${orderValues.quantity}\n\n${orderValues.notes}`
                      )}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>{t.products.followUpEmail}</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetOrderFlow}
                      className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      {t.products.orderAnotherButton}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={(e) => void handleOrderSubmit(e)} noValidate className="space-y-4">
                  <div className="rounded-xl bg-[#EEF3FA]/80 border border-slate-200/80 p-3.5 text-xs text-[#475569] leading-relaxed">
                    <p className="font-semibold text-[#0F172A]">{t.products.orderTitle}</p>
                    <p className="mt-0.5">{t.products.orderSubtitle}</p>
                  </div>

                  {orderSubmitError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700"
                    >
                      {orderSubmitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="order-customer-name" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t.products.orderNameLabel}
                      </label>
                      <input
                        id="order-customer-name"
                        type="text"
                        value={orderValues.customerName}
                        onChange={(e) => handleOrderChange('customerName', e.target.value)}
                        placeholder={t.products.orderNamePlaceholder}
                        aria-invalid={Boolean(orderErrors.customerName)}
                        className={inputClass(Boolean(orderErrors.customerName))}
                      />
                      {orderErrors.customerName && (
                        <p className="mt-1 text-xs text-red-600">{orderErrors.customerName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="order-customer-email" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t.products.orderEmailLabel}
                      </label>
                      <input
                        id="order-customer-email"
                        type="email"
                        value={orderValues.customerEmail}
                        onChange={(e) => handleOrderChange('customerEmail', e.target.value)}
                        placeholder={t.products.orderEmailPlaceholder}
                        aria-invalid={Boolean(orderErrors.customerEmail)}
                        className={inputClass(Boolean(orderErrors.customerEmail))}
                      />
                      {orderErrors.customerEmail && (
                        <p className="mt-1 text-xs text-red-600">{orderErrors.customerEmail}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="order-customer-wa" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t.products.orderWhatsappLabel}
                      </label>
                      <input
                        id="order-customer-wa"
                        type="tel"
                        value={orderValues.customerWhatsapp}
                        onChange={(e) => handleOrderChange('customerWhatsapp', e.target.value)}
                        placeholder={t.products.orderWhatsappPlaceholder}
                        aria-invalid={Boolean(orderErrors.customerWhatsapp)}
                        className={inputClass(Boolean(orderErrors.customerWhatsapp))}
                      />
                      {orderErrors.customerWhatsapp && (
                        <p className="mt-1 text-xs text-red-600">{orderErrors.customerWhatsapp}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="order-quantity" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t.products.orderQtyLabel}
                      </label>
                      <input
                        id="order-quantity"
                        type="number"
                        min={1}
                        max={1000}
                        value={orderValues.quantity}
                        onChange={(e) => handleOrderChange('quantity', Number(e.target.value) || 0)}
                        aria-invalid={Boolean(orderErrors.quantity)}
                        className={inputClass(Boolean(orderErrors.quantity))}
                      />
                      {orderErrors.quantity && (
                        <p className="mt-1 text-xs text-red-600">{orderErrors.quantity}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="order-notes" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      {t.products.orderNotesLabel}
                    </label>
                    <textarea
                      id="order-notes"
                      rows={3}
                      value={orderValues.notes}
                      onChange={(e) => handleOrderChange('notes', e.target.value)}
                      placeholder={t.products.orderNotesPlaceholder}
                      aria-invalid={Boolean(orderErrors.notes)}
                      className={inputClass(Boolean(orderErrors.notes))}
                    />
                    {orderErrors.notes && (
                      <p className="mt-1 text-xs text-red-600">{orderErrors.notes}</p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                    <Button variant="outline" onClick={() => setModalMode('details')}>
                      {t.products.backToDetailButton}
                    </Button>
                    <button
                      type="submit"
                      disabled={submittingOrder}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                    >
                      {submittingOrder ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>
                        {submittingOrder ? t.products.orderSubmittingButton : t.products.orderSubmitButton}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
