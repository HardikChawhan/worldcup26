// ============================================================
// Currency Constants & Formatting Utilities
// ============================================================

/** Every new user starts with this virtual balance in ₹ */
export const STARTING_BALANCE = 100_000;

export const CURRENCY_SYMBOL = '₹';

/** Minimum stake allowed for any prediction */
export const MIN_STAKE = 1_000;

/** Penalty deducted when a user misses a prediction on a settled match */
export const MISSED_PREDICTION_PENALTY = 1_000;

/**
 * Formats an amount in a compact, human-readable form.
 * - ≥ 1,00,000 → ₹1.0L
 * - ≥ 1,000    → ₹1.0K
 * - otherwise  → ₹500
 */
export function formatCurrency(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (abs >= 100_000) {
    return `${sign}${CURRENCY_SYMBOL}${(abs / 100_000).toFixed(1)}L`;
  }
  if (abs >= 1_000) {
    return `${sign}${CURRENCY_SYMBOL}${(abs / 1_000).toFixed(1)}K`;
  }
  return `${sign}${CURRENCY_SYMBOL}${abs.toLocaleString('en-IN')}`;
}

/**
 * Formats an amount with full precision using en-IN locale grouping.
 * e.g. 125000 → ₹1,25,000
 */
export function formatCurrencyFull(amount: number): string {
  return `${CURRENCY_SYMBOL}${amount.toLocaleString('en-IN')}`;
}

/**
 * Formats a currency change with an explicit sign prefix.
 * e.g. +₹1,500 or -₹1,000
 */
export function formatCurrencyChange(amount: number): string {
  const prefix = amount >= 0 ? '+' : '';
  return `${prefix}${formatCurrencyFull(amount)}`;
}
