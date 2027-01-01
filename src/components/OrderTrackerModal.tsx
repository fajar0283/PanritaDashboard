import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  SAMPLE_DEMO_ORDER,
  TRACKING_STAGES,
} from '../data/studioData';
import {
  addOrderNote,
  CloudOrderNote,
  CloudOrderTracker,
  fetchOrderNotes,
  lookupCloudOrder,
} from '../lib/firebase';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOrder?: CloudOrderTracker | null;
}

interface DisplayOrder {
  id: string;
  code: string;
  waLast4: string;
  clientName: string;
  brandName: string;
  tierLabel: string;
  itemsSummary: string[];
  priceRange: string;
  stage: 0 | 1 | 2 | 3;
  paymentStatus: string;
  finalFileUrl: string;
  adminReply: string;
  createdAtLabel: string;
  isSample?: boolean;
}

function fromCloud(o: CloudOrderTracker): DisplayOrder {
  return {
    id: o.id,
    code: o.code,
    waLast4: o.waLast4,
    clientName: o.clientName,
    brandName: o.brandName,
    tierLabel: o.tierLabel,
    itemsSummary: o.itemsSummary,
    priceRange: o.priceRange,
    stage: o.stage,
    paymentStatus: o.paymentStatus,
    finalFileUrl: o.finalFileUrl,
    adminReply: o.adminReply,
    createdAtLabel: new Date(o.createdAtMs).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  };
}

