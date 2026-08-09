import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const LIVE_DEMO_URL = 'https://alyo-psi.vercel.app/';
const SLIDE_COUNT = 6;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function SlidePortada() {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 lg:gap-10">
      <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 sm:gap-5 md:gap-6 max-w-md lg:max-w-xl shrink-0">
        <p className="text-brand-primary text-lg sm:text-xl md:text-2xl font-semibold tracking-wide">
          Demo Day
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight text-brand-text-main">
          Alyo
        </h1>
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-[2rem] font-semibold leading-snug text-brand-text-main">
          Coach de entrenamiento por voz que se adapta a cómo te sentís hoy.
        </h2>
        <a
          href={LIVE_DEMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-base sm:text-lg md:text-xl text-brand-primary hover:text-brand-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-4 rounded-sm"
        >
          alyo-psi.vercel.app
        </a>
      </div>

      <div className="relative shrink-0 w-full max-w-[300px] sm:max-w-[360px] md:max-w-[420px] lg:max-w-[480px] flex items-center justify-center md:justify-end">
        <img
          src="/demo-day/hero-phones.png?v=8"
          alt="Mockups de Alyo: onboarding y sesión"
          className="w-full h-auto object-contain pointer-events-none select-none"
          draggable={false}
        />
      </div>
    </div>
  );
}






function SlideProblema() {
  return (
    <div className="flex flex-col justify-center gap-6 sm:gap-8 max-w-4xl mx-auto w-full">
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-brand-text-main">
        El problema
      </h2>
      <ul className="space-y-5 sm:space-y-6 text-lg sm:text-xl md:text-2xl text-brand-text-main leading-relaxed list-none">
        <li className="flex gap-4">
          <span className="text-brand-primary font-bold shrink-0" aria-hidden>
            ·
          </span>
          <span>Las apps de fitness están diseñadas para gente que ya entrena.</span>
        </li>
        <li className="flex gap-4">
          <span className="text-brand-primary font-bold shrink-0" aria-hidden>
            ·
          </span>
          <span>Al principiante le exigen planes, métricas y rachas desde el día uno.</span>
        </li>
        <li className="flex gap-4">
          <span className="text-brand-primary font-bold shrink-0" aria-hidden>
            ·
          </span>
          <span>Resultado: abandona antes de crear el hábito, con ganas intactas.</span>
        </li>
      </ul>
    </div>
  );
}

