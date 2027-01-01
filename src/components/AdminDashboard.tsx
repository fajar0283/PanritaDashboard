import React, { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  LogOut,
  MessageCircle,
  Moon,
  Search,
  Send,
  ShieldAlert,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  addOrderNote,
  auth,
  checkIsAdmin,
  CloudOrderNote,
  CloudOrderPrivate,
  CloudOrderTracker,
  deleteAdminOrder,
  fetchAdminOrderPrivate,
  fetchOrderNotes,
  googleProvider,
  PaymentStatus,
  subscribeAdminOrders,
  updateAdminOrder,
  updateAdminPrivateNote,
} from '../lib/firebase';
import { STUDIO, TRACKING_STAGES } from '../data/studioData';

interface AdminDashboardProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onExit: () => void;
}

const PAYMENT_OPTIONS: PaymentStatus[] = [
  'Menunggu DP',
  'DP 50% Diterima',
  'Lunas',
];

type FilterTab = 'semua' | 'menunggu_dp' | 'stage_0' | 'stage_1' | 'stage_2' | 'stage_3';

function formatDate(ms: number): string {
  return new Date(ms).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  darkMode,
  onToggleTheme,
  onExit,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [orders, setOrders] = useState<CloudOrderTracker[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('semua');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [privateData, setPrivateData] = useState<CloudOrderPrivate | null>(null);
  const [notes, setNotes] = useState<CloudOrderNote[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  // Editable form fields for selected order
  const [editStage, setEditStage] = useState<0 | 1 | 2 | 3>(0);
  const [editPayment, setEditPayment] = useState<PaymentStatus>('Menunggu DP');
  const [editFileUrl, setEditFileUrl] = useState('');
  const [editReply, setEditReply] = useState('');
  const [editInternalNote, setEditInternalNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const [noteInput, setNoteInput] = useState('');
  const [sendingNote, setSendingNote] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError('');
      if (nextUser) {
        try {
          const allowed = await checkIsAdmin(
            nextUser.uid,
            nextUser.email,
            nextUser.emailVerified,
          );
          setIsAdmin(allowed);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
        setOrders([]);
        setSelectedId(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Live orders subscription gated strictly on verified admin auth
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setOrdersLoading(false);
      return;
    }
    setOrdersLoading(true);
    setOrdersError('');
    const unsub = subscribeAdminOrders(
      (list) => {
        setOrders(list);
        setOrdersLoading(false);
        setSelectedId((prev) =>
          prev && list.some((o) => o.id === prev) ? prev : list[0]?.id ?? null,
        );
      },
      (err) => {
        setOrdersError(err.message);
        setOrdersLoading(false);
      },
    );
    return unsub;
  }, [authReady, user, isAdmin]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedId) ?? null,
    [orders, selectedId],
  );

  // Sync editable form fields when selected order changes
  useEffect(() => {
    if (!selectedOrder) {
      setPrivateData(null);
      setNotes([]);
      setConfirmDelete(false);
      return;
    }
    setEditStage(selectedOrder.stage);
    setEditPayment(selectedOrder.paymentStatus);
    setEditFileUrl(selectedOrder.finalFileUrl);
    setEditReply(selectedOrder.adminReply);
    setSaveMessage('');
    setSaveError('');
    setConfirmDelete(false);

    let cancelled = false;
    setDetailLoading(true);
    Promise.all([
      fetchAdminOrderPrivate(selectedOrder.id),
      fetchOrderNotes(selectedOrder.id),
    ])
      .then(([priv, fetchedNotes]) => {
        if (cancelled) return;
        setPrivateData(priv);
        setEditInternalNote(priv?.internalNote ?? '');
        setNotes(fetchedNotes);
      })
      .catch(() => {
        if (cancelled) return;
        setPrivateData(null);
        setEditInternalNote('');
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedOrder?.id]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Gagal masuk dengan akun Google. Coba lagi.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    setSaveError('');
    setSaveMessage('');
    try {
      await updateAdminOrder(selectedOrder.id, {
        stage: editStage,
        paymentStatus: editPayment,
        finalFileUrl: editFileUrl,
        adminReply: editReply,
      });
      if (privateData) {
        await updateAdminPrivateNote(selectedOrder.id, editInternalNote);
      }
      setSaveMessage('Perubahan tersimpan dan langsung tampil di Lacak Pesanan klien.');
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Gagal menyimpan perubahan pesanan.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSendAdminNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !noteInput.trim()) return;
    setSendingNote(true);
    try {
      const created = await addOrderNote({
        trackerId: selectedOrder.id,
        text: noteInput.trim(),
        authorRole: 'admin',
        authorName: user?.displayName || 'Admin Panrita',
      });
      setNotes((prev) => [...prev, created]);
      setNoteInput('');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Gagal mengirim balasan.');
    } finally {
      setSendingNote(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!selectedOrder) return;
    setDeleting(true);
    try {
      await deleteAdminOrder(selectedOrder.id);
      setConfirmDelete(false);
      setSelectedId(null);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Gagal menghapus pesanan.');
    } finally {
      setDeleting(false);
    }
  };

  const stats = useMemo(() => {
    return {
      total: orders.length,
      waitingDp: orders.filter((o) => o.paymentStatus === 'Menunggu DP').length,
      activeWork: orders.filter((o) => o.stage === 1 || o.stage === 2).length,
      finished: orders.filter((o) => o.stage === 3).length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((o) => {
      if (filterTab === 'menunggu_dp' && o.paymentStatus !== 'Menunggu DP') return false;
      if (filterTab === 'stage_0' && o.stage !== 0) return false;
      if (filterTab === 'stage_1' && o.stage !== 1) return false;
      if (filterTab === 'stage_2' && o.stage !== 2) return false;
      if (filterTab === 'stage_3' && o.stage !== 3) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.brandName.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q)
      );
    });
  }, [orders, filterTab, searchTerm]);

  const clientWaHref = privateData?.whatsappFull
    ? `https://wa.me/${
        privateData.whatsappFull.startsWith('0')
          ? '62' + privateData.whatsappFull.slice(1)
          : privateData.whatsappFull
      }?text=${encodeURIComponent(
        `Halo ${selectedOrder?.clientName || ''}, terkait pesanan ${selectedOrder?.code || ''} (${selectedOrder?.brandName || ''}) di Panrita Design Studio:`,
      )}`
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 dark:bg-[#0B0C10] dark:text-neutral-100">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#11131B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={STUDIO.logo}
              alt="Panrita"
              className="h-7 w-auto object-contain shrink-0"
            />
            <span className="font-bold text-neutral-950 dark:text-white tracking-tight truncate">
              {STUDIO.shortName} · Admin
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={darkMode ? 'Mode terang' : 'Mode gelap'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 dark:border-neutral-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kembali ke Website</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-3.5 py-2 text-xs sm:text-sm font-semibold hover:opacity-90 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!authReady ? (
          <div className="py-24 text-center text-sm text-neutral-500 dark:text-neutral-400">
            Memeriksa sesi login...
          </div>
        ) : !user ? (
          /* Google Sign-In Gate */
          <div className="max-w-md mx-auto my-12 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] p-8 text-center space-y-5">
            <img
              src={STUDIO.logo}
              alt="Panrita Design Studio"
              className="h-12 w-auto mx-auto"
            />
            <div>
              <h1 className="text-2xl font-bold text-neutral-950 dark:text-white">
                Login Admin Panrita
              </h1>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">
                Masuk dengan akun Google admin terdaftar untuk mengelola pesanan masuk, konfirmasi DP, dan memperbarui progres klien.
              </p>
            </div>
            {authError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {authError}
              </p>
            )}
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#023BA6] hover:bg-[#022E82] dark:bg-[#BDDF16] dark:hover:bg-[#A9C812] text-white dark:text-[#0B0C10] px-6 py-3 text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <span>{signingIn ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
            </button>
          </div>
        ) : !isAdmin ? (
          /* Unauthorized Account Gate */
          <div className="max-w-md mx-auto my-12 rounded-2xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-[#141720] p-8 text-center space-y-4">
            <ShieldAlert className="w-10 h-10 text-red-600 dark:text-red-400 mx-auto" />
            <h1 className="text-xl font-bold text-neutral-950 dark:text-white">
              Akses Terbatas
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Akun <strong>{user.email}</strong> tidak memiliki izin admin untuk melihat pesanan klien. Silakan masuk dengan akun admin studio.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-5 py-2.5 text-sm font-semibold"
              >
                Ganti Akun
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-full border border-neutral-300 dark:border-neutral-700 px-5 py-2.5 text-sm font-semibold"
              >
                Kembali
              </button>
            </div>
          </div>
        ) : (
          /* Authenticated Admin Workspace */
          <div className="space-y-6">
            {/* Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] p-5">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Total Pesanan
                </p>
                <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-neutral-950 dark:text-white">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] p-5">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Menunggu DP
                </p>
                <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-[#023BA6] dark:text-[#BDDF16]">
                  {stats.waitingDp}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] p-5">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Proses / Revisi
                </p>
                <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-neutral-950 dark:text-white">
                  {stats.activeWork}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] p-5">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  File Final Selesai
                </p>
                <p className="mt-1 text-3xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {stats.finished}
                </p>
              </div>
            </div>

            {ordersError && (
              <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">
                Gagal memuat pesanan dari server. Pastikan koneksi dan aturan keamanan aktif.
              </div>
            )}

            {/* Search & Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative w-full lg:max-w-sm">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari kode proyek, brand, atau klien..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#141720] text-sm focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['semua', 'Semua'],
                    ['menunggu_dp', 'Menunggu DP'],
                    ['stage_0', 'Brief'],
                    ['stage_1', 'Desain'],
                    ['stage_2', 'Revisi'],
                    ['stage_3', 'Final'],
                  ] as Array<[FilterTab, string]>
                ).map(([key, label]) => {
                  const active = filterTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilterTab(key)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#023BA6] text-white dark:bg-[#BDDF16] dark:text-[#0B0C10]'
                          : 'bg-white dark:bg-[#141720] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Split Master-Detail Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Order List */}
              <div className="lg:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                  <span>Pesanan Masuk</span>
                  <span className="font-mono tabular-nums">{filteredOrders.length}</span>
                </div>

                {ordersLoading ? (
                  <div className="p-8 text-center text-sm text-neutral-500">
                    Memuat pesanan...
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="p-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    Belum ada pesanan yang cocok dengan filter ini.
                  </div>
                ) : (
                  <ul className="divide-y divide-neutral-200 dark:divide-neutral-800 max-h-[640px] overflow-y-auto">
                    {filteredOrders.map((order) => {
                      const active = order.id === selectedOrder?.id;
                      return (
                        <li key={order.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(order.id)}
                            className={`w-full text-left px-5 py-4 transition-colors ${
                              active
                                ? 'bg-neutral-100 dark:bg-[#1D2230]'
                                : 'hover:bg-neutral-50 dark:hover:bg-[#191D29]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[#023BA6] dark:text-[#BDDF16] tabular-nums">
                                {order.code}
                              </span>
                              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                {TRACKING_STAGES[order.stage]?.label}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-neutral-950 dark:text-white mt-1 truncate">
                              {order.brandName}
                            </p>
                            <div className="flex items-center justify-between gap-2 mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                              <span className="truncate">
                                {order.clientName} · {order.paymentStatus}
                              </span>
                              <span className="font-mono tabular-nums shrink-0">
                                {order.priceRange}
                              </span>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Order Detail & Editor */}
              <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141720] p-6">
                {!selectedOrder ? (
                  <div className="py-16 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    Pilih salah satu pesanan di sebelah kiri untuk melihat detail dan memperbarui progres.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Header Info */}
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#023BA6] dark:text-[#BDDF16] tabular-nums">
                          {selectedOrder.code} · WA ****{selectedOrder.waLast4}
                        </p>
                        <h2 className="text-2xl font-bold text-neutral-950 dark:text-white mt-0.5">
                          {selectedOrder.brandName}
                        </h2>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          {selectedOrder.clientName} · {selectedOrder.tierLabel} · Masuk{' '}
                          {formatDate(selectedOrder.createdAtMs)}
                        </p>
                      </div>

                      {clientWaHref && (
                        <a
                          href={clientWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>WA {privateData?.whatsappFull}</span>
                        </a>
                      )}
                    </div>

                    {/* Items Ordered */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400 mb-2">
                        Layanan Dipesan ({selectedOrder.priceRange})
                      </p>
                      <ul className="space-y-1 text-sm text-neutral-700 dark:text-neutral-300">
                        {selectedOrder.itemsSummary.map((line, i) => (
                          <li key={`${i}-${line}`}>• {line}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Status Update Form */}
                    <form
                      onSubmit={handleSaveOrder}
                      className="space-y-4 pt-5 border-t border-neutral-200 dark:border-neutral-800"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="admin-stage"
                            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                          >
                            Tahap Pengerjaan
                          </label>
                          <select
                            id="admin-stage"
                            value={editStage}
                            onChange={(e) =>
                              setEditStage(Number(e.target.value) as 0 | 1 | 2 | 3)
                            }
                            className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                          >
                            {TRACKING_STAGES.map((st, idx) => (
                              <option key={st.label} value={idx}>
                                {idx + 1}. {st.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="admin-payment"
                            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                          >
                            Status Pembayaran
                          </label>
                          <select
                            id="admin-payment"
                            value={editPayment}
                            onChange={(e) =>
                              setEditPayment(e.target.value as PaymentStatus)
                            }
                            className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                          >
                            {PAYMENT_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="admin-file-url"
                          className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                        >
                          Link File Final (opsional, tampil di Lacak Pesanan klien)
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="admin-file-url"
                            type="url"
                            value={editFileUrl}
                            onChange={(e) => setEditFileUrl(e.target.value)}
                            placeholder="https://drive.google.com/..."
                            className="flex-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                          />
                          {editFileUrl.startsWith('https://') && (
                            <a
                              href={editFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Buka link file"
                              className="inline-flex items-center justify-center w-10 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="admin-reply"
                          className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                        >
                          Pesan Status untuk Klien (publik di tracker)
                        </label>
                        <textarea
                          id="admin-reply"
                          rows={2}
                          maxLength={500}
                          value={editReply}
                          onChange={(e) => setEditReply(e.target.value)}
                          placeholder="Contoh: Konsep logo pertama sudah selesai dan sedang menunggu review."
                          className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="admin-internal"
                          className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                        >
                          Catatan Internal Studio (khusus admin, tidak terlihat klien)
                        </label>
                        <textarea
                          id="admin-internal"
                          rows={2}
                          maxLength={500}
                          disabled={detailLoading}
                          value={editInternalNote}
                          onChange={(e) => setEditInternalNote(e.target.value)}
                          placeholder="Deadline internal, PIC desainer, atau catatan DP..."
                          className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                        />
                      </div>

                      {saveError && (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400">
                          {saveError}
                        </p>
                      )}
                      {saveMessage && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <Check className="w-4 h-4" />
                          <span>{saveMessage}</span>
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#023BA6] hover:bg-[#022E82] dark:bg-[#BDDF16] dark:hover:bg-[#A9C812] text-white dark:text-[#0B0C10] px-6 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60"
                        >
                          <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                        </button>

                        {!confirmDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus Pesanan</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 text-xs">
                            <span className="text-red-600 dark:text-red-400 font-medium">
                              Yakin hapus?
                            </span>
                            <button
                              type="button"
                              disabled={deleting}
                              onClick={handleDeleteOrder}
                              className="px-3 py-1 rounded-full bg-red-600 text-white font-semibold"
                            >
                              {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              className="px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-700"
                            >
                              Batal
                            </button>
                          </div>
                        )}
                      </div>
                    </form>

                    {/* Revision & Discussion Notes Thread */}
                    <div className="pt-5 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                        Catatan Revisi &amp; Diskusi
                      </p>

                      {detailLoading ? (
                        <p className="text-xs text-neutral-500">Memuat catatan...</p>
                      ) : notes.length === 0 ? (
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Belum ada catatan revisi dari klien.
                        </p>
                      ) : (
                        <ul className="space-y-2 max-h-56 overflow-y-auto">
                          {notes.map((n) => (
                            <li
                              key={n.id}
                              className={`rounded-xl px-3.5 py-2.5 text-sm border ${
                                n.authorRole === 'admin'
                                  ? 'border-[#023BA6]/30 bg-[#023BA6]/5 dark:border-[#BDDF16]/30 dark:bg-[#BDDF16]/10'
                                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0C10]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400 mb-1">
                                <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                                  {n.authorName}{' '}
                                  {n.authorRole === 'admin' ? '(Admin)' : '(Klien)'}
                                </span>
                                <span className="font-mono tabular-nums">
                                  {formatDate(n.createdAtMs)}
                                </span>
                              </div>
                              <p className="text-neutral-800 dark:text-neutral-200">
                                {n.text}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}

                      <form onSubmit={handleSendAdminNote} className="flex gap-2">
                        <input
                          type="text"
                          maxLength={500}
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                          placeholder="Balas catatan revisi sebagai admin..."
                          className="flex-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0C10] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#023BA6] dark:focus:ring-[#BDDF16]"
                        />
                        <button
                          type="submit"
                          disabled={sendingNote || !noteInput.trim()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-3.5 py-2 text-sm font-semibold disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Balas</span>
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
