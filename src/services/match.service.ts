// ============================================================
// Match Service — Firestore queries for the matches collection
// ============================================================

import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Match, MatchStatus, MatchStage } from '@/types/match.types';

// ---------------------------------------------------------------------------
// Helper — normalise a raw Firestore doc into a Match
// ---------------------------------------------------------------------------
function docToMatch(id: string, data: Record<string, unknown>): Match {
  return {
    id,
    ...(data as Omit<Match, 'id'>),
  };
}

// ---------------------------------------------------------------------------
// getMatches
// One-time fetch of all matches, sorted by kickoff ascending.
// ---------------------------------------------------------------------------
export async function getMatches(): Promise<Match[]> {
  try {
    const q = query(
      collection(db, 'matches'),
      orderBy('kickoff', 'asc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => docToMatch(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    console.error('[matchService] getMatches failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getMatch
// Fetches a single match by Firestore doc ID.
// ---------------------------------------------------------------------------
export async function getMatch(id: string): Promise<Match | null> {
  try {
    const snap = await getDoc(doc(db, 'matches', id));
    if (!snap.exists()) return null;
    return docToMatch(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    console.error('[matchService] getMatch failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getMatchesByStage
// Fetches all matches belonging to a given stage.
// ---------------------------------------------------------------------------
export async function getMatchesByStage(stage: MatchStage): Promise<Match[]> {
  try {
    const q = query(
      collection(db, 'matches'),
      where('stage', '==', stage),
      orderBy('kickoff', 'asc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => docToMatch(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    console.error('[matchService] getMatchesByStage failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getMatchesByStatus
// Fetches all matches with a given status.
// ---------------------------------------------------------------------------
export async function getMatchesByStatus(status: MatchStatus): Promise<Match[]> {
  try {
    const q = query(
      collection(db, 'matches'),
      where('status', '==', status),
      orderBy('kickoff', 'asc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => docToMatch(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    console.error('[matchService] getMatchesByStatus failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// subscribeToMatches
// Real-time listener for the full matches collection.
// ---------------------------------------------------------------------------
export function subscribeToMatches(
  onData: (matches: Match[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'matches'), orderBy('kickoff', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => docToMatch(d.id, d.data() as Record<string, unknown>)));
    },
    (error) => {
      console.error('[matchService] subscribeToMatches error:', error);
      onError?.(error);
    },
  );
}
