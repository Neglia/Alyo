/** localStorage helpers with quota / private-mode resilience. */

export type SafeSetResult = 'ok' | 'quota' | 'error';

const AVATAR_KEY = 'alyo_userAvatar';

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as DOMException;
  return (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    e.code === 22
  );
}

export function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Write to localStorage. On quota: drop avatar once and retry (unless writing avatar).
 * Prefs/sessions stay; photo is the usual oversized payload.
 */
export function safeSetItem(key: string, value: string): SafeSetResult {
  try {
    localStorage.setItem(key, value);
    return 'ok';
  } catch (err) {
    if (!isQuotaError(err)) return 'error';

    if (key !== AVATAR_KEY) {
      try {
        localStorage.removeItem(AVATAR_KEY);
        localStorage.setItem(key, value);
        return 'ok';
      } catch {
        return 'quota';
      }
    }
    return 'quota';
  }
}

export function safeRemoveItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

/**
 * Downscale image data-URL for avatar storage (avoids blowing localStorage quota).
 * Returns JPEG data URL or null if it cannot be processed.
 */
export function compressAvatarDataUrl(
  dataUrl: string,
  maxSide = 256,
  quality = 0.72
): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
