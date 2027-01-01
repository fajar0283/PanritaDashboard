import React from 'react';
import { ArrowRight, Check, Minus, Plus } from 'lucide-react';
import {
  formatRange,
  SERVICE_CATEGORIES,
  SERVICE_PILLARS,
  ServiceCategory,
  SERVICES,
  TIER_LABELS,
  TierIndex,
} from '../data/studioData';

interface ServicesSectionProps {
  tier: TierIndex;
  onTierChange: (tier: TierIndex) => void;
  category: 'Semua' | ServiceCategory;
  onCategoryChange: (cat: 'Semua' | ServiceCategory) => void;
  selectedId: string;
  onSelectService: (id: string) => void;
  cart: Record<string, number>;
  onUpdateCart: (key: string, delta: number) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  tier,
  onTierChange,
  category,
  onCategoryChange,
  selectedId,
  onSelectService,
  cart,
  onUpdateCart,
}) => {
  const filtered = SERVICES.filter((s) => category === 'Semua' || s.category === category);
  const current = filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? SERVICES[0];
  const currentTierData = tier === 0 ? current.basic : current.standard;
  const cartKey = `${current.id}::${tier}`;
  const currentQty = cart[cartKey] ?? 0;

  return (
    <>
      {/* 4 Core Pillars Section (yukdesain.com Services Grouping) */}
      <section
        id="layanan"
        className="bg-neutral-50 dark:bg-[#0F1117] border-b border-neutral-200 dark:border-neutral-800 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-3">
              Layanan Utama
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white mb-4">
              Empat pilar desain untuk membangun brand yang utuh.
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Mulai dari arah komunikasi, identitas visual, tampilan media sosial, sampai materi cetak siap produksi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICE_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-[#141720] border border-neutral-200 dark:border-neutral-800 hover:border-[#023BA6]/50 dark:hover:border-[#BDDF16]/50 transition-colors"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#023BA6] dark:text-[#BDDF16] tabular-nums">
                    {pillar.number}
                  </span>
                  <h3 className="text-lg font-bold text-neutral-950 dark:text-white mt-3 mb-1">
                    {pillar.title}
                  </h3>
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
                    {pillar.subtitle}
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <a
                  href="#katalog"
                  onClick={() => onCategoryChange(pillar.targetCategory)}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#023BA6] dark:text-[#BDDF16] hover:underline"
                >
                  <span>Lihat paket</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Katalog UMKM & Layanan */}
      <section
        id="katalog"
        className="bg-white dark:bg-[#0B0C10] border-b border-neutral-200 dark:border-neutral-800 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-3">
                Katalog UMKM &amp; Harga
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white mb-3">
                Pilih paket sesuai skala bisnis kamu.
              </h2>
              <p className="text-neutral-600 dark:text-neutral-400">
                Harga transparan dalam rentang estimasi. Klik layanan untuk melihat rincian hasil dan tambahkan langsung ke kalkulator estimasi.
              </p>
            </div>

            {/* Tier Switcher */}
            <div
              role="tablist"
              aria-label="Tingkat paket layanan"
              className="inline-flex p-1 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-[#141720] self-start lg:self-auto"
            >
              {TIER_LABELS.map((label, idx) => {
                const active = tier === idx;
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onTierChange(idx as TierIndex)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#023BA6] text-white dark:bg-[#BDDF16] dark:text-[#0B0C10]'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filters */}
          <div
            role="tablist"
            aria-label="Kategori layanan"
            className="flex flex-wrap items-center gap-2 mb-8 pb-4 border-b border-neutral-200 dark:border-neutral-800"
          >
            {SERVICE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 2-Column Interactive Catalog */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Service Rail */}
            <ul className="lg:col-span-6 divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
              {filtered.map((item) => {
                const isSelected = item.id === current.id;
                const priceObj = tier === 0 ? item.basic : item.standard;
                const itemQty = cart[`${item.id}::${tier}`] ?? 0;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectService(item.id)}
                      className={`w-full text-left py-4 px-4 flex items-center justify-between gap-4 transition-colors ${
                        isSelected
                          ? 'bg-neutral-100 dark:bg-[#141720]'
                          : 'hover:bg-neutral-50 dark:hover:bg-[#11131B]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-neutral-950 dark:text-white truncate">
                            {item.name}
                          </span>
                          {itemQty > 0 && (
                            <span className="font-mono text-xs font-semibold text-[#023BA6] dark:text-[#BDDF16] tabular-nums">
                              ({itemQty}×)
                            </span>
                          )}
                        </div>
                        <span className="block text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {item.category}
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        {priceObj ? (
                          <span className="font-mono text-xs sm:text-sm font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                            {formatRange(priceObj.min, priceObj.max)}
                          </span>
                        ) : (
                          <span className="text-xs text-neutral-500 dark:text-neutral-400">
                            Hanya Standard
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Right Service Detail Panel */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141720] p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#023BA6] dark:text-[#BDDF16] mb-2">
                {current.category} · {TIER_LABELS[tier]}
              </p>

              <h3 className="text-2xl font-bold text-neutral-950 dark:text-white mb-2">
                {current.name}
              </h3>

              <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-6">
                {current.summary}
              </p>

              {currentTierData ? (
                <>
                  <div className="pb-6 mb-6 border-b border-neutral-200 dark:border-neutral-800">
                    <span className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1">
                      Estimasi biaya
                    </span>
                    <span className="font-mono text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white tabular-nums">
                      {formatRange(currentTierData.min, currentTierData.max)}
                    </span>
                  </div>

                  <div className="mb-8">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400 mb-4">
                      Yang kamu dapatkan
                    </h4>
                    <ul className="space-y-2.5">
                      {currentTierData.deliverables.map((d) => (
                        <li
                          key={d}
                          className="flex items-start gap-2.5 text-sm text-neutral-800 dark:text-neutral-200"
                        >
                          <Check className="w-4 h-4 text-[#023BA6] dark:text-[#BDDF16] shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {currentQty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onUpdateCart(cartKey, 1)}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#023BA6] hover:bg-[#022E82] dark:bg-[#BDDF16] dark:hover:bg-[#A9C812] text-white dark:text-[#0B0C10] px-6 py-3 text-sm font-semibold transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tambah ke Estimasi</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-3 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateCart(cartKey, -1)}
                          aria-label="Kurangi jumlah"
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-900 dark:text-white"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-mono text-sm font-semibold tabular-nums min-w-[2ch] text-center">
                          {currentQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCart(cartKey, 1)}
                          aria-label="Tambah jumlah"
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-900 dark:text-white"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <a
                      href="#cara-order"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-700 dark:text-neutral-300 hover:text-[#023BA6] dark:hover:text-[#BDDF16] px-3 py-2 transition-colors"
                    >
                      <span>Buka Kalkulator</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] p-5">
                  <p className="text-sm text-neutral-700 dark:text-neutral-300 mb-4">
                    Layanan <strong>{current.name}</strong> hanya tersedia pada paket{' '}
                    <strong>Standard (Bisnis Berkembang)</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => onTierChange(1)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#023BA6] dark:bg-[#BDDF16] text-white dark:text-[#0B0C10] px-5 py-2.5 text-sm font-semibold"
                  >
                    <span>Lihat Paket Standard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
