/**
 * Storage helpers for single local profile + scoped→unscoped migrate.
 * Run: npm test
 */
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

const memory = new Map<string, string>();

function installLocalStorageMock() {
  const store: Storage = {
    get length() {
      return memory.size;
    },
    clear() {
      memory.clear();
    },
    getItem(key: string) {
      return memory.has(key) ? memory.get(key)! : null;
    },
    key(index: number) {
      return [...memory.keys()][index] ?? null;
    },
    removeItem(key: string) {
      memory.delete(key);
    },
    setItem(key: string, value: string) {
      memory.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: store,
    configurable: true,
    writable: true,
  });
}

describe('authStorage — perfil local único', () => {
  beforeEach(() => {
    memory.clear();
    installLocalStorageMock();
  });

  afterEach(() => {
    memory.clear();
  });

  it('activeUserKey siempre es unscoped', async () => {
    const { activeUserKey } = await import('./authStorage.ts');
    assert.equal(activeUserKey('alyo_preferences'), 'alyo_preferences');
    assert.equal(activeUserKey('alyo_sessions'), 'alyo_sessions');
  });

  it('migrateScopedToUnscoped copia desde email de sesión legacy', async () => {
    const { migrateScopedToUnscoped, scopedKey } = await import('./authStorage.ts');
    const email = 'demo@alyo.app';
    localStorage.setItem('alyo_session', JSON.stringify({ email }));
    localStorage.setItem(scopedKey('alyo_preferences', email), JSON.stringify({ userName: 'Agus' }));
    localStorage.setItem(scopedKey('alyo_onboarded', email), 'true');
    localStorage.setItem(scopedKey('alyo_sessions', email), '[]');

    migrateScopedToUnscoped();

    assert.ok(localStorage.getItem('alyo_preferences'));
    assert.equal(localStorage.getItem('alyo_onboarded'), 'true');
    assert.equal(localStorage.getItem('alyo_sessions'), '[]');
    assert.equal(JSON.parse(localStorage.getItem('alyo_preferences')!).userName, 'Agus');
  });

  it('migrateScopedToUnscoped no pisa unscoped existente', async () => {
    const { migrateScopedToUnscoped, scopedKey } = await import('./authStorage.ts');
    localStorage.setItem('alyo_preferences', JSON.stringify({ userName: 'Keep' }));
    localStorage.setItem(scopedKey('alyo_preferences', 'other@test.com'), JSON.stringify({ userName: 'Other' }));

    migrateScopedToUnscoped();

    assert.equal(JSON.parse(localStorage.getItem('alyo_preferences')!).userName, 'Keep');
  });

  it('clearAllAlyoStorage borra todo alyo_*', async () => {
    const { clearAllAlyoStorage } = await import('./authStorage.ts');
    localStorage.setItem('alyo_preferences', '{}');
    localStorage.setItem('alyo_users', '{}');
    localStorage.setItem('other_key', '1');

    clearAllAlyoStorage();

    assert.equal(localStorage.getItem('alyo_preferences'), null);
    assert.equal(localStorage.getItem('alyo_users'), null);
    assert.equal(localStorage.getItem('other_key'), '1');
  });
});
