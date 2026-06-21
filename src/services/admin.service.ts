// ============================================================
// Admin Service — Tournament state management, admin list
// leaderboard persistence, and API sync cache.
// ============================================================

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { TournamentState, LeaderboardEntry } from '@/types/tournament.types';

// ---------------------------------------------------------------------------
// Collection / document references
// ---------------------------------------------------------------------------
const tournamentStateRef = () => doc(db, 'settings', 'tournamentState');
const adminsRef = () => doc(db, 'settings', 'admins');
const leaderboardFinalRef = () => doc(db, 'leaderboard', 'final');
const syncCacheRef = () => doc(db, 'cache', 'syncedMatches');

// ============================================================
// Tournament State
// ============================================================

/**
 * Fetches the current tournament state document.
 * Returns null if the document does not exist yet.
 */
export async function getTournamentState(): Promise<TournamentState | null> {
  try {
    const snap = await getDoc(tournamentStateRef());
    if (!snap.exists()) return null;
    return snap.data() as TournamentState;
  } catch (error) {
    console.error('[adminService] getTournamentState failed:', error);
    throw error;
  }
}

/**
 * Partially updates the tournament state document.
 * Automatically stamps lastUpdatedAt with the current ISO timestamp.
 */
export async function updateTournamentState(
  updates: Partial<TournamentState>,
): Promise<void> {
  try {
    const snap = await getDoc(tournamentStateRef());
    const payload = {
      ...updates,
      lastUpdatedAt: new Date().toISOString(),
    };
    if (snap.exists()) {
      await updateDoc(tournamentStateRef(), payload);
    } else {
      // Bootstrap if the document is missing
      await setDoc(tournamentStateRef(), payload);
    }
  } catch (error) {
    console.error('[adminService] updateTournamentState failed:', error);
    throw error;
  }
}

// ============================================================
// Admin UIDs
// ============================================================

/**
 * Returns the list of admin UIDs from settings/admins.
 * Returns an empty array if the document does not exist.
 */
export async function getAdminUids(): Promise<string[]> {
  try {
    const snap = await getDoc(adminsRef());
    if (!snap.exists()) return [];
    const data = snap.data() as { uids?: string[] };
    return Array.isArray(data.uids) ? data.uids : [];
  } catch (error) {
    console.error('[adminService] getAdminUids failed:', error);
    throw error;
  }
}

/**
 * Adds a UID to the admin list. Idempotent.
 */
export async function addAdmin(uid: string): Promise<void> {
  try {
    const current = await getAdminUids();
    if (current.includes(uid)) return; // already an admin
    const updated = [...current, uid];

    const snap = await getDoc(adminsRef());
    if (snap.exists()) {
      await updateDoc(adminsRef(), { uids: updated });
    } else {
      await setDoc(adminsRef(), { uids: updated });
    }

    // Also flag the user document
    await updateDoc(doc(db, 'users', uid), { isAdmin: true });
  } catch (error) {
    console.error('[adminService] addAdmin failed:', error);
    throw error;
  }
}

/**
 * Removes a UID from the admin list. Idempotent.
 */
export async function removeAdmin(uid: string): Promise<void> {
  try {
    const current = await getAdminUids();
    const updated = current.filter((u) => u !== uid);
    await updateDoc(adminsRef(), { uids: updated });

    // Remove the flag from the user document
    await updateDoc(doc(db, 'users', uid), { isAdmin: false });
  } catch (error) {
    console.error('[adminService] removeAdmin failed:', error);
    throw error;
  }
}

// ============================================================
// Leaderboard
// ============================================================

/**
 * Persists a fully computed leaderboard array to leaderboard/final.
 */
export async function saveLeaderboard(entries: LeaderboardEntry[]): Promise<void> {
  try {
    await setDoc(leaderboardFinalRef(), {
      entries,
      generatedAt: new Date().toISOString(),
      totalParticipants: entries.length,
    });
  } catch (error) {
    console.error('[adminService] saveLeaderboard failed:', error);
    throw error;
  }
}

/**
 * Reads the leaderboard entries from Firestore.
 * Returns an empty array if not yet generated.
 */
export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const snap = await getDoc(leaderboardFinalRef());
    if (!snap.exists()) return [];
    const data = snap.data() as { entries?: LeaderboardEntry[] };
    return Array.isArray(data.entries) ? data.entries : [];
  } catch (error) {
    console.error('[adminService] getLeaderboard failed:', error);
    throw error;
  }
}

// ============================================================
// API Sync Cache
// ============================================================

/**
 * Caches an array of synced match objects from the external football API.
 * Stored as a single document for quick retrieval by the admin panel.
 */
export async function cacheSyncedMatches(matches: unknown[]): Promise<void> {
  try {
    await setDoc(syncCacheRef(), {
      matches,
      cachedAt: new Date().toISOString(),
      count: matches.length,
    });
  } catch (error) {
    console.error('[adminService] cacheSyncedMatches failed:', error);
    throw error;
  }
}

/**
 * Retrieves all user UIDs from the users collection.
 * Used internally by the settlement engine.
 */
export async function getAllUserUids(): Promise<string[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => d.id);
  } catch (error) {
    console.error('[adminService] getAllUserUids failed:', error);
    throw error;
  }
}

/**
 * Writes an audit log entry for an admin action.
 */
export async function logAdminAction(
  adminUserId: string,
  action: string,
  details: Record<string, unknown>,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const ref = doc(collection(db, 'adminAuditLog'));
    batch.set(ref, {
      adminUserId,
      action,
      details,
      createdAt: new Date().toISOString(),
    });
    await batch.commit();
  } catch (error) {
    // Non-critical — swallow
    console.warn('[adminService] logAdminAction failed:', error);
  }
}
