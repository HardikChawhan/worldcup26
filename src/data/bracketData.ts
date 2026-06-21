// ============================================================
// World Cup 2026 Bracket Data
// 48 teams → 32 advance (top 2 from 12 groups + 8 best 3rd place)
// ============================================================

import type { BracketTeam } from '@/types/bracket.types';

// ── 32 advancing teams (pre-populated placeholder; replaced with real data
//    once group stage ends) ────────────────────────────────────────────────────

export const BRACKET_TEAMS: BracketTeam[] = [
  // Group A
  { id: 'USA',     name: 'United States',  shortName: 'USA',    crest: '🇺🇸', group: 'A', qualified: true, qualificationSlot: 'A1' },
  { id: 'MEX',     name: 'Mexico',         shortName: 'MEX',    crest: '🇲🇽', group: 'A', qualified: true, qualificationSlot: 'A2' },
  // Group B
  { id: 'BRA',     name: 'Brazil',         shortName: 'BRA',    crest: '🇧🇷', group: 'B', qualified: true, qualificationSlot: 'B1' },
  { id: 'ARG',     name: 'Argentina',      shortName: 'ARG',    crest: '🇦🇷', group: 'B', qualified: true, qualificationSlot: 'B2' },
  // Group C
  { id: 'ENG',     name: 'England',        shortName: 'ENG',    crest: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', group: 'C', qualified: true, qualificationSlot: 'C1' },
  { id: 'FRA',     name: 'France',         shortName: 'FRA',    crest: '🇫🇷', group: 'C', qualified: true, qualificationSlot: 'C2' },
  // Group D
  { id: 'GER',     name: 'Germany',        shortName: 'GER',    crest: '🇩🇪', group: 'D', qualified: true, qualificationSlot: 'D1' },
  { id: 'POR',     name: 'Portugal',       shortName: 'POR',    crest: '🇵🇹', group: 'D', qualified: true, qualificationSlot: 'D2' },
  // Group E
  { id: 'ESP',     name: 'Spain',          shortName: 'ESP',    crest: '🇪🇸', group: 'E', qualified: true, qualificationSlot: 'E1' },
  { id: 'NED',     name: 'Netherlands',    shortName: 'NED',    crest: '🇳🇱', group: 'E', qualified: true, qualificationSlot: 'E2' },
  // Group F
  { id: 'BEL',     name: 'Belgium',        shortName: 'BEL',    crest: '🇧🇪', group: 'F', qualified: true, qualificationSlot: 'F1' },
  { id: 'CRO',     name: 'Croatia',        shortName: 'CRO',    crest: '🇭🇷', group: 'F', qualified: true, qualificationSlot: 'F2' },
  // Group G
  { id: 'URU',     name: 'Uruguay',        shortName: 'URU',    crest: '🇺🇾', group: 'G', qualified: true, qualificationSlot: 'G1' },
  { id: 'COL',     name: 'Colombia',       shortName: 'COL',    crest: '🇨🇴', group: 'G', qualified: true, qualificationSlot: 'G2' },
  // Group H
  { id: 'MAR',     name: 'Morocco',        shortName: 'MAR',    crest: '🇲🇦', group: 'H', qualified: true, qualificationSlot: 'H1' },
  { id: 'SEN',     name: 'Senegal',        shortName: 'SEN',    crest: '🇸🇳', group: 'H', qualified: true, qualificationSlot: 'H2' },
  // Group I
  { id: 'JPN',     name: 'Japan',          shortName: 'JPN',    crest: '🇯🇵', group: 'I', qualified: true, qualificationSlot: 'I1' },
  { id: 'KOR',     name: 'South Korea',    shortName: 'KOR',    crest: '🇰🇷', group: 'I', qualified: true, qualificationSlot: 'I2' },
  // Group J
  { id: 'AUS',     name: 'Australia',      shortName: 'AUS',    crest: '🇦🇺', group: 'J', qualified: true, qualificationSlot: 'J1' },
  { id: 'IRI',     name: 'Iran',           shortName: 'IRI',    crest: '🇮🇷', group: 'J', qualified: true, qualificationSlot: 'J2' },
  // Group K
  { id: 'NGA',     name: 'Nigeria',        shortName: 'NGA',    crest: '🇳🇬', group: 'K', qualified: true, qualificationSlot: 'K1' },
  { id: 'EGY',     name: 'Egypt',          shortName: 'EGY',    crest: '🇪🇬', group: 'K', qualified: true, qualificationSlot: 'K2' },
  // Group L
  { id: 'MEX2',    name: 'Saudi Arabia',   shortName: 'KSA',    crest: '🇸🇦', group: 'L', qualified: true, qualificationSlot: 'L1' },
  { id: 'QAT',     name: 'Qatar',          shortName: 'QAT',    crest: '🇶🇦', group: 'L', qualified: true, qualificationSlot: 'L2' },
  // 8 Best 3rd-place finishers (wildcard slots)
  { id: 'WC1',     name: 'Best 3rd (1)',   shortName: '3rd-1',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W1' },
  { id: 'WC2',     name: 'Best 3rd (2)',   shortName: '3rd-2',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W2' },
  { id: 'WC3',     name: 'Best 3rd (3)',   shortName: '3rd-3',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W3' },
  { id: 'WC4',     name: 'Best 3rd (4)',   shortName: '3rd-4',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W4' },
  { id: 'WC5',     name: 'Best 3rd (5)',   shortName: '3rd-5',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W5' },
  { id: 'WC6',     name: 'Best 3rd (6)',   shortName: '3rd-6',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W6' },
  { id: 'WC7',     name: 'Best 3rd (7)',   shortName: '3rd-7',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W7' },
  { id: 'WC8',     name: 'Best 3rd (8)',   shortName: '3rd-8',  crest: '🌍', group: undefined, qualified: true, qualificationSlot: 'W8' },
];

// ── Lookup by ID ──────────────────────────────────────────────────────────────

export const TEAMS_BY_ID: Record<string, BracketTeam> = Object.fromEntries(
  BRACKET_TEAMS.map((t) => [t.id, t]),
);

// ── Round of 32 — fixed match pairings (by slot label) ───────────────────────
// Each match: [homeSlot, awaySlot]
// The bracket is split: matches 0-7 on the left, 8-15 on the right (mirrored).

export interface R32Pairing {
  matchIndex: number; // 0-15
  homeSlot: string;   // e.g. 'A1'
  awaySlot: string;   // e.g. 'B2'
}

export const R32_PAIRINGS: R32Pairing[] = [
  // Left side of bracket (feeds into R16 slots 0-3)
  { matchIndex: 0,  homeSlot: 'A1', awaySlot: 'W1' },
  { matchIndex: 1,  homeSlot: 'C1', awaySlot: 'D2' },
  { matchIndex: 2,  homeSlot: 'E1', awaySlot: 'F2' },
  { matchIndex: 3,  homeSlot: 'G1', awaySlot: 'H2' },
  { matchIndex: 4,  homeSlot: 'I1', awaySlot: 'J2' },
  { matchIndex: 5,  homeSlot: 'K1', awaySlot: 'L2' },
  { matchIndex: 6,  homeSlot: 'B1', awaySlot: 'W2' },
  { matchIndex: 7,  homeSlot: 'D1', awaySlot: 'C2' },
  // Right side of bracket (feeds into R16 slots 4-7, mirrored)
  { matchIndex: 8,  homeSlot: 'F1', awaySlot: 'E2' },
  { matchIndex: 9,  homeSlot: 'H1', awaySlot: 'G2' },
  { matchIndex: 10, homeSlot: 'J1', awaySlot: 'I2' },
  { matchIndex: 11, homeSlot: 'L1', awaySlot: 'K2' },
  { matchIndex: 12, homeSlot: 'A2', awaySlot: 'W3' },
  { matchIndex: 13, homeSlot: 'W4', awaySlot: 'W5' },
  { matchIndex: 14, homeSlot: 'W6', awaySlot: 'W7' },
  { matchIndex: 15, homeSlot: 'B2', awaySlot: 'W8' },
];

// ── Reward structure ──────────────────────────────────────────────────────────

export interface RoundReward {
  round: string;
  label: string;
  matchCount: number;
  rewardPerMatch: number;
  totalPossible: number;
}

export const ROUND_REWARDS: RoundReward[] = [
  { round: 'ROUND_OF_32',    label: 'Round of 32',    matchCount: 16, rewardPerMatch: 500,    totalPossible: 8000  },
  { round: 'ROUND_OF_16',    label: 'Round of 16',    matchCount: 8,  rewardPerMatch: 1000,   totalPossible: 8000  },
  { round: 'QUARTER_FINALS', label: 'Quarter Finals',  matchCount: 4,  rewardPerMatch: 2500,   totalPossible: 10000 },
  { round: 'SEMI_FINALS',    label: 'Semi Finals',     matchCount: 2,  rewardPerMatch: 5000,   totalPossible: 10000 },
  { round: 'FINAL',          label: 'Final',           matchCount: 1,  rewardPerMatch: 10000,  totalPossible: 10000 },
];

export const CHAMPION_BONUS = 5000;
export const MAX_TOTAL_REWARD = ROUND_REWARDS.reduce((s, r) => s + r.totalPossible, 0) + CHAMPION_BONUS; // 51000

// Helper to get team by slot (before group stage: returns placeholder info)
export function getTeamBySlot(slot: string): BracketTeam | undefined {
  return BRACKET_TEAMS.find((t) => t.qualificationSlot === slot);
}
