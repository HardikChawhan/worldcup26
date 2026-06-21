/**
 * football-api.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Adapter for api-football.com (via RapidAPI).
 * This is the ONLY file that needs changing if the upstream API changes.
 *
 * When VITE_API_FOOTBALL_KEY is absent or a placeholder, the adapter returns
 * rich mock data so the rest of the app works without a paid API key.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import axios, { type AxiosError } from 'axios';
import type { Match, Team, MatchStatus, MatchStage } from '@/types/match.types';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const API_KEY = import.meta.env.VITE_API_FOOTBALL_KEY as string | undefined;
const API_HOST =
  (import.meta.env.VITE_API_FOOTBALL_HOST as string | undefined) ??
  'api-football-v1.p.rapidapi.com';
const BASE_URL = `https://${API_HOST}/v3`;
const WC_LEAGUE_ID = 1; // FIFA World Cup on api-football
const WC_SEASON = 2026;

const PLACEHOLDER_KEYS = new Set([
  '',
  'your_rapidapi_key_here',
  'YOUR_KEY_HERE',
  'undefined',
  'null',
]);

function isApiKeyValid(): boolean {
  return !!API_KEY && !PLACEHOLDER_KEYS.has(API_KEY.trim());
}

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'X-RapidAPI-Key': API_KEY ?? '',
    'X-RapidAPI-Host': API_HOST,
  },
  timeout: 10_000,
});

// ---------------------------------------------------------------------------
// API Response Types (api-football.com v3 shape)
// ---------------------------------------------------------------------------

interface ApiFixtureResponse {
  fixture: {
    id: number;
    date: string;
    status: { short: string };
    venue: { name: string | null };
  };
  league: {
    id: number;
    round: string;
  };
  teams: {
    home: { id: number; name: string; logo: string };
    away: { id: number; name: string; logo: string };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
}

interface ApiStandingTeam {
  team: { id: number; name: string; logo: string };
  group: string;
  rank: number;
  points: number;
  goalsDiff: number;
  all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
}

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

const STAGE_MAP: Record<string, MatchStage> = {
  'Group Stage': 'GROUP_STAGE',
  'Round of 32': 'ROUND_OF_32',
  'Round of 16': 'ROUND_OF_16',
  'Quarter-finals': 'QUARTER_FINALS',
  'Semi-finals': 'SEMI_FINALS',
  '3rd Place Final': 'THIRD_PLACE',
  'Final': 'FINAL',
};

const STATUS_MAP: Record<string, MatchStatus> = {
  NS: 'SCHEDULED',
  TBD: 'SCHEDULED',
  '1H': 'LIVE',
  HT: 'LIVE',
  '2H': 'LIVE',
  ET: 'LIVE',
  P: 'LIVE',
  LIVE: 'LIVE',
  FT: 'FINISHED',
  AET: 'FINISHED',
  PEN: 'FINISHED',
  PST: 'POSTPONED',
  CANC: 'CANCELLED',
  ABD: 'CANCELLED',
};

// Derive 3-letter abbreviation from team name (best-effort)
function deriveAbbr(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
}

function mapApiTeam(
  raw: { id: number; name: string; logo: string },
  group?: string,
): Team {
  return {
    id: raw.id,
    name: raw.name,
    shortName: raw.name.split(' ').slice(-1)[0] ?? raw.name,
    tla: deriveAbbr(raw.name),
    crest: raw.logo,
    group,
  };
}

function inferStage(round: string): MatchStage {
  for (const [key, value] of Object.entries(STAGE_MAP)) {
    if (round.toLowerCase().includes(key.toLowerCase())) return value;
  }
  return 'GROUP_STAGE';
}

function inferGroup(round: string): string | undefined {
  const match = round.match(/Group\s+([A-Z])/i);
  return match ? `Group ${match[1].toUpperCase()}` : undefined;
}

function mapApiFixture(raw: ApiFixtureResponse): Match {
  const stage = inferStage(raw.league.round);
  const group = stage === 'GROUP_STAGE' ? inferGroup(raw.league.round) : undefined;
  const homeTeam = mapApiTeam(raw.teams.home, group);
  const awayTeam = mapApiTeam(raw.teams.away, group);
  const status = STATUS_MAP[raw.fixture.status.short] ?? 'SCHEDULED';

  return {
    id: String(raw.fixture.id),
    apiId: raw.fixture.id,
    homeTeam,
    awayTeam,
    kickoff: raw.fixture.date,
    status,
    stage,
    group,
    homeScore: raw.goals.home,
    awayScore: raw.goals.away,
    venue: raw.fixture.venue.name ?? undefined,
    round: raw.league.round,
    settled: status === 'FINISHED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Mock Data — 24 realistic WC 2026 group stage matches
// ---------------------------------------------------------------------------

const MOCK_MATCHES: Match[] = [
  // Group A
  {
    id: 'mock-001', apiId: 900001,
    homeTeam: { id: 6, name: 'Brazil', shortName: 'Brazil', tla: 'BRA', crest: '🇧🇷', group: 'Group A' },
    awayTeam: { id: 768, name: 'Serbia', shortName: 'Serbia', tla: 'SRB', crest: '🇷🇸', group: 'Group A' },
    kickoff: '2026-06-14T19:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group A', homeScore: null, awayScore: null, venue: 'MetLife Stadium, New York', round: 'Group A - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-002', apiId: 900002,
    homeTeam: { id: 10, name: 'Croatia', shortName: 'Croatia', tla: 'CRO', crest: '🇭🇷', group: 'Group A' },
    awayTeam: { id: 24, name: 'Morocco', shortName: 'Morocco', tla: 'MAR', crest: '🇲🇦', group: 'Group A' },
    kickoff: '2026-06-14T22:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group A', homeScore: null, awayScore: null, venue: 'SoFi Stadium, Los Angeles', round: 'Group A - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  // Group B
  {
    id: 'mock-003', apiId: 900003,
    homeTeam: { id: 2, name: 'Spain', shortName: 'Spain', tla: 'ESP', crest: '🇪🇸', group: 'Group B' },
    awayTeam: { id: 157, name: 'Netherlands', shortName: 'Netherlands', tla: 'NED', crest: '🇳🇱', group: 'Group B' },
    kickoff: '2026-06-15T16:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group B', homeScore: null, awayScore: null, venue: 'AT&T Stadium, Dallas', round: 'Group B - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-004', apiId: 900004,
    homeTeam: { id: 26, name: 'Chile', shortName: 'Chile', tla: 'CHI', crest: '🇨🇱', group: 'Group B' },
    awayTeam: { id: 21, name: 'Japan', shortName: 'Japan', tla: 'JPN', crest: '🇯🇵', group: 'Group B' },
    kickoff: '2026-06-15T19:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group B', homeScore: null, awayScore: null, venue: 'Rose Bowl, Pasadena', round: 'Group B - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  // Group C
  {
    id: 'mock-005', apiId: 900005,
    homeTeam: { id: 3, name: 'Argentina', shortName: 'Argentina', tla: 'ARG', crest: '🇦🇷', group: 'Group C' },
    awayTeam: { id: 34, name: 'Cameroon', shortName: 'Cameroon', tla: 'CMR', crest: '🇨🇲', group: 'Group C' },
    kickoff: '2026-06-16T16:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group C', homeScore: null, awayScore: null, venue: 'Estadio Azteca, Mexico City', round: 'Group C - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-006', apiId: 900006,
    homeTeam: { id: 17, name: 'Denmark', shortName: 'Denmark', tla: 'DEN', crest: '🇩🇰', group: 'Group C' },
    awayTeam: { id: 46, name: 'Saudi Arabia', shortName: 'Saudi Arabia', tla: 'KSA', crest: '🇸🇦', group: 'Group C' },
    kickoff: '2026-06-16T19:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group C', homeScore: null, awayScore: null, venue: 'Lumen Field, Seattle', round: 'Group C - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  // Group D
  {
    id: 'mock-007', apiId: 900007,
    homeTeam: { id: 1, name: 'France', shortName: 'France', tla: 'FRA', crest: '🇫🇷', group: 'Group D' },
    awayTeam: { id: 19, name: 'Poland', shortName: 'Poland', tla: 'POL', crest: '🇵🇱', group: 'Group D' },
    kickoff: '2026-06-17T16:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group D', homeScore: null, awayScore: null, venue: 'Hard Rock Stadium, Miami', round: 'Group D - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-008', apiId: 900008,
    homeTeam: { id: 18, name: 'United States', shortName: 'USA', tla: 'USA', crest: '🇺🇸', group: 'Group D' },
    awayTeam: { id: 92, name: 'Uruguay', shortName: 'Uruguay', tla: 'URU', crest: '🇺🇾', group: 'Group D' },
    kickoff: '2026-06-17T19:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group D', homeScore: null, awayScore: null, venue: 'MetLife Stadium, New York', round: 'Group D - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  // Group E
  {
    id: 'mock-009', apiId: 900009,
    homeTeam: { id: 4, name: 'Germany', shortName: 'Germany', tla: 'GER', crest: '🇩🇪', group: 'Group E' },
    awayTeam: { id: 760, name: 'South Korea', shortName: 'South Korea', tla: 'KOR', crest: '🇰🇷', group: 'Group E' },
    kickoff: '2026-06-18T16:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group E', homeScore: null, awayScore: null, venue: 'Lincoln Financial Field, Philadelphia', round: 'Group E - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-010', apiId: 900010,
    homeTeam: { id: 25, name: 'Portugal', shortName: 'Portugal', tla: 'POR', crest: '🇵🇹', group: 'Group E' },
    awayTeam: { id: 30, name: 'Senegal', shortName: 'Senegal', tla: 'SEN', crest: '🇸🇳', group: 'Group E' },
    kickoff: '2026-06-18T19:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group E', homeScore: null, awayScore: null, venue: 'Arrowhead Stadium, Kansas City', round: 'Group E - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  // Group F
  {
    id: 'mock-011', apiId: 900011,
    homeTeam: { id: 10, name: 'England', shortName: 'England', tla: 'ENG', crest: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', group: 'Group F' },
    awayTeam: { id: 15, name: 'Ecuador', shortName: 'Ecuador', tla: 'ECU', crest: '🇪🇨', group: 'Group F' },
    kickoff: '2026-06-19T16:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group F', homeScore: null, awayScore: null, venue: 'Empower Field, Denver', round: 'Group F - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-012', apiId: 900012,
    homeTeam: { id: 5, name: 'Mexico', shortName: 'Mexico', tla: 'MEX', crest: '🇲🇽', group: 'Group F' },
    awayTeam: { id: 11, name: 'Belgium', shortName: 'Belgium', tla: 'BEL', crest: '🇧🇪', group: 'Group F' },
    kickoff: '2026-06-19T19:00:00+00:00', status: 'SCHEDULED', stage: 'GROUP_STAGE',
    group: 'Group F', homeScore: null, awayScore: null, venue: 'Estadio Azteca, Mexico City', round: 'Group F - Matchday 1',
    settled: false, createdAt: new Date().toISOString(),
  },
];

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetch all World Cup 2026 fixtures from api-football.
 * Falls back to mock data if API key is missing or an error occurs.
 */
