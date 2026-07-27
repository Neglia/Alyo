/**
 * Auth demo + migración legacy.
 * Run: npm test
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

type Store = Map<string, string>;

function installMemoryStorage(): Store {
  const store: Store = new Map();
  const memory = {
    get length() {
      return store.size;
    },
    key(i: number) {
      return [...store.keys()][i] ?? null;
    },
    getItem(k: string) {
      return store.has(k) ? store.get(k)! : null;
    },
    setItem(k: string, v: string) {
      store.set(k, String(v));
    },
    removeItem(k: string) {
      store.delete(k);
    },
    clear() {
      store.clear();
    },
  };
  (globalThis as { localStorage: typeof memory }).localStorage = memory;
  return store;
}

describe('authStorage — cuenta simulada', () => {
  beforeEach(() => {
    installMemoryStorage();
  });

  it('register → session + login round-trip', async () => {
    const {
      registerUser,
      loginUser,
      logoutUser,
      hasActiveSession,
      getSessionEmail,
      clearAllAlyoStorage,
    } = await import('./authStorage.ts');

    clearAllAlyoStorage();
    const created = registerUser('Demo@Alyo.app', 'demo1');
    assert.equal(created.ok, true);
    assert.equal(getSessionEmail(), 'demo@alyo.app');
    assert.equal(hasActiveSession(), true);

    logoutUser();
    assert.equal(hasActiveSession(), false);

    const bad = loginUser('demo@alyo.app', 'wrong');
    assert.equal(bad.ok, false);

    const ok = loginUser('demo@alyo.app', 'demo1');
    assert.equal(ok.ok, true);
    assert.equal(hasActiveSession(), true);
  });

  it('migrateLegacyToUser copia prefs/onboarded sin namespace', async () => {
    const { migrateLegacyToUser, scopedKey, getSessionEmail, setSession } = await import(
      './authStorage.ts'
    );

    localStorage.setItem('alyo_preferences', JSON.stringify({ userName: 'Agus', weeklyGoal: 3 }));
    localStorage.setItem('alyo_onboarded', 'true');
    localStorage.setItem('alyo_sessions', JSON.stringify([{ id: '1' }]));

    migrateLegacyToUser('agus@test.com');
    setSession('agus@test.com');

    assert.ok(localStorage.getItem(scopedKey('alyo_preferences', 'agus@test.com')));
    assert.equal(localStorage.getItem(scopedKey('alyo_onboarded', 'agus@test.com')), 'true');
    assert.ok(localStorage.getItem(scopedKey('alyo_sessions', 'agus@test.com')));
    assert.equal(getSessionEmail(), 'agus@test.com');
  });

  it('no sobrescribe datos ya namespaced', async () => {
    const { migrateLegacyToUser, scopedKey } = await import('./authStorage.ts');
    const email = 'keep@test.com';
    localStorage.setItem(scopedKey('alyo_preferences', email), JSON.stringify({ userName: 'Keep' }));
    localStorage.setItem('alyo_preferences', JSON.stringify({ userName: 'Legacy' }));

    migrateLegacyToUser(email);
    const kept = JSON.parse(localStorage.getItem(scopedKey('alyo_preferences', email))!);
    assert.equal(kept.userName, 'Keep');
  });
});
