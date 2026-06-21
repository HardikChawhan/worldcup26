/**
 * predictions.service.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Firestore CRUD for matchPredictions and scorePredictions collections.
 *
 * Security note: Firestore rules must enforce:
 *   - A user can only read/write their own prediction documents.
 *   - Predictions for matches that have already kicked off cannot be written.
 *   - Listing all predictions for a match is allowed ONLY after kickoff (enforced
 *     client-side via query; Firestore rules enforce the write restriction).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { MatchPrediction, ScorePrediction } from '@/types/match.types';

const MATCH_PREDICTIONS_COL = 'matchPredictions';
const SCORE_PREDICTIONS_COL = 'scorePredictions';

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

function docToMatchPrediction(
  snap: QueryDocumentSnapshot<DocumentData>,
): MatchPrediction {
  const d = snap.data();
  return {
    id: snap.id,
    matchId: d.matchId,
    userId: d.userId,
    userDisplayName: d.userDisplayName,
    outcome: d.outcome,
    stake: d.stake,
    settled: d.settled ?? false,
    won: d.won ?? null,
    payout: d.payout ?? null,
    createdAt: d.createdAt?.toDate?.()?.toISOString() ?? d.createdAt,
    updatedAt: d.updatedAt?.toDate?.()?.toISOString() ?? d.updatedAt,
  };
}

function docToScorePrediction(
  snap: QueryDocumentSnapshot<DocumentData>,
): ScorePrediction {
  const d = snap.data();
  return {
    id: snap.id,
    matchId: d.matchId,
    userId: d.userId,
    userDisplayName: d.userDisplayName,
    homeScore: d.homeScore,
    awayScore: d.awayScore,
    stake: d.stake,
    settled: d.settled ?? false,
    multiplier: d.multiplier ?? null,
    payout: d.payout ?? null,
    createdAt: d.createdAt?.toDate?.()?.toISOString() ?? d.createdAt,
    updatedAt: d.updatedAt?.toDate?.()?.toISOString() ?? d.updatedAt,
  };
}

// ---------------------------------------------------------------------------
// submitMatchPrediction
// ---------------------------------------------------------------------------
export async function submitMatchPrediction(
  data: Omit<MatchPrediction, 'id' | 'settled' | 'won' | 'payout' | 'createdAt'>,
): Promise<string> {
  try {
    const ref = await addDoc(collection(db, MATCH_PREDICTIONS_COL), {
      ...data,
      settled: false,
      won: null,
      payout: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    console.error('[predictions.service] submitMatchPrediction failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// submitScorePrediction
// ---------------------------------------------------------------------------
export async function submitScorePrediction(
  data: Omit<ScorePrediction, 'id' | 'settled' | 'multiplier' | 'payout' | 'createdAt'>,
): Promise<string> {
  try {
    const ref = await addDoc(collection(db, SCORE_PREDICTIONS_COL), {
      ...data,
      settled: false,
      multiplier: null,
      payout: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    console.error('[predictions.service] submitScorePrediction failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getUserPredictions — all match predictions for a user
// ---------------------------------------------------------------------------
export async function getUserPredictions(userId: string): Promise<MatchPrediction[]> {
  try {
    const q = query(
      collection(db, MATCH_PREDICTIONS_COL),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map(docToMatchPrediction);
  } catch (error) {
    console.error('[predictions.service] getUserPredictions failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getUserScorePredictions — all score predictions for a user
// ---------------------------------------------------------------------------
export async function getUserScorePredictions(userId: string): Promise<ScorePrediction[]> {
  try {
    const q = query(
      collection(db, SCORE_PREDICTIONS_COL),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map(docToScorePrediction);
  } catch (error) {
    console.error('[predictions.service] getUserScorePredictions failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getMatchPredictions — all users' predictions for a given match.
// Client should only call this after kickoff; the Firestore read rule
// enforces the server-side restriction.
// ---------------------------------------------------------------------------
export async function getMatchPredictions(matchId: string): Promise<MatchPrediction[]> {
  try {
    const q = query(
      collection(db, MATCH_PREDICTIONS_COL),
      where('matchId', '==', matchId),
    );
    const snap = await getDocs(q);
    return snap.docs.map(docToMatchPrediction);
  } catch (error) {
    console.error(`[predictions.service] getMatchPredictions(${matchId}) failed:`, error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getMatchScorePredictions — all users' score predictions for a match
// ---------------------------------------------------------------------------
export async function getMatchScorePredictions(matchId: string): Promise<ScorePrediction[]> {
  try {
    const q = query(
      collection(db, SCORE_PREDICTIONS_COL),
      where('matchId', '==', matchId),
    );
    const snap = await getDocs(q);
    return snap.docs.map(docToScorePrediction);
  } catch (error) {
    console.error(`[predictions.service] getMatchScorePredictions(${matchId}) failed:`, error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getUserPredictionForMatch — a user's single match prediction
// ---------------------------------------------------------------------------
export async function getUserPredictionForMatch(
  userId: string,
  matchId: string,
): Promise<MatchPrediction | null> {
  try {
    const q = query(
      collection(db, MATCH_PREDICTIONS_COL),
      where('userId', '==', userId),
      where('matchId', '==', matchId),
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return docToMatchPrediction(snap.docs[0]);
  } catch (error) {
    console.error('[predictions.service] getUserPredictionForMatch failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getUserScorePredictionForMatch — a user's single score prediction
// ---------------------------------------------------------------------------
export async function getUserScorePredictionForMatch(
  userId: string,
  matchId: string,
): Promise<ScorePrediction | null> {
  try {
    const q = query(
      collection(db, SCORE_PREDICTIONS_COL),
      where('userId', '==', userId),
      where('matchId', '==', matchId),
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return docToScorePrediction(snap.docs[0]);
  } catch (error) {
    console.error('[predictions.service] getUserScorePredictionForMatch failed:', error);
    throw error;
  }
}
