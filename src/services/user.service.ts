// ============================================================
// User Service — Firestore CRUD operations for User documents
// ============================================================

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User, Transaction, Penalty } from '@/types/user.types';
import { STARTING_BALANCE } from '@/utils/currency';

// ---------------------------------------------------------------------------
// Collection references
// ---------------------------------------------------------------------------
const usersCol = () => collection(db, 'users');
const userDoc = (uid: string) => doc(db, 'users', uid);
const transactionsCol = (uid: string) =>
  collection(db, 'users', uid, 'transactions');
const penaltiesCol = (uid: string) =>
  collection(db, 'users', uid, 'penalties');

// ---------------------------------------------------------------------------
// getUser
// Fetch a single user by UID from Firestore.
// Returns null if not found.
// ---------------------------------------------------------------------------
export async function getUser(uid: string): Promise<User | null> {
  try {
    const snap = await getDoc(userDoc(uid));
    if (!snap.exists()) return null;
    return { uid, ...(snap.data() as Omit<User, 'uid'>) };
  } catch (error) {
    console.error('[userService] getUser failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// createUser
// Creates a new user document with a starting balance of ₹1,00,000.
// Called only when a new Firebase Auth user signs in for the first time.
// ---------------------------------------------------------------------------
export async function createUser(user: User): Promise<User> {
  const now = new Date().toISOString();
  const newUser: User = {
    ...user,
    balance: STARTING_BALANCE,
    isAdmin: false,
    createdAt: now,
    lastLoginAt: now,
    bracketSubmitted: false,
  };

  try {
    await setDoc(userDoc(user.uid), {
      email: newUser.email,
      displayName: newUser.displayName,
      photoURL: newUser.photoURL,
      balance: newUser.balance,
      isAdmin: newUser.isAdmin,
      createdAt: newUser.createdAt,
      lastLoginAt: newUser.lastLoginAt,
      bracketSubmitted: newUser.bracketSubmitted,
    });

    // Record starting balance transaction
    await setDoc(doc(transactionsCol(user.uid)), {
      userId: user.uid,
      type: 'STARTING_BALANCE',
      amount: STARTING_BALANCE,
      description: 'Welcome! Your starting balance for the World Cup Oracle.',
      createdAt: now,
    });

    return newUser;
  } catch (error) {
    console.error('[userService] createUser failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// updateUserLastLogin
// Updates lastLoginAt timestamp on every sign-in.
// ---------------------------------------------------------------------------
export async function updateUserLastLogin(uid: string): Promise<void> {
  try {
    await updateDoc(userDoc(uid), {
      lastLoginAt: new Date().toISOString(),
    });
  } catch (error) {
    // Non-critical — swallow error
    console.warn('[userService] updateUserLastLogin failed:', error);
  }
}

// ---------------------------------------------------------------------------
// isAdminUser
// Checks whether the given UID appears in the settings/admins document.
// ---------------------------------------------------------------------------
export async function isAdminUser(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'admins'));
    if (!snap.exists()) return false;
    const data = snap.data() as { uids?: string[] };
    return Array.isArray(data.uids) && data.uids.includes(uid);
  } catch (error) {
    console.warn('[userService] isAdminUser check failed:', error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// getUserTransactions
// Fetches the latest N transactions for a user, ordered by createdAt desc.
// ---------------------------------------------------------------------------
export async function getUserTransactions(
  uid: string,
  limitCount = 50,
): Promise<Transaction[]> {
  try {
    const q = query(
      transactionsCol(uid),
      orderBy('createdAt', 'desc'),
      limit(limitCount),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Transaction, 'id'>) }));
  } catch (error) {
    console.error('[userService] getUserTransactions failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getUserPenalties
// Fetches all penalty records for a user.
// ---------------------------------------------------------------------------
export async function getUserPenalties(uid: string): Promise<Penalty[]> {
  try {
    const q = query(penaltiesCol(uid), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Penalty, 'id'>) }));
  } catch (error) {
    console.error('[userService] getUserPenalties failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// subscribeToUser
// Real-time listener for the user document.
// Returns an unsubscribe function.
// ---------------------------------------------------------------------------
export function subscribeToUser(
  uid: string,
  onData: (user: User | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userDoc(uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ uid, ...(snap.data() as Omit<User, 'uid'>) });
    },
    (error) => {
      console.error('[userService] subscribeToUser error:', error);
      onError?.(error);
    },
  );
}

// ---------------------------------------------------------------------------
// subscribeToUserTransactions
// Real-time listener for user transactions.
// ---------------------------------------------------------------------------
export function subscribeToUserTransactions(
  uid: string,
  onData: (transactions: Transaction[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const q = query(
    transactionsCol(uid),
    orderBy('createdAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => {
      const transactions = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Transaction, 'id'>),
      }));
      onData(transactions);
    },
    (error) => {
      console.error('[userService] subscribeToUserTransactions error:', error);
      onError?.(error);
    },
  );
}

// ---------------------------------------------------------------------------
// subscribeToUserPenalties
// Real-time listener for user penalties.
// ---------------------------------------------------------------------------
export function subscribeToUserPenalties(
  uid: string,
  onData: (penalties: Penalty[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const q = query(penaltiesCol(uid), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const penalties = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Penalty, 'id'>),
      }));
      onData(penalties);
    },
    (error) => {
      console.error('[userService] subscribeToUserPenalties error:', error);
      onError?.(error);
    },
  );
}

// Unused direct query but exported for completeness
export { usersCol };
