import {
  ActivityType,
  CoachStyle,
  IntensityLevel,
  PlannedDurationMin,
  UserPreferences,
  WeeklyGoal,
} from '../types';
import { safeGetItem, safeSetItem } from '../lib/safeStorage';
import { activeUserKey, clearAllAlyoStorage, getSessionEmail, scopedKey } from './authStorage';

export const PREFS_STORAGE_KEY = 'alyo_preferences';
export const ONBOARDED_STORAGE_KEY = 'alyo_onboarded';

function prefsKey(): string {
  return activeUserKey(PREFS_STORAGE_KEY);
}

function onboardedKey(): string {
  return activeUserKey(ONBOARDED_STORAGE_KEY);
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  userName: '',
  activityType: 'caminar',
  weeklyGoal: 3,
  plannedDurationMin: 20,
  intensity: 'moderada',
  coachStyle: 'equilibrado',
  voiceEnabled: true,
  alertsEnabled: true,
  coachInterval: 300,
  forceDemoMetrics: false,
};

function isWeeklyGoal(v: unknown): v is WeeklyGoal {
  return v === 2 || v === 3 || v === 4 || v === 5;
}

function isPlannedDuration(v: unknown): v is PlannedDurationMin {
  return v === 15 || v === 20 || v === 30 || v === 45;
}

function isIntensity(v: unknown): v is IntensityLevel {
  return v === 'suave' || v === 'moderada' || v === 'intensa';
}

function isCoachStyle(v: unknown): v is CoachStyle {
  return v === 'suave' || v === 'equilibrado' || v === 'directo';
}

function isActivityType(v: unknown): v is ActivityType {
  return v === 'correr' || v === 'caminar';
}

function isCoachInterval(v: unknown): v is number {
  return v === 300 || v === 360 || v === 480;
}

/** Merge partial/legacy storage into a full UserPreferences object. */
export function normalizePreferences(raw: Partial<UserPreferences> | null | undefined): UserPreferences {
  const base = { ...DEFAULT_PREFERENCES };
  if (!raw || typeof raw !== 'object') return base;

  if (typeof raw.userName === 'string' && raw.userName.trim()) {
    // Old demo default was hardcoded "Pau" — treat it as unset so onboarding/profile name wins
    const trimmed = raw.userName.trim();
    base.userName = trimmed === 'Pau' ? '' : trimmed;
  }
  if (isActivityType(raw.activityType)) base.activityType = raw.activityType;
  if (isWeeklyGoal(raw.weeklyGoal)) base.weeklyGoal = raw.weeklyGoal;
  if (isPlannedDuration(raw.plannedDurationMin)) base.plannedDurationMin = raw.plannedDurationMin;
  if (isIntensity(raw.intensity)) base.intensity = raw.intensity;
  if (isCoachStyle(raw.coachStyle)) base.coachStyle = raw.coachStyle;
  if (typeof raw.voiceEnabled === 'boolean') base.voiceEnabled = raw.voiceEnabled;
  if (typeof raw.alertsEnabled === 'boolean') base.alertsEnabled = raw.alertsEnabled;
  if (typeof raw.forceDemoMetrics === 'boolean') base.forceDemoMetrics = raw.forceDemoMetrics;
  if (isCoachInterval(raw.coachInterval)) {
    base.coachInterval = raw.coachInterval;
  } else if (typeof raw.coachInterval === 'number') {
    // Migrate old demo intervals (15–120s) toward message_tone cadence (5–8 min)
    base.coachInterval = 300;
  }

  return base;
}

/** Sync legacy single-key localStorage entries used by the pre-onboarding app. */
export function syncLegacyKeys(prefs: UserPreferences): void {
  safeSetItem('alyo_userName', prefs.userName);
  safeSetItem('alyo_voiceEnabled', String(prefs.voiceEnabled));
  safeSetItem('alyo_coachInterval', String(prefs.coachInterval));
}

export function loadPreferences(): UserPreferences {
  try {
    const stored = safeGetItem(prefsKey());
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<UserPreferences>;
      const normalized = normalizePreferences(parsed);
      // Persist wipe of old demo default name "Pau"
      if (typeof parsed.userName === 'string' && parsed.userName.trim() === 'Pau') {
        safeSetItem(prefsKey(), JSON.stringify(normalized));
        syncLegacyKeys(normalized);
      }
      return normalized;
    }
  } catch {
    // fall through to legacy
  }

  // Bootstrap from legacy keys if present
  const legacy: Partial<UserPreferences> = {};
  const name = safeGetItem('alyo_userName');
  if (name) {
    if (name.trim() === 'Pau') {
      try {
        localStorage.removeItem('alyo_userName');
      } catch {
        // ignore
      }
    } else {
      legacy.userName = name;
    }
  }
  const voice = safeGetItem('alyo_voiceEnabled');
  if (voice !== null) legacy.voiceEnabled = voice !== 'false';
  const interval = safeGetItem('alyo_coachInterval');
  if (interval) {
    const parsed = parseInt(interval, 10);
    if (isCoachInterval(parsed)) legacy.coachInterval = parsed;
  }

  return normalizePreferences(legacy);
}

export function savePreferences(prefs: UserPreferences): void {
  const normalized = normalizePreferences(prefs);
  safeSetItem(prefsKey(), JSON.stringify(normalized));
  syncLegacyKeys(normalized);
}

export function isOnboarded(): boolean {
  return safeGetItem(onboardedKey()) === 'true';
}

/** Onboarded and has a real display name (not empty / old demo "Pau"). */
export function hasValidUserProfile(): boolean {
  if (!isOnboarded()) return false;
  return loadPreferences().userName.trim().length >= 2;
}

export function markOnboarded(): void {
  safeSetItem(onboardedKey(), 'true');
}

export function completeOnboarding(prefs: UserPreferences): void {
  savePreferences(prefs);
  markOnboarded();
}

/**
 * Demo helpers:
 * - `?fresh=1` limpia toda storage `alyo_*` (auth + datos) → splash → cuenta.
 * - `?onboarding=1` limpia el gate del usuario activo (o legacy) → cover/onboarding.
 * Saca el query de la URL para no re-resetear al refrescar.
 */
export function resetOnboardingFromQuery(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    const fresh = params.get('fresh') === '1';
    const onboarding = params.get('onboarding') === '1';
    if (!fresh && !onboarding) return false;

    if (fresh) {
      clearAllAlyoStorage();
    } else {
      const email = getSessionEmail();
      if (email) {
        localStorage.removeItem(scopedKey(ONBOARDED_STORAGE_KEY, email));
        localStorage.removeItem(scopedKey(PREFS_STORAGE_KEY, email));
      } else {
        localStorage.removeItem(ONBOARDED_STORAGE_KEY);
        localStorage.removeItem(PREFS_STORAGE_KEY);
      }
      localStorage.removeItem('alyo_userName');
    }

    params.delete('onboarding');
    params.delete('fresh');
    const next = params.toString();
    const path = `${window.location.pathname}${next ? `?${next}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', path);
    return true;
  } catch {
    return false;
  }
}
