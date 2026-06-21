// ============================================================
// useTournamentState — Real-time Firestore subscription to
// settings/tournamentState, synced into the tournament.store.
// ============================================================
//
// On mount:
//   1. Sets loading = true.
//   2. Subscribes to the Firestore document via onSnapshot.
//   3. If the document doesn't exist, the service auto-creates it
//      with the DEFAULT_TOURNAMENT_STATE and emits the defaults.
//   4. Updates the Zustand tournament.store on every change.
//   5. Cleans up the subscription on unmount.
//
// Returns { tournamentState, isLoading }.
// ============================================================

import { useEffect } from 'react';
import { subscribeToTournamentState } from '@/services/tournament.service';
import { useTournamentStore } from '@/stores/tournament.store';
import type { TournamentState } from '@/types/tournament.types';

export function useTournamentState(): {
  tournamentState: TournamentState | null;
  isLoading: boolean;
} {
  const { state: tournamentState, isLoading, setState, setLoading } = useTournamentStore();

  useEffect(() => {
    setLoading(true);

    const unsubscribe = subscribeToTournamentState(
      (newState) => {
        setState(newState);
        setLoading(false);
      },
      (error) => {
        console.error('[useTournamentState] Subscription error:', error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { tournamentState, isLoading };
}