function SlideDemo() {
  return (
    <div className="flex flex-col justify-center gap-5 sm:gap-6 max-w-5xl mx-auto w-full">
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-brand-text-main">
        Demo en vivo
      </h2>

      <a
        href={LIVE_DEMO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center self-start brand-gradient text-brand-text-onaccent font-extrabold text-lg sm:text-xl md:text-2xl px-8 sm:px-10 py-4 sm:py-5 rounded-full hover:opacity-95 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-4"
      >
        Ver Alyo
      </a>

      <ol className="space-y-3 sm:space-y-4 text-base sm:text-lg md:text-xl text-brand-text-main leading-snug list-decimal list-inside">
        <li>
          <span className="font-semibold">Onboarding:</span> Configura apodo, tiempo y tipo
          (caminar/correr) en menos de 60 segundos.
        </li>
        <li>
          <span className="font-semibold">Estado de ánimo:</span> Selecciona cómo se siente e inicia
          en menos de 30 segundos.
        </li>
        <li>
          <span className="font-semibold">Sesión Alyo:</span> Recibe mensajes adaptados a su ánimo
          y ritmo, sin culpa.
        </li>
        <li>
          <span className="font-semibold">Cierre:</span> Guarda solo y califica mensajes en un tap.
        </li>
      </ol>
      <p className="text-sm sm:text-base md:text-lg text-brand-text-muted leading-relaxed border-t border-brand-surface-light pt-4">
        Fuera de cámara: login y edición de la personalización inicial.
      </p>
    </div>
  );
}

function SlideDecisiones() {
  return (
    <div className="flex flex-col justify-center gap-5 sm:gap-6 max-w-4xl mx-auto w-full">
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-brand-text-main">
        Decisiones
      </h2>
      <dl className="space-y-5 sm:space-y-6 text-lg sm:text-xl md:text-2xl leading-relaxed">
        <div>
          <dt className="font-bold text-brand-primary mb-1">Delegué</dt>
          <dd className="text-brand-text-main">
            Exploración de layouts y borradores de microcopy.
          </dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-1">Modo</dt>
          <dd className="text-brand-text-main">Aumentar (acelerar procesos, mantener criterio).</dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-1">Retuve</dt>
          <dd className="text-brand-text-main">
            La voz rioplatense del coach, el alcance sin métricas de salud, el copy final.
          </dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-1">Por qué lo retuve</dt>
          <dd className="text-brand-text-main">
            Un mensaje con culpa o una métrica no pedida rompen la promesa.
          </dd>
        </div>
      </dl>
    </div>
  );
}

function SlideVerificacion() {
  return (
    <div className="flex flex-col justify-center gap-4 sm:gap-5 max-w-5xl mx-auto w-full">
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-brand-text-main">
        Verificación y transparencia
      </h2>
      <ul className="space-y-2.5 sm:space-y-3 text-base sm:text-lg md:text-xl text-brand-text-main leading-snug list-none">
        <li className="flex gap-3">
          <span className="text-brand-primary shrink-0" aria-hidden>
            ·
          </span>
          <span>Verifiqué en mobile y desktop.</span>
        </li>
        <li className="flex gap-3">
          <span className="text-brand-primary shrink-0" aria-hidden>
            ·
          </span>
          <span>Revisé sesgo de género en copy.</span>
        </li>
        <li className="flex gap-3">
          <span className="text-brand-primary shrink-0" aria-hidden>
            ·
          </span>
          <span>Confirmé URL pública accesible.</span>
        </li>
      </ul>
      <div className="rounded-2xl bg-brand-surface border border-brand-surface-light p-4 sm:p-5 space-y-2">
        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-brand-text-main">
          Hallazgo grave
        </h3>
        <p className="text-base sm:text-lg md:text-xl text-brand-text-main leading-snug">
          La IA confundía roles: llamaba «Alyo» al usuario o «Agus» (nombre demo) al coach.
        </p>
        <p className="text-base sm:text-lg md:text-xl text-brand-text-muted leading-snug">
          Correcciones: fijé los roles en el prompt, revisé cada mensaje y aprobé.
        </p>
      </div>
      <div className="grid gap-3 sm:gap-4 text-sm sm:text-base md:text-lg leading-snug">
        <div>
          <h3 className="font-bold text-brand-primary mb-1">Herramientas usadas</h3>
          <p className="text-brand-text-main">
            Stitch (layouts), AI Studio (cierre a código), Cursor (refinamiento y nueva spec de
            onboarding), Claude (borradores y orden de mensajes), Vercel (deploy).
          </p>
        </div>
        <div>
          <h3 className="font-bold text-brand-primary mb-1">Datos que entraron</h3>
          <p className="text-brand-text-main">
            Brief, design system, tono de mensajes.
          </p>
        </div>
      </div>
    </div>
  );
}

function SlideCierre() {
  return (
    <div className="flex flex-col justify-center gap-5 sm:gap-6 max-w-4xl mx-auto w-full">
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-brand-text-main">
        Cierre
      </h2>
      <dl className="space-y-4 sm:space-y-5 text-lg sm:text-xl md:text-2xl leading-relaxed">
        <div>
          <dt className="font-bold text-brand-primary mb-1">Pensaba que lo difícil sería</dt>
          <dd className="text-brand-text-main">Adaptación de mensajes al ánimo.</dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-1">Realmente fue</dt>
          <dd className="text-brand-text-main">
            Consistencia del design system desde el inicio.
          </dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-1">Si reiniciara</dt>
          <dd className="text-brand-text-main">
            Escribiría criterios más claros sobre el objetivo de cada mensaje según la instancia (no
            es lo mismo la primera sesión que la semana seis).
          </dd>
        </div>
      </dl>
      <div className="rounded-2xl bg-brand-surface border border-brand-surface-light p-4 sm:p-6 mt-1">
        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-brand-primary mb-2">
          Aprendizaje
        </h3>
        <p className="text-base sm:text-lg md:text-xl text-brand-text-main leading-snug">
          Delegar con criterio, reglas y objetivos claros, y verificar el producto final diferencia
          un resultado propio de uno genérico.
        </p>
      </div>
    </div>
  );
}

const SLIDES = [
  { id: 'portada', label: 'Portada', Component: SlidePortada },
  { id: 'problema', label: 'Problema', Component: SlideProblema },
  { id: 'demo', label: 'Demo en vivo', Component: SlideDemo },
  { id: 'decisiones', label: 'Decisiones', Component: SlideDecisiones },
  { id: 'verificacion', label: 'Verificación', Component: SlideVerificacion },
  { id: 'cierre', label: 'Cierre', Component: SlideCierre },
] as const;

export default function DemoDay() {
  const [index, setIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const goTo = useCallback((next: number) => {
    setIndex(Math.max(0, Math.min(SLIDE_COUNT - 1, next)));
  }, []);

  const prev = useCallback(() => goTo(index - 1), [goTo, index]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        setIndex((i) => Math.min(SLIDE_COUNT - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setIndex(SLIDE_COUNT - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const Slide = SLIDES[index].Component;
  const transitionClass = reducedMotion
    ? ''
    : 'transition-opacity duration-200';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-brand-bg text-brand-text-main font-sans overflow-hidden">
      {/* Ambient depth — tonal layers, no glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-screen/80 via-brand-bg to-brand-bg"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124, 140, 255, 0.18), transparent 60%)',
        }}
        aria-hidden
      />

      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-3 sm:py-4 shrink-0">
        <p className="text-sm sm:text-base font-semibold text-brand-text-muted">
          Alyo · Demo Day
        </p>
        <p className="text-sm sm:text-base font-medium text-brand-text-muted" aria-live="polite">
          {index + 1} / {SLIDE_COUNT}
        </p>
      </header>

      <main
        className={`relative z-10 flex-1 flex items-center px-5 sm:px-10 md:px-16 lg:px-24 py-4 sm:py-6 overflow-hidden ${transitionClass}`}
        key={SLIDES[index].id}
        aria-label={`Sección ${index + 1}: ${SLIDES[index].label}`}
      >
        <Slide />
      </main>

      <nav
        className="relative z-10 flex items-center justify-between gap-4 px-4 sm:px-8 py-3 sm:py-5 shrink-0 border-t border-brand-surface-light/60"
        aria-label="Navegación de la presentación"
      >
        <button
          type="button"
          onClick={prev}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-surface-light bg-brand-screen px-4 sm:px-5 py-2.5 sm:py-3 text-sm sm:text-base font-semibold text-brand-text-main hover:border-brand-primary/40 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-2"
          aria-label="Sección anterior"
        >
          <ChevronLeft size={20} aria-hidden />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5" role="tablist" aria-label="Secciones">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={slide.label}
              onClick={() => goTo(i)}
              className={`h-2.5 sm:h-3 rounded-full transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-2 ${
                i === index
                  ? 'w-8 sm:w-10 bg-brand-primary'
                  : 'w-2.5 sm:w-3 bg-brand-surface-light hover:bg-brand-text-muted'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          disabled={index === SLIDE_COUNT - 1}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-surface-light bg-brand-screen px-4 sm:px-5 py-2.5 sm:py-3 text-sm sm:text-base font-semibold text-brand-text-main hover:border-brand-primary/40 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-2"
          aria-label="Sección siguiente"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight size={20} aria-hidden />
        </button>
      </nav>

      <p className="sr-only">
        Usá las flechas izquierda y derecha para cambiar de sección. Home va al inicio, End al
        final.
      </p>
    </div>
  );
}