export async function fetchWorldCupFixtures(): Promise<Match[]> {
  if (!isApiKeyValid()) {
    console.info('[football-api] No valid API key — returning mock fixtures.');
    return MOCK_MATCHES;
  }

  try {
    const response = await apiClient.get<{ response: ApiFixtureResponse[] }>('/fixtures', {
      params: { league: WC_LEAGUE_ID, season: WC_SEASON },
    });
    return response.data.response.map(mapApiFixture);
  } catch (err) {
    const axiosErr = err as AxiosError;
    console.error('[football-api] fetchWorldCupFixtures failed:', axiosErr.message);
    return MOCK_MATCHES;
  }
}

/**
 * Fetch currently live WC 2026 matches.
 */
export async function fetchLiveMatches(): Promise<Match[]> {
  if (!isApiKeyValid()) {
    // Return any mock match that has LIVE status
    return MOCK_MATCHES.filter((m) => m.status === 'LIVE');
  }

  try {
    const response = await apiClient.get<{ response: ApiFixtureResponse[] }>('/fixtures', {
      params: { league: WC_LEAGUE_ID, season: WC_SEASON, live: 'all' },
    });
    return response.data.response.map(mapApiFixture);
  } catch (err) {
    const axiosErr = err as AxiosError;
    console.error('[football-api] fetchLiveMatches failed:', axiosErr.message);
    return [];
  }
}

