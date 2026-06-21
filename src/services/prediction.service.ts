// ============================================================
// Prediction Service — Firestore CRUD for predictions collection
// ============================================================

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { MatchPrediction, ScorePrediction } from '@/types/match.types';

// ---------------------------------------------------------------------------
// getUserPredictionForMatch
// Fetches a user's winner prediction for a specific match.
// ---------------------------------------------------------------------------
export async function getUserPredictionForMatch(
  userId: string,
  matchId: string,
): Promise<MatchPrediction | null> {
  try {
    // Document ID convention: `{userId}_{matchId}` for O(1) lookup
    const snap = await getDoc(doc(db, 'predictions', `${userId}_${matchId}`));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<MatchPrediction, 'id'>) };
  } catch (error) {
    console.error('[predictionService] getUserPredictionForMatch failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getUserScorePredictionForMatch
// Fetches a user's score prediction for a specific match.
// ---------------------------------------------------------------------------
export async function getUserScorePredictionForMatch(
  userId: string,
  matchId: string,
): Promise<ScorePrediction | null> {
  try {
    const snap = await getDoc(
      doc(db, 'scorePredictions', `${userId}_${matchId}`),
    );
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<ScorePrediction, 'id'>) };
  } catch (error) {
    console.error('[predictionService] getUserScorePredictionForMatch failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getAllUserPredictions
// Fetches all winner predictions for a given user, ordered by createdAt desc.
// Used on the profile page.
// ---------------------------------------------------------------------------
export async function getAllUserPredictions(
  userId: string,
): Promise<MatchPrediction[]> {
  try {
    const q = query(
      collection(db, 'predictions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MatchPrediction, 'id'>),
    }));
  } catch (error) {
    console.error('[predictionService] getAllUserPredictions failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// getAllUserScorePredictions
// Fetches all score predictions for a given user.
// ---------------------------------------------------------------------------
export async function getAllUserScorePredictions(
  userId: string,
): Promise<ScorePrediction[]> {
  try {
    const q = query(
      collection(db, 'scorePredictions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ScorePrediction, 'id'>),
    }));
  } catch (error) {
    console.error('[predictionService] getAllUserScorePredictions failed:', error);
    throw error;
  }
}
