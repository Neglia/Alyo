import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WorkoutSession, MoodType, UserPreferences, ActivityType, WeeklyGoal, PlannedDurationMin, IntensityLevel, CoachStyle } from '../types';
import { MOOD_OPTIONS } from '../data/coachData';
import { filterSessionsByPeriod, HistoryPeriod } from '../data/sessionStats';
import SafetyNotice from './SafetyNotice';
import LocationPrivacyNotice from './LocationPrivacyNotice';
import { compressAvatarDataUrl } from '../lib/safeStorage';
import { User, Settings, History, Check, Trash2, Footprints, Activity, Zap, Smile, BatteryLow, Sparkles, ShieldAlert, Calendar, X, TrendingUp, Clock, Camera, Pencil, ChevronRight } from 'lucide-react';

const MoodIconMap: Record<string, React.ComponentType<any>> = {
  Zap,
  Smile,
  BatteryLow,
  Activity,
  Sparkles,
  ShieldAlert,
};

const HISTORY_FILTERS: { id: HistoryPeriod; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'week', label: 'Esta semana' },
  { id: 'month', label: 'Este mes' },
];

interface MasTabProps {
  userName: string;
  setUserName: (name: string) => void;
  userAvatar: string;
  setUserAvatar: (avatar: string) => void;
  voiceEnabled: boolean;
  setVoiceEnabled: (enabled: boolean) => void;
  alertsEnabled: boolean;
  setAlertsEnabled: (enabled: boolean) => void;
  performanceMode: boolean;
  setPerformanceMode: (enabled: boolean) => void;
  coachInterval: number;
  setCoachInterval: (interval: number) => void;
  prefs: UserPreferences;
  updatePrefs: (partial: Partial<UserPreferences>) => void;
  savedSessions: WorkoutSession[];
  onDeleteSession: (id: string) => void;
  onClearHistory: () => void;
  subTab: 'menu' | 'perfil' | 'plan' | 'config' | 'historial';
  setSubTab: (tab: 'menu' | 'perfil' | 'plan' | 'config' | 'historial') => void;
  onClose: () => void;
  onLogout: () => void;
}

