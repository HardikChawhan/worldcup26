// ============================================================
// Bracket Utilities
// ============================================================

import type { BracketRound, BracketSubmission } from '@/types/bracket.types';

// ============================================================
// Round configuration
// ============================================================

const ROUND_ORDER: BracketRound[] = [
  'ROUND_OF_32',
  'ROUND_OF_16',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'FINAL',
];

const ROUND_LABELS: Record<BracketRound, string> = {
  ROUND_OF_32: 'Round of 32',
  ROUND_OF_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter Finals',
  SEMI_FINALS: 'Semi Finals',
  FINAL: 'Final',
};

/** Short prefix used in match IDs for each round */
const ROUND_PREFIXES: Record<BracketRound, string> = {
  ROUND_OF_32: 'R32',
  ROUND_OF_16: 'R16',
  QUARTER_FINALS: 'QF',
  SEMI_FINALS: 'SF',
  FINAL: 'F',
};

const ROUND_MATCH_COUNTS: Record<BracketRound, number> = {
  ROUND_OF_32: 16,
  ROUND_OF_16: 8,
  QUARTER_FINALS: 4,
  SEMI_FINALS: 2,
  FINAL: 1,
};

// ============================================================
// Group / Slot Helpers
// ============================================================

/** 'A' → 0, 'B' → 1, … */
const GROUP_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Returns the group slot label for a given group index and finish position.
 *
 * @param groupIndex — 0-based index (0 = Group A, 1 = Group B, …)
 * @param position   — 1 for group winner, 2 for runner-up, 3 for third
 *
 * @example
 * getGroupPlaceholder(0, 1) // 'A1'
 * getGroupPlaceholder(2, 2) // 'C2'
 */
export function getGroupPlaceholder(
  groupIndex: number,
  position: 1 | 2 | 3
): string {
  if (groupIndex < 0 || groupIndex >= GROUP_LETTERS.length) {
    throw new RangeError(`groupIndex must be 0–${GROUP_LETTERS.length - 1}`);
  }
  return `${GROUP_LETTERS[groupIndex]}${position}`;
}

// ============================================================
// Match ID Helpers
// ============================================================

/**
 * Returns the canonical match ID for a given round and 0-based index.
 *
 * @example
 * getBracketMatchId('ROUND_OF_32', 0) // 'R32_1'
 * getBracketMatchId('QUARTER_FINALS', 2) // 'QF_3'
 * getBracketMatchId('FINAL', 0) // 'F_1'
 */
export function getBracketMatchId(round: string, index: number): string {
  const prefix = ROUND_PREFIXES[round as BracketRound] ?? round;
  return `${prefix}_${index + 1}`;
}

/**
 * Returns all match IDs for a given round in order.
 *
 * @example
 * getBracketMatchIds('SEMI_FINALS') // ['SF_1', 'SF_2']
 */
export function getBracketMatchIds(round: BracketRound): string[] {
  const count = ROUND_MATCH_COUNTS[round];
  return Array.from({ length: count }, (_, i) => getBracketMatchId(round, i));
}

/**
 * Returns all match IDs across the entire bracket, ordered by round.
 */
export function getAllBracketMatchIds(): string[] {
  return ROUND_ORDER.flatMap((round) => getBracketMatchIds(round));
}

// ============================================================
// Empty Bracket Generator
// ============================================================

/**
 * Creates a blank BracketSubmission template for a new user.
 * All predictions are initialised to `null`.
 */
export function generateEmptyBracket(
  userId: string,
  userDisplayName: string
): BracketSubmission {
  const predictions: Record<string, null> = {};

  for (const matchId of getAllBracketMatchIds()) {
    predictions[matchId] = null;
  }

  return {
    userId,
    userDisplayName,
    predictions,
    champion: null,
    submitted: false,
    locked: false,
    revealed: false,
    createdAt: new Date().toISOString(),
  };
}

// ============================================================
// Round Label Helpers
// ============================================================

/**
 * Returns a human-readable label for a bracket round.
 *
 * @example
 * getBracketRoundLabel('QUARTER_FINALS') // 'Quarter Finals'
 */
export function getBracketRoundLabel(round: string): string {
  return ROUND_LABELS[round as BracketRound] ?? round;
}

/**
 * Returns the BracketRound key from a given total match count.
 *
 * @example
 * getRoundFromMatchCount(4) // 'QUARTER_FINALS'
 * getRoundFromMatchCount(1) // 'FINAL'
 */
export function getRoundFromMatchCount(totalMatches: number): string {
  const entry = Object.entries(ROUND_MATCH_COUNTS).find(
    ([, count]) => count === totalMatches
  );
  return entry ? entry[0] : 'UNKNOWN';
}

/**
 * Returns the ordered list of all BracketRound values (Group Stage first).
 */
export function getBracketRoundOrder(): BracketRound[] {
  return [...ROUND_ORDER];
}

/**
 * Returns how many matches are in the given round.
 */
export function getMatchCountForRound(round: BracketRound): number {
  return ROUND_MATCH_COUNTS[round];
}

/**
 * Returns the next round after the given one, or `null` if it is the Final.
 */
export function getNextRound(round: BracketRound): BracketRound | null {
  const idx = ROUND_ORDER.indexOf(round);
  return idx >= 0 && idx < ROUND_ORDER.length - 1
    ? ROUND_ORDER[idx + 1]
    : null;
}

/**
 * Returns the previous round before the given one, or `null` if it is the first.
 */
export function getPreviousRound(round: BracketRound): BracketRound | null {
  const idx = ROUND_ORDER.indexOf(round);
  return idx > 0 ? ROUND_ORDER[idx - 1] : null;
}

/**
 * Derives the winner's slot ID in the next round from the current match.
 * e.g. match R32_3 → winner goes to R16_2 (slot index ⌊(3-1)/2⌋ + 1).
 *
 * Returns `null` if the round is FINAL (no next round).
 */
export function getWinnerSlotInNextRound(
  round: BracketRound,
  matchIndex: number
): { round: BracketRound; matchIndex: number; matchId: string } | null {
  const nextRound = getNextRound(round);
  if (!nextRound) return null;

  const nextMatchIndex = Math.floor(matchIndex / 2);
  return {
    round: nextRound,
    matchIndex: nextMatchIndex,
    matchId: getBracketMatchId(nextRound, nextMatchIndex),
  };
}
