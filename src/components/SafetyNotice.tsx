import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { SAFETY_DISCLAIMER_LINES } from '../data/safetyCopy';

interface SafetyNoticeProps {
  /** Extra classes on the outer card */
  className?: string;
}

/** Aviso de seguridad reutilizable (onboarding + Más → Config). */
export default function SafetyNotice({ className = '' }: SafetyNoticeProps) {
  return (
    <div
      className={`p-4 rounded-2xl bg-brand-surface border border-brand-surface-light ${className}`}
      role="note"
      aria-label="Aviso de seguridad"
    >
      <div className="flex gap-3 items-start">
        <div className="w-9 h-9 rounded-xl flex-shrink-0 bg-brand-primary/15 text-brand-primary flex items-center justify-center">
          <ShieldAlert size={18} className="stroke-[2.5px]" aria-hidden />
        </div>
        <div className="flex flex-col gap-2 min-w-0">
          {SAFETY_DISCLAIMER_LINES.map((line) => (
            <p key={line} className="text-xs text-zinc-400 font-medium leading-relaxed">
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
