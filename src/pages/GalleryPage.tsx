import {ChevronLeft, ChevronRight, Expand, X} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {PageHead} from '../components/PageHead';
import {RevealSection} from '../components/RevealSection';
import {SafeImage} from '../components/SafeImage';
import {useFirebase} from '../context/FirebaseContext';
import {useLanguage} from '../context/LanguageContext';
import type {GalleryCategory, GalleryItem} from '../types';
import {GALLERY_CATEGORY_MAP} from '../utils/cmsPayloads';
import {filterGalleryByCategory} from '../utils/filters';

const GALLERY_CATEGORY_OPTIONS: {value: GalleryCategory | 'All'; idLabel: string; enLabel: string}[] = [
  {value: 'All', idLabel: 'Semua', enLabel: 'All'},
  ...(Object.keys(GALLERY_CATEGORY_MAP) as GalleryCategory[]).map((key) => ({
    value: key,
    idLabel: GALLERY_CATEGORY_MAP[key].id,
    enLabel: GALLERY_CATEGORY_MAP[key].en,
  })),
];

export function GalleryPage() {
  const {language, t, localize} = useLanguage();
  const {gallery} = useFirebase();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(() => searchParams.get('item'));

  useEffect(() => {
    const queryItemId = searchParams.get('item');
    if (queryItemId && gallery.some((g) => g.id === queryItemId)) {
      setSelectedId(queryItemId);
    }
  }, [searchParams, gallery]);

  const filteredItems = filterGalleryByCategory(gallery, activeCategory);
  const lightboxList =
    selectedId && filteredItems.some((item) => item.id === selectedId) ? filteredItems : gallery;
  const activeIndex = selectedId ? lightboxList.findIndex((item) => item.id === selectedId) : -1;
  const activeItem: GalleryItem | null = activeIndex >= 0 ? lightboxList[activeIndex] : null;

  const openLightbox = (id: string) => {
    setSelectedId(id);
  };

  const closeLightbox = useCallback(() => {
    setSelectedId(null);
    if (searchParams.has('item')) {
      setSearchParams({}, {replace: true});
    }
  }, [searchParams, setSearchParams]);

  const goToPrev = useCallback(() => {
    if (lightboxList.length === 0 || activeIndex < 0) {
      return;
    }
    const prevIdx = (activeIndex - 1 + lightboxList.length) % lightboxList.length;
    setSelectedId(lightboxList[prevIdx].id);
  }, [lightboxList, activeIndex]);

  const goToNext = useCallback(() => {
    if (lightboxList.length === 0 || activeIndex < 0) {
      return;
    }
    const nextIdx = (activeIndex + 1) % lightboxList.length;
    setSelectedId(lightboxList[nextIdx].id);
  }, [lightboxList, activeIndex]);

  useEffect(() => {
    if (!activeItem) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        goToPrev();
      } else if (event.key === 'ArrowRight') {
        goToNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItem, closeLightbox, goToPrev, goToNext]);

  const showBentoLead = activeCategory === 'All' && filteredItems.length >= 2;
  const bentoLeadItems = showBentoLead ? filteredItems.slice(0, 2) : [];
  const remainingGridItems = showBentoLead ? filteredItems.slice(2) : filteredItems;

  return (
    <>
      <PageHead title={t.gallery.pageTitle} description={t.gallery.pageDescription} />

      <section className="dilux-glass-canvas-dark text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#60A5FA] mb-3">
              {t.gallery.headerKicker}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight max-w-3xl">
              {t.gallery.headerTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {t.gallery.headerSubtitle}
            </p>
          </div>

          <div className="liquid-glass-dark rounded-2xl px-5 py-3.5 shrink-0 self-start md:self-auto">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA]">
              {t.gallery.totalPhotosLabel}
            </p>
            <p className="font-mono-tabular text-2xl font-bold text-white mt-0.5">
              {gallery.length}
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 dilux-glass-canvas-light min-h-[55vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection delayIndex={0}>
            <div
              role="group"
              aria-label="Gallery category filters"
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 liquid-glass-control rounded-2xl mb-10"
            >
              {GALLERY_CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  aria-pressed={activeCategory === cat.value}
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

          {filteredItems.length === 0 ? (
            <RevealSection>
              <div className="liquid-glass-light rounded-2xl p-10 text-center text-sm text-[#64748B]">
                {t.gallery.emptyFilter}
              </div>
            </RevealSection>
          ) : (
            <div className="space-y-6">
              {showBentoLead && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {bentoLeadItems.map((item, idx) => {
                    const title = localize(item.title);
                    const caption = localize(item.caption);
                    const isPrimaryWide = idx === 0;
                    return (
                      <RevealSection
                        key={`bento-${item.id}`}
                        delayIndex={idx}
                        variant="scale"
                        className={isPrimaryWide ? 'lg:col-span-8 flex' : 'lg:col-span-4 flex'}
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(item.id)}
                          aria-label={`${t.gallery.openLightboxLabel}: ${title}`}
                          className="group relative w-full h-[320px] sm:h-[380px] lg:h-[420px] rounded-2xl overflow-hidden liquid-glass-dark liquid-glass-sheen text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                        >
                          <SafeImage
                            src={item.image}
                            alt={localize(item.imageAlt)}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            eager={idx === 0}
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#0B1428]/92 via-[#0B1428]/35 to-transparent"
                          />
                          <div className="absolute top-4 right-4 z-10 w-9 h-9 rounded-xl bg-[#0B1428]/65 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:bg-[#2563EB] transition-colors">
                            <Expand className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="absolute bottom-0 inset-x-0 z-10 p-5 sm:p-7">
                            <p className="text-xs font-medium text-[#93C5FD]">
                              {localize(item.categoryLabel)} ·{' '}
                              <span className="font-mono-tabular">{item.capturedDate}</span> ·{' '}
                              {item.location}
                            </p>
                            <h2 className="mt-1.5 font-display text-lg sm:text-2xl font-bold text-white tracking-tight">
                              {title}
                            </h2>
                            <p className="mt-1.5 text-xs sm:text-sm text-slate-200 line-clamp-2 max-w-2xl">
                              {caption}
                            </p>
                          </div>
                        </button>
                      </RevealSection>
                    );
                  })}
                </div>
              )}

              {remainingGridItems.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {remainingGridItems.map((item, idx) => {
                    const title = localize(item.title);
                    const caption = localize(item.caption);
                    return (
                      <RevealSection
                        key={`${activeCategory}-${item.id}`}
                        delayIndex={idx}
                        variant="scale"
                        className="flex"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(item.id)}
                          aria-label={`${t.gallery.openLightboxLabel}: ${title}`}
                          className="group w-full rounded-2xl overflow-hidden liquid-glass-light liquid-glass-light-interactive flex flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1428]">
                            <SafeImage
                              src={item.image}
                              alt={localize(item.imageAlt)}
                              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#0B1428]/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity"
                            />
                            <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg bg-[#0B1428]/65 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 group-hover:bg-[#2563EB] transition-colors">
                              <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                            </div>
                          </div>

                          <div className="p-5 sm:p-6 flex-1 flex flex-col">
                            <p className="text-xs font-medium text-[#2563EB]">
                              {localize(item.categoryLabel)}
                              <span className="text-[#64748B]">
                                {' '}
                                · <span className="font-mono-tabular">{item.capturedDate}</span> ·{' '}
                                {item.location}
                              </span>
                            </p>
                            <h2 className="mt-2 font-display text-lg font-bold text-[#0F172A] tracking-tight group-hover:text-[#2563EB] transition-colors">
                              {title}
                            </h2>
                            <p className="mt-2 text-sm text-[#64748B] leading-relaxed line-clamp-2">
                              {caption}
                            </p>
                          </div>
                        </button>
                      </RevealSection>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#070D1B]/90 backdrop-blur-xl"
          onClick={closeLightbox}
        >
          <div
            className="relative w-full max-w-5xl rounded-2xl overflow-hidden liquid-glass-dark border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
              <p className="text-xs font-medium text-slate-300 truncate">
                <span className="text-[#60A5FA] font-semibold">
                  {localize(activeItem.categoryLabel)}
                </span>{' '}
                · <span className="font-mono-tabular">{activeItem.capturedDate}</span> ·{' '}
                {activeItem.location}
              </p>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-tabular text-xs text-slate-300">
                  {activeIndex + 1} / {lightboxList.length}
                </span>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label={t.gallery.closeLightboxLabel}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative bg-[#050A14] aspect-[16/10] sm:aspect-[16/9] w-full flex items-center justify-center">
              <SafeImage
                src={activeItem.image}
                alt={localize(activeItem.imageAlt)}
                className="w-full h-full object-contain"
                eager
              />

              {lightboxList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goToPrev}
                    aria-label={t.gallery.prevPhotoLabel}
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0B1428]/75 hover:bg-[#2563EB] text-white border border-white/20 backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label={t.gallery.nextPhotoLabel}
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0B1428]/75 hover:bg-[#2563EB] text-white border border-white/20 backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 sm:p-6 bg-[#0B1428]/85 border-t border-white/10">
              <h2
                id="gallery-lightbox-title"
                className="font-display text-lg sm:text-xl font-bold text-white tracking-tight"
              >
                {localize(activeItem.title)}
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-3xl">
                {localize(activeItem.caption)}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
