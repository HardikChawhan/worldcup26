// ============================================================
// useAuth — Firebase auth state + Firestore user sync
// ============================================================
//
// Lifecycle:
//   1. Subscribe to Firebase onAuthStateChanged.
//   2. On sign-in: check Firestore for an existing user doc.
//      - If found  → update lastLoginAt, load isAdmin flag.
//      - If missing → create user with ₹1,00,000 starting balance.
//   3. Sync result into Zustand auth.store.
//   4. On sign-out: clear the store.
//
// Returns a stable snapshot of { user, isLoading, isAdmin, isInitialized }.
// ============================================================

import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  getUser,
  createUser,
  updateUserLastLogin,
  isAdminUser,
} from '@/services/user.service';
import { useAuthStore } from '@/stores/auth.store';
import type { User } from '@/types/user.types';

export function useAuth() {
  const { user, isLoading, isAdmin, isInitialized, setUser, setAdmin, setLoading, setInitialized, logout } =
    useAuthStore();

  useEffect(() => {
    setLoading(true);

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        // User signed out
        logout();
        setInitialized(true);
        return;
      }

      try {
        setLoading(true);

        // Attempt to load existing user from Firestore
        let appUser: User | null = await getUser(firebaseUser.uid);

        if (!appUser) {
          // First-ever sign-in — create the user document
          const newUser: User = {
            uid: firebaseUser.uid,
            email: firebaseUser.email ?? '',
            displayName: firebaseUser.displayName ?? firebaseUser.email ?? 'Anonymous',
            photoURL: firebaseUser.photoURL,
            balance: 0, // createUser sets this to STARTING_BALANCE
            isAdmin: false,
            createdAt: firebaseUser.metadata.creationTime ?? new Date().toISOString(),
            lastLoginAt: firebaseUser.metadata.lastSignInTime ?? new Date().toISOString(),
            bracketSubmitted: false,
          };
          appUser = await createUser(newUser);
        } else {
          // Returning user — refresh lastLoginAt
          await updateUserLastLogin(firebaseUser.uid);
          appUser.lastLoginAt = new Date().toISOString();
        }

        // Check admin status via settings/admins doc
        const adminStatus = await isAdminUser(firebaseUser.uid);

        // Merge isAdmin into the app user object
        const finalUser: User = { ...appUser, isAdmin: adminStatus };

        setUser(finalUser);
        setAdmin(adminStatus);
      } catch (error) {
        console.error('[useAuth] Error during auth state sync:', error);
        // Fall through with a minimal stub so the app doesn't hang
        logout();
      } finally {
        setInitialized(true);
        setLoading(false);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { user, isLoading, isAdmin, isInitialized };
}