export default function MasTab({
  userName,
  setUserName,
  userAvatar,
  setUserAvatar,
  voiceEnabled,
  setVoiceEnabled,
  alertsEnabled,
  setAlertsEnabled,
  performanceMode,
  setPerformanceMode,
  coachInterval,
  setCoachInterval,
  prefs,
  updatePrefs,
  savedSessions,
  onDeleteSession,
  onClearHistory,
  subTab,
  setSubTab,
  onClose,
  onLogout,
}: MasTabProps) {
  const [tempProfileName, setTempProfileName] = useState(userName);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [historyPeriod, setHistoryPeriod] = useState<HistoryPeriod>('all');
  const filteredSessions = filterSessionsByPeriod(savedSessions, historyPeriod);

  useEffect(() => {
    setTempProfileName(userName);
  }, [userName]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result !== 'string') return;
        void compressAvatarDataUrl(reader.result).then((compressed) => {
          if (compressed) setUserAvatar(compressed);
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    const trimmed = tempProfileName.trim();
    if (trimmed) {
      setUserName(trimmed);
      setSaveSuccess(true);
    }
  };

  return (
    <div className="flex flex-col flex-1 w-full px-5 pb-20 animate-fade-in" id="mas-tab-container">
      
      {/* Tab Header */}
      {subTab === 'menu' && (
        <div className="flex items-center justify-between mt-4 mb-5 min-h-[36px]">
          <div />
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/60 rounded-full transition-colors cursor-pointer"
            title="Cerrar"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* SUBTAB: MENU */}
      {subTab === 'menu' && (
        <div className="flex flex-col gap-5 animate-fade-in-up">
          {/* User Card */}
          <div className="bg-brand-surface border border-brand-surface-light p-5 rounded-2xl flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 shadow-md border border-brand-surface-light bg-brand-primary/15 flex items-center justify-center">
                {userAvatar ? (
                  <img
                    alt="Avatar"
                    className="w-full h-full object-cover scale-[1.3]"
                    src={userAvatar}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-brand-primary text-lg font-black font-sans select-none">
                    {userName ? userName.charAt(0).toUpperCase() : 'A'}
                  </span>
                )}
              </div>
              <label 
                htmlFor="user-avatar-upload-menu" 
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-brand-primary text-brand-text-onaccent flex items-center justify-center cursor-pointer shadow-md hover:scale-110 active:scale-95 transition-all border border-brand-surface"
                title="Cambiar foto de perfil"
              >
                <Camera size={11} className="stroke-[2.5px]" />
              </label>
              <input
                type="file"
                id="user-avatar-upload-menu"
                className="hidden"
                accept="image/*"
                onChange={handleAvatarChange}
              />
            </div>
            <div>
              <h4 className="text-base font-extrabold text-white">{userName}</h4>
              <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider mt-0.5">Tu perfil en Alyo</p>
            </div>
          </div>

          {/* Options List */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setSubTab('perfil');
                setTempProfileName(userName);
                setSaveSuccess(false);
              }}
              className="w-full p-4 rounded-2xl bg-brand-surface/60 border border-brand-surface-light hover:border-brand-primary/20 hover:bg-brand-surface/40 transition-all flex items-center justify-between group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  <User size={18} />
                </div>
                <div>
                  <span className="text-sm font-bold text-white block">Mi Perfil</span>
                  <span className="text-xs text-zinc-500 block font-medium mt-0.5">Editar nombre y estadísticas</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-600 group-hover:text-brand-primary transition-colors" />
            </button>

            <button
              onClick={() => setSubTab('plan')}
              className="w-full p-4 rounded-2xl bg-brand-surface/60 border border-brand-surface-light hover:border-brand-primary/20 hover:bg-brand-surface/40 transition-all flex items-center justify-between group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  <Footprints size={18} />
                </div>
                <div>
                  <span className="text-sm font-bold text-white block">Mi plan</span>
                  <span className="text-xs text-zinc-500 block font-medium mt-0.5">Meta, tono y ritmo de Alyo</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-600 group-hover:text-brand-primary transition-colors" />
            </button>

            <button
              onClick={() => setSubTab('historial')}
              className="w-full p-4 rounded-2xl bg-brand-surface/60 border border-brand-surface-light hover:border-brand-primary/20 hover:bg-brand-surface/40 transition-all flex items-center justify-between group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  <History size={18} />
                </div>
                <div>
                  <span className="text-sm font-bold text-white block">Historial</span>
                  <span className="text-xs text-zinc-500 block font-medium mt-0.5">{savedSessions.length} carreras guardadas</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-600 group-hover:text-brand-primary transition-colors" />
            </button>

            <button
              onClick={() => setSubTab('config')}
              className="w-full p-4 rounded-2xl bg-brand-surface/60 border border-brand-surface-light hover:border-brand-primary/20 hover:bg-brand-surface/40 transition-all flex items-center justify-between group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  <Settings size={18} />
                </div>
                <div>
                  <span className="text-sm font-bold text-white block">Ajustes</span>
                  <span className="text-xs text-zinc-500 block font-medium mt-0.5">App, demo y privacidad</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-600 group-hover:text-brand-primary transition-colors" />
            </button>
          </div>
        </div>
      )}

      {/* SUBTAB: PERFIL */}
      {subTab === 'perfil' && (
        <div className="flex flex-col gap-5 animate-fade-in-up mt-6">
          <div>
            <h4 className="text-lg font-extrabold text-white mb-1">Mi Perfil</h4>
            <p className="text-xs text-zinc-400 font-medium">Personalizá tu apodo e identidad dentro de Alyo.</p>
          </div>

          <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-5">
            {/* Interactive Photo Selection */}
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="relative">
                <div className="w-20 h-20 rounded-full overflow-hidden shadow-lg border-2 border-brand-primary/40 bg-brand-primary/15 flex items-center justify-center">
                  {userAvatar ? (
                    <img
                      alt="Avatar"
                      className="w-full h-full object-cover scale-[1.3]"
                      src={userAvatar}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-brand-primary text-2xl font-black font-sans select-none">
                      {userName ? userName.charAt(0).toUpperCase() : 'A'}
                    </span>
                  )}
                </div>
                <label 
                  htmlFor="user-avatar-upload-perfil" 
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-brand-primary text-brand-text-onaccent flex items-center justify-center cursor-pointer shadow-md hover:scale-110 active:scale-95 transition-all border border-brand-surface"
                  title="Subir nueva foto"
                >
                  <Pencil size={12} className="stroke-[2.5px]" />
                </label>
                <input
                  type="file"
                  id="user-avatar-upload-perfil"
                  className="hidden"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
              </div>
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Foto de Perfil</span>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[10px] text-brand-text-muted font-bold uppercase tracking-widest block">Tu nombre</label>
              <div className="flex flex-col gap-2.5">
                <input
                  type="text"
                  value={tempProfileName}
                  onChange={(e) => {
                    setTempProfileName(e.target.value);
                    setSaveSuccess(false);
                  }}
                  className="w-full min-w-0 bg-brand-screen/60 border border-brand-surface-light/80 text-brand-text-main text-sm font-bold px-4 py-2.5 rounded-full focus:outline-none focus:border-brand-primary focus:bg-brand-screen/90 transition-all"
                  placeholder="Escribí tu nombre"
                  maxLength={20}
                />
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-text-onaccent text-xs font-extrabold rounded-full transition-all cursor-pointer shadow-sm shadow-brand-primary/10 flex items-center justify-center active:scale-[0.98]"
                >
                  Guardar
                </button>
              </div>
              {saveSuccess && (
                <div className="py-1 flex items-start gap-2 animate-pulse-subtle mt-1">
                  <Check size={14} strokeWidth={2.5} className="text-brand-primary flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300 font-medium text-left leading-relaxed">
                    ¡Nombre actualizado!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Cumulative Stats Grid */}
          <div className="flex flex-col gap-3">
            <h5 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Estadísticas acumuladas</h5>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-brand-surface/50 p-3 rounded-2xl border border-brand-surface-light flex flex-col items-center justify-center text-center shadow-sm">
                <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl mb-2">
                  <Footprints size={18} />
                </div>
                <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block mb-0.5">Sesiones</span>
                <span className="text-xl font-black text-white">{savedSessions.length}</span>
              </div>
              <div className="bg-brand-surface/50 p-3 rounded-2xl border border-brand-surface-light flex flex-col items-center justify-center text-center shadow-sm">
                <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl mb-2">
                  <TrendingUp size={18} />
                </div>
                <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block mb-0.5">Distancia</span>
                <span className="text-xl font-black text-white">
                  {savedSessions.reduce((acc, s) => acc + s.distanceKm, 0).toFixed(1)} <span className="text-[10px] font-semibold text-zinc-500">km</span>
                </span>
              </div>
              <div className="bg-brand-surface/50 p-3 rounded-2xl border border-brand-surface-light flex flex-col items-center justify-center text-center shadow-sm">
                <div className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl mb-2">
                  <Clock size={18} />
                </div>
                <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider block mb-0.5">Tiempo</span>
                <span className="text-xl font-black text-white">
                  {(() => {
                    const secs = savedSessions.reduce((acc, s) => acc + s.durationSeconds, 0);
                    const hrs = Math.floor(secs / 3600);
                    const mins = Math.floor((secs % 3600) / 60);
                    if (hrs > 0) return `${hrs}h ${mins}m`;
                    return `${mins}m`;
                  })()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: MI PLAN */}
      {subTab === 'plan' && (
        <div className="flex flex-col gap-5 animate-fade-in-up mt-6">
          <div>
            <h4 className="text-lg font-extrabold text-white mb-1">Mi plan</h4>
            <p className="text-xs text-zinc-400 font-medium">Cómo entrenás y cómo te acompaña Alyo.</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-3">
              <div>
                <span className="text-sm font-bold text-white block">Actividad</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  ¿Preferís correr o caminar?
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { value: 'caminar' as ActivityType, label: 'Caminar' },
                  { value: 'correr' as ActivityType, label: 'Correr' },
                ]).map((opt) => {
                  const isSel = prefs.activityType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updatePrefs({ activityType: opt.value })}
                      className={`py-2 px-3 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                          : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-3">
              <div>
                <span className="text-sm font-bold text-white block">Meta semanal</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Sesiones que querés completar por semana.
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {([2, 3, 4, 5] as WeeklyGoal[]).map((n) => {
                  const isSel = prefs.weeklyGoal === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => updatePrefs({ weeklyGoal: n })}
                      className={`py-2 px-3 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                          : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-3">
              <div>
                <span className="text-sm font-bold text-white block">Duración objetivo</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Minutos planeados por sesión.
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([15, 20, 30, 45] as PlannedDurationMin[]).map((n) => {
                  const isSel = prefs.plannedDurationMin === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => updatePrefs({ plannedDurationMin: n })}
                      className={`py-2 px-3 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                          : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                      }`}
                    >
                      {n} min
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-3">
              <div>
                <span className="text-sm font-bold text-white block">Intensidad</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Cómo Alyo interpreta tu ritmo.
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { value: 'suave' as IntensityLevel, label: 'Suave' },
                  { value: 'moderada' as IntensityLevel, label: 'Moderada' },
                  { value: 'intensa' as IntensityLevel, label: 'Intensa' },
                ]).map((opt) => {
                  const isSel = prefs.intensity === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updatePrefs({ intensity: opt.value })}
                      className={`py-2 px-2 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                          : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-3">
              <div>
                <span className="text-sm font-bold text-white block">Estilo del coach</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Tono de los mensajes de Alyo.
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {([
                  { value: 'suave' as CoachStyle, label: 'Suave' },
                  { value: 'equilibrado' as CoachStyle, label: 'Equilibrado' },
                  { value: 'directo' as CoachStyle, label: 'Directo' },
                ]).map((opt) => {
                  const isSel = prefs.coachStyle === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updatePrefs({ coachStyle: opt.value })}
                      className={`py-2 px-3 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                          : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex items-center justify-between">
              <div className="flex-1 pr-4">
                <span className="text-sm font-bold text-white block">Instrucciones por voz</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Activá para recibir aliento por voz y escrito. Desactivá para ver solo el texto en pantalla.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`w-12 h-6.5 rounded-full p-0.5 border transition-all duration-300 flex items-center cursor-pointer ${
                  voiceEnabled
                    ? 'bg-brand-primary/10 border-brand-primary'
                    : 'bg-brand-bg/40 border-brand-surface-light'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                    voiceEnabled ? 'translate-x-5.5 bg-brand-primary' : 'translate-x-0 bg-zinc-500'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-3">
              <div>
                <span className="text-sm font-bold text-white block">Frecuencia de aliento</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  ¿Cada cuánto querés escuchar o leer los mensajes de Alyo?
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {[
                  { label: 'Cada 5 min', value: 300 },
                  { label: 'Cada 6 min', value: 360 },
                  { label: 'Cada 8 min', value: 480 },
                ].map((opt) => {
                  const isSel = coachInterval === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCoachInterval(opt.value)}
                      className={`py-2 px-3 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                          : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: AJUSTES */}
      {subTab === 'config' && (
        <div className="flex flex-col gap-5 animate-fade-in-up mt-6">
          <div>
            <h4 className="text-lg font-extrabold text-white mb-1">Ajustes</h4>
            <p className="text-xs text-zinc-400 font-medium">App, demo y avisos de confianza.</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex items-center justify-between">
              <div className="flex-1 pr-4">
                <span className="text-sm font-bold text-white block">Avisos motivacionales</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Mensajes emergentes adaptados a tu estado de ánimo (en la app, no push del sistema).
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAlertsEnabled(!alertsEnabled)}
                className={`w-12 h-6.5 rounded-full p-0.5 border transition-all duration-300 flex items-center cursor-pointer ${
                  alertsEnabled
                    ? 'bg-brand-primary/10 border-brand-primary'
                    : 'bg-brand-bg/40 border-brand-surface-light'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                    alertsEnabled ? 'translate-x-5.5 bg-brand-primary' : 'translate-x-0 bg-zinc-500'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex items-center justify-between">
              <div className="flex-1 pr-4">
                <span className="text-sm font-bold text-white block">Forzar métricas demo</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Ignora el GPS y simula distancia/ritmo. Útil para demos en clase o sin salir a correr.
                </span>
              </div>
              <button
                type="button"
                onClick={() => updatePrefs({ forceDemoMetrics: !prefs.forceDemoMetrics })}
                className={`w-12 h-6.5 rounded-full p-0.5 border transition-all duration-300 flex items-center cursor-pointer ${
                  prefs.forceDemoMetrics
                    ? 'bg-brand-primary/10 border-brand-primary'
                    : 'bg-brand-bg/40 border-brand-surface-light'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                    prefs.forceDemoMetrics ? 'translate-x-5.5 bg-brand-primary' : 'translate-x-0 bg-zinc-500'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex items-center justify-between">
              <div className="flex-1 pr-4">
                <span className="text-sm font-bold text-white block">Modo alto rendimiento</span>
                <span className="text-[10px] text-zinc-500 block font-medium mt-1 leading-relaxed">
                  Reducir efectos visuales para cuidar la batería del celular.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPerformanceMode(!performanceMode)}
                className={`w-12 h-6.5 rounded-full p-0.5 border transition-all duration-300 flex items-center cursor-pointer ${
                  performanceMode
                    ? 'bg-brand-primary/10 border-brand-primary'
                    : 'bg-brand-bg/40 border-brand-surface-light'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                    performanceMode ? 'translate-x-5.5 bg-brand-primary' : 'translate-x-0 bg-zinc-500'
                  }`}
                />
              </button>
            </div>

            <div>
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2 px-0.5">
                Seguridad
              </span>
              <SafetyNotice />
            </div>

            <div>
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2 px-0.5">
                Ubicación
              </span>
              <LocationPrivacyNotice />
            </div>

            <div>
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-2 px-0.5">
                Cuenta
              </span>
              <div className="p-4 rounded-2xl bg-brand-surface border border-brand-surface-light flex flex-col gap-3">
                <p className="text-[11px] text-zinc-500 font-medium leading-relaxed">
                  Por ahora tus datos viven en este dispositivo. Cerrar sesión no borra tu historial
                  local; solo te pide ingresar de nuevo.
                </p>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-3 rounded-full border border-brand-surface-light hover:border-brand-primary/40 text-xs font-extrabold text-white transition-all cursor-pointer active:scale-[0.98]"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: HISTORIAL */}
      {subTab === 'historial' && (
        <div className="flex flex-col gap-4 animate-fade-in-up flex-1 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-extrabold text-white">Mi Historial</h4>
              <p className="text-xs text-zinc-400 font-medium">Tus sesiones guardadas en Alyo</p>
            </div>
            {savedSessions.length > 0 && (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="text-xs text-brand-text-muted hover:text-brand-primary hover:bg-brand-primary/10 hover:border-brand-primary/30 transition-all flex items-center gap-1 font-bold bg-brand-bg/40 py-1.5 px-4 rounded-full border border-brand-surface-light cursor-pointer"
              >
                <Trash2 size={12} />
                Vaciar
              </button>
            )}
          </div>

          {savedSessions.length > 0 && (
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filtrar historial"
            >
              {HISTORY_FILTERS.map((f) => {
                const selected = historyPeriod === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setHistoryPeriod(f.id)}
                    className={`py-1.5 px-3.5 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-extrabold'
                        : 'bg-brand-bg/40 border-brand-surface-light text-brand-text-muted hover:border-brand-primary/40 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          )}

          {savedSessions.length === 0 ? (
            <div className="py-12 text-center bg-brand-surface/30 rounded-2xl border border-brand-surface-light border-dashed">
              <Footprints size={28} className="text-zinc-600 mb-2 mx-auto" />
              <p className="text-sm text-zinc-400 font-semibold mb-1">No hay entrenamientos guardados</p>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto px-4 leading-relaxed">
                Completá y guardá tu sesión para empezar a registrar tu evolución emocional.
              </p>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="py-10 text-center bg-brand-surface/30 rounded-2xl border border-brand-surface-light border-dashed">
              <Calendar size={24} className="text-zinc-600 mb-2 mx-auto" />
              <p className="text-sm text-zinc-400 font-semibold mb-1">Nada en este período</p>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto px-4 leading-relaxed">
                Probá otro filtro o mirá “Todas” para ver tu historial completo.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredSessions.map((session) => {
                const sessionMood = MOOD_OPTIONS.find((m) => m.type === session.moodBefore) || MOOD_OPTIONS[0];
                return (
                  <div
                    key={session.id}
                    className="p-4 rounded-xl bg-brand-surface/50 border border-brand-surface-light hover:border-zinc-700/80 transition-all flex flex-col gap-2.5 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 text-brand-primary flex items-center justify-center flex-shrink-0">
                          {(() => {
                            const IconComp = MoodIconMap[sessionMood.iconName] || Activity;
                            return <IconComp size={16} />;
                          })()}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Entrenamiento {sessionMood.label}
                          </span>
                          <span className="text-[10px] text-zinc-500 block font-medium">
                            {session.date}
                          </span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => setSessionToDelete(session.id)}
                        className="text-[10px] font-bold text-brand-text-muted hover:text-brand-primary hover:bg-brand-primary/10 hover:border-brand-primary/30 bg-brand-bg/40 border border-brand-surface-light px-3 py-1 rounded-full transition-all cursor-pointer"
                      >
                        Borrar
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2 border-y border-brand-surface-light/40 text-center">
                      <div>
                        <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Tiempo</span>
                        <span className="text-xs font-bold text-white tabular-nums">
                          {(() => {
                            const mins = Math.floor(session.durationSeconds / 60);
                            const secs = Math.round(session.durationSeconds % 60);
                            return `${mins}m ${secs}s`;
                          })()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Distancia</span>
                        <span className="text-xs font-bold text-white tabular-nums">
                          {session.distanceKm.toFixed(2)} km
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Ritmo</span>
                        <span className="text-xs font-bold text-white tabular-nums">
                          {session.averagePaceMinKm} /km
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-400 italic leading-relaxed pt-0.5">
                      "{session.coachSummary}"
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modals */}
      <AnimatePresence>
        {sessionToDelete && (() => {
          const sessionToConfirm = savedSessions.find(s => s.id === sessionToDelete);
          if (!sessionToConfirm) return null;
          const confirmMood = MOOD_OPTIONS.find(m => m.type === sessionToConfirm.moodBefore) || MOOD_OPTIONS[0];
          
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSessionToDelete(null)}
                className="absolute inset-0 bg-brand-bg/90 backdrop-blur-sm"
              />
              
              {/* Modal Body */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
                className="relative w-full max-w-sm bg-brand-surface border border-brand-surface-light rounded-3xl p-6 shadow-2xl z-10 text-center flex flex-col gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary flex items-center justify-center mx-auto mb-1">
                  <Trash2 size={22} />
                </div>
                
                <div>
                  <h4 className="text-lg font-extrabold text-white">¿Borrar entrenamiento?</h4>
                  <p className="text-xs text-zinc-400 mt-1 font-medium leading-relaxed">
                    Esta acción eliminará de forma permanente el entrenamiento registrado el <span className="text-white font-bold">{sessionToConfirm.date}</span>.
                  </p>
                </div>

                {/* Quick Summary of Session */}
                <div className="bg-brand-bg/50 border border-brand-surface-light/60 rounded-2xl p-3 flex flex-col gap-1.5 text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-md bg-brand-primary/10 text-brand-primary flex items-center justify-center text-[10px]">
                      {(() => {
                        const IconComp = MoodIconMap[confirmMood.iconName] || Activity;
                        return <IconComp size={12} />;
                      })()}
                    </div>
                    <span className="text-xs font-bold text-white">Modo {confirmMood.label}</span>
                  </div>
                  <div className="grid grid-cols-3 text-center text-[11px] font-bold text-zinc-300">
                    <div>
                      <span className="text-[8px] text-zinc-500 block uppercase font-bold">Distancia</span>
                      {sessionToConfirm.distanceKm.toFixed(2)} km
                    </div>
                    <div>
                      <span className="text-[8px] text-zinc-500 block uppercase font-bold">Tiempo</span>
                      {Math.floor(sessionToConfirm.durationSeconds / 60)}m {Math.round(sessionToConfirm.durationSeconds % 60)}s
                    </div>
                    <div>
                      <span className="text-[8px] text-zinc-500 block uppercase font-bold">Ritmo</span>
                      {sessionToConfirm.averagePaceMinKm} /km
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    onClick={() => setSessionToDelete(null)}
                    className="flex-1 py-3 px-4 rounded-full border border-brand-surface-light/80 text-zinc-300 hover:text-white hover:bg-brand-surface-light/40 font-bold text-xs transition-all cursor-pointer active:scale-95"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      onDeleteSession(sessionToDelete);
                      setSessionToDelete(null);
                    }}
                    className="flex-1 py-3 px-4 rounded-full bg-brand-primary text-brand-text-onaccent font-black text-xs transition-all cursor-pointer active:scale-95 shadow-lg shadow-brand-primary/10"
                  >
                    Sí, borrar
                  </button>
                </div>
              </motion.div>
            </div>
          );
        })()}

        {/* Clear All Confirm Modal */}
        {showClearConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowClearConfirm(false)}
              className="absolute inset-0 bg-brand-bg/90 backdrop-blur-sm"
            />
            
            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
              className="relative w-full max-w-sm bg-brand-surface border border-brand-surface-light rounded-3xl p-6 shadow-2xl z-10 text-center flex flex-col gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary flex items-center justify-center mx-auto mb-1">
                <ShieldAlert size={22} className="animate-bounce-subtle" />
              </div>
              
              <div>
                <h4 className="text-lg font-extrabold text-white">¿Vaciar todo el historial?</h4>
                <p className="text-xs text-zinc-400 mt-1 font-medium leading-relaxed">
                  Esta acción eliminará de forma permanente <span className="text-white font-bold">{savedSessions.length}</span> entrenamientos. No podrás recuperar esta información.
                </p>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-3 px-4 rounded-full border border-brand-surface-light/80 text-zinc-300 hover:text-white hover:bg-brand-surface-light/40 font-bold text-xs transition-all cursor-pointer active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    onClearHistory();
                    setShowClearConfirm(false);
                  }}
                  className="flex-1 py-3 px-4 rounded-full bg-brand-primary text-brand-text-onaccent font-black text-xs transition-all cursor-pointer active:scale-95 shadow-lg shadow-brand-primary/10"
                >
                  Sí, vaciar todo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
