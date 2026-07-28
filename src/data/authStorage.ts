import { safeGetItem, safeSetItem } from '../lib/safeStorage';

/** Legacy keys from the simulated-account era; cleared after one-shot migrate. */
export const USERS_STORAGE_KEY = 'alyo_users';
export const SESSION_STORAGE_KEY = 'alyo_session';

const PROFILE_BASES = [
  'alyo_preferences',
  'alyo_onboarded',
  'alyo_sessions',
  'alyo_userAvatar',
  'alyo_notifications_v2',
] as const;

/** Single local profile — always the unscoped key. */
export function activeUserKey(base: string): string {
  return base;
}

export function scopedKey(base: string, email: string): string {
  return `${base}__${email.trim().toLowerCase()}`;
}

function getLegacySessionEmail(): string | null {
  try {
    const raw = safeGetItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { email?: unknown };
    if (typeof parsed?.email !== 'string' || !parsed.email.trim()) return null;
    return parsed.email.trim().toLowerCase();
  } catch {
    return null;
  }
}

function listScopedEmailsForBase(base: string): string[] {
  const prefix = `${base}__`;
  const emails: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(prefix)) {
        emails.push(k.slice(prefix.length));
      }
    }
  } catch {
    // ignore
  }
  return emails;
}

/**
 * One-shot: copy namespaced demo-account keys onto unscoped profile keys.
 * Prefer the email in `alyo_session` if present; else the first scoped prefs found.
 * Idempotent when unscoped prefs or onboarded already exist.
 */
export function migrateScopedToUnscoped(): void {
  if (safeGetItem('alyo_preferences') || safeGetItem('alyo_onboarded') === 'true') {
    return;
  }

  const sessionEmail = getLegacySessionEmail();
  let email = sessionEmail;

  if (!email) {
    const fromPrefs = listScopedEmailsForBase('alyo_preferences');
    const fromOnboarded = listScopedEmailsForBase('alyo_onboarded');
    email = fromPrefs[0] ?? fromOnboarded[0] ?? null;
  }

  if (!email) return;

  for (const base of PROFILE_BASES) {
    const scoped = scopedKey(base, email);
    const value = safeGetItem(scoped);
    if (value != null && safeGetItem(base) == null) {
      safeSetItem(base, value);
    }
  }
}

/** Wipe every `alyo_*` key (demo reset / `?fresh=1`). */
export function clearAllAlyoStorage(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith('alyo_')) keys.push(k);
    }
    for (const k of keys) localStorage.removeItem(k);
  } catch {
    // ignore
  }
}
