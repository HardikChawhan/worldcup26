// ============================================================
// Scoring Engine
// ============================================================

import type {
  Match,
  MatchPrediction,
  ScorePrediction,
  PredictionOutcome,
} from '@/types/match.types';

// ============================================================
// Winner Prediction Scoring
// ============================================================

/**
 * Derives the match outcome from final scores.
 */
export function getMatchOutcome(
  homeScore: number,
  awayScore: number
): PredictionOutcome {
  if (homeScore > awayScore) return 'HOME_WIN';
  if (awayScore > homeScore) return 'AWAY_WIN';
  return 'DRAW';
}

/**
 * Calculates the winner-prediction payout.
 * Winning stake returns 1.5× the stake (0.5× profit).
 * Losing stake returns 0.
 */
export function calculateWinnerPredictionPayout(
  prediction: MatchPrediction,
  homeScore: number,
  awayScore: number
): { won: boolean; payout: number; profit: number } {
  const actualOutcome = getMatchOutcome(homeScore, awayScore);
  const won = prediction.outcome === actualOutcome;
  const payout = won ? Math.floor(prediction.stake * 1.5) : 0;
  const profit = payout - prediction.stake;
  return { won, payout, profit };
}

// ============================================================
// Score Prediction Scoring
// ============================================================

/** All valid score-prediction multipliers */
export type ScoreMultiplier = 0 | 2.0 | 2.5 | 3.5 | 5.0;

/**
 * Determines the score-prediction multiplier based on accuracy:
 *
 * | Accuracy                                      | Multiplier |
 * |-----------------------------------------------|------------|
 * | Exact score                                   | 5.0×       |
 * | Correct outcome + correct goal difference     | 3.5×       |
 * | Correct outcome + one team's score correct    | 2.5×       |
 * | Correct outcome only                          | 2.0×       |
 * | Wrong outcome                                 | 0× (loss)  |
 */
export function calculateScoreMultiplier(
  predictedHome: number,
  predictedAway: number,
  actualHome: number,
  actualAway: number
): ScoreMultiplier {
  // Tier 1 — Exact score
  if (predictedHome === actualHome && predictedAway === actualAway) return 5.0;

  const predictedOutcome = getMatchOutcome(predictedHome, predictedAway);
  const actualOutcome = getMatchOutcome(actualHome, actualAway);

  // Wrong outcome — full loss
  if (predictedOutcome !== actualOutcome) return 0;

  // Tier 2 — Correct outcome + correct goal difference
  const predictedGoalDiff = predictedHome - predictedAway;
  const actualGoalDiff = actualHome - actualAway;
  if (predictedGoalDiff === actualGoalDiff) return 3.5;

  // Tier 3 — Correct outcome + at least one team's score matches
  if (predictedHome === actualHome || predictedAway === actualAway) return 2.5;

  // Tier 4 — Correct outcome only
  return 2.0;
}

/**
 * Calculates the full score-prediction payout.
 */
export function calculateScorePredictionPayout(
  prediction: ScorePrediction,
  actualHome: number,
  actualAway: number
): { multiplier: ScoreMultiplier; payout: number; profit: number } {
  const multiplier = calculateScoreMultiplier(
    prediction.homeScore,
    prediction.awayScore,
    actualHome,
    actualAway
  );
  const payout = Math.floor(prediction.stake * multiplier);
  const profit = payout - prediction.stake;
  return { multiplier, payout, profit };
}

// ============================================================
// Bracket Scoring
// ============================================================

/** Points awarded per correct bracket pick in each round */
export const BRACKET_ROUND_POINTS: Record<string, number> = {
  ROUND_OF_32: 1,
  ROUND_OF_16: 2,
  QUARTER_FINALS: 4,
  SEMI_FINALS: 8,
  FINAL: 16,
};

/** Virtual-currency reward per correct bracket pick in each round */
export const BRACKET_ROUND_REWARDS: Record<string, number> = {
  ROUND_OF_32: 500,
  ROUND_OF_16: 1_000,
  QUARTER_FINALS: 2_000,
  SEMI_FINALS: 4_000,
  FINAL: 8_000,
};

/** Bonus for correctly predicting the tournament champion */
export const CHAMPION_BONUS = 5_000;

/** Bonus for a completely correct bracket (perfect bracket) */
export const PERFECT_BRACKET_BONUS = 20_000;

/** Number of matches in each bracket round */
export const BRACKET_ROUND_MATCH_COUNTS: Record<string, number> = {
  ROUND_OF_32: 16,
  ROUND_OF_16: 8,
  QUARTER_FINALS: 4,
  SEMI_FINALS: 2,
  FINAL: 1,
};

/**
 * Maximum possible bracket earnings:
 * (16 × ₹500) + (8 × ₹1,000) + (4 × ₹2,000) + (2 × ₹4,000) + (1 × ₹8,000)
 * + ₹5,000 champion bonus + ₹20,000 perfect bracket bonus = ₹65,000
 */
export const MAX_BRACKET_EARNINGS =
  BRACKET_ROUND_MATCH_COUNTS.ROUND_OF_32 * BRACKET_ROUND_REWARDS.ROUND_OF_32 +
  BRACKET_ROUND_MATCH_COUNTS.ROUND_OF_16 * BRACKET_ROUND_REWARDS.ROUND_OF_16 +
  BRACKET_ROUND_MATCH_COUNTS.QUARTER_FINALS * BRACKET_ROUND_REWARDS.QUARTER_FINALS +
  BRACKET_ROUND_MATCH_COUNTS.SEMI_FINALS * BRACKET_ROUND_REWARDS.SEMI_FINALS +
  BRACKET_ROUND_MATCH_COUNTS.FINAL * BRACKET_ROUND_REWARDS.FINAL +
  CHAMPION_BONUS +
  PERFECT_BRACKET_BONUS;
// = 8,000 + 8,000 + 8,000 + 8,000 + 8,000 + 5,000 + 20,000 = 65,000

/**
 * Returns the total virtual-currency reward for a given number of
 * correct picks in a specific round.
 */
export function calculateBracketReward(
  round: string,
  correctPredictions: number
): number {
  const rewardPerCorrect = BRACKET_ROUND_REWARDS[round] ?? 0;
  return correctPredictions * rewardPerCorrect;
}

/**
 * Calculates the total bracket points (not currency) for a set of
 * per-round correct-pick counts.
 *
 * @param correctPerRound — e.g. { ROUND_OF_32: 10, ROUND_OF_16: 5, ... }
 */
export function calculateTotalBracketPoints(
  correctPerRound: Partial<Record<string, number>>
): number {
  return Object.entries(correctPerRound).reduce((total, [round, correct]) => {
    const pointsPerCorrect = BRACKET_ROUND_POINTS[round] ?? 0;
    return total + (correct ?? 0) * pointsPerCorrect;
  }, 0);
}

/**
 * Checks whether a bracket is perfect (all 31 picks correct).
 *
 * @param correctPerRound — map of round → correct count
 */
export function isPerfectBracket(
  correctPerRound: Partial<Record<string, number>>
): boolean {
  return Object.entries(BRACKET_ROUND_MATCH_COUNTS).every(
    ([round, total]) => (correctPerRound[round] ?? 0) === total
  );
}

// ============================================================
// Re-exported types for consumers
// ============================================================
export type { Match, MatchPrediction, ScorePrediction, PredictionOutcome };
