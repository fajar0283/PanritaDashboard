import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Square,
  Trash2,
} from 'lucide-react';
import {
  ADDONS,
  buildWhatsAppUrl,
  formatRange,
  ORDER_STEPS,
  SERVICES,
  TERMS_TEXT,
  TIER_SHORT,
  TierIndex,
} from '../data/studioData';
import { CloudOrderTracker, createCloudOrder } from '../lib/firebase';

interface OrderAndEstimatorSectionProps {
  cart: Record<string, number>;
  onUpdateCart: (key: string, delta: number) => void;
  onClearCart: () => void;
  onOrderCreated: (order: CloudOrderTracker) => void;
  onOpenTracker: () => void;
}

export const OrderAndEstimatorSection: React.FC<OrderAndEstimatorSectionProps> = ({
  cart,
  onUpdateCart,
  onClearCart,
  onOrderCreated,
  onOpenTracker,
}) => {
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>({});
  const [express, setExpress] = useState(false);
  const [newConcept, setNewConcept] = useState(false);
  const [clientName, setClientName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [waNumber, setWaNumber] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([key, qty]) => {
        const [id, tierStr] = key.split('::');
        const tierIdx = (Number(tierStr) === 1 ? 1 : 0) as TierIndex;
        const service = SERVICES.find((s) => s.id === id);
        if (!service) return null;
        const tierData = tierIdx === 0 ? service.basic : service.standard;
        if (!tierData) return null;
        return {
          key,
          service,
          tierIdx,
          qty,
          min: tierData.min,
          max: tierData.max,
        };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null);
  }, [cart]);

  const totals = useMemo(() => {
    let min = 0;
    let max = 0;
    for (const entry of cartEntries) {
      min += entry.min * entry.qty;
      max += entry.max * entry.qty;
    }
    for (const addon of ADDONS) {
      if (selectedAddons[addon.id]) {
        min += addon.min;
        max += addon.max;
      }
    }
    const multiplier = (express ? 1.5 : 1) * (newConcept ? 1.4 : 1);
    return {
      min: Math.round(min * multiplier),
      max: Math.round(max * multiplier),
    };
  }, [cartEntries, selectedAddons, express, newConcept]);

  const hasSelection =
    cartEntries.length > 0 || Object.values(selectedAddons).some(Boolean);

  const buildBriefText = () => {
    const lines: string[] = [
      'Halo Panrita Design Studio, saya ingin memesan layanan desain:',
    ];
    if (brandName.trim()) lines.push(`Brand: ${brandName.trim()}`);
    if (clientName.trim()) lines.push(`Nama: ${clientName.trim()}`);
    if (cartEntries.length > 0) {
      lines.push('');
      lines.push('Daftar layanan:');
      for (const entry of cartEntries) {
        lines.push(
          `- ${entry.qty}× ${entry.service.name} (${TIER_SHORT[entry.tierIdx]})`,
        );
      }
    }
    const activeAddons = ADDONS.filter((a) => selectedAddons[a.id]);
    if (activeAddons.length > 0) {
      lines.push('');
      lines.push('Tambahan:');
      for (const a of activeAddons) lines.push(`- ${a.name}`);
    }
    if (express) lines.push('- Express < 24 jam (+50%)');
    if (newConcept) lines.push('- Opsi konsep baru (+40%)');
    lines.push('');
    lines.push(`Estimasi awal: ${formatRange(totals.min, totals.max)}`);
    return lines.join('\n');
  };

  const handleSaveTrackingOrder = async () => {
    if (cartEntries.length === 0) {
      setFormError('Tambahkan minimal satu layanan sebelum membuat kode lacak.');
      return;
    }
    const digits = waNumber.replace(/\D/g, '');
    if (digits.length < 8) {
      setFormError(
        'Masukkan nomor WhatsApp lengkap (minimal 8 digit) agar admin bisa menghubungi Anda.',
      );
      return;
    }
    setFormError('');
    setSubmitting(true);

    const codeNum = Math.floor(2000 + Math.random() * 7999);
    const summaryItems = [
      ...cartEntries.map(
        (e) => `${e.qty}× ${e.service.name} (${TIER_SHORT[e.tierIdx]})`,
      ),
      ...ADDONS.filter((a) => selectedAddons[a.id]).map((a) => `+ ${a.name}`),
    ];
    if (express) summaryItems.push('+ Express < 24 jam (+50%)');
    if (newConcept) summaryItems.push('+ Opsi konsep baru (+40%)');

    try {
      const created = await createCloudOrder({
        code: `PRJ-${codeNum}`,
        whatsappFull: digits,
        clientName: clientName.trim() || 'Klien Panrita',
        brandName: brandName.trim() || 'Proyek Baru',
        tierLabel: cartEntries.some((e) => e.tierIdx === 1)
          ? 'Standard / Campuran'
          : 'Basic (UMKM)',
        itemsSummary: summaryItems,
        priceRange: formatRange(totals.min, totals.max),
      });
      onOrderCreated(created);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pesanan. Silakan coba lagi atau kirim via WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="cara-order"
      className="bg-neutral-50 dark:bg-[#0F1117] border-b border-neutral-200 dark:border-neutral-800 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: 4-Step Cara Order */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#023BA6] dark:text-[#BDDF16] mb-3">
              Cara Order
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white mb-4">
              Empat langkah sederhana dari brief sampai file final.
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-8">
              Seluruh proses jelas dan transparan. Setelah kode proyek dibuat, pesanan otomatis masuk ke dashboard admin dan bisa dipantau lewat <strong>Lacak Pesanan</strong>.
            </p>

            <ol className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
              {ORDER_STEPS.map((step) => (
                <li key={step.number} className="py-5 flex items-start gap-4">
                  <span className="font-mono text-sm font-semibold text-[#023BA6] dark:text-[#BDDF16] tabular-nums shrink-0 mt-0.5">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720]">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400 mb-1.5">
                Ketentuan pengerjaan
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {TERMS_TEXT}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenTracker}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#023BA6] dark:text-[#BDDF16] hover:underline"
            >
              <Search className="w-4 h-4" />
              <span>Sudah punya kode proyek? Lacak Pesanan di sini</span>
            </button>
          </div>

          {/* Right: Interactive Estimator Proyek */}
          <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h3 className="text-xl font-bold text-neutral-950 dark:text-white">
                  Estimator Proyek
                </h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                  Hitung perkiraan biaya lalu buat kode lacak pesanan atau kirim ringkasan ke WhatsApp.
                </p>
              </div>
              {cartEntries.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400 transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Selected Services List */}
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400 mb-3">
                Layanan dipilih
              </p>
              {cartEntries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 p-5 text-sm text-neutral-500 dark:text-neutral-400">
                  Belum ada layanan dipilih. Pilih paket dari bagian{' '}
                  <a
                    href="#katalog"
                    className="font-semibold text-[#023BA6] dark:text-[#BDDF16] hover:underline"
                  >
                    Katalog UMKM
                  </a>{' '}
                  di atas.
                </div>
              ) : (
                <ul className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
                  {cartEntries.map((entry) => (
                    <li
                      key={entry.key}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-neutral-950 dark:text-white truncate">
                          {entry.service.name}
                        </span>
                        <span className="block text-xs text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
                          {TIER_SHORT[entry.tierIdx]} ·{' '}
                          {formatRange(entry.min * entry.qty, entry.max * entry.qty)}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateCart(entry.key, -1)}
                          aria-label={`Kurangi ${entry.service.name}`}
                          className="w-7 h-7 rounded-full border border-neutral-300 dark:border-neutral-700 inline-flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-sm font-semibold tabular-nums min-w-[2ch] text-center">
                          {entry.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCart(entry.key, 1)}
                          aria-label={`Tambah ${entry.service.name}`}
                          className="w-7 h-7 rounded-full border border-neutral-300 dark:border-neutral-700 inline-flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Optional Add-ons */}
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400 mb-3">
                Tambahan opsional
              </p>
              <div className="space-y-2">
                {ADDONS.map((addon) => {
                  const checked = Boolean(selectedAddons[addon.id]);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() =>
                        setSelectedAddons((prev) => ({
                          ...prev,
                          [addon.id]: !prev[addon.id],
                        }))
                      }
                      aria-pressed={checked}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                        checked
                          ? 'border-[#023BA6] bg-[#023BA6]/5 dark:border-[#BDDF16] dark:bg-[#BDDF16]/10'
                          : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 text-sm text-neutral-800 dark:text-neutral-200">
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#023BA6] dark:text-[#BDDF16] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-neutral-400 shrink-0" />
                        )}
                        <span>{addon.name}</span>
                      </span>
                      <span className="font-mono text-xs text-neutral-600 dark:text-neutral-400 tabular-nums shrink-0">
                        {formatRange(addon.min, addon.max)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modifiers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
              <button
                type="button"
                onClick={() => setExpress((prev) => !prev)}
                aria-pressed={express}
                className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                  express
                    ? 'border-[#023BA6] bg-[#023BA6]/5 dark:border-[#BDDF16] dark:bg-[#BDDF16]/10'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <span className="block text-sm font-semibold text-neutral-900 dark:text-white">
                  Express &lt; 24 jam
                </span>
                <span className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  +50% dari total
                </span>
              </button>

              <button
                type="button"
                onClick={() => setNewConcept((prev) => !prev)}
                aria-pressed={newConcept}
                className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                  newConcept
                    ? 'border-[#023BA6] bg-[#023BA6]/5 dark:border-[#BDDF16] dark:bg-[#BDDF16]/10'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <span className="block text-sm font-semibold text-neutral-900 dark:text-white">
                  Opsi konsep baru
                </span>
                <span className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  +40% dari total
                </span>
              </button>
            </div>

            {/* Client Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div>
                <label
                  htmlFor="est-client"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  Nama kamu
                </label>
                <input
                  id="est-client"
                  type="text"
                  maxLength={80}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Contoh: Andi"
                  className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                />
              </div>
              <div>
                <label
                  htmlFor="est-brand"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  Nama brand
                </label>
                <input
                  id="est-brand"
                  type="text"
                  maxLength={100}
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Contoh: Kopi Kita"
                  className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                />
              </div>
              <div>
                <label
                  htmlFor="est-wa"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  No. WhatsApp lengkap
                </label>
                <input
                  id="est-wa"
                  type="tel"
                  maxLength={18}
                  value={waNumber}
                  onChange={(e) => {
                    setWaNumber(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="08xx xxxx xxxx"
                  className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm font-mono tabular-nums text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                />
              </div>
            </div>

            {formError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400 mb-4">
                {formError}
              </p>
            )}

            {/* Total Summary */}
            <div className="pt-5 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                  Perkiraan total biaya
                </span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white tabular-nums">
                  {hasSelection ? formatRange(totals.min, totals.max) : 'Rp0'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSaveTrackingOrder}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-white text-neutral-900 dark:text-white px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  <Search className="w-4 h-4" />
                  <span>{submitting ? 'Menyimpan...' : 'Buat Pesanan & Kode Lacak'}</span>
                </button>

                <a
                  href={buildWhatsAppUrl(buildBriefText())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#023BA6] hover:bg-[#022E82] dark:bg-[#BDDF16] dark:hover:bg-[#A9C812] text-white dark:text-[#0B0C10] px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim ke WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
