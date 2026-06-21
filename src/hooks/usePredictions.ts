// ============================================================
// usePredictions / useAllUserPredictions
// ============================================================
//
// usePredictions(matchId)
//   Fetches the current user's winner prediction AND score
//   prediction for a given match in parallel.
//   Returns derived booleans hasPredicted / hasScorePredicted.
//
// useAllUserPredictions(userId)
//   Fetches every winner + score prediction for a specific user.
//   Used on profile and stats pages.
// ============================================================

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import {
  getUserPredictionForMatch,
  getUserScorePredictionForMatch,
  getAllUserPredictions,
  getAllUserScorePredictions,
} from '@/services/prediction.service';
import { useAuthStore } from '@/stores/auth.store';
import type { MatchPrediction, ScorePrediction } from '@/types/match.types';

// ---------------------------------------------------------------------------
// Query key factory
// ---------------------------------------------------------------------------
export const predictionKeys = {
  forMatch: (userId: string, matchId: string) =>
    ['predictions', 'match', userId, matchId] as const,
  scoreForMatch: (userId: string, matchId: string) =>
    ['scorePredictions', 'match', userId, matchId] as const,
  allForUser: (userId: string) => ['predictions', 'user', userId] as const,
  allScoresForUser: (userId: string) =>
    ['scorePredictions', 'user', userId] as const,
} as const;

// ---------------------------------------------------------------------------
// usePredictions
// Fetches winner prediction + score prediction for the current user on
// a specific match. Both queries run in parallel.
// ---------------------------------------------------------------------------
export function usePredictions(matchId: string): {
  prediction: MatchPrediction | null;
  scorePrediction: ScorePrediction | null;
  isLoading: boolean;
  hasPredicted: boolean;
  hasScorePredicted: boolean;
} {
  const { user } = useAuthStore();
  const userId = user?.uid ?? '';

  const predictionQuery = useQuery<MatchPrediction | null, Error>({
    queryKey: predictionKeys.forMatch(userId, matchId),
    queryFn: () => getUserPredictionForMatch(userId, matchId),
    enabled: Boolean(userId) && Boolean(matchId),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 1,
  });

  const scorePredictionQuery = useQuery<ScorePrediction | null, Error>({
    queryKey: predictionKeys.scoreForMatch(userId, matchId),
    queryFn: () => getUserScorePredictionForMatch(userId, matchId),
    enabled: Boolean(userId) && Boolean(matchId),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 1,
  });

  const prediction = predictionQuery.data ?? null;
  const scorePrediction = scorePredictionQuery.data ?? null;
  const isLoading = predictionQuery.isLoading || scorePredictionQuery.isLoading;

  return {
    prediction,
    scorePrediction,
    isLoading,
    hasPredicted: prediction !== null,
    hasScorePredicted: scorePrediction !== null,
  };
}

// ---------------------------------------------------------------------------
// useAllUserPredictions
// Fetches every prediction + score prediction for a given userId.
// Used on the profile/stats pages. Fetches both in parallel.
// ---------------------------------------------------------------------------
export function useAllUserPredictions(userId: string): {
  predictions: MatchPrediction[];
  scorePredictions: ScorePrediction[];
  isLoading: boolean;
  error: Error | null;
} {
  const predictionQuery = useQuery<MatchPrediction[], Error>({
    queryKey: predictionKeys.allForUser(userId),
    queryFn: () => getAllUserPredictions(userId),
    enabled: Boolean(userId),
    staleTime: 3 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });

  const scorePredictionQuery = useQuery<ScorePrediction[], Error>({
    queryKey: predictionKeys.allScoresForUser(userId),
    queryFn: () => getAllUserScorePredictions(userId),
    enabled: Boolean(userId),
    staleTime: 3 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });

  return {
    predictions: predictionQuery.data ?? [],
    scorePredictions: scorePredictionQuery.data ?? [],
    isLoading: predictionQuery.isLoading || scorePredictionQuery.isLoading,
    error: predictionQuery.error ?? scorePredictionQuery.error ?? null,
  };
}
