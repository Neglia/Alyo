import React from 'react';
import { MOOD_OPTIONS } from '../data/coachData';
import { MoodType } from '../types';
import { Activity, Zap, Smile, BatteryLow, Sparkles, ShieldAlert } from 'lucide-react';

const MoodIconMap: Record<string, React.ComponentType<any>> = {
  Zap,
  Smile,
  BatteryLow,
  Activity,
  Sparkles,
  ShieldAlert,
};

interface MoodSelectorProps {
  userName: string;
  setUserName: (name: string) => void;
  selectedMood: MoodType;
  setSelectedMood: (mood: MoodType) => void;
  onStart: () => void;
}

export default function MoodSelector({
  userName,
  selectedMood,
  setSelectedMood,
  onStart,
}: MoodSelectorProps) {
  return (
    <div className="flex flex-col flex-1 w-full justify-between px-4 pb-8" id="mood-selector-container">
      <div>
        <div className="text-left mt-4 mb-6" id="mood-selector-header">
          <h2 className="text-[28px] leading-[36px] font-extrabold tracking-tight text-white">
            ¿{userName}, cómo estás hoy?
          </h2>
        </div>

        <div className="mb-6" id="mood-selector-grid-section">
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-3 text-left">
            Elegí cómo te sentís y arrancamos
          </span>

          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {MOOD_OPTIONS.map((mood) => {
              const isSelected = selectedMood === mood.type;
              const IconComponent = MoodIconMap[mood.iconName] || Activity;
              return (
                <button
                  key={mood.type}
                  id={`mood-card-${mood.type}`}
                  onClick={() => setSelectedMood(mood.type)}
                  className={`relative flex flex-col items-center justify-center p-5 rounded-[16px] border transition-all duration-300 active:scale-95 group ${
                    isSelected
                      ? 'selected-mood-card scale-[1.03] z-10'
                      : 'bg-brand-surface border-brand-surface-light hover:border-brand-primary/30 hover:bg-brand-surface/90'
                  }`}
                  type="button"
                >
                  <div className={`p-3 rounded-xl mb-2 transition-all ${
                    isSelected ? 'bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/30' : 'bg-brand-primary/10 text-brand-text-muted group-hover:text-brand-primary'
                  }`}>
                    <IconComponent size={24} />
                  </div>
                  <span
                    className={`text-sm font-semibold tracking-wide transition-colors ${
                      isSelected ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {mood.label}
                  </span>

                  {isSelected && (
                    <div className="absolute top-3 right-3 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary"></span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          id="btn-empezar-entrenamiento"
          onClick={onStart}
          className="w-full py-4 px-6 brand-gradient text-white text-base font-extrabold hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] transition-all rounded-full flex items-center justify-center gap-2 group cursor-pointer"
        >
          Empezar entrenamiento
        </button>
      </div>
    </div>
  );
}
