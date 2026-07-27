/** Web Geolocation tracker: Haversine distance + pace from GPS points. */

export type GeoStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'denied'
  | 'unavailable'
  | 'error'
  | 'insecure';

export interface GeoPoint {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

export interface GeoSnapshot {
  distanceKm: number;
  /** Moving time used for pace (seconds). */
  movingSeconds: number;
  currentPaceMinKm: string;
  status: GeoStatus;
  lastAccuracy: number | null;
}

const MAX_ACCURACY_M = 65;
const MIN_MOVE_M = 2.5;
/** Ignore jumps that imply > ~35 km/h (GPS glitch). */
const MAX_SPEED_MPS = 10;

/**
 * Geolocation only works on secure contexts: https:// or http://localhost.
 * http://192.168.x.x on a phone will NOT show a permission prompt — browsers block it.
 */
export function isGeoSecureContext(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.isSecureContext) return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Great-circle distance in meters. */
export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatPaceMinKm(distanceKm: number, movingSeconds: number): string {
  if (distanceKm < 0.01 || movingSeconds < 5) return '--:--';
  const secPerKm = movingSeconds / distanceKm;
  if (!Number.isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 3600) return '--:--';
  const mins = Math.floor(secPerKm / 60);
  const secs = Math.round(secPerKm % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface GeoTracker {
  start: () => void;
  stop: () => void;
  setPaused: (paused: boolean) => void;
  getSnapshot: () => GeoSnapshot;
}

export function createGeoTracker(onUpdate: (snap: GeoSnapshot) => void): GeoTracker {
  let watchId: number | null = null;
  let paused = false;
  let status: GeoStatus = 'idle';
  let distanceM = 0;
  let movingSeconds = 0;
  let lastPoint: GeoPoint | null = null;
  let lastTickAt: number | null = null;
  let lastAccuracy: number | null = null;
  let moveTicker: ReturnType<typeof setInterval> | null = null;

  const emit = () => {
    const distanceKm = distanceM / 1000;
    onUpdate({
      distanceKm,
      movingSeconds,
      currentPaceMinKm: formatPaceMinKm(distanceKm, movingSeconds),
      status,
      lastAccuracy,
    });
  };

  const startMovingTicker = () => {
    if (moveTicker) return;
    moveTicker = setInterval(() => {
      if (paused || status !== 'active') return;
      const now = Date.now();
      if (lastTickAt != null) {
        movingSeconds += Math.min(2, (now - lastTickAt) / 1000);
      }
      lastTickAt = now;
      emit();
    }, 1000);
  };

  const stopMovingTicker = () => {
    if (moveTicker) {
      clearInterval(moveTicker);
      moveTicker = null;
    }
    lastTickAt = null;
  };

  const onPosition = (pos: GeolocationPosition) => {
    const point: GeoPoint = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      timestamp: pos.timestamp,
    };
    lastAccuracy = point.accuracy;

    if (point.accuracy > MAX_ACCURACY_M) {
      emit();
      return;
    }

    if (!paused && lastPoint) {
      const dt = Math.max(0.001, (point.timestamp - lastPoint.timestamp) / 1000);
      const dist = haversineMeters(lastPoint, point);
      const speed = dist / dt;
      if (dist >= MIN_MOVE_M && speed <= MAX_SPEED_MPS) {
        distanceM += dist;
      }
    }

    if (!paused) {
      lastPoint = point;
      if (status !== 'active') {
        status = 'active';
        startMovingTicker();
      }
    }

    emit();
  };

  const onError = (err: GeolocationPositionError) => {
    if (err.code === err.PERMISSION_DENIED) {
      status = 'denied';
    } else if (err.code === err.POSITION_UNAVAILABLE) {
      status = 'unavailable';
    } else {
      status = 'error';
    }
    stopMovingTicker();
    emit();
  };

  return {
    start() {
      if (!('geolocation' in navigator)) {
        status = 'unavailable';
        emit();
        return;
      }
      if (!isGeoSecureContext()) {
        status = 'insecure';
        emit();
        return;
      }
      status = 'requesting';
      emit();
      // getCurrentPosition first often surfaces the permission dialog more reliably
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          onPosition(pos);
          if (watchId == null) {
            watchId = navigator.geolocation.watchPosition(onPosition, onError, {
              enableHighAccuracy: true,
              maximumAge: 1000,
              timeout: 20000,
            });
          }
        },
        onError,
        { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
      );
    },
    stop() {
      if (watchId != null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      stopMovingTicker();
      status = 'idle';
    },
    setPaused(next) {
      paused = next;
      if (paused) {
        stopMovingTicker();
        lastPoint = null;
      } else if (status === 'active') {
        startMovingTicker();
      }
    },
    getSnapshot() {
      const distanceKm = distanceM / 1000;
      return {
        distanceKm,
        movingSeconds,
        currentPaceMinKm: formatPaceMinKm(distanceKm, movingSeconds),
        status,
        lastAccuracy,
      };
    },
  };
}
