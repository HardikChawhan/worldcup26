// ============================================================
// useBracket — Real-time subscription to the user's bracket
// ============================================================
//
// Subscribes to brackets/{userId} in Firestore so any admin
// update (e.g. locking brackets, scoring) immediately reflects
// in the UI without a manual refresh.
//
// Returns:
//   bracket      → full BracketSubmission or null if not created
//   isLoading    → true during initial fetch
//   isSubmitted  → bracket.submitted === true
//   isLocked     → bracket.locked === true
// ============================================================

import { useState, useEffect } from 'react';
import { subscribeToUserBracket } from '@/services/bracket.service';
import { useAuthStore } from '@/stores/auth.store';
import type { BracketSubmission } from '@/types/bracket.types';

export function useBracket(overrideUserId?: string): {
  bracket: BracketSubmission | null;
  isLoading: boolean;
  isSubmitted: boolean;
  isLocked: boolean;
  error: Error | null;
} {
  const { user } = useAuthStore();
  const userId = overrideUserId ?? user?.uid ?? '';

  const [bracket, setBracket] = useState<BracketSubmission | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = subscribeToUserBracket(
      userId,
      (newBracket) => {
        setBracket(newBracket);
        setIsLoading(false);
      },
      (err) => {
        setError(err);
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId]);

  return {
    bracket,
    isLoading,
    isSubmitted: bracket?.submitted === true,
    isLocked: bracket?.locked === true,
    error,
  };
}
