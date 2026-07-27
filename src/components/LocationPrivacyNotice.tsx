import React from 'react';
import { MapPin } from 'lucide-react';
import { LOCATION_PRIVACY_LINES } from '../data/safetyCopy';

interface LocationPrivacyNoticeProps {
  className?: string;
  /** Compact = no icon card chrome (under GPS button). */
  compact?: boolean;
}

/** Aviso de privacidad de ubicación (sesión + Más → Config). */
export default function LocationPrivacyNotice({
  className = '',
  compact = false,
}: LocationPrivacyNoticeProps) {
  if (compact) {
    return (
      <p
        className={`text-[10px] text-zinc-500 font-medium leading-relaxed text-left ${className}`}
        role="note"
      >
        {LOCATION_PRIVACY_LINES.join(' ')}
      </p>
    );
  }

  return (
    <div
      className={`p-4 rounded-2xl bg-brand-surface border border-brand-surface-light ${className}`}
      role="note"
      aria-label="Privacidad de ubicación"
    >
      <div className="flex gap-3 items-start">
        <div className="w-9 h-9 rounded-xl flex-shrink-0 bg-brand-primary/15 text-brand-primary flex items-center justify-center">
          <MapPin size={18} className="stroke-[2.5px]" aria-hidden />
        </div>
        <div className="flex flex-col gap-2 min-w-0">
          {LOCATION_PRIVACY_LINES.map((line) => (
            <p key={line} className="text-xs text-zinc-400 font-medium leading-relaxed">
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
