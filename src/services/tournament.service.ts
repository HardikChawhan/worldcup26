// ============================================================
// Tournament Service — Firestore for settings/tournamentState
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
import type { TournamentState } from '@/types/tournament.types';

// ---------------------------------------------------------------------------
// Default state — used when the document doesn't exist yet
// ---------------------------------------------------------------------------
export const DEFAULT_TOURNAMENT_STATE: TournamentState = {
  currentStage: 'GROUP_STAGE',
  revealUnlocked: false,
  leaderboardUnlocked: false,
  bracketSubmissionOpen: true,
  bracketSubmissionDeadline: null,
  groupStageComplete: false,
  tournamentStartDate: '2026-06-11T00:00:00Z',
  tournamentEndDate: '2026-07-19T00:00:00Z',
  simulationMode: true,
  lastUpdatedAt: new Date().toISOString(),
  lastUpdatedBy: 'system',
};

const tournamentStateDoc = () => doc(db, 'settings', 'tournamentState');

// ---------------------------------------------------------------------------
// getTournamentState
// One-time fetch. Creates the document with defaults if it doesn't exist.
// ---------------------------------------------------------------------------
export async function getTournamentState(): Promise<TournamentState> {
  try {
    const snap = await getDoc(tournamentStateDoc());
    if (!snap.exists()) {
      // Bootstrap the document
      await setDoc(tournamentStateDoc(), DEFAULT_TOURNAMENT_STATE);
      return DEFAULT_TOURNAMENT_STATE;
    }
    return snap.data() as TournamentState;
  } catch (error) {
    console.error('[tournamentService] getTournamentState failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// updateTournamentState
// Partial update — only sends changed fields to Firestore.
// ---------------------------------------------------------------------------
export async function updateTournamentState(
  partial: Partial<TournamentState>,
): Promise<void> {
  try {
    await updateDoc(tournamentStateDoc(), {
      ...partial,
      lastUpdatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[tournamentService] updateTournamentState failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// subscribeToTournamentState
// Real-time listener. Creates default doc if missing.
// ---------------------------------------------------------------------------
export function subscribeToTournamentState(
  onData: (state: TournamentState) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    tournamentStateDoc(),
    async (snap) => {
      if (!snap.exists()) {
        // Auto-create and broadcast default state
        await setDoc(tournamentStateDoc(), DEFAULT_TOURNAMENT_STATE);
        onData(DEFAULT_TOURNAMENT_STATE);
        return;
      }
      onData(snap.data() as TournamentState);
    },
    (error) => {
      console.error('[tournamentService] subscribeToTournamentState error:', error);
      onError?.(error);
    },
  );
}
