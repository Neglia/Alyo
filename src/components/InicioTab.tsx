import React, { useState, useEffect } from 'react';
import { WorkoutSession } from '../types';
import { MOOD_OPTIONS } from '../data/coachData';
import { countSessionsThisWeek } from '../data/sessionStats';
import { Award, Calendar, Clock, Activity, Zap, Smile, BatteryLow, Sparkles, ShieldAlert, Footprints, TrendingUp } from 'lucide-react';

const MoodIconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Zap,
  Smile,
  BatteryLow,
  Activity,
  Sparkles,
  ShieldAlert,
};

function useCountUp(value: number, duration: number = 800) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (value === 0) {
      setDisplayValue(0);
      return;
    }
    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const ease = progress * (2 - progress); // Ease out quadratic
      setDisplayValue(value * ease);
      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };
    animationFrameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [value, duration]);

  return displayValue;
}

interface InicioTabProps {
  userName: string;
  savedSessions: WorkoutSession[];
  weeklyGoal: number;
  activityType: 'correr' | 'caminar';
  onNavigateToWorkout: () => void;
  onNavigateToHistory: () => void;
}

const COACH_TIPS = [
  "Correr despacio también es correr. Lo importante es que hoy te regalás este momento para vos.",
  "La constancia le gana a la intensidad el 100% de las veces. Mañana te vas a agradecer haber entrenado hoy.",
  "Tu único rival es la almohada por la mañana. Ganale ese primer round y el resto del día es tuyo.",
  "Escuchá tu cuerpo. Alyo está para guiarte, pero tu salud y tus buenas sensaciones siempre van primero.",
  "El running no es solo mover las piernas; es limpiar la cabeza y recargar energía positiva.",
];

const FIRST_TIME_TIPS = [
  "No hace falta una sesión perfecta. Con salir ya estás armando el hábito.",
  "La meta semanal es un norte suave: un día a la vez alcanza.",
  "Escuchá tu cuerpo desde el primer paso. Alyo te acompaña al ritmo que elijas.",
];

function useGreeting() {
  const [greeting, setGreeting] = useState('¡Hola');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      setGreeting('¡Buen día');
    } else if (hour >= 12 && hour < 19) {
      setGreeting('¡Buenas tardes');
    } else {
      setGreeting('¡Buenas noches');
    }
  }, []);

  return greeting;
}

