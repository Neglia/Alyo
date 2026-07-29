import React, { useEffect, useRef, useState } from 'react';
import { MoodType, WorkoutSession, UserPreferences } from '../types';
import { MOOD_OPTIONS, generateCoachSummary } from '../data/coachData';
import { Award, Calendar, Clock, TrendingUp, RefreshCw, Trash2, Check, ChevronRight, Share2, Zap, Smile, BatteryLow, Activity, Sparkles, ShieldAlert, Dumbbell, ThumbsUp, ThumbsDown } from 'lucide-react';
import happy2019Svg from '../assets/happy-2019.svg?raw';

const MoodIconMap: Record<string, React.ComponentType<any>> = {
  Zap,
  Smile,
  BatteryLow,
  Activity,
  Sparkles,
  ShieldAlert,
};

interface WorkoutSummaryProps {
  userName: string;
  moodBefore: MoodType;
  stats: {
    durationSeconds: number;
    distanceKm: number;
    averagePaceMinKm: string;
  };
  onSave: (session: WorkoutSession) => void;
  savedSessions: WorkoutSession[];
  onClearHistory: () => void;
  prefs: UserPreferences;
  performanceMode?: boolean;
  onClose?: () => void;
}

export default function WorkoutSummary({
  userName,
  moodBefore,
  stats,
  onSave,
  savedSessions,
  onClearHistory,
  prefs,
  performanceMode = false,
  onClose,
}: WorkoutSummaryProps) {
  const [hasSaved, setHasSaved] = useState(false);
  const [ratedAlyo, setRatedAlyo] = useState<'excelente' | 'mejorable' | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const activeMoodObj = MOOD_OPTIONS.find((m) => m.type === moodBefore) || MOOD_OPTIONS[0];
  const durationMins = stats.durationSeconds / 60;
  
  // Format total seconds as MM:SS
  const formatMinsSecs = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = Math.round(totalSecs % 60);
    return `${mins}m ${secs}s`;
  };

  // Generate personalized Rioplatense coach summary using user prefs
  const summaryMessage = generateCoachSummary(
    moodBefore,
    durationMins,
    stats.distanceKm,
    {
      weeklyGoal: prefs.weeklyGoal,
      plannedDurationMin: prefs.plannedDurationMin,
      activityType: prefs.activityType,
      intensity: prefs.intensity,
      coachStyle: prefs.coachStyle,
    },
    stats.averagePaceMinKm
  );

  // Canvas-based Confetti Animation (skipped in performance mode)
  useEffect(() => {
    if (performanceMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas to container
    canvas.width = canvas.parentElement?.clientWidth || 390;
    canvas.height = 300;

    const colors = ['#FFFFFF', '#7C8CFF', '#8B5CF6', '#3B82F6', '#5B9BD5', '#ECEDF7'];
    const particlesCount = 80;
    const particles: Array<{
      x: number;
      y: number;
      size: number;
      color: string;
      speedX: number;
      speedY: number;
      rotation: number;
      rotationSpeed: number;
    }> = [];

    // Create particles from bottom corners upwards
    for (let i = 0; i < particlesCount; i++) {
      const fromLeft = Math.random() > 0.5;
      particles.push({
        x: fromLeft ? 20 : canvas.width - 20,
        y: canvas.height,
        size: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: (fromLeft ? 1 : -1) * (Math.random() * 6 + 3),
        speedY: -(Math.random() * 12 + 6),
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 8 - 4,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      let alive = false;
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.speedY += 0.25; // gravity
        p.speedX *= 0.98; // wind resistance
        p.rotation += p.rotationSpeed;

        if (p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          // Draw round confetti
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, 2 * Math.PI);
          ctx.fill();
          ctx.restore();
        }
      });

      if (alive) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [performanceMode]);

  const hasAutoSaved = useRef(false);

  useEffect(() => {
    if (hasAutoSaved.current) return;
    hasAutoSaved.current = true;
    
    const newSession: WorkoutSession = {
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toLocaleDateString('es-AR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      completedAt: new Date().toISOString(),
      moodBefore,
      durationSeconds: stats.durationSeconds,
      distanceKm: stats.distanceKm,
      averagePaceMinKm: stats.averagePaceMinKm,
      coachSummary: summaryMessage,
    };
    
    onSave(newSession);
    setHasSaved(true);
  }, [moodBefore, stats, onSave, summaryMessage]);

  return (
    <div className="flex flex-col flex-1 w-full px-4 pb-16 relative" id="workout-summary-container">
      
      {/* Absolute Celebration Confetti Layer */}
      <div className="absolute top-0 left-0 w-full h-[300px] pointer-events-none z-0 overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      {/* Celebration Header */}
      <div className="text-center mt-2 mb-5 relative z-10 flex flex-col items-center">
        {/* Happy 2019 (unDraw) — inline para animar el check */}
        <div
          className="alyo-summary-illu w-full max-w-[255px] mx-auto mb-0 select-none pointer-events-none [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[190px] [&_svg]:block [&_svg]:overflow-visible"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: happy2019Svg }}
        />
        <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2 -mt-1">
          ¡Muy bien!
        </h2>
        <p className="text-sm text-zinc-400">
          Tremendo esfuerzo el de hoy, {userName}.
        </p>
      </div>

      {/* Main Stat Panel Grid */}
      <div className="flex flex-col gap-3.5 mb-6 relative z-10">
        {/* Stat: Tiempo */}
        <div className="bg-brand-surface p-5 rounded-[16px] flex justify-between items-center border border-brand-surface-light">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Tiempo Total</p>
            <p className="text-xl font-extrabold text-white tabular-nums">{formatMinsSecs(stats.durationSeconds)}</p>
          </div>
          <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl flex items-center justify-center">
            <Clock size={20} />
          </div>
        </div>

        {/* Stat: Distancia */}
        <div className="bg-brand-surface p-5 rounded-[16px] flex justify-between items-center border border-brand-surface-light">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Distancia Recorrida</p>
            <p className="text-xl font-extrabold text-white tabular-nums">{stats.distanceKm.toFixed(2)} km</p>
          </div>
          <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Stat: Ritmo & Ánimo Grid Row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-brand-surface p-4 rounded-[16px] border border-brand-surface-light">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Ritmo Promedio</p>
            <p className="text-base font-bold text-white tabular-nums">{stats.averagePaceMinKm} /km</p>
          </div>
          <div className="bg-brand-surface p-4 rounded-[16px] border border-brand-surface-light flex items-center justify-between">
            <div>
              <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Ánimo Inicial</p>
              <p className="text-sm font-bold text-white">{activeMoodObj.label}</p>
            </div>
            <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl flex items-center justify-center">
              {(() => {
                const IconComp = MoodIconMap[activeMoodObj.iconName] || Activity;
                return <IconComp size={20} />;
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Coach Final Closing Message */}
      <div className="bg-brand-primary/10 rounded-[20px] border border-brand-primary/20 p-5 mb-6 relative z-10 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary flex-shrink-0">
            <Sparkles size={16} className="animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-white">Mensaje de Alyo</p>
            <p className="text-[10px] text-brand-primary font-bold">Tu Coach de voz</p>
          </div>
        </div>
        <p className="text-xs text-brand-text-main italic leading-relaxed pl-1.5 border-l-2 border-brand-primary/40">
          "{summaryMessage}"
        </p>
      </div>

      {/* Puntuación del aliento de Alyo */}
      <div className="p-5 rounded-[16px] bg-brand-surface border border-brand-surface-light mb-6 relative z-10 text-center">
        <h3 className="text-sm font-bold text-zinc-300 mb-3">
          ¿Cómo estuvo el aliento de Alyo?
        </h3>
        
        {ratedAlyo === null ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setRatedAlyo('excelente')}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-full border border-brand-surface-light bg-brand-bg/40 text-brand-text-muted hover:border-brand-primary/40 hover:text-white hover:bg-brand-primary/5 transition-all text-xs font-bold cursor-pointer active:scale-95"
            >
              <ThumbsUp size={14} className="text-current transition-colors" />
              Excelente
            </button>
            <button
              onClick={() => setRatedAlyo('mejorable')}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-full border border-brand-surface-light bg-brand-bg/40 text-brand-text-muted hover:border-brand-primary/40 hover:text-white hover:bg-brand-primary/5 transition-all text-xs font-bold cursor-pointer active:scale-95"
            >
              <ThumbsDown size={14} className="text-current transition-colors" />
              Mejorable
            </button>
          </div>
        ) : (
          <div className="py-1 flex items-start justify-center gap-2 animate-pulse-subtle">
            <Check size={14} strokeWidth={2.5} className="text-brand-primary flex-shrink-0 mt-0.5" />
            <p className="text-xs text-zinc-300 font-medium text-left leading-relaxed">
              {ratedAlyo === 'excelente' 
                ? '¡Buenísimo! Nos alegra que te haya servido el aliento.' 
                : 'Tomamos nota. Vamos a seguir puliendo los mensajes de Alyo.'}
            </p>
          </div>
        )}
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col gap-3 relative z-10 mb-8">
        {onClose && (
          <button
            onClick={onClose}
            className="w-full h-13 rounded-full border border-brand-primary/40 text-brand-primary hover:border-brand-primary hover:bg-brand-primary/10 font-extrabold text-xs transition-all flex items-center justify-center cursor-pointer active:scale-[0.99]"
          >
            Volver al Inicio
          </button>
        )}
        <p className="text-[10px] text-zinc-500 font-bold text-center">
          Sesión guardada automáticamente en tu historial
        </p>
      </div>
    </div>
  );
}
