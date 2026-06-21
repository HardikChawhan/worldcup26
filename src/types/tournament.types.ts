// ============================================================
// Tournament Types
// ============================================================

export type TournamentStage =
  | 'PRE_TOURNAMENT'
  | 'GROUP_STAGE'
  | 'POST_GROUP_STAGE'
  | 'ROUND_OF_32'
  | 'ROUND_OF_16'
  | 'QUARTER_FINALS'
  | 'SEMI_FINALS'
  | 'FINAL'
  | 'COMPLETED';

export interface TournamentState {
  currentStage: TournamentStage;
  revealUnlocked: boolean;
  leaderboardUnlocked: boolean;
  bracketSubmissionOpen: boolean;
  bracketSubmissionDeadline: string | null;
  groupStageComplete: boolean;
  tournamentStartDate: string;
  tournamentEndDate: string;
  /** When true, admin can fast-forward time for testing purposes */
  simulationMode: boolean;
  lastUpdatedAt: string;
  lastUpdatedBy: string;
}

// ============================================================
// Leaderboard Types
// ============================================================

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  photoURL: string | null;
  finalBalance: number;
  startingBalance: number;
  matchWinnings: number;
  scorePredictionWinnings: number;
  bracketRewards: number;
  penalties: number;
  totalPredictions: number;
  correctPredictions: number;
  exactScores: number;
  bracketPoints: number;
  isPerfectBracket: boolean;
  isChampionPredictor: boolean;
}

// ============================================================
// Admin Stats Types
// ============================================================

export interface AdminStats {
  totalUsers: number;
  totalPredictions: number;
  totalScorePredictions: number;
  totalBracketSubmissions: number;
  totalPenalties: number;
  totalVirtualCurrencyInCirculation: number;
  correctPredictions: number;
  exactScorePredictions: number;
  currentStage: TournamentStage;
}
