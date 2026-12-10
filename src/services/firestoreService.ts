import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '@/firebase';
import {
  HMRL_FARE_SLABS,
  LineId,
  METRO_LINES,
  StationFacility,
} from '@/data/metroData';

// Blueprint-aligned limits
const MAX_NAME_LEN = 80;
const MAX_LABEL_LEN = 120;
const MAX_EMAIL_LEN = 120;
const MAX_PHOTO_LEN = 500;
const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const id = `${prefix}_${Date.now()}_${rand}`;
  return ID_REGEX.test(id) ? id.slice(0, 128) : `${prefix}_${Date.now()}`;
}

function generateCardNumber(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 10000;
  }
  const fourDigits = String(1000 + (hash % 9000)).padStart(4, '0');
  return `HM-${fourDigits}`;
}

export interface FirestoreUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  cardNumber: string;
  cardBalance: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface FirestoreCardTransaction {
  id: string;
  userId: string;
  label: string;
  amount: number;
  txType: 'topup' | 'fare';
  createdAt?: Timestamp;
}

export interface FirestoreBooking {
  id: string;
  userId: string;
  ticketCode: string;
  fromStation: string;
  toStation: string;
  passengers: number;
  distanceKm: number;
  durationMin: number;
  totalFare: number;
  ticketType?: 'single' | 'return' | 'daypass';
  status: 'active' | 'used' | 'expired';
  createdAt?: Timestamp;
}

export interface FirestoreSavedRoute {
  id: string;
  userId: string;
  fromStation: string;
  toStation: string;
  distanceKm: number;
  estimatedMinutes: number;
  fareInr: number;
  isPeakHour: boolean;
  createdAt?: Timestamp;
}

export interface FirestoreStation {
  id: string;
  name: string;
  lineId: LineId;
  stationNo: number;
  km: number;
  isInterchange: boolean;
  isTerminus: boolean;
  facilities: StationFacility[];
  mapLabel?: string;
}

export interface FirestoreSchedule {
  lineId: LineId;
  name: string;
  corridor: string;
  lengthKm: number;
  peakFrequencyMin: string;
  offPeakFrequencyMin: string;
  operatingHours: string;
}

