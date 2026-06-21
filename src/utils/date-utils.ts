// ============================================================
// Date & Time Utilities (IST-aware)
// ============================================================

/** IST timezone string used for all display formatting */
const IST_TIMEZONE = 'Asia/Kolkata';

// ============================================================
// Internal Helpers
// ============================================================

function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

function now(): Date {
  return new Date();
}

// ============================================================
// Lock / Kickoff Status
// ============================================================

/**
 * Returns `true` when the current time is at or past the kickoff time,
 * meaning predictions for this match are locked.
 *
 * @param kickoff — ISO string or Date object
 */
export function isMatchLocked(kickoff: string | Date): boolean {
  return now() >= toDate(kickoff);
}

/**
 * Returns the number of milliseconds remaining until kickoff.
 * Returns 0 if the match is already locked.
 */
export function msUntilKickoff(kickoff: string | Date): number {
  return Math.max(0, toDate(kickoff).getTime() - now().getTime());
}

// ============================================================
// Formatted Display Strings
// ============================================================

/**
 * Formats a kickoff time in IST for display.
 *
 * @example
 * formatKickoffTime('2026-06-21T15:00:00Z') // '21 Jun 2026, 8:30 PM IST'
 */
export function formatKickoffTime(kickoff: string | Date): string {
  const date = toDate(kickoff);
  const datePart = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: IST_TIMEZONE,
  });
  const timePart = date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: IST_TIMEZONE,
  });
  // e.g. "21 Jun 2026, 8:30 pm IST" → normalise to uppercase AM/PM
  return `${datePart}, ${timePart.toUpperCase()} IST`;
}

/**
 * Returns a relative-time string describing when the date is / was
 * relative to now.
 *
 * @example
 * formatRelativeTime(futureDate) // 'in 2 hours'
 * formatRelativeTime(pastDate)   // '3 days ago'
 */
export function formatRelativeTime(date: string | Date): string {
  const target = toDate(date);
  const diffMs = target.getTime() - now().getTime();
  const diffSec = Math.round(diffMs / 1_000);
  const absSec = Math.abs(diffSec);

  const isFuture = diffSec > 0;
  const prefix = isFuture ? 'in ' : '';
  const suffix = isFuture ? '' : ' ago';

  const format = (value: number, unit: string): string =>
    `${prefix}${value} ${unit}${value !== 1 ? 's' : ''}${suffix}`;

  if (absSec < 60) return isFuture ? 'just now' : 'just now';
  if (absSec < 3_600) return format(Math.round(absSec / 60), 'minute');
  if (absSec < 86_400) return format(Math.round(absSec / 3_600), 'hour');
  if (absSec < 604_800) return format(Math.round(absSec / 86_400), 'day');
  if (absSec < 2_592_000) return format(Math.round(absSec / 604_800), 'week');
  if (absSec < 31_536_000) return format(Math.round(absSec / 2_592_000), 'month');
  return format(Math.round(absSec / 31_536_000), 'year');
}

/**
 * Returns a human-readable countdown string to the kickoff time.
 * Shows days, hours, and minutes with appropriate granularity.
 *
 * @example
 * getTimeUntilKickoff(kickoff) // '2d 4h 30m'  |  'Kicks off in 45m'  |  'Live'
 */
export function getTimeUntilKickoff(kickoff: string | Date): string {
  const ms = msUntilKickoff(kickoff);

  if (ms === 0) return 'Live';

  const totalMinutes = Math.floor(ms / 60_000);
  const days = Math.floor(totalMinutes / 1_440);
  const hours = Math.floor((totalMinutes % 1_440) / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes}m`);

  return parts.join(' ');
}

/**
 * Formats a date as a full-day group header string in IST.
 *
 * @example
 * formatDateGroup('2026-06-21T00:00:00Z') // 'Sunday, 21 June 2026'
 */
export function formatDateGroup(date: string | Date): string {
  return toDate(date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: IST_TIMEZONE,
  });
}

/**
 * Returns the short date in DD MMM format in IST.
 *
 * @example
 * formatShortDate('2026-06-21T15:00:00Z') // '21 Jun'
 */
export function formatShortDate(date: string | Date): string {
  return toDate(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    timeZone: IST_TIMEZONE,
  });
}

/**
 * Returns only the time portion in IST (12-hour with AM/PM).
 *
 * @example
 * formatTime('2026-06-21T15:00:00Z') // '8:30 PM'
 */
export function formatTime(date: string | Date): string {
  return toDate(date)
    .toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: IST_TIMEZONE,
    })
    .toUpperCase();
}

/**
 * Returns `true` if two dates fall on the same calendar day in IST.
 */
export function isSameDay(a: string | Date, b: string | Date): boolean {
  const optA = toDate(a).toLocaleDateString('en-IN', { timeZone: IST_TIMEZONE });
  const optB = toDate(b).toLocaleDateString('en-IN', { timeZone: IST_TIMEZONE });
  return optA === optB;
}

/**
 * Groups an array of items by their date (IST calendar day).
 *
 * @param items — array of objects containing a date field
 * @param getDate — accessor that returns a date-like value from an item
 * @returns Map keyed by formatted date group strings (e.g. 'Sunday, 21 June 2026')
 */
export function groupByDate<T>(
  items: T[],
  getDate: (item: T) => string | Date
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = formatDateGroup(getDate(item));
    const group = map.get(key);
    if (group) {
      group.push(item);
    } else {
      map.set(key, [item]);
    }
  }
  return map;
}
