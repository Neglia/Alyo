import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MoodType, CoachInput, UserPreferences } from '../types';
import { MOOD_OPTIONS, MOOD_TYPE_TO_COACH_STATE, getAdaptiveCoachMessage } from '../data/coachData';
import {
  countSessionsThisWeek,
  daysSinceLastSession,
  isPersonalRecordPace,
  loadStoredSessions,
} from '../data/sessionStats';
import { createGeoTracker, formatPaceMinKm, isGeoSecureContext, type GeoSnapshot } from '../lib/geoTracking';
import { createWakeLockController } from '../lib/wakeLock';
import { cancelCoachVoice, speakCoachText } from '../lib/coachVoice';
import LocationPrivacyNotice from './LocationPrivacyNotice';
import { Play, Pause, Square, MessageSquare, Flame, Zap, Smile, BatteryLow, Activity, Sparkles, ShieldAlert, MapPin } from 'lucide-react';

const MoodIconMap: Record<string, React.ComponentType<any>> = {
  Zap,
  Smile,
  BatteryLow,
  Activity,
  Sparkles,
  ShieldAlert,
};

/** How we source distance/pace for this session. */
type TrackingMode = 'pending' | 'gps' | 'demo';

interface ActiveWorkoutProps {
  userName: string;
  selectedMood: MoodType;
  coachInterval: number;
  voiceEnabled: boolean;
  alertsEnabled: boolean;
  prefs: UserPreferences;
  onStop: (finalStats: { durationSeconds: number; distanceKm: number; averagePaceMinKm: string }) => void;
}

function trackingBadge(mode: TrackingMode, geoStatus: GeoSnapshot['status'] | null, forceDemo: boolean): string {
  if (forceDemo) return 'Modo demo · métricas simuladas';
  if (geoStatus === 'insecure') return 'GPS requiere HTTPS';
  if (mode === 'gps') return 'GPS activo';
  if (mode === 'demo') {
    if (geoStatus === 'denied') return 'Permiso denegado · demo';
    return 'Modo demo · métricas simuladas';
  }
  if (geoStatus === 'requesting' || mode === 'pending') return 'Esperando GPS…';
  return 'Modo demo · métricas simuladas';
}

