import { safeGetItem, safeSetItem } from '../lib/safeStorage';

export const USERS_STORAGE_KEY = 'alyo_users';
export const SESSION_STORAGE_KEY = 'alyo_session';

export type AlyoUserRecord = {
  email: string;
  /** Demo only — plaintext on device. Never send to a server. */
  password: string;
  createdAt: string;
};

export type AuthResult = { ok: true; email: string } | { ok: false; error: string };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function scopedKey(base: string, email: string): string {
  return `${base}__${normalizeEmail(email)}`;
}

/** Key for the active session user, or the legacy unscoped key if logged out. */
export function activeUserKey(base: string): string {
  const email = getSessionEmail();
  return email ? scopedKey(base, email) : base;
}

export function getSessionEmail(): string | null {
  try {
    const raw = safeGetItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { email?: unknown };
    if (typeof parsed?.email !== 'string' || !parsed.email.trim()) return null;
    return normalizeEmail(parsed.email);
  } catch {
    return null;
  }
}

export function hasActiveSession(): boolean {
  return getSessionEmail() !== null;
}

export function setSession(email: string): void {
  safeSetItem(SESSION_STORAGE_KEY, JSON.stringify({ email: normalizeEmail(email) }));
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function loadUsers(): Record<string, AlyoUserRecord> {
  try {
    const raw = safeGetItem(USERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, AlyoUserRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, AlyoUserRecord>): void {
  safeSetItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function validateEmail(email: string): string | null {
  const e = normalizeEmail(email);
  if (e.length < 5 || !e.includes('@') || !e.includes('.')) {
    return 'Ingresá un email válido.';
  }
  return null;
}

function validatePassword(password: string): string | null {
  if (password.length < 4) {
    return 'La contraseña necesita al menos 4 caracteres.';
  }
  return null;
}

/**
 * If this user has no namespaced prefs yet, copy legacy unscoped keys onto them.
 * Runs once per first login/register that finds legacy data.
 */
export function migrateLegacyToUser(email: string): void {
  const e = normalizeEmail(email);
  const prefsScoped = scopedKey('alyo_preferences', e);
  if (safeGetItem(prefsScoped)) return;

  const pairs: Array<[string, string]> = [
    ['alyo_preferences', prefsScoped],
    ['alyo_onboarded', scopedKey('alyo_onboarded', e)],
    ['alyo_sessions', scopedKey('alyo_sessions', e)],
    ['alyo_userAvatar', scopedKey('alyo_userAvatar', e)],
    ['alyo_notifications_v2', scopedKey('alyo_notifications_v2', e)],
  ];

  for (const [legacy, scoped] of pairs) {
    const value = safeGetItem(legacy);
    if (value != null && safeGetItem(scoped) == null) {
      safeSetItem(scoped, value);
    }
  }
}

export function registerUser(email: string, password: string): AuthResult {
  const emailError = validateEmail(email);
  if (emailError) return { ok: false, error: emailError };
  const passwordError = validatePassword(password);
  if (passwordError) return { ok: false, error: passwordError };

  const e = normalizeEmail(email);
  const users = loadUsers();
  if (users[e]) {
    return { ok: false, error: 'Ya hay una cuenta con ese email. Probá ingresar.' };
  }

  users[e] = {
    email: e,
    password,
    createdAt: new Date().toISOString(),
  };
  saveUsers(users);
  migrateLegacyToUser(e);
  setSession(e);
  return { ok: true, email: e };
}

export function loginUser(email: string, password: string): AuthResult {
  const emailError = validateEmail(email);
  if (emailError) return { ok: false, error: emailError };
  if (!password) return { ok: false, error: 'Ingresá tu contraseña.' };

  const e = normalizeEmail(email);
  const users = loadUsers();
  const user = users[e];
  if (!user || user.password !== password) {
    return { ok: false, error: 'Email o contraseña incorrectos.' };
  }

  migrateLegacyToUser(e);
  setSession(e);
  return { ok: true, email: e };
}

export function logoutUser(): void {
  clearSession();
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
