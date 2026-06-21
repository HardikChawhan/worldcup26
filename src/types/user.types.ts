// ============================================================
// User Types
// ============================================================

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  /** Virtual currency in ₹, starts at 100,000 */
  balance: number;
  isAdmin: boolean;
  createdAt: string;
  lastLoginAt: string;
  bracketSubmitted: boolean;
  bracketSubmittedAt?: string;
}

// ============================================================
// Transaction Types
// ============================================================

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'WIN'
  | 'LOSS'
  | 'PENALTY'
  | 'BRACKET_REWARD'
  | 'STARTING_BALANCE';

export interface Transaction {
  id?: string;
  userId: string;
  type: TransactionType;
  /** Positive = credit, negative = debit */
  amount: number;
  description: string;
  matchId?: string;
  createdAt: string;
}

// ============================================================
// Penalty Types
// ============================================================

export interface Penalty {
  id?: string;
  userId: string;
  matchId: string;
  matchDescription: string;
  /** Always 1,000 */
  amount: number;
  applied: boolean;
  createdAt: string;
}