export interface FirestoreFareSlab {
  slabId: string;
  maxKm: number;
  label: string;
  fareInr: number;
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName: clampString(user.displayName || 'Metro Commuter', MAX_NAME_LEN),
        email: clampString(user.email || '', MAX_EMAIL_LEN),
        cardNumber: generateCardNumber(user.uid),
        cardBalance: 463,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (user.photoURL) {
        payload.photoURL = clampString(user.photoURL, MAX_PHOTO_LEN);
      }
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToUserProfile(
  uid: string,
  onData: (profile: FirestoreUserProfile | null) => void
): () => void {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      onData(snap.exists() ? (snap.data() as FirestoreUserProfile) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeToCardTransactions(
  uid: string,
  onData: (transactions: FirestoreCardTransaction[]) => void
): () => void {
  const path = `users/${uid}/transactions`;
  const q = query(
    collection(db, 'users', uid, 'transactions'),
    where('userId', '==', uid),
    limit(15)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FirestoreCardTransaction, 'id'>),
      }));
      items.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
      );
      onData(items.slice(0, 6));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function recordCardTopUp(
  uid: string,
  currentBalance: number,
  amount: number,
  labelOverride?: string
): Promise<void> {
  const clampedAmount = Math.min(10000, Math.max(1, Math.round(amount)));
  const nextBalance = Math.min(50000, Number((currentBalance + clampedAmount).toFixed(2)));
  const txId = makeDocId('tx');
  const path = `users/${uid}/transactions/${txId}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      cardBalance: nextBalance,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', uid, 'transactions', txId), {
      userId: uid,
      label: clampString(labelOverride || `Instant Recharge (₹${clampedAmount})`, MAX_LABEL_LEN),
      amount: clampedAmount,
      txType: 'topup',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deductCardForTicket(
  uid: string,
  currentBalance: number,
  fareAmount: number,
  tripLabel: string
): Promise<void> {
  const clampedFare = Math.min(1000, Math.max(1, Math.round(fareAmount)));
  if (currentBalance < clampedFare) {
    throw new Error('Insufficient Smart Metro Card balance.');
  }
  const nextBalance = Number((currentBalance - clampedFare).toFixed(2));
  const txId = makeDocId('tx');
  const path = `users/${uid}/transactions/${txId}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      cardBalance: nextBalance,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', uid, 'transactions', txId), {
      userId: uid,
      label: clampString(tripLabel, MAX_LABEL_LEN),
      amount: -clampedFare,
      txType: 'fare',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToUserBookings(
  uid: string,
  onData: (bookings: FirestoreBooking[]) => void
): () => void {
  const path = 'bookings';
  const q = query(
    collection(db, 'bookings'),
    where('userId', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FirestoreBooking, 'id'>),
      }));
      list.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
      );
      onData(list.slice(0, 8));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createTicketBooking(
  uid: string,
  input: {
    ticketCode: string;
    fromStation: string;
    toStation: string;
    passengers: number;
    distanceKm: number;
    durationMin: number;
    totalFare: number;
    ticketType?: 'single' | 'return' | 'daypass';
  }
): Promise<string> {
  const bookingId = makeDocId('bk');
  const path = `bookings/${bookingId}`;
  try {
    await setDoc(doc(db, 'bookings', bookingId), {
      userId: uid,
      ticketCode: input.ticketCode,
      fromStation: clampString(input.fromStation, MAX_NAME_LEN),
      toStation: clampString(input.toStation, MAX_NAME_LEN),
      passengers: Math.min(6, Math.max(1, input.passengers)),
      distanceKm: Math.min(100, Math.max(0.1, input.distanceKm)),
      durationMin: Math.min(300, Math.max(1, input.durationMin)),
      totalFare: Math.min(1000, Math.max(11, input.totalFare)),
      ticketType: input.ticketType || 'single',
      status: 'active',
      createdAt: serverTimestamp(),
    });
    return bookingId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markBookingUsed(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'used',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToSavedRoutes(
  uid: string,
  onData: (routes: FirestoreSavedRoute[]) => void
): () => void {
  const path = 'routes';
  const q = query(
    collection(db, 'routes'),
    where('userId', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FirestoreSavedRoute, 'id'>),
      }));
      list.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
      );
      onData(list.slice(0, 6));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveUserRoute(
  uid: string,
  route: {
    fromStation: string;
    toStation: string;
    distanceKm: number;
    estimatedMinutes: number;
    fareInr: number;
    isPeakHour: boolean;
  }
): Promise<void> {
  const routeId = makeDocId('rt');
  const path = `routes/${routeId}`;
  try {
    await setDoc(doc(db, 'routes', routeId), {
      userId: uid,
      fromStation: clampString(route.fromStation, MAX_NAME_LEN),
      toStation: clampString(route.toStation, MAX_NAME_LEN),
      distanceKm: Math.min(100, Math.max(0.1, route.distanceKm)),
      estimatedMinutes: Math.min(300, Math.max(1, route.estimatedMinutes)),
      fareInr: Math.min(69, Math.max(11, route.fareInr)),
      isPeakHour: route.isPeakHour,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSavedRoute(routeId: string): Promise<void> {
  const path = `routes/${routeId}`;
  try {
    await deleteDoc(doc(db, 'routes', routeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// One-time bounded reads for reference metro collections (stations, schedules, fares)
export async function fetchMetroReferenceCounts(): Promise<{
  stations: number;
  schedules: number;
  fares: number;
}> {
  try {
    const [stationsSnap, schedulesSnap, faresSnap] = await Promise.all([
      getDocs(query(collection(db, 'stations'), limit(100))),
      getDocs(query(collection(db, 'schedules'), limit(20))),
      getDocs(query(collection(db, 'fares'), limit(30))),
    ]);
    return {
      stations: stationsSnap.size,
      schedules: schedulesSnap.size,
      fares: faresSnap.size,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'stations');
  }
}

// Explicit admin-only action to seed stations, schedules, and fares into Cloud Firestore
export async function seedMetroReferenceData(): Promise<{
  stations: number;
  schedules: number;
  fares: number;
}> {
  try {
    const batch = writeBatch(db);
    let stationCount = 0;

    for (const line of METRO_LINES) {
      const schedulePayload: FirestoreSchedule = {
        lineId: line.id,
        name: clampString(line.name, 40),
        corridor: clampString(line.corridor, 120),
        lengthKm: line.lengthKm,
        peakFrequencyMin: clampString(line.peakFrequencyMin, 30),
        offPeakFrequencyMin: clampString(line.offPeakFrequencyMin, 30),
        operatingHours: clampString(line.operatingHours, 50),
      };
      batch.set(doc(db, 'schedules', line.id), schedulePayload);

      for (const stop of line.stops) {
        const stationId = `${line.id}_${stop.stationNo}`;
        const stationPayload: Record<string, unknown> = {
          id: stationId,
          name: clampString(stop.name, MAX_NAME_LEN),
          lineId: line.id,
          stationNo: stop.stationNo,
          km: stop.km,
          isInterchange: Boolean(stop.isInterchange),
          isTerminus: Boolean(stop.isTerminus),
          facilities: (stop.facilities ?? []).slice(0, 5),
        };
        if (stop.mapLabel) {
          stationPayload.mapLabel = clampString(stop.mapLabel, MAX_NAME_LEN);
        }
        batch.set(doc(db, 'stations', stationId), stationPayload);
        stationCount++;
      }
    }

    HMRL_FARE_SLABS.forEach((slab, idx) => {
      const slabId = Number.isFinite(slab.maxKm) ? `slab_${slab.maxKm}km` : `slab_max_${idx}`;
      const farePayload: FirestoreFareSlab = {
        slabId,
        maxKm: Number.isFinite(slab.maxKm) ? slab.maxKm : 999,
        label: clampString(slab.label, 40),
        fareInr: slab.fareInr,
      };
      batch.set(doc(db, 'fares', slabId), farePayload);
    });

    await batch.commit();
    return {
      stations: stationCount,
      schedules: METRO_LINES.length,
      fares: HMRL_FARE_SLABS.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'stations');
  }
}
