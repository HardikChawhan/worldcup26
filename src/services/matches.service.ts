/**
 * matches.service.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Firestore CRUD and real-time subscriptions for the `matches` collection.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  query,
  orderBy,
  type Unsubscribe,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Match } from '@/types/match.types';

const MATCHES_COL = 'matches';

// ---------------------------------------------------------------------------
// Helper: Firestore document → Match
// ---------------------------------------------------------------------------
function docToMatch(snap: QueryDocumentSnapshot<DocumentData>): Match {
  const data = snap.data();
  return {
    id: snap.id,
    apiId: data.apiId ?? undefined,
    homeTeam: data.homeTeam,
    awayTeam: data.awayTeam,
    kickoff: data.kickoff?.toDate?.()?.toISOString() ?? data.kickoff,
    status: data.status,
    stage: data.stage,
    group: data.group ?? undefined,
    homeScore: data.homeScore ?? null,
    awayScore: data.awayScore ?? null,
    venue: data.venue ?? undefined,
    round: data.round ?? undefined,
    settled: data.settled ?? false,
    createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt,
  };
}

// ---------------------------------------------------------------------------
// getMatches — fetch all matches, ordered by kickoff
// ---------------------------------------------------------------------------
export async function getMatches(): Promise<Match[]> {
  try {
    const q = query(collection(db, MATCHES_COL), orderBy('kickoff', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map(docToMatch);
  } catch (error) {
    console.error('[matches.service] getMatches failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getMatchById — fetch a single match by Firestore doc ID
// ---------------------------------------------------------------------------
export async function getMatchById(id: string): Promise<Match | null> {
  try {
    const snap = await getDoc(doc(db, MATCHES_COL, id));
    if (!snap.exists()) return null;
    return docToMatch(snap as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    console.error(`[matches.service] getMatchById(${id}) failed:`, error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// subscribeToMatches — real-time listener for all matches
// ---------------------------------------------------------------------------
export function subscribeToMatches(
  callback: (matches: Match[]) => void,
): Unsubscribe {
  const q = query(collection(db, MATCHES_COL), orderBy('kickoff', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      callback(snap.docs.map(docToMatch));
    },
    (error) => {
      console.error('[matches.service] subscribeToMatches listener error:', error);
    },
  );
}

// ---------------------------------------------------------------------------
// subscribeToMatch — real-time listener for a single match
// ---------------------------------------------------------------------------
export function subscribeToMatch(
  id: string,
  callback: (match: Match | null) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, MATCHES_COL, id),
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      callback(docToMatch(snap as QueryDocumentSnapshot<DocumentData>));
    },
    (error) => {
      console.error(`[matches.service] subscribeToMatch(${id}) listener error:`, error);
    },
  );
}

// ---------------------------------------------------------------------------
// updateMatch — partial update (admin only — enforce via Firestore rules)
// ---------------------------------------------------------------------------
export async function updateMatch(id: string, data: Partial<Match>): Promise<void> {
  try {
    const ref = doc(db, MATCHES_COL, id);
    await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
  } catch (error) {
    console.error(`[matches.service] updateMatch(${id}) failed:`, error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// syncMatchesFromAPI — bulk upsert from the football-api adapter.
// Uses apiId as the deduplication key so re-running is idempotent.
// ---------------------------------------------------------------------------
export async function syncMatchesFromAPI(matches: Match[]): Promise<void> {
  if (matches.length === 0) return;

  try {
    // Fetch existing docs to build apiId → docId map
    const snap = await getDocs(collection(db, MATCHES_COL));
    const apiIdToDocId = new Map<number, string>();
    snap.docs.forEach((d) => {
      const apiId = d.data().apiId as number | undefined;
      if (apiId != null) apiIdToDocId.set(apiId, d.id);
    });

    // Firestore writeBatch is limited to 500 ops; chunk accordingly.
    const CHUNK = 400;
    for (let i = 0; i < matches.length; i += CHUNK) {
      const chunk = matches.slice(i, i + CHUNK);
      const batch = writeBatch(db);

      chunk.forEach((match) => {
        const existingId = match.apiId != null ? apiIdToDocId.get(match.apiId) : undefined;
        const ref = existingId
          ? doc(db, MATCHES_COL, existingId)
          : doc(collection(db, MATCHES_COL));

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id: _id, ...rest } = match;
        batch.set(ref, { ...rest, updatedAt: serverTimestamp() }, { merge: true });
      });

      await batch.commit();
    }
  } catch (error) {
    console.error('[matches.service] syncMatchesFromAPI failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// createMatch — add a brand-new match document (admin only)
// ---------------------------------------------------------------------------
export async function createMatch(match: Omit<Match, 'id'>): Promise<string> {
  try {
    const ref = await addDoc(collection(db, MATCHES_COL), {
      ...match,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    console.error('[matches.service] createMatch failed:', error);
    throw error;
  }
}