function sampleAsDisplay(): DisplayOrder {
  return {
    id: 'DEMO',
    code: SAMPLE_DEMO_ORDER.code,
    waLast4: SAMPLE_DEMO_ORDER.waLast4,
    clientName: SAMPLE_DEMO_ORDER.clientName,
    brandName: SAMPLE_DEMO_ORDER.brandName,
    tierLabel: SAMPLE_DEMO_ORDER.tierLabel,
    itemsSummary: SAMPLE_DEMO_ORDER.itemsSummary,
    priceRange: SAMPLE_DEMO_ORDER.priceRange,
    stage: SAMPLE_DEMO_ORDER.stage,
    paymentStatus: 'DP 50% Diterima',
    finalFileUrl: '',
    adminReply: 'Preview konsep logo sudah tersedia untuk ditinjau.',
    createdAtLabel: SAMPLE_DEMO_ORDER.createdAt,
    isSample: true,
  };
}

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  onClose,
  initialOrder,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [waInput, setWaInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [matched, setMatched] = useState<DisplayOrder | null>(null);
  const [notes, setNotes] = useState<CloudOrderNote[]>([]);
  const [noteInput, setNoteInput] = useState('');
  const [sendingNote, setSendingNote] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialOrder) {
      setCodeInput(initialOrder.code);
      setWaInput(initialOrder.waLast4);
      setMatched(fromCloud(initialOrder));
      setError('');
      fetchOrderNotes(initialOrder.id)
        .then(setNotes)
        .catch(() => setNotes([]));
    }
  }, [isOpen, initialOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = codeInput.trim().toUpperCase();
    const cleanWa = waInput.replace(/\D/g, '').slice(-4);

    if (!cleanCode || cleanWa.length !== 4) {
      setError(
        'Masukkan Kode Proyek (contoh: PRJ-1024) dan 4 digit terakhir nomor WhatsApp.',
      );
      setMatched(null);
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (
        cleanCode === SAMPLE_DEMO_ORDER.code &&
        cleanWa === SAMPLE_DEMO_ORDER.waLast4
      ) {
        setMatched(sampleAsDisplay());
        setNotes(
          SAMPLE_DEMO_ORDER.notes.map((text, idx) => ({
            id: `demo-${idx}`,
            text,
            authorRole: 'client',
            authorName: 'Contoh Klien',
            createdAtMs: Date.now(),
          })),
        );
        return;
      }

      const cloudOrder = await lookupCloudOrder(cleanCode, cleanWa);
      if (!cloudOrder) {
        setError(
          'Pesanan tidak ditemukan. Pastikan kode proyek dan 4 digit terakhir WhatsApp sesuai.',
        );
        setMatched(null);
        setNotes([]);
        return;
      }

      setMatched(fromCloud(cloudOrder));
      const fetchedNotes = await fetchOrderNotes(cloudOrder.id);
      setNotes(fetchedNotes);
    } catch {
      setError('Gagal menghubungi database. Silakan coba beberapa saat lagi.');
      setMatched(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setCodeInput(SAMPLE_DEMO_ORDER.code);
    setWaInput(SAMPLE_DEMO_ORDER.waLast4);
    setMatched(sampleAsDisplay());
    setNotes(
      SAMPLE_DEMO_ORDER.notes.map((text, idx) => ({
        id: `demo-${idx}`,
        text,
        authorRole: 'client',
        authorName: 'Contoh Klien',
        createdAtMs: Date.now(),
      })),
    );
    setError('');
  };

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matched || !noteInput.trim()) return;
    if (matched.isSample) {
      setNotes((prev) => [
        ...prev,
        {
          id: `demo-${Date.now()}`,
          text: noteInput.trim(),
          authorRole: 'client',
          authorName: 'Contoh Klien',
          createdAtMs: Date.now(),
        },
      ]);
      setNoteInput('');
      return;
    }

    setSendingNote(true);
    setError('');
    try {
      const created = await addOrderNote({
        trackerId: matched.id,
        text: noteInput.trim(),
        authorRole: 'client',
        authorName: matched.clientName,
      });
      setNotes((prev) => [...prev, created]);
      setNoteInput('');
    } catch {
      setError('Tidak dapat menambahkan catatan revisi pada tahap ini.');
    } finally {
      setSendingNote(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portal Klien Lacak Pesanan"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#141720] border border-neutral-200 dark:border-neutral-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-[#141720] border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#023BA6] dark:text-[#BDDF16]">
              Portal Klien
            </p>
            <h2 className="text-lg font-bold text-neutral-950 dark:text-white">
              Lacak Pesanan Tanpa Login
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup portal lacak pesanan"
            className="w-9 h-9 rounded-full border border-neutral-200 dark:border-neutral-700 inline-flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Lookup Form */}
          <form onSubmit={handleLookup} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="track-code"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  Kode Proyek
                </label>
                <input
                  id="track-code"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="PRJ-1024"
                  className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3.5 py-2.5 text-sm font-mono uppercase text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                />
              </div>

              <div>
                <label
                  htmlFor="track-wa"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  4 Digit Terakhir WhatsApp
                </label>
                <input
                  id="track-wa"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={waInput}
                  onChange={(e) =>
                    setWaInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  placeholder="8366"
                  className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3.5 py-2.5 text-sm font-mono tabular-nums text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#023BA6] hover:bg-[#022E82] dark:bg-[#BDDF16] dark:hover:bg-[#A9C812] text-white dark:text-[#0B0C10] px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60"
              >
                <Search className="w-4 h-4" />
                <span>{loading ? 'Mencari...' : 'Cek Status'}</span>
              </button>

              <button
                type="button"
                onClick={handleFillDemo}
                className="text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-[#023BA6] dark:hover:text-[#BDDF16] underline-offset-4 hover:underline"
              >
                Coba kode demo: PRJ-1024 · WA 8366
              </button>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </form>

          {/* Result Panel */}
          {matched && (
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0C10] p-5 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#023BA6] dark:text-[#BDDF16] tabular-nums">
                    {matched.code}
                    {matched.isSample ? ' · Contoh Demo' : ''}
                  </p>
                  <h3 className="text-xl font-bold text-neutral-950 dark:text-white mt-0.5">
                    {matched.brandName}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {matched.clientName} · {matched.tierLabel} · Dibuat{' '}
                    {matched.createdAtLabel}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                    {matched.paymentStatus}
                  </span>
                  <span className="font-mono text-sm font-bold text-neutral-950 dark:text-white tabular-nums">
                    {matched.priceRange}
                  </span>
                </div>
              </div>

              {/* Admin status message */}
              {matched.adminReply && (
                <div className="rounded-xl border border-[#023BA6]/25 dark:border-[#BDDF16]/25 bg-[#023BA6]/5 dark:bg-[#BDDF16]/10 px-4 py-3 text-sm text-neutral-800 dark:text-neutral-200">
                  <span className="block text-xs font-semibold text-[#023BA6] dark:text-[#BDDF16] mb-0.5">
                    Pesan dari Studio
                  </span>
                  {matched.adminReply}
                </div>
              )}

              {/* Final File Download Button */}
              {matched.finalFileUrl && matched.finalFileUrl.startsWith('https://') && (
                <a
                  href={matched.finalFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Unduh File Final</span>
                </a>
              )}

              {/* 4-Stage Progress Timeline */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400 mb-4">
                  Progres Pengerjaan
                </p>
                <ol className="space-y-3">
                  {TRACKING_STAGES.map((stage, idx) => {
                    const done = idx < matched.stage;
                    const active = idx === matched.stage;
                    return (
                      <li key={stage.label} className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {done || active ? (
                            <CheckCircle2
                              className={`w-5 h-5 ${
                                active
                                  ? 'text-[#023BA6] dark:text-[#BDDF16]'
                                  : 'text-emerald-600 dark:text-emerald-400'
                              }`}
                            />
                          ) : (
                            <Clock className="w-5 h-5 text-neutral-400 dark:text-neutral-600" />
                          )}
                        </div>
                        <div>
                          <span
                            className={`block text-sm font-semibold ${
                              active || done
                                ? 'text-neutral-950 dark:text-white'
                                : 'text-neutral-500 dark:text-neutral-500'
                            }`}
                          >
                            {stage.label}
                            {active ? ' (Tahap saat ini)' : ''}
                          </span>
                          <span className="block text-xs text-neutral-500 dark:text-neutral-400">
                            {stage.description}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Deliverables Summary */}
              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400 mb-2">
                  Rincian Pesanan
                </p>
                <ul className="space-y-1 text-sm text-neutral-700 dark:text-neutral-300">
                  {matched.itemsSummary.map((line, i) => (
                    <li key={`${i}-${line}`}>• {line}</li>
                  ))}
                </ul>
              </div>

              {/* Revision / Discussion Notes */}
              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                  Catatan Revisi &amp; Diskusi
                </p>

                {notes.length > 0 ? (
                  <ul className="space-y-2 max-h-48 overflow-y-auto">
                    {notes.map((note) => (
                      <li
                        key={note.id}
                        className={`text-sm rounded-lg px-3.5 py-2 border ${
                          note.authorRole === 'admin'
                            ? 'border-[#023BA6]/30 bg-[#023BA6]/5 dark:border-[#BDDF16]/30 dark:bg-[#BDDF16]/10 text-neutral-900 dark:text-neutral-100'
                            : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        <span className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-0.5">
                          {note.authorName}{' '}
                          {note.authorRole === 'admin' ? '(Studio)' : ''}
                        </span>
                        {note.text}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Belum ada catatan revisi yang dikirim.
                  </p>
                )}

                {matched.stage < 3 ? (
                  <form onSubmit={handleSubmitNote} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={500}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Tulis catatan revisi minor..."
                      className="flex-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#141720] px-3 py-2 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                    />
                    <button
                      type="submit"
                      disabled={sendingNote || !noteInput.trim()}
                      aria-label="Kirim catatan revisi"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-3.5 py-2 text-sm font-semibold hover:opacity-90 transition-opacity shrink-0 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Kirim</span>
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Proyek sudah berada di tahap File Final sehingga kolom revisi telah ditutup.
                  </p>
                )}
              </div>

              {/* WhatsApp Follow-up */}
              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl(
                    `Halo Panrita, saya ingin menanyakan progres proyek ${matched.code} (${matched.brandName}).`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#023BA6] dark:text-[#BDDF16] hover:underline"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Konfirmasi langsung via WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