export default function InicioTab({
  userName,
  savedSessions,
  weeklyGoal,
  activityType,
  onNavigateToWorkout,
  onNavigateToHistory,
}: InicioTabProps) {
  const greeting = useGreeting();
  const isEmpty = savedSessions.length === 0;
  const activityLabel = activityType === 'correr' ? 'Correr' : 'Caminar';

  const [tip, setTip] = useState(isEmpty ? FIRST_TIME_TIPS[0] : COACH_TIPS[0]);

  useEffect(() => {
    const pool = isEmpty ? FIRST_TIME_TIPS : COACH_TIPS;
    const dayIndex = new Date().getDate() % pool.length;
    setTip(pool[dayIndex]);
  }, [isEmpty]);

  // Stats calculation (returning users)
  const totalWorkouts = savedSessions.length;
  const totalDistance = savedSessions.reduce((acc, s) => acc + s.distanceKm, 0);
  const totalSeconds = savedSessions.reduce((acc, s) => acc + s.durationSeconds, 0);

  const animatedWorkouts = useCountUp(isEmpty ? 0 : totalWorkouts);
  const animatedDistance = useCountUp(isEmpty ? 0 : totalDistance);
  const animatedSeconds = useCountUp(isEmpty ? 0 : totalSeconds);

  const formatTotalTime = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const sessionsThisWeek = countSessionsThisWeek(savedSessions);
  const progressPct = Math.min(Math.round((sessionsThisWeek / weeklyGoal) * 100), 100);

  const latestSession = savedSessions[0];
  const latestMoodObj = latestSession
    ? MOOD_OPTIONS.find((m) => m.type === latestSession.moodBefore)
    : null;

  if (isEmpty) {
    return (
      <div className="flex flex-col flex-1 w-full px-5 pb-20 animate-fade-in" id="inicio-tab-container">
        <div className="text-left mt-4 mb-5" id="welcome-header">
          <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white">
            {greeting}, <span className="text-white">{userName}</span>!
          </h2>
        </div>

        {/* Visual-first empty: path + week journey (no KPI zeros, minimal copy) */}
        <div
          className="mb-5 bg-brand-surface border border-brand-surface-light rounded-2xl overflow-hidden"
          id="inicio-empty-hero"
        >
          <div className="relative px-5 pt-6 pb-2" aria-hidden="true">
            <div className="relative w-full max-w-[220px] mx-auto flex items-center justify-center">
              <img
                src="/illustrations/my-current-location.svg"
                alt=""
                className="w-full h-auto max-h-[160px] object-contain select-none pointer-events-none"
                draggable={false}
              />
            </div>
          </div>

          <div className="px-5 pb-5 text-center">
            <h3 className="text-lg font-extrabold text-white tracking-tight">
              Tu semana empieza acá
            </h3>
            <p className="text-xs text-zinc-400 font-medium leading-relaxed mt-2 max-w-[28ch] mx-auto">
              Elegí cómo te sentís y entrená con Alyo: tu avance se ve acá.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToWorkout}
          className="mb-5 w-full py-3.5 brand-gradient text-brand-text-onaccent text-sm font-extrabold rounded-full transition-all flex items-center justify-center cursor-pointer active:scale-[0.98]"
        >
          Arrancar primer entrenamiento
        </button>

        <div className="bg-brand-primary/5 border border-brand-primary/10 p-3.5 rounded-2xl flex gap-3 items-center">
          <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl flex-shrink-0">
            <Award size={16} />
          </div>
          <p className="text-xs text-zinc-400 font-medium leading-relaxed text-left">
            {tip}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 w-full px-5 pb-20 animate-fade-in" id="inicio-tab-container">
      
      {/* Welcome Header */}
      <div className="text-left mt-4 mb-6" id="welcome-header">
        <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white">
          {greeting}, <span className="text-white">{userName}</span>!
        </h2>
      </div>

      {/* Accumulated Resumen Card (Replacing Weekly Goal Progress) */}
      <div className="mb-6" id="weekly-resumen-stats">
        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-3 text-left">
          {sessionsThisWeek > 0 ? 'Tu semana viene impecable' : 'Tu semana'}
        </span>
        <div className="grid grid-cols-3 gap-3">
          
          {/* Stat 1: Sesiones */}
          <div className="bg-brand-surface border border-brand-surface-light p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm">
            <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl mb-2">
              <Footprints size={18} />
            </div>
            <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block mb-0.5">Sesiones</span>
            <span className="text-2xl font-black text-white block tabular-nums">{Math.round(animatedWorkouts)}</span>
          </div>

          {/* Stat 2: Distancia */}
          <div className="bg-brand-surface border border-brand-surface-light p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm">
            <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl mb-2">
              <TrendingUp size={18} />
            </div>
            <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block mb-0.5">Distancia</span>
            <span className="text-2xl font-black text-white block tabular-nums">
              {animatedDistance.toFixed(1)} <span className="text-xs font-semibold text-zinc-500">km</span>
            </span>
          </div>

          {/* Stat 3: Tiempo Total */}
          <div className="bg-brand-surface border border-brand-surface-light p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm">
            <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl mb-2">
              <Clock size={18} />
            </div>
            <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block mb-0.5">Tiempo</span>
            <span className="text-2xl font-black text-white block tabular-nums">{formatTotalTime(animatedSeconds)}</span>
          </div>

        </div>

        {/* Meta semanal from onboarding prefs */}
        <div className="mt-3 p-3.5 rounded-2xl bg-brand-surface border border-brand-surface-light">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-zinc-400">
              Meta semanal · {activityLabel}
            </span>
            <span className="text-[11px] font-extrabold text-brand-primary tabular-nums">
              {sessionsThisWeek}/{weeklyGoal} sesiones
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#262A44] overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-primary transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Latest Workout Section */}
      <div className="mb-6">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">Tu último entrenamiento</h3>
        
        {latestSession && (
          <div className="bg-brand-surface border border-brand-surface-light p-4 rounded-2xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary flex items-center justify-center">
                  {latestMoodObj ? (
                    (() => {
                      const IconComp = MoodIconMap[latestMoodObj.iconName] || Activity;
                      return <IconComp size={18} />;
                    })()
                  ) : (
                    <Activity size={18} />
                  )}
                </div>
                <div>
                  <span className="text-xs font-extrabold text-white block">
                    Modo {latestMoodObj?.label || 'Especial'}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-medium">
                    <Calendar size={10} />
                    <span>{latestSession.date}</span>
                  </div>
                </div>
              </div>
              <div className="bg-brand-primary/10 border border-brand-primary/10 px-2 py-0.5 rounded-md">
                <span className="text-[10px] font-extrabold text-brand-primary uppercase">Completado</span>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-zinc-800/50 text-center">
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Tiempo</span>
                <span className="text-xs font-extrabold text-white tabular-nums">
                  {(() => {
                    const mins = Math.floor(latestSession.durationSeconds / 60);
                    const secs = Math.round(latestSession.durationSeconds % 60);
                    return `${mins}m ${secs}s`;
                  })()}
                </span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Distancia</span>
                <span className="text-xs font-extrabold text-white tabular-nums">
                  {latestSession.distanceKm.toFixed(2)} km
                </span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Ritmo</span>
                <span className="text-xs font-extrabold text-white tabular-nums">
                  {latestSession.averagePaceMinKm} /km
                </span>
              </div>
            </div>

            {/* Coach comment */}
            <div className="p-3 bg-brand-primary/10 rounded-xl border border-brand-primary/20">
              <p className="text-xs text-brand-text-main italic leading-relaxed">
                "{latestSession.coachSummary}"
              </p>
            </div>

            {/* View History Button */}
            <button
              onClick={onNavigateToHistory}
              className="mt-1 w-full py-2.5 bg-transparent hover:bg-brand-primary/10 border-2 border-brand-primary/60 text-brand-primary text-xs font-extrabold rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              Ver historial de entrenamientos
            </button>
          </div>
        )}
      </div>

      {/* Daily Coach Tip */}
      <div className="bg-brand-primary/5 border border-brand-primary/10 p-4 rounded-2xl flex gap-3 items-start">
        <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl flex-shrink-0">
          <Award size={16} />
        </div>
        <div>
          <span className="text-xs font-extrabold text-white block mb-0.5">Consejo de Alyo</span>
          <p className="text-xs text-zinc-400 font-medium leading-relaxed">
            {tip}
          </p>
        </div>
      </div>

    </div>
  );
}
