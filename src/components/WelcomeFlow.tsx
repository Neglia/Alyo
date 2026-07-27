import React from 'react';

interface WelcomeFlowProps {
  onStartOnboarding: () => void;
}

/** Brand wordmark — crisp on any density (no raster logo). */
export function AlyoLogo({
  className = '',
  onAnimationEnd,
}: {
  className?: string;
  onAnimationEnd?: () => void;
}) {
  return (
    <span
      className={`block font-sans font-extrabold tracking-tight text-brand-primary select-none ${className}`}
      role="img"
      aria-label="Alyo"
      onAnimationEnd={onAnimationEnd}
    >
      Alyo
    </span>
  );
}

/** Soft entry splash — shown on every app open. */
export function AlyoSplash({ onDone }: { onDone: () => void }) {
  return (
    <div
      className="flex flex-col flex-1 w-full items-center justify-center px-5"
      id="welcome-splash"
    >
      <AlyoLogo className="text-5xl alyo-splash-soft" onAnimationEnd={onDone} />
    </div>
  );
}

/** Cover illustration — Fitness Stats (unDraw), primary + shorts #3F446D. */
function PathIllustration() {
  return (
    <div
      className="relative w-[220px] h-[180px] mx-auto flex items-center justify-center"
      aria-hidden="true"
    >
      <img
        src="/illustrations/fitness-stats.svg"
        alt=""
        className="w-full h-full object-contain select-none pointer-events-none"
        draggable={false}
      />
    </div>
  );
}

/** Cover before onboarding (splash is handled at App level). */
export default function WelcomeFlow({ onStartOnboarding }: WelcomeFlowProps) {
  return (
    <div
      className="flex flex-col flex-1 w-full px-5 pb-8 animate-fade-in"
      id="welcome-cover"
    >
      <div className="flex-1 flex flex-col justify-center items-center text-center pt-6">
        <AlyoLogo className="text-4xl mb-8" />

        <PathIllustration />

        <h1 className="mt-8 text-[28px] leading-[34px] font-extrabold tracking-tight text-white max-w-[18ch]">
          Tu coach de aliento adaptativo
        </h1>
        <p className="mt-3 text-sm text-zinc-400 font-medium leading-relaxed max-w-[28ch]">
          Se adapta a cómo te sentís y te acompaña mientras caminás o corrés.
        </p>
      </div>

      <button
        type="button"
        onClick={onStartOnboarding}
        className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-text-onaccent text-xs font-extrabold rounded-full transition-all flex items-center justify-center cursor-pointer active:scale-[0.98] shadow-sm shadow-brand-primary/10 font-sans"
      >
        Empecemos
      </button>
    </div>
  );
}
