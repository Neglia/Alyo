import React, { useEffect, useState } from 'react';
import {
  ActivityType,
  CoachStyle,
  IntensityLevel,
  PlannedDurationMin,
  UserPreferences,
  WeeklyGoal,
} from '../types';
import { DEFAULT_PREFERENCES } from '../data/preferences';
import SafetyNotice from './SafetyNotice';
import { Footprints, Zap, Check } from 'lucide-react';

interface OnboardingProps {
  onComplete: (prefs: UserPreferences) => void;
}

const TOTAL_STEPS = 6;

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<UserPreferences>({ ...DEFAULT_PREFERENCES, userName: '' });

  useEffect(() => {
    const el = document.getElementById('app-content-box');
    if (el) el.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [step]);

  const progressPct = ((step + 1) / TOTAL_STEPS) * 100;
  const canContinueName = draft.userName.trim().length >= 2;

  const patch = (partial: Partial<UserPreferences>) => {
    setDraft((prev) => ({ ...prev, ...partial }));
  };

  const goNext = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
    } else {
      const finalPrefs: UserPreferences = {
        ...draft,
        userName: draft.userName.trim(),
      };
      onComplete(finalPrefs);
    }
  };

  const goBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  return (
    <div className="flex flex-col flex-1 w-full px-5 pb-8" id="onboarding-container">
      {/* Progress */}
      <div className="mt-4 mb-6" id="onboarding-progress">
        <div className="flex items-center justify-between mb-2">
          <span className="text-2xl font-extrabold tracking-tight text-brand-primary font-sans">Alyo</span>
          <span className="text-[10px] font-bold text-zinc-500">
            {step + 1} / {TOTAL_STEPS}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#262A44] overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-primary transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col animate-fade-in" key={step}>
        {step === 0 && (
          <>
            <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white mb-2">
              ¿Cómo te gusta que te digamos?
            </h2>
            <p className="text-sm text-zinc-400 font-medium mb-6 leading-relaxed">
              Decinos tu nombre o apodo
            </p>
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2">
              Nombre o apodo
            </label>
            <input
              type="text"
              value={draft.userName}
              onChange={(e) => patch({ userName: e.target.value })}
              placeholder="Ej. Alex"
              maxLength={24}
              className="w-full px-5 py-3.5 bg-brand-screen/60 border border-brand-surface-light/80 rounded-full text-white text-sm font-medium placeholder:text-zinc-600 focus:outline-none focus:border-brand-primary focus:bg-brand-screen transition-all"
              autoFocus
            />
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white mb-2">
              ¿Corrés o caminás?
            </h2>
            <p className="text-sm text-zinc-400 font-medium mb-6 leading-relaxed">
              Alyo adapta el tono a tu actividad principal.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { value: 'caminar' as ActivityType, label: 'Caminar', desc: 'Constancia primero', Icon: Footprints },
                  { value: 'correr' as ActivityType, label: 'Correr', desc: 'Con aliento adaptativo', Icon: Zap },
                ] as const
              ).map((opt) => {
                const selected = draft.activityType === opt.value;
                const Icon = opt.Icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => patch({ activityType: opt.value })}
                    className={`flex flex-col items-center justify-center text-center p-5 min-h-[120px] rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-primary/10 border-brand-primary'
                        : 'bg-brand-surface border-brand-surface-light hover:border-brand-primary/40'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 ${
                        selected ? 'bg-brand-primary/15 text-brand-primary' : 'bg-brand-bg/40 text-zinc-400'
                      }`}
                    >
                      <Icon size={22} className="stroke-[2.5px]" />
                    </div>
                    <span className={`text-sm font-extrabold block ${selected ? 'text-brand-primary' : 'text-white'}`}>
                      {opt.label}
                    </span>
                    <span className="text-[11px] text-zinc-500 font-medium mt-1.5 block leading-snug">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white mb-2">
              Armá tu plan
            </h2>
            <p className="text-sm text-zinc-400 font-medium mb-5 leading-relaxed">
              Meta semanal, duración objetivo e intensidad.
            </p>

            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2">
              Sesiones por semana
            </span>
            <div className="grid grid-cols-4 gap-2 mb-5">
              {([2, 3, 4, 5] as WeeklyGoal[]).map((n) => {
                const selected = draft.weeklyGoal === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => patch({ weeklyGoal: n })}
                    className={`py-2.5 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                        : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2">
              Duración por sesión
            </span>
            <div className="grid grid-cols-2 gap-2 mb-5">
              {([15, 20, 30, 45] as PlannedDurationMin[]).map((n) => {
                const selected = draft.plannedDurationMin === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => patch({ plannedDurationMin: n })}
                    className={`py-2.5 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                        : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                    }`}
                  >
                    {n} min
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2">
              Intensidad
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'suave' as IntensityLevel, label: 'Suave' },
                  { value: 'moderada' as IntensityLevel, label: 'Moderada' },
                  { value: 'intensa' as IntensityLevel, label: 'Intensa' },
                ] as const
              ).map((opt) => {
                const selected = draft.intensity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => patch({ intensity: opt.value })}
                    className={`py-2.5 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                        : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white mb-2">
              Mensajes de Alyo
            </h2>
            <p className="text-sm text-zinc-400 font-medium mb-5 leading-relaxed">
              Cómo preferís recibir el aliento durante el entrenamiento.
            </p>

            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2">
              Formato de mensajes
            </span>
            <div className="grid grid-cols-1 gap-2 mb-5">
              {(
                [
                  {
                    voice: true,
                    label: 'Voz y escritos',
                    desc: 'Alyo te habla y también muestra el texto en pantalla.',
                  },
                  {
                    voice: false,
                    label: 'Solo escritos',
                    desc: 'Solo ves los mensajes en pantalla, sin audio.',
                  },
                ] as const
              ).map((opt) => {
                const selected = draft.voiceEnabled === opt.voice;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => patch({ voiceEnabled: opt.voice })}
                    className={`text-left px-4 py-3 rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-primary/10 border-brand-primary'
                        : 'bg-brand-surface border-brand-surface-light hover:border-brand-primary/40'
                    }`}
                  >
                    <span className={`text-sm font-extrabold block ${selected ? 'text-brand-primary' : 'text-white'}`}>
                      {opt.label}
                    </span>
                    <span className="text-[11px] text-zinc-500 font-medium mt-0.5 block">{opt.desc}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2">
              Estilo del coach
            </span>
            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light mb-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-zinc-500">Más suave</span>
                <span className="text-xs font-extrabold text-brand-primary">
                  {draft.coachStyle === 'suave' ? 'Suave' : draft.coachStyle === 'equilibrado' ? 'Equilibrado' : 'Directo'}
                </span>
                <span className="text-[11px] font-bold text-zinc-500">Más directo</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={draft.coachStyle === 'suave' ? 0 : draft.coachStyle === 'equilibrado' ? 1 : 2}
                onChange={(e) => {
                  const styles: CoachStyle[] = ['suave', 'equilibrado', 'directo'];
                  patch({ coachStyle: styles[Number(e.target.value)] });
                }}
                className="w-full h-1.5 appearance-none rounded-full bg-[#262A44] accent-[#7C8CFF] cursor-pointer"
                aria-label="Estilo del coach"
              />
              <p className="text-[10px] text-zinc-500 font-medium mt-3 leading-relaxed text-center">
                {draft.coachStyle === 'suave'
                  ? 'Sostén, sin empujar marcas.'
                  : draft.coachStyle === 'equilibrado'
                    ? 'Constancia con envión cuando corresponde.'
                    : 'Más firme cuando venís bien.'}
              </p>
            </div>

            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2">
              Frecuencia de aliento
            </span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Cada 5 min', value: 300 },
                { label: 'Cada 6 min', value: 360 },
                { label: 'Cada 8 min', value: 480 },
              ].map((opt) => {
                const selected = draft.coachInterval === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => patch({ coachInterval: opt.value })}
                    className={`py-2 px-3 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                        : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white mb-2">
              ¡Ya sos parte de Alyo!
            </h2>
            <p className="text-sm text-zinc-400 font-medium mb-6 leading-relaxed">
              {draft.userName.trim()
                ? `${draft.userName.trim()}, guardamos tu plan. Podés cambiarlo cuando quieras en Más → Mi plan.`
                : 'Guardamos tu plan. Podés cambiarlo cuando quieras en Más → Mi plan.'}
            </p>
            <div className="bg-brand-surface border border-brand-surface-light rounded-2xl p-4 flex flex-col gap-2.5">
              <SummaryLine label="Actividad" value={draft.activityType === 'correr' ? 'Correr' : 'Caminar'} />
              <SummaryLine label="Meta semanal" value={`${draft.weeklyGoal} sesiones`} />
              <SummaryLine label="Duración" value={`${draft.plannedDurationMin} min`} />
              <SummaryLine label="Intensidad" value={capitalize(draft.intensity)} />
              <SummaryLine label="Estilo Alyo" value={capitalize(draft.coachStyle)} />
              <SummaryLine
                label="Mensajes"
                value={draft.voiceEnabled ? 'Voz y escritos' : 'Solo escritos'}
              />
              <SummaryLine
                label="Aliento"
                value={`Cada ${Math.round(draft.coachInterval / 60)} min`}
              />
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white mb-2">
              {draft.userName.trim()
                ? `Antes de salir, ${draft.userName.trim()}`
                : 'Antes de salir'}
            </h2>
            <p className="text-sm text-zinc-400 font-medium mb-6 leading-relaxed">
              Un aviso corto para cuidarte. Podés volver a leerlo en Más → Ajustes.
            </p>
            <SafetyNotice />
          </>
        )}
      </div>

      {/* Footer actions */}
      <div className="mt-6 flex flex-col gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={goNext}
          disabled={step === 0 && !canContinueName}
          className={`w-full py-3.5 text-xs font-extrabold rounded-full transition-all flex items-center justify-center cursor-pointer active:scale-[0.98] font-sans ${
            step === 0 && !canContinueName
              ? 'bg-brand-surface-light text-zinc-500 cursor-not-allowed'
              : 'bg-brand-primary hover:bg-brand-primary-hover text-brand-text-onaccent shadow-sm shadow-brand-primary/10'
          }`}
        >
          {step === TOTAL_STEPS - 1 ? 'Empezar' : 'Continuar'}
        </button>
        {step > 0 && (
          <button
            type="button"
            onClick={goBack}
            className="w-full py-3 bg-transparent border border-brand-primary/40 text-brand-primary text-xs font-bold rounded-full transition-all cursor-pointer active:scale-[0.98]"
          >
            Volver
          </button>
        )}
      </div>
    </div>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <span className="flex-shrink-0 w-4 h-4 rounded-full bg-brand-primary/15 text-brand-primary flex items-center justify-center">
          <Check size={10} strokeWidth={3} />
        </span>
        <span className="text-[11px] text-zinc-500 font-medium">{label}</span>
      </div>
      <span className="text-xs font-extrabold text-white text-right flex-shrink-0">{value}</span>
    </div>
  );
}
