// ============================================================
// Bracket Types
// ============================================================

export type BracketRound =
  | 'ROUND_OF_32'
  | 'ROUND_OF_16'
  | 'QUARTER_FINALS'
  | 'SEMI_FINALS'
  | 'FINAL';

export interface BracketMatch {
  /** e.g. 'R32_1', 'R16_1', 'QF_1', 'SF_1', 'F_1' */
  id: string;
  round: BracketRound;
  /** Position in that round (0-indexed) */
  matchIndex: number;
  /** null = TBD */
  homeTeamId: string | null;
  awayTeamId: string | null;
  /** What the user predicted */
  predictedWinnerId: string | null;
  /** Actual result, null until match is played */
  actualWinnerId: string | null;
  /** Points earned for this match */
  points: number;
}

export interface BracketSubmission {
  id?: string;
  userId: string;
  userDisplayName: string;
  /** key = matchId (e.g. 'R32_1'), value = teamId predicted to win */
  predictions: Record<string, string | null>;
  /** Predicted champion team ID */
  champion: string | null;
  submitted: boolean;
  submittedAt?: string;
  /** Locked once group stage is complete — no further edits allowed */
  locked: boolean;
  totalPoints?: number;
  totalReward?: number;
  perfectBracket?: boolean;
  /** Whether admin has unlocked bracket reveal for all users */
  revealed: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface BracketTeam {
  id: string;
  name: string;
  shortName: string;
  /** URL or emoji flag */
  crest: string;
  group?: string;
  /** Whether they actually qualified for the knockout stage */
  qualified: boolean;
  /** e.g. 'A1', 'A2', 'B1' — their group finishing position */
  qualificationSlot?: string;
}
