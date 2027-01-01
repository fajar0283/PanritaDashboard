import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_ITEMS,
  PortfolioCategory,
  PortfolioItem,
} from '../data/studioData';

export const PortfolioSection: React.FC = () => {
  const [category, setCategory] = useState<PortfolioCategory>('Semua');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems = PORTFOLIO_ITEMS.filter(
    (item) => category === 'Semua' || item.category === category,
  );

  const activeItem: PortfolioItem | null =
    activeIndex !== null ? visibleItems[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, visibleItems.length]);

  const handleCategoryChange = (next: PortfolioCategory) => {
    setCategory(next);
    setActiveIndex(null);
  };

  return (
    <section
      id="portofolio"
      className="bg-white dark:bg-[#0B0C10] border-b border-neutral-200 dark:border-neutral-800 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-3">
              Portofolio Pilihan
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white mb-3">
              Karya yang sudah kami bangun bersama klien.
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400">
              Klik salah satu proyek untuk melihat pratinjau ukuran penuh dan detail ruang lingkup pengerjaan.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter portofolio"
            className="flex flex-wrap items-center gap-2"
          >
            {PORTFOLIO_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#023BA6] text-white dark:bg-[#BDDF16] dark:text-[#0B0C10]'
                      : 'text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Responsive Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group text-left flex flex-col h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#023BA6]"
            >
              <div className="relative w-full aspect-[1684/1192] rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-bold text-neutral-950 dark:text-white group-hover:text-[#023BA6] dark:group-hover:text-[#BDDF16] transition-colors">
                  {item.title}
                </h3>
                <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400 tabular-nums shrink-0">
                  {item.year}
                </span>
              </div>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {item.scope}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail karya ${activeItem.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-6"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl bg-white dark:bg-[#141720] border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
                  {activeItem.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                  {activeItem.category} · {activeItem.scope} ·{' '}
                  <span className="font-mono tabular-nums">{activeItem.year}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup pratinjau"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-neutral-100 dark:bg-black">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="w-full max-h-[68vh] object-contain mx-auto"
              />
              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + visibleItems.length) % visibleItems.length,
                      )
                    }
                    aria-label="Karya sebelumnya"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-[#141720]/90 text-neutral-900 dark:text-white border border-neutral-200 dark:border-neutral-700 inline-flex items-center justify-center hover:scale-105 transition-transform"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % visibleItems.length)
                    }
                    aria-label="Karya berikutnya"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-[#141720]/90 text-neutral-900 dark:text-white border border-neutral-200 dark:border-neutral-700 inline-flex items-center justify-center hover:scale-105 transition-transform"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-neutral-600 dark:text-neutral-300">
                {activeItem.description}
              </p>
              <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                {activeIndex + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
