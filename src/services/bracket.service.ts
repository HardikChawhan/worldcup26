// ============================================================
// Bracket Service — Firestore CRUD for bracket submissions
// ============================================================

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { BracketSubmission } from '@/types/bracket.types';

// ---------------------------------------------------------------------------
// Document reference helper
// Each user has at most one bracket, stored at brackets/{userId}
// ---------------------------------------------------------------------------
const bracketDoc = (userId: string) => doc(db, 'brackets', userId);

// ---------------------------------------------------------------------------
// getUserBracket
// Fetches the user's bracket submission (or null if not yet created).
// ---------------------------------------------------------------------------
export async function getUserBracket(
  userId: string,
): Promise<BracketSubmission | null> {
  try {
    const snap = await getDoc(bracketDoc(userId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<BracketSubmission, 'id'>) };
  } catch (error) {
    console.error('[bracketService] getUserBracket failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// saveUserBracket
// Creates or fully overwrites the user's bracket document.
// ---------------------------------------------------------------------------
export async function saveUserBracket(
  userId: string,
  bracket: Omit<BracketSubmission, 'id'>,
): Promise<void> {
  try {
    await setDoc(bracketDoc(userId), bracket);
  } catch (error) {
    console.error('[bracketService] saveUserBracket failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// submitUserBracket
// Marks the bracket as submitted (irreversible from the user's side).
// ---------------------------------------------------------------------------
export async function submitUserBracket(userId: string): Promise<void> {
  try {
    const now = new Date().toISOString();
    await updateDoc(bracketDoc(userId), {
      submitted: true,
      submittedAt: now,
      updatedAt: now,
    });
  } catch (error) {
    console.error('[bracketService] submitUserBracket failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// subscribeToUserBracket
// Real-time listener for a user's bracket document.
// ---------------------------------------------------------------------------
export function subscribeToUserBracket(
  userId: string,
  onData: (bracket: BracketSubmission | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    bracketDoc(userId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ id: snap.id, ...(snap.data() as Omit<BracketSubmission, 'id'>) });
    },
    (error) => {
      console.error('[bracketService] subscribeToUserBracket error:', error);
      onError?.(error);
    },
  );
}
