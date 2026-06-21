// ============================================================
// Leaderboard Service — Firestore for leaderboard/final document
// ============================================================

import {
  doc,
  getDoc,
  collection,
  getDocs,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { LeaderboardEntry } from '@/types/tournament.types';

// ---------------------------------------------------------------------------
// LeaderboardDocument
// The document shape stored at leaderboard/final
// ---------------------------------------------------------------------------
export interface LeaderboardDocument {
  entries: LeaderboardEntry[];
  generatedAt: string;
  totalParticipants: number;
}

// ---------------------------------------------------------------------------
// getLeaderboard
// Fetches the pre-computed leaderboard from leaderboard/final.
// Returns null if the document does not exist (not yet generated / unlocked).
// ---------------------------------------------------------------------------
export async function getLeaderboard(): Promise<LeaderboardDocument | null> {
  try {
    const snap = await getDoc(doc(db, 'leaderboard', 'final'));
    if (!snap.exists()) return null;
    return snap.data() as LeaderboardDocument;
  } catch (error) {
    console.error('[leaderboardService] getLeaderboard failed:', error);
    throw error;
  }
}