export default function ActiveWorkout({
  userName,
  selectedMood,
  coachInterval,
  voiceEnabled,
  alertsEnabled,
  prefs,
  onStop,
}: ActiveWorkoutProps) {
  const forceDemo = prefs.forceDemoMetrics;
  const [seconds, setSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [distance, setDistance] = useState(0);
  const [currentPace, setCurrentPace] = useState(forceDemo ? '5:45' : '--:--');
  const [coachSpeech, setCoachSpeech] = useState('');
  const [isMuted, setIsMuted] = useState(!voiceEnabled);
  const [trackingMode, setTrackingMode] = useState<TrackingMode>(forceDemo ? 'demo' : 'pending');
  const [geoStatus, setGeoStatus] = useState<GeoSnapshot['status'] | null>(forceDemo ? null : 'requesting');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentPaceRef = useRef(forceDemo ? '5:45' : '--:--');
  const distanceRef = useRef(0);
  const secondsRef = useRef(0);
  const trackingModeRef = useRef<TrackingMode>(forceDemo ? 'demo' : 'pending');
  const prefsRef = useRef(prefs);
  const geoRef = useRef<ReturnType<typeof createGeoTracker> | null>(null);
  const wakeRef = useRef<ReturnType<typeof createWakeLockController> | null>(null);
  const isPausedRef = useRef(false);
  prefsRef.current = prefs;
  isPausedRef.current = isPaused;

  useEffect(() => {
    setIsMuted(!voiceEnabled);
  }, [voiceEnabled]);

  const setPace = useCallback((pace: string) => {
    currentPaceRef.current = pace;
    setCurrentPace(pace);
  }, []);

  const setDistanceBoth = useCallback((km: number) => {
    distanceRef.current = km;
    setDistance(km);
  }, []);

  const activeMoodObj = MOOD_OPTIONS.find((m) => m.type === selectedMood) || MOOD_OPTIONS[0];

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const speakMessage = (text: string) => {
    if (isMuted || !voiceEnabled) return;
    void speakCoachText(text).catch((e) => console.warn('Coach voice error:', e));
  };
  const speakMessageRef = useRef(speakMessage);
  speakMessageRef.current = speakMessage;

  const fetchNewCoachMessage = useCallback((isInitial = false) => {
    const currentPrefs = prefsRef.current;
    const stateAnimo = MOOD_TYPE_TO_COACH_STATE[selectedMood] || 'normal';
    const sessions = loadStoredSessions();
    const sesiones_semana = countSessionsThisWeek(sessions) + 1;
    const dias_desde_ultima_sesion = daysSinceLastSession(sessions);

    let ritmo_vs_promedio: 'arriba' | 'abajo' | 'igual' = 'igual';
    const pace = currentPaceRef.current;
    if (pace && pace !== '--:--') {
      const parts = pace.split(':');
      if (parts.length === 2) {
        const totalSecs = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
        if (Number.isFinite(totalSecs)) {
          const upThreshold = currentPrefs.intensity === 'intensa' ? 360 : currentPrefs.intensity === 'suave' ? 330 : 345;
          const downThreshold = currentPrefs.intensity === 'intensa' ? 390 : currentPrefs.intensity === 'suave' ? 350 : 360;
          if (totalSecs < upThreshold) ritmo_vs_promedio = 'arriba';
          else if (totalSecs > downThreshold) ritmo_vs_promedio = 'abajo';
        }
      }
    }

    const coachInput: CoachInput = {
      estado_animo: stateAnimo,
      momento: isInitial ? 'inicio' : 'durante',
      rendimiento: {
        ritmo_vs_promedio,
        record_personal: pace !== '--:--' && isPersonalRecordPace(pace, sessions),
        sesiones_semana,
        meta_semanal: currentPrefs.weeklyGoal,
        dias_desde_ultima_sesion,
        duracion_vs_plan: null,
      },
      prefs: {
        activityType: currentPrefs.activityType,
        intensity: currentPrefs.intensity,
        coachStyle: currentPrefs.coachStyle,
      },
    };

    const msg = getAdaptiveCoachMessage(coachInput);
    const intros = [`Escuchá, ${userName}: `, `Mirá: `, `¡Dale, ${userName}! `, ``];
    const intro = isInitial ? `¡Arrancamos, ${userName}! ` : intros[Math.floor(Math.random() * intros.length)];
    const finalMsg = `${intro}${msg}`;
    setCoachSpeech(finalMsg);
    speakMessageRef.current(finalMsg);
  }, [selectedMood, userName]);

  // Wake Lock: active while running (not paused)
  useEffect(() => {
    const wl = createWakeLockController();
    wakeRef.current = wl;
    void wl.setActive(!isPaused);
    return () => {
      void wl.dispose();
      wakeRef.current = null;
    };
  }, []);

  useEffect(() => {
    void wakeRef.current?.setActive(!isPaused);
  }, [isPaused]);

  // GPS or demo bootstrap
  useEffect(() => {
    if (forceDemo) {
      trackingModeRef.current = 'demo';
      setTrackingMode('demo');
      setGeoStatus(null);
      return;
    }

    if (!isGeoSecureContext()) {
      trackingModeRef.current = 'demo';
      setTrackingMode('demo');
      setGeoStatus('insecure');
      return;
    }

    let cancelled = false;
    const fallbackTimer = window.setTimeout(() => {
      if (cancelled) return;
      if (trackingModeRef.current === 'pending') {
        trackingModeRef.current = 'demo';
        setTrackingMode('demo');
      }
    }, 20000);

    const tracker = createGeoTracker((snap) => {
      if (cancelled) return;
      setGeoStatus(snap.status);

      if (snap.status === 'insecure') {
        trackingModeRef.current = 'demo';
        setTrackingMode('demo');
        return;
      }

      if (snap.status === 'denied' || snap.status === 'unavailable' || snap.status === 'error') {
        trackingModeRef.current = 'demo';
        setTrackingMode('demo');
        return;
      }

      if (snap.status === 'active') {
        if (trackingModeRef.current !== 'gps') {
          trackingModeRef.current = 'gps';
          setTrackingMode('gps');
        }
        if (!isPausedRef.current) {
          setDistanceBoth(snap.distanceKm);
          if (snap.currentPaceMinKm !== '--:--') {
            setPace(snap.currentPaceMinKm);
          }
        }
      }
    });

    geoRef.current = tracker;
    // Don't auto-start here — wait for user gesture via "Activar GPS" so the
    // permission prompt is more reliable on mobile. Still allow auto-start on secure contexts.
    tracker.start();

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      tracker.stop();
      geoRef.current = null;
    };
  }, [forceDemo, setDistanceBoth, setPace]);

  const handleEnableGps = () => {
    if (forceDemo || !isGeoSecureContext()) return;
    trackingModeRef.current = 'pending';
    setTrackingMode('pending');
    setGeoStatus('requesting');
    geoRef.current?.stop();
    const tracker = createGeoTracker((snap) => {
      setGeoStatus(snap.status);
      if (snap.status === 'denied' || snap.status === 'unavailable' || snap.status === 'error' || snap.status === 'insecure') {
        trackingModeRef.current = 'demo';
        setTrackingMode('demo');
        return;
      }
      if (snap.status === 'active') {
        trackingModeRef.current = 'gps';
        setTrackingMode('gps');
        if (!isPausedRef.current) {
          setDistanceBoth(snap.distanceKm);
          if (snap.currentPaceMinKm !== '--:--') setPace(snap.currentPaceMinKm);
        }
      }
    });
    geoRef.current = tracker;
    tracker.setPaused(isPausedRef.current);
    tracker.start();
  };

  useEffect(() => {
    geoRef.current?.setPaused(isPaused);
  }, [isPaused]);

  // Timer + demo simulator (GPS distance comes from tracker)
  useEffect(() => {
    const welcome = window.setTimeout(() => fetchNewCoachMessage(true), 500);

    timerRef.current = setInterval(() => {
      if (isPausedRef.current) return;

      setSeconds((prev) => {
        const nextSecs = prev + 1;
        secondsRef.current = nextSecs;

        if (trackingModeRef.current === 'demo') {
          setDistance((prevDist) => {
            let speedFactor = 0.0028;
            if (selectedMood === 'energia') speedFactor = 0.0034;
            if (selectedMood === 'sin_pilas') speedFactor = 0.0022;
            if (selectedMood === 'molestias') speedFactor = 0.0019;
            if (prefsRef.current.activityType === 'caminar') speedFactor *= 0.7;
            const next = prevDist + speedFactor;
            distanceRef.current = next;
            return next;
          });

          if (nextSecs % 5 === 0) {
            let baseMins = 5;
            let baseSecs = 45;
            if (selectedMood === 'energia') { baseMins = 4; baseSecs = 55; }
            if (selectedMood === 'sin_pilas') { baseMins = 7; baseSecs = 15; }
            if (selectedMood === 'molestias') { baseMins = 8; baseSecs = 30; }
            if (prefsRef.current.activityType === 'caminar') { baseMins = 10; baseSecs = 30; }
            const randOffset = Math.floor(Math.random() * 31) - 15;
            let totalSecs = baseMins * 60 + baseSecs + randOffset;
            if (totalSecs < 180) totalSecs = 180;
            const paceStr = `${Math.floor(totalSecs / 60)}:${(totalSecs % 60).toString().padStart(2, '0')}`;
            currentPaceRef.current = paceStr;
            setCurrentPace(paceStr);
          }
        } else if (trackingModeRef.current === 'gps' && nextSecs % 5 === 0) {
          const avg = formatPaceMinKm(distanceRef.current, nextSecs);
          if (avg !== '--:--') {
            // Prefer live pace from tracker; keep average as soft fallback display already updated by GPS
          }
        }

        if (alertsEnabled && nextSecs % coachInterval === 0) {
          fetchNewCoachMessage();
        }

        return nextSecs;
      });
    }, 1000);

    return () => {
      window.clearTimeout(welcome);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [selectedMood, coachInterval, alertsEnabled, fetchNewCoachMessage]);

  useEffect(() => {
    return () => {
      cancelCoachVoice();
    };
  }, []);

  const handleStop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    geoRef.current?.stop();
    void wakeRef.current?.setActive(false);

    const durationSeconds = secondsRef.current;
    const distanceKm = distanceRef.current;
    let averagePaceMinKm = currentPaceRef.current;
    if (trackingModeRef.current === 'gps') {
      averagePaceMinKm = formatPaceMinKm(distanceKm, durationSeconds);
      if (averagePaceMinKm === '--:--') averagePaceMinKm = currentPaceRef.current;
    }
    if (averagePaceMinKm === '--:--') averagePaceMinKm = '0:00';

    onStop({ durationSeconds, distanceKm, averagePaceMinKm });
  };

  const targetSeconds = prefs.plannedDurationMin * 60;
  const progressPercent = Math.min((seconds / targetSeconds) * 100, 100);
  const strokeDashoffset = 628 - (628 * progressPercent) / 100;
  const badge = trackingBadge(trackingMode, geoStatus, forceDemo);

  return (
    <div className="flex flex-col flex-1 w-full justify-between px-4 pb-8" id="active-workout-container">
      <div className="flex items-center justify-between mt-2 gap-2">
        <div className="flex items-center gap-2 bg-brand-surface px-3 py-1.5 rounded-full border border-zinc-800">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              trackingMode === 'gps' ? 'bg-emerald-400 animate-ping' : 'bg-brand-primary animate-ping'
            }`}
          />
          <span className="text-xs font-semibold tracking-wide text-zinc-300">
            Entrenamiento de hoy
          </span>
        </div>
        <span
          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
            trackingMode === 'gps'
              ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30'
              : 'text-zinc-500 bg-zinc-800/40 border-zinc-800'
          }`}
          title={forceDemo ? 'Forzado desde Más → Ajustes' : undefined}
        >
          {badge}
        </span>
      </div>

      {geoStatus === 'insecure' && !forceDemo && (
        <div className="mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-left">
          <p className="text-xs font-bold text-amber-300 mb-1">El GPS no puede pedirse acá</p>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Abriste Alyo por <span className="text-zinc-300">http://</span> con la IP de la red.
            Chrome y Safari bloquean la ubicación sin mostrar el permiso. Usá la URL{' '}
            <span className="text-zinc-200 font-semibold">https://</span> del server (certificado
            de desarrollo) o un túnel HTTPS. Mientras tanto seguís en modo demo.
          </p>
        </div>
      )}

      {trackingMode !== 'gps' && geoStatus !== 'insecure' && !forceDemo && isGeoSecureContext() && (
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleEnableGps}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-brand-primary/15 border border-brand-primary/40 text-brand-primary text-xs font-extrabold cursor-pointer active:scale-[0.98]"
          >
            <MapPin size={14} />
            {trackingMode === 'pending' ? 'Buscando GPS…' : 'Activar GPS'}
          </button>
          <LocationPrivacyNotice compact />
        </div>
      )}

      {geoStatus === 'denied' && !forceDemo && (
        <div className="mt-3 p-3 rounded-2xl bg-brand-surface border border-brand-surface-light text-left">
          <p className="text-xs font-bold text-white mb-1">Ubicación desactivada</p>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Seguís en modo demo con métricas simuladas. Si querés GPS real, activá la ubicación para
            este sitio en el navegador.
          </p>
        </div>
      )}

      <div className="flex flex-col items-center justify-center my-6 relative">
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <defs>
              <linearGradient id="active-progress-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
            </defs>
            <circle cx="128" cy="128" r="100" className="stroke-brand-ring-track" strokeWidth="8" fill="transparent" />
            <circle
              cx="128"
              cy="128"
              r="100"
              stroke="url(#active-progress-grad)"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray="628"
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear"
            />
          </svg>

          <div className="absolute flex flex-col items-center text-center">
            <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest flex items-center gap-1.5 mb-1">
              {(() => {
                const IconComp = MoodIconMap[activeMoodObj.iconName] || Activity;
                return <IconComp size={12} className="text-brand-primary" />;
              })()}
              {activeMoodObj.label}
            </span>
            <span className="text-4xl font-extrabold text-white tracking-tight tabular-nums">
              {formatTime(seconds)}
            </span>
            <span className="text-[10px] text-brand-primary font-bold uppercase tracking-widest mt-1.5 flex items-center gap-0.5">
              <Flame size={10} className="fill-brand-primary" /> TIEMPO
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 rounded-[16px] bg-brand-surface border border-brand-surface-light text-center">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">
            Distancia
          </span>
          <p className="text-2xl font-extrabold text-white tracking-tight tabular-nums">
            {distance.toFixed(2)} <span className="text-sm font-medium text-zinc-400">km</span>
          </p>
        </div>

        <div className="p-4 rounded-[16px] bg-brand-surface border border-brand-surface-light text-center">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">
            Ritmo actual
          </span>
          <p className="text-2xl font-extrabold text-white tracking-tight tabular-nums">
            {currentPace} <span className="text-sm font-medium text-zinc-400">min/km</span>
          </p>
        </div>
      </div>

      <div className="p-5 rounded-[16px] bg-brand-surface/60 border border-brand-surface-light shadow-[0_4px_30px_rgba(124,140,255,0.08)] relative flex-1 flex flex-col justify-between min-h-[160px]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-primary text-brand-text-onaccent font-extrabold flex items-center justify-center text-sm shadow-md flex-shrink-0 animate-pulse-subtle">
            A
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-brand-primary uppercase tracking-widest">Alyo</span>
              <span className="text-[10px] text-zinc-500 font-medium">Hace un instante</span>
            </div>
            <p className="text-sm text-zinc-100 leading-relaxed font-medium italic">
              &quot;{coachSpeech || 'Preparándote psicológicamente...'}&quot;
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={() => fetchNewCoachMessage()}
            className="flex items-center gap-1.5 py-1.5 px-4 bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary rounded-full text-[10px] font-extrabold transition-all border border-brand-primary/20 cursor-pointer"
          >
            <MessageSquare size={10} />
            Pedir aliento
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4">
        {isPaused ? (
          <button
            onClick={() => {
              setIsPaused(false);
              speakMessage('¡Reanudamos con todo, dale!');
            }}
            className="py-4 px-6 rounded-full border-2 border-brand-primary text-brand-primary hover:bg-brand-primary/10 active:scale-95 transition-all text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play size={12} className="fill-brand-primary" /> Reanudar
          </button>
        ) : (
          <button
            onClick={() => {
              setIsPaused(true);
              speakMessage('Pausado, tomá un trago de agua.');
            }}
            className="py-4 px-6 rounded-full border-2 border-brand-primary text-brand-primary hover:bg-brand-primary/10 active:scale-95 transition-all text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Pause size={12} /> Pausar
          </button>
        )}

        <button
          onClick={handleStop}
          className="py-4 px-6 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-brand-text-onaccent font-extrabold text-xs active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Square size={10} className="fill-brand-text-onaccent text-brand-text-onaccent" /> Detener
        </button>
      </div>
    </div>
  );
}
