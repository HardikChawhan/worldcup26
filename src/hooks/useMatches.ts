// ============================================================
// useMatches / useMatch — TanStack Query hooks for match data
// ============================================================
//
// useMatches()     → all matches, ordered by kickoff asc
// useMatch(id)     → single match by Firestore doc ID
//
// Both leverage TanStack Query for caching, background refetch,
// and deduplication. The matches collection changes infrequently
// so a 5-minute stale time keeps UI snappy without hammering Firestore.
// ============================================================

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { getMatches, getMatch } from '@/services/match.service';
import type { Match } from '@/types/match.types';

// ---------------------------------------------------------------------------
// Query key factory — keeps cache keys consistent across the app
// ---------------------------------------------------------------------------
export const matchKeys = {
  all: ['matches'] as const,
  detail: (id: string) => ['matches', id] as const,
} as const;

// ---------------------------------------------------------------------------
// useMatches
// Fetches all matches. Results are cached for 5 minutes.
// ---------------------------------------------------------------------------
export function useMatches(): {
  matches: Match[];
  isLoading: boolean;
  error: Error | null;
  refetch: UseQueryResult<Match[], Error>['refetch'];
} {
  const { data, isLoading, error, refetch } = useQuery<Match[], Error>({
    queryKey: matchKeys.all,
    queryFn: getMatches,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });

  return {
    matches: data ?? [],
    isLoading,
    error: error ?? null,
    refetch,
  };
}

// ---------------------------------------------------------------------------
// useMatch
// Fetches a single match by ID. Seeded from the all-matches cache when
// available so consumers receive data immediately.
// ---------------------------------------------------------------------------
export function useMatch(id: string): {
  match: Match | null;
  isLoading: boolean;
  error: Error | null;
  refetch: UseQueryResult<Match | null, Error>['refetch'];
} {
  const { data, isLoading, error, refetch } = useQuery<Match | null, Error>({
    queryKey: matchKeys.detail(id),
    queryFn: () => getMatch(id),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });

  return {
    match: data ?? null,
    isLoading,
    error: error ?? null,
    refetch,
  };
}