/**
 * Fetch group standings for WC 2026.
 * Returns the raw league standings array from the API.
 */
export async function fetchStandings(): Promise<ApiStandingTeam[][]> {
  if (!isApiKeyValid()) {
    console.info('[football-api] No valid API key — standings not available in mock mode.');
    return [];
  }

  try {
    const response = await apiClient.get<{
      response: Array<{ league: { standings: ApiStandingTeam[][] } }>;
    }>('/standings', {
      params: { league: WC_LEAGUE_ID, season: WC_SEASON },
    });
    return response.data.response[0]?.league.standings ?? [];
  } catch (err) {
    const axiosErr = err as AxiosError;
    console.error('[football-api] fetchStandings failed:', axiosErr.message);
    return [];
  }
}

/**
 * Fetch a single match by its api-football fixture ID.
 * Returns null if not found or on error.
 */
export async function fetchMatchById(apiId: number): Promise<Match | null> {
  if (!isApiKeyValid()) {
    return MOCK_MATCHES.find((m) => m.apiId === apiId) ?? null;
  }

  try {
    const response = await apiClient.get<{ response: ApiFixtureResponse[] }>('/fixtures', {
      params: { id: apiId },
    });
    const raw = response.data.response[0];
    return raw ? mapApiFixture(raw) : null;
  } catch (err) {
    const axiosErr = err as AxiosError;
    console.error(`[football-api] fetchMatchById(${apiId}) failed:`, axiosErr.message);
    return null;
  }
}
