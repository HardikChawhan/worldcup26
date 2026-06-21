import { create } from 'zustand';
import type { TournamentState } from '@/types/tournament.types';

interface TournamentStore {
  state: TournamentState | null;
  isLoading: boolean;
  setState: (state: TournamentState) => void;
  setLoading: (loading: boolean) => void;
  isRevealUnlocked: () => boolean;
  isLeaderboardUnlocked: () => boolean;
  isBracketSubmissionOpen: () => boolean;
  isGroupStageComplete: () => boolean;
}

export const useTournamentStore = create<TournamentStore>()((set, get) => ({
  state: null,
  isLoading: false,

  setState: (state) => set({ state }),

  setLoading: (loading) => set({ isLoading: loading }),

  isRevealUnlocked: () => {
    const { state } = get();
    if (!state) return false;
    return state.revealUnlocked === true;
  },

  isLeaderboardUnlocked: () => {
    const { state } = get();
    if (!state) return false;
    return state.leaderboardUnlocked === true;
  },

  isBracketSubmissionOpen: () => {
    const { state } = get();
    if (!state) return false;
    const now = new Date();
    const deadline = state.bracketSubmissionDeadline
      ? new Date(state.bracketSubmissionDeadline)
      : null;
    if (!deadline) return false;
    return now < deadline && state.bracketSubmissionOpen === true;
  },

  isGroupStageComplete: () => {
    const { state } = get();
    if (!state) return false;
    return state.groupStageComplete === true;
  },
}));
