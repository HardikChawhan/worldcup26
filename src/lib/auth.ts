import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
  type Unsubscribe,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { User } from '@/types/user.types';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// ---------------------------------------------------------------------------
// Helper: Map a FirebaseUser to our domain User type.
// NOTE: This only populates the fields available from Firebase Auth.
// The full User record (balance, isAdmin, etc.) must be fetched from Firestore.
// ---------------------------------------------------------------------------
function mapFirebaseUser(fbUser: FirebaseUser): User {
  return {
    uid: fbUser.uid,
    email: fbUser.email ?? '',
    displayName: fbUser.displayName ?? fbUser.email ?? 'Anonymous',
    photoURL: fbUser.photoURL,
    balance: 0,
    isAdmin: false,
    createdAt: fbUser.metadata.creationTime ?? new Date().toISOString(),
    lastLoginAt: fbUser.metadata.lastSignInTime ?? new Date().toISOString(),
    bracketSubmitted: false,
  };
}

// ---------------------------------------------------------------------------
// signInWithGoogle
// Opens a Google OAuth popup. Returns the mapped User on success.
// ---------------------------------------------------------------------------
export async function signInWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return mapFirebaseUser(result.user);
  } catch (error) {
    console.error('[auth] Google sign-in failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// signInWithEmailPassword
// Email/password login — intended for admin access.
// ---------------------------------------------------------------------------
export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<User> {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return mapFirebaseUser(result.user);
  } catch (error) {
    console.error('[auth] Email/password sign-in failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// signOut
// ---------------------------------------------------------------------------
export async function signOut(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('[auth] Sign-out failed:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// onAuthStateChange
// Subscribe to Firebase Auth state changes.
// Returns the mapped User (or null when signed out).
// Unsubscribe by calling the returned function.
// ---------------------------------------------------------------------------
export function onAuthStateChange(
  callback: (user: User | null) => void,
): Unsubscribe {
  return onAuthStateChanged(auth, (fbUser) => {
    callback(fbUser ? mapFirebaseUser(fbUser) : null);
  });
}
