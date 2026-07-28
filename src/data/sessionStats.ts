import { WorkoutSession } from '../types';
import { activeUserKey } from './authStorage';

/** Start of local calendar week (Monday). */
export function startOfWeek(date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0 Sun … 6 Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/** Start of local calendar month. */
export function startOfMonth(date = new Date()): Date {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

export type HistoryPeriod = 'all' | 'week' | 'month';

export function filterSessionsByPeriod(
  sessions: WorkoutSession[],
  period: HistoryPeriod,
  now = new Date()
): WorkoutSession[] {
  if (period === 'all') return sessions;
  const cutoff =
    period === 'week' ? startOfWeek(now).getTime() : startOfMonth(now).getTime();
  return sessions.filter((s) => {
    const t = sessionTimestamp(s);
    return t !== null && t >= cutoff;
  });
}

export function paceToSeconds(pace: string): number | null {
  const parts = pace.split(':');
  if (parts.length !== 2) return null;
  const mins = parseInt(parts[0], 10);
  const secs = parseInt(parts[1], 10);
  if (Number.isNaN(mins) || Number.isNaN(secs)) return null;
  return mins * 60 + secs;
}

function sessionTimestamp(session: WorkoutSession): number | null {
  if (session.completedAt) {
    const t = Date.parse(session.completedAt);
    return Number.isNaN(t) ? null : t;
  }
  return null;
}

/** Sessions completed since Monday of the current week. */
export function countSessionsThisWeek(sessions: WorkoutSession[], now = new Date()): number {
  const weekStart = startOfWeek(now).getTime();
  return sessions.filter((s) => {
    const t = sessionTimestamp(s);
    return t !== null && t >= weekStart;
  }).length;
}

/**
 * Whole days since the most recent saved session.
 * Returns `null` when there is no history (first session — not "vuelta del parate").
 */
export function daysSinceLastSession(
  sessions: WorkoutSession[],
  now = new Date()
): number | null {
  const stamps = sessions
    .map(sessionTimestamp)
    .filter((t): t is number => t !== null);
  if (stamps.length === 0) return null;
  const latest = Math.max(...stamps);
  const diffMs = now.getTime() - latest;
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

/** True if current pace is strictly faster than best saved pace. */
export function isPersonalRecordPace(
  currentPace: string,
  sessions: WorkoutSession[]
): boolean {
  const current = paceToSeconds(currentPace);
  if (current === null || sessions.length === 0) return false;
  let best: number | null = null;
  for (const s of sessions) {
    const p = paceToSeconds(s.averagePaceMinKm);
    if (p === null) continue;
    if (best === null || p < best) best = p;
  }
  if (best === null) return false;
  return current < best;
}

export function loadStoredSessions(): WorkoutSession[] {
  try {
    const stored = localStorage.getItem(activeUserKey('alyo_sessions'));
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
