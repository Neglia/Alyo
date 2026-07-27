/** Screen Wake Lock helper — keeps the display on during an active workout. */

type WakeLockSentinelLike = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
};

function getWakeLockApi(): { request: (type: 'screen') => Promise<WakeLockSentinelLike> } | null {
  if (typeof navigator === 'undefined') return null;
  const wl = (navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } }).wakeLock;
  return wl ?? null;
}

export interface WakeLockController {
  /** Keep screen awake while `active` is true. */
  setActive: (active: boolean) => Promise<void>;
  dispose: () => Promise<void>;
}

export function createWakeLockController(): WakeLockController {
  let sentinel: WakeLockSentinelLike | null = null;
  let wantActive = false;

  const release = async () => {
    if (sentinel && !sentinel.released) {
      try {
        await sentinel.release();
      } catch {
        // ignore
      }
    }
    sentinel = null;
  };

  const acquire = async () => {
    const api = getWakeLockApi();
    if (!api || !wantActive) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    try {
      sentinel = await api.request('screen');
      sentinel.addEventListener('release', () => {
        sentinel = null;
      });
    } catch {
      sentinel = null;
    }
  };

  const onVisibility = () => {
    if (document.visibilityState === 'visible' && wantActive) {
      void acquire();
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility);
  }

  return {
    async setActive(active: boolean) {
      wantActive = active;
      if (active) {
        await acquire();
      } else {
        await release();
      }
    },
    async dispose() {
      wantActive = false;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility);
      }
      await release();
    },
  };
}
