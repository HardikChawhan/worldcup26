// ============================================================
// Match Types
// ============================================================

export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'FINISHED' | 'POSTPONED' | 'CANCELLED';
export type MatchStage = 
  | 'GROUP_STAGE' 
  | 'ROUND_OF_32' 
  | 'ROUND_OF_16' 
  | 'QUARTER_FINALS' 
  | 'SEMI_FINALS' 
  | 'THIRD_PLACE' 
  | 'FINAL';

export type PredictionOutcome = 'HOME_WIN' | 'DRAW' | 'AWAY_WIN';

export interface Team {
  id: number;
  name: string;
  shortName: string;
  tla: string; // 3-letter abbreviation
  crest: string; // URL or emoji flag
  group?: string; // e.g. "Group A"
}

export interface Match {
  id: string; // Firestore doc ID
  apiId?: number; // External API match ID
  homeTeam: Team;
  awayTeam: Team;
  kickoff: Date | string; // ISO string when from Firestore
  status: MatchStatus;
  stage: MatchStage;
  group?: string; // "Group A", "Group B", etc.
  homeScore: number | null;
  awayScore: number | null;
  venue?: string;
  round?: string; // "Matchday 1", etc.
  settled: boolean; // Whether predictions have been processed
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface MatchWithPrediction extends Match {
  userPrediction?: MatchPrediction | null;
  userScorePrediction?: ScorePrediction | null;
}

// Re-export for convenience
export interface MatchPrediction {
  id?: string;
  matchId: string;
  userId: string;
  userDisplayName: string;
  outcome: PredictionOutcome;
  stake: number;
  settled: boolean;
  won: boolean | null;
  payout: number | null;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface ScorePrediction {
  id?: string;
  matchId: string;
  userId: string;
  userDisplayName: string;
  homeScore: number;
  awayScore: number;
  stake: number;
  settled: boolean;
  multiplier: number | null; // 0, 2.0, 2.5, 3.5, or 5.0
  payout: number | null;
  createdAt: Date | string;
  updatedAt?: Date | string;
}
