import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Unsubscribe,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAIL = 'fajararifsy@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup Firestore connection check
export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export type PaymentStatus = 'Menunggu DP' | 'DP 50% Diterima' | 'Lunas';

export interface CloudOrderTracker {
  id: string; // {CODE}_{WA4}
  code: string;
  waLast4: string;
  clientName: string;
  brandName: string;
  tierLabel: string;
  itemsSummary: string[];
  priceRange: string;
  stage: 0 | 1 | 2 | 3;
  paymentStatus: PaymentStatus;
  finalFileUrl: string;
  adminReply: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CloudOrderPrivate {
  trackerId: string;
  whatsappFull: string;
  internalNote: string;
}

export interface CloudOrderNote {
  id: string;
  text: string;
  authorRole: 'client' | 'admin';
  authorName: string;
  createdAtMs: number;
}

export function buildTrackerId(code: string, waLast4: string): string {
  return `${code.trim().toUpperCase()}_${waLast4.replace(/\D/g, '').slice(-4)}`;
}

function clampString(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function toMs(ts: unknown): number {
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function parseTrackerDoc(id: string, data: Record<string, unknown>): CloudOrderTracker {
  const stageNum = typeof data.stage === 'number' ? data.stage : 0;
  const stage = Math.min(3, Math.max(0, Math.floor(stageNum))) as 0 | 1 | 2 | 3;
  const rawPay = typeof data.paymentStatus === 'string' ? data.paymentStatus : 'Menunggu DP';
  const paymentStatus: PaymentStatus =
    rawPay === 'DP 50% Diterima' || rawPay === 'Lunas' ? rawPay : 'Menunggu DP';

  return {
    id,
    code: String(data.code || ''),
    waLast4: String(data.waLast4 || ''),
    clientName: String(data.clientName || ''),
    brandName: String(data.brandName || ''),
    tierLabel: String(data.tierLabel || ''),
    itemsSummary: Array.isArray(data.itemsSummary)
      ? data.itemsSummary.map((x) => String(x)).slice(0, 20)
      : [],
    priceRange: String(data.priceRange || ''),
    stage,
    paymentStatus,
    finalFileUrl: String(data.finalFileUrl || ''),
    adminReply: String(data.adminReply || ''),
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt),
  };
}

/**
 * Check whether the currently signed-in user is a verified admin
 * (either bootstrapped email or /admins/{uid} document).
 */
export async function checkIsAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Client-facing atomic order creation (writes public tracker + private PII WhatsApp doc together).
 */
export async function createCloudOrder(params: {
  code: string;
  whatsappFull: string;
  clientName: string;
  brandName: string;
  tierLabel: string;
  itemsSummary: string[];
  priceRange: string;
}): Promise<CloudOrderTracker> {
  const cleanDigits = params.whatsappFull.replace(/\D/g, '').slice(0, 18);
  const waLast4 = cleanDigits.slice(-4);
  const cleanCode = params.code.trim().toUpperCase().slice(0, 20);
  const trackerId = buildTrackerId(cleanCode, waLast4);

  const sanitizedItems = params.itemsSummary
    .map((s) => clampString(s, 160))
    .filter((s) => s.length > 0)
    .slice(0, 20);

  if (sanitizedItems.length === 0) {
    throw new Error('Minimal satu layanan harus dipilih.');
  }
  if (cleanDigits.length < 8) {
    throw new Error('Masukkan nomor WhatsApp lengkap minimal 8 digit.');
  }

  const publicPayload = {
    code: cleanCode,
    waLast4,
    clientName: clampString(params.clientName || 'Klien Panrita', 80),
    brandName: clampString(params.brandName || 'Proyek Baru', 100),
    tierLabel: clampString(params.tierLabel || 'Basic (UMKM)', 60),
    itemsSummary: sanitizedItems,
    priceRange: clampString(params.priceRange, 80),
    stage: 0,
    paymentStatus: 'Menunggu DP' as PaymentStatus,
    finalFileUrl: '',
    adminReply: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const privatePayload = {
    trackerId,
    whatsappFull: cleanDigits,
    internalNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'order_trackers', trackerId), publicPayload);
  batch.set(doc(db, 'order_private', trackerId), privatePayload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `order_trackers/${trackerId}`);
  }

  const now = Date.now();
  return {
    id: trackerId,
    code: publicPayload.code,
    waLast4: publicPayload.waLast4,
    clientName: publicPayload.clientName,
    brandName: publicPayload.brandName,
    tierLabel: publicPayload.tierLabel,
    itemsSummary: publicPayload.itemsSummary,
    priceRange: publicPayload.priceRange,
    stage: 0,
    paymentStatus: 'Menunggu DP',
    finalFileUrl: '',
    adminReply: '',
    createdAtMs: now,
    updatedAtMs: now,
  };
}

/**
 * Public single-doc lookup requiring exact Kode Proyek + 4 digit terakhir WA.
 */
export async function lookupCloudOrder(
  code: string,
  waLast4: string,
): Promise<CloudOrderTracker | null> {
  const cleanCode = code.trim().toUpperCase();
  const cleanWa4 = waLast4.replace(/\D/g, '').slice(-4);
  if (!/^PRJ-[0-9A-Z]{4,10}$/.test(cleanCode) || !/^[0-9]{4}$/.test(cleanWa4)) {
    return null;
  }
  const trackerId = buildTrackerId(cleanCode, cleanWa4);
  const path = `order_trackers/${trackerId}`;
  try {
    const snap = await getDoc(doc(db, 'order_trackers', trackerId));
    if (!snap.exists()) return null;
    return parseTrackerDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Fetch revision/discussion notes for a specific tracker ID (bounded to 50).
 */
export async function fetchOrderNotes(trackerId: string): Promise<CloudOrderNote[]> {
  const path = `order_trackers/${trackerId}/notes`;
  try {
    const q = query(
      collection(db, 'order_trackers', trackerId, 'notes'),
      orderBy('createdAt', 'asc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        text: String(data.text || ''),
        authorRole: data.authorRole === 'admin' ? 'admin' : 'client',
        authorName: String(data.authorName || ''),
        createdAtMs: toMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Add a revision note (client) or reply (admin) to an order tracker.
 */
export async function addOrderNote(params: {
  trackerId: string;
  text: string;
  authorRole: 'client' | 'admin';
  authorName: string;
}): Promise<CloudOrderNote> {
  const noteId = `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `order_trackers/${params.trackerId}/notes/${noteId}`;
  const cleanText = clampString(params.text, 500);
  const cleanName = clampString(params.authorName || (params.authorRole === 'admin' ? 'Admin Panrita' : 'Klien'), 80);

  if (!cleanText) {
    throw new Error('Catatan tidak boleh kosong.');
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'order_trackers', params.trackerId, 'notes', noteId), {
      text: cleanText,
      authorRole: params.authorRole,
      authorName: cleanName,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: noteId,
    text: cleanText,
    authorRole: params.authorRole,
    authorName: cleanName,
    createdAtMs: Date.now(),
  };
}

/**
 * Admin live subscription to incoming order trackers (bounded to 100 latest).
 */
export function subscribeAdminOrders(
  onData: (orders: CloudOrderTracker[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'order_trackers';
  const q = query(
    collection(db, path),
    orderBy('updatedAt', 'desc'),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) =>
        parseTrackerDoc(d.id, d.data() as Record<string, unknown>),
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

/**
 * Admin one-time fetch of PII private contact doc for the selected order.
 */
export async function fetchAdminOrderPrivate(
  trackerId: string,
): Promise<CloudOrderPrivate | null> {
  const path = `order_private/${trackerId}`;
  try {
    const snap = await getDoc(doc(db, 'order_private', trackerId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      trackerId: String(data.trackerId || trackerId),
      whatsappFull: String(data.whatsappFull || ''),
      internalNote: String(data.internalNote || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Admin update for public order stage, payment status, final file link, and reply.
 */
export async function updateAdminOrder(
  trackerId: string,
  updates: {
    stage: 0 | 1 | 2 | 3;
    paymentStatus: PaymentStatus;
    finalFileUrl: string;
    adminReply: string;
  },
): Promise<void> {
  const path = `order_trackers/${trackerId}`;
  const cleanUrl = clampString(updates.finalFileUrl, 300);
  if (cleanUrl && !cleanUrl.startsWith('https://')) {
    throw new Error('Link file final harus diawali dengan https://');
  }
  try {
    await updateDoc(doc(db, 'order_trackers', trackerId), {
      stage: updates.stage,
      paymentStatus: updates.paymentStatus,
      finalFileUrl: cleanUrl,
      adminReply: clampString(updates.adminReply, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Admin update for private internal note.
 */
export async function updateAdminPrivateNote(
  trackerId: string,
  internalNote: string,
): Promise<void> {
  const path = `order_private/${trackerId}`;
  try {
    await updateDoc(doc(db, 'order_private', trackerId), {
      internalNote: clampString(internalNote, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Admin delete order (deletes both tracker doc and private PII doc atomically).
 */
export async function deleteAdminOrder(trackerId: string): Promise<void> {
  const path = `order_trackers/${trackerId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'order_private', trackerId));
    batch.delete(doc(db, 'order_trackers', trackerId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
