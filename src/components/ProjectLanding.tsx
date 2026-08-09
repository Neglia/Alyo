import { useCallback, useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';

const LIVE_DEMO_URL = 'https://alyo-psi.vercel.app/';
const SWIPE_THRESHOLD_PX = 48;

const PRODUCT_STEPS = [
  {
    title: 'Onboarding',
    body: 'Configura apodo, tiempo y tipo (caminar/correr) en menos de 60 segundos.',
  },
  {
    title: 'Estado de ánimo',
    body: 'Selecciona cómo se siente e inicia en menos de 30 segundos.',
  },
  {
    title: 'Sesión Alyo',
    body: 'Recibe mensajes adaptados a su ánimo y ritmo, sin culpa.',
  },
  {
    title: 'Cierre',
    body: 'Guarda solo y califica mensajes en un tap.',
  },
] as const;

const MVP_SHOTS = [
  { src: '/demo-day/onboarding.png', alt: 'Pantalla de onboarding', label: 'Onboarding' },
  { src: '/demo-day/animo.png', alt: 'Selector de ánimo', label: 'Ánimo' },
  { src: '/demo-day/sesion.png', alt: 'Sesión activa con coach', label: 'Sesión' },
  { src: '/demo-day/cierre.png', alt: 'Resumen de cierre', label: 'Cierre' },
] as const;

function CtaLink({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={LIVE_DEMO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center brand-gradient text-brand-text-onaccent font-extrabold rounded-full hover:opacity-95 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-4 ${className}`}
    >
      {children}
    </a>
  );
}

function GhostMark({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-[16%] sm:top-[12%] -left-2 sm:left-4 md:left-8 select-none font-extrabold leading-none tracking-tighter text-brand-text-main/[0.07] mix-blend-soft-light text-[5rem] sm:text-[8rem] md:text-[11rem] lg:text-[13rem] whitespace-nowrap"
    >
      {children}
    </span>
  );
}

function SlideShell({
  watermark,
  children,
  contentClassName = 'max-w-3xl',
  fit = false,
}: {
  watermark?: string;
  children: ReactNode;
  contentClassName?: string;
  /** Force content into the viewport without inner scroll. */
  fit?: boolean;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-brand-screen font-sans">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-surface/80 via-brand-screen to-brand-screen"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -15%, rgba(124, 140, 255, 0.22), transparent 58%)',
        }}
        aria-hidden
      />
      {/* Top edge shadow: signals a new slide covering the previous one */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-16 sm:h-20 z-[2]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.12) 55%, transparent)',
        }}
        aria-hidden
      />

      {watermark ? <GhostMark>{watermark}</GhostMark> : null}

      <div className="relative z-[1] h-full w-full flex items-center justify-center px-4 sm:px-8 md:px-12 lg:px-20 pt-14 sm:pt-20 pb-20 sm:pb-20">
        <div
          className={`w-full ${contentClassName} ${
            fit
              ? 'max-h-full overflow-hidden flex flex-col min-h-0'
              : 'max-h-full overflow-y-auto overscroll-contain'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function SlideHero() {
  return (
    <SlideShell watermark="Alyo" contentClassName="max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8 lg:gap-14 items-center">
        <div className="flex flex-col items-start gap-3 sm:gap-5 max-w-xl">
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold leading-none tracking-tight text-brand-text-main">
            Alyo
          </h1>
          <p className="text-lg sm:text-2xl md:text-3xl font-semibold leading-snug text-brand-text-main">
            Coach de entrenamiento por voz que se adapta a cómo te sentís hoy.
          </p>
          <CtaLink className="text-sm sm:text-lg px-7 sm:px-10 py-3 sm:py-4 mt-1">
            Probar Alyo
          </CtaLink>
        </div>
        <div className="relative w-full max-w-[240px] sm:max-w-[360px] lg:max-w-[440px] mx-auto lg:mx-0">
          <img
            src="/demo-day/hero-phones.png?v=8"
            alt="Mockups de Alyo: onboarding y sesión"
            className="w-full h-auto object-contain pointer-events-none select-none"
            draggable={false}
          />
        </div>
      </div>
    </SlideShell>
  );
}

function SlideProblema() {
  return (
    <SlideShell watermark="Problema">
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-5 sm:mb-8">
        El problema
      </h2>
      <ul className="space-y-4 sm:space-y-6 text-base sm:text-xl text-brand-text-main leading-relaxed list-none">
        <li className="flex gap-3 sm:gap-4">
          <span className="text-brand-primary font-bold shrink-0" aria-hidden>
            ·
          </span>
          <span>
            Muchas apps de fitness son frías: generan números y rachas, no acompañan a crear el
            hábito.
          </span>
        </li>
        <li className="flex gap-3 sm:gap-4">
          <span className="text-brand-primary font-bold shrink-0" aria-hidden>
            ·
          </span>
          <span>
            Al principiante le exigen planes y métricas desde el día uno, cuando lo que falta es
            incentivo.
          </span>
        </li>
        <li className="flex gap-3 sm:gap-4">
          <span className="text-brand-primary font-bold shrink-0" aria-hidden>
            ·
          </span>
          <span>
            El ánimo y el aliento son clave para moverse: sin eso, se abandona con las ganas
            intactas.
          </span>
        </li>
      </ul>
    </SlideShell>
  );
}

function SlideProducto() {
  return (
    <SlideShell watermark="Producto" contentClassName="max-w-5xl">
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-3 sm:mb-4">
        El producto
      </h2>
      <p className="text-base sm:text-xl text-brand-text-muted mb-5 sm:mb-8 max-w-2xl leading-relaxed">
        Aliento adaptativo, sin culpa: del ánimo a la sesión en menos de un minuto.
      </p>
      <ol className="space-y-3 sm:space-y-5 text-sm sm:text-lg md:text-xl text-brand-text-main leading-snug list-none mb-5 sm:mb-7">
        {PRODUCT_STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-2.5 sm:gap-3">
            <span className="font-semibold text-brand-primary shrink-0">{i + 1}.</span>
            <span>
              <span className="font-semibold">{step.title}:</span> {step.body}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-sm sm:text-lg text-brand-text-muted leading-relaxed max-w-2xl">
        En sesión: voz del coach vía ElevenLabs (API TTS) y GPS funcional para métricas reales, con
        fallback a modo demo.
      </p>
    </SlideShell>
  );
}

function SlideMvp() {
  return (
    <SlideShell watermark="MVP" contentClassName="max-w-6xl" fit>
      <div className="mb-3 sm:mb-6 shrink-0">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">MVP</h2>
        <p className="text-xs sm:text-base text-brand-text-muted mt-1 leading-snug">
          El flujo completo, de punta a punta.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-3 sm:gap-5 min-h-0 flex-1 content-center">
        {MVP_SHOTS.map((img, i) => (
          <figure key={img.src} className="flex flex-col items-center gap-1.5 sm:gap-2.5 min-w-0">
            <img
              src={img.src}
              alt={img.alt}
              className="h-[28vh] sm:h-[46vh] w-auto max-w-full object-contain"
              loading="lazy"
            />
            <figcaption className="shrink-0 text-center leading-none">
              <span className="text-[11px] sm:text-sm font-semibold text-brand-primary">
                {i + 1}
              </span>
              <span className="text-[11px] sm:text-sm font-medium text-brand-text-muted">
                {' '}
                · {img.label}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </SlideShell>
  );
}

function SlideDecisiones() {
  return (
    <SlideShell watermark="Decisiones">
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-5 sm:mb-8">
        Decisiones
      </h2>
      <dl className="space-y-4 sm:space-y-6 text-base sm:text-xl leading-relaxed">
        <div>
          <dt className="font-bold text-brand-primary mb-0.5 sm:mb-1">Delegué</dt>
          <dd className="text-brand-text-main">
            Exploración de layouts y borradores de microcopy.
          </dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-0.5 sm:mb-1">Modo</dt>
          <dd className="text-brand-text-main">Aumentar (acelerar procesos, mantener criterio).</dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-0.5 sm:mb-1">Retuve</dt>
          <dd className="text-brand-text-main">
            La voz rioplatense del coach, el alcance sin métricas de salud, el copy final.
          </dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-0.5 sm:mb-1">Por qué lo retuve</dt>
          <dd className="text-brand-text-main">
            Un mensaje con culpa o una métrica no pedida rompen la promesa del producto.
          </dd>
        </div>
      </dl>
    </SlideShell>
  );
}

function SlideVerificar() {
  return (
    <SlideShell watermark="Verificar">
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4 sm:mb-8">
        Verificación
      </h2>
      <ul className="space-y-2.5 sm:space-y-5 mb-5 sm:mb-8 text-sm sm:text-xl text-brand-text-main leading-relaxed list-none">
        <li className="flex gap-2.5 sm:gap-3">
          <span className="text-brand-primary shrink-0" aria-hidden>
            ·
          </span>
          <span>Verifiqué en mobile y desktop.</span>
        </li>
        <li className="flex gap-2.5 sm:gap-3">
          <span className="text-brand-primary shrink-0" aria-hidden>
            ·
          </span>
          <span>Revisé sesgo de género en copy.</span>
        </li>
        <li className="flex gap-2.5 sm:gap-3">
          <span className="text-brand-primary shrink-0" aria-hidden>
            ·
          </span>
          <span>Confirmé URL pública accesible.</span>
        </li>
      </ul>

      <div className="rounded-2xl bg-brand-surface border border-brand-surface-light p-3.5 sm:p-6 space-y-2 sm:space-y-3">
        <h3 className="text-base sm:text-xl font-bold text-brand-text-main">Hallazgo grave</h3>
        <p className="text-sm sm:text-lg text-brand-text-main leading-snug">
          La IA confundía roles: llamaba «Alyo» al usuario o «Agus» (nombre demo) al coach. Y además,
          enviaba mensajes de continuar sesiones o retomar el entrenamiento a una persona usuaria
          que recién comenzaba.
        </p>
        <p className="text-sm sm:text-lg text-brand-text-muted leading-snug">
          Correcciones: fijé los roles y ordené los casos de uso de cada tipo de mensaje en el
          prompt — para que el momento de envío coincida con la instancia real —, revisé cada
          mensaje y aprobé.
        </p>
      </div>
    </SlideShell>
  );
}

function SlideTransparencia() {
  return (
    <SlideShell watermark="Proceso">
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-5 sm:mb-8">
        Transparencia
      </h2>
      <dl className="space-y-5 sm:space-y-10 text-base sm:text-xl leading-relaxed">
        <div>
          <dt className="font-bold text-brand-primary mb-1 sm:mb-2">Herramientas usadas</dt>
          <dd className="text-brand-text-main">
            Stitch (layouts), AI Studio (cierre a código), Cursor (refinamiento y nueva spec de
            onboarding), Claude (borradores y orden de mensajes), Vercel (deploy).
          </dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-1 sm:mb-2">Datos que entraron</dt>
          <dd className="text-brand-text-main">Brief, design system, tono de mensajes.</dd>
        </div>
      </dl>
    </SlideShell>
  );
}

function SlideBalance() {
  return (
    <SlideShell watermark="Balance">
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-5 sm:mb-8">
        Balance
      </h2>
      <dl className="space-y-4 sm:space-y-7 text-base sm:text-xl leading-relaxed">
        <div>
          <dt className="font-bold text-brand-primary mb-0.5 sm:mb-1">Pensaba que lo difícil sería</dt>
          <dd className="text-brand-text-main">Adaptación de mensajes al ánimo.</dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-0.5 sm:mb-1">Realmente fue</dt>
          <dd className="text-brand-text-main">Consistencia del design system desde el inicio.</dd>
        </div>
        <div>
          <dt className="font-bold text-brand-primary mb-1 sm:mb-2">Si reiniciara</dt>
          <dd>
            <ul className="space-y-2 sm:space-y-3 text-brand-text-main list-none">
              <li className="flex gap-2.5 sm:gap-3">
                <span className="text-brand-primary font-bold shrink-0" aria-hidden>
                  ·
                </span>
                <span>
                  Usaría directamente la opción de resumen de proyecto en Stitch para llevar el
                  proyecto a AI Studio.
                </span>
              </li>
              <li className="flex gap-2.5 sm:gap-3">
                <span className="text-brand-primary font-bold shrink-0" aria-hidden>
                  ·
                </span>
                <span>
                  Además, escribiría criterios más claros sobre el objetivo de cada mensaje según la
                  instancia (no es lo mismo la primera sesión que la semana seis).
                </span>
              </li>
            </ul>
          </dd>
        </div>
      </dl>
    </SlideShell>
  );
}

function SlideAprendizaje() {
  return (
    <SlideShell watermark="Aprendizaje" contentClassName="max-w-3xl">
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4 sm:mb-8">
        Aprendizaje
      </h2>
      <p className="text-lg sm:text-2xl md:text-3xl font-semibold text-brand-text-main leading-snug mb-8 sm:mb-12">
        Delegar con criterio, reglas y objetivos claros, y verificar el producto final diferencia un
        resultado propio de uno genérico.
      </p>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <CtaLink className="text-sm sm:text-lg px-7 sm:px-10 py-3 sm:py-4">Probar Alyo</CtaLink>
        <a
          href={LIVE_DEMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline text-base sm:text-lg font-medium text-brand-primary hover:text-brand-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-4 rounded-sm"
        >
          alyo-psi.vercel.app
        </a>
      </div>
    </SlideShell>
  );
}

const SLIDES = [
  { id: 'hero', label: 'Portada', Component: SlideHero },
  { id: 'problema', label: 'Problema', Component: SlideProblema },
  { id: 'producto', label: 'Producto', Component: SlideProducto },
  { id: 'mvp', label: 'MVP', Component: SlideMvp },
  { id: 'decisiones', label: 'Decisiones', Component: SlideDecisiones },
  { id: 'verificar', label: 'Verificación', Component: SlideVerificar },
  { id: 'transparencia', label: 'Transparencia', Component: SlideTransparencia },
  { id: 'balance', label: 'Balance', Component: SlideBalance },
  { id: 'aprendizaje', label: 'Aprendizaje', Component: SlideAprendizaje },
] as const;

const SLIDE_COUNT = SLIDES.length;

export default function ProjectLanding() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(SLIDE_COUNT - 1, next));
      if (clamped === index) return;
      setDirection(clamped > index ? 1 : -1);
      setIndex(clamped);
    },
    [index],
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  const onTouchStart = useCallback((e: TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, input, textarea, select, [role="tab"]')) {
      touchStartRef.current = null;
      return;
    }
    const t = e.changedTouches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const onTouchEnd = useCallback(
    (e: TouchEvent) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start) return;

      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (Math.max(absX, absY) < SWIPE_THRESHOLD_PX) return;

      if (absY >= absX) {
        // Swipe up → next · swipe down → previous
        if (dy < 0) next();
        else prev();
      } else {
        // Swipe left → next · swipe right → previous
        if (dx < 0) next();
        else prev();
      }
    },
    [next, prev],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowRight' ||
        e.key === 'PageDown' ||
        e.key === ' '
      ) {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goTo(index - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(SLIDE_COUNT - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goTo, index]);

  const Slide = SLIDES[index].Component;
  const isLast = index === SLIDE_COUNT - 1;

  const variants = reduced
    ? {
        enter: { opacity: 0, zIndex: 2 },
        center: { opacity: 1, zIndex: 2 },
        exit: { opacity: 0, zIndex: 1 },
      }
    : {
        enter: (dir: number) => ({
          y: dir > 0 ? '100%' : '-100%',
          opacity: 1,
          zIndex: 3,
        }),
        center: { y: 0, opacity: 1, zIndex: 2 },
        exit: (dir: number) => ({
          y: dir > 0 ? '-22%' : '22%',
          opacity: 1,
          zIndex: 1,
        }),
      };

  return (
    <div
      className="fixed inset-0 bg-brand-screen text-brand-text-main font-sans antialiased overflow-hidden touch-none sm:touch-auto"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <header className="absolute top-0 left-0 right-0 z-50 flex sm:grid sm:grid-cols-[1fr_auto_1fr] items-center justify-between gap-3 px-4 sm:px-8 md:px-12 py-3 sm:py-5 bg-brand-screen/80 backdrop-blur-md border-b border-brand-surface-light/40">
        <p className="text-xs sm:text-base font-semibold text-brand-text-muted truncate min-w-0 sm:justify-self-start">
          Proyecto IA para Users
        </p>

        <nav
          className="hidden sm:flex items-center justify-center gap-1.5 sm:justify-self-center"
          aria-label="Progreso"
          aria-live="polite"
        >
          {SLIDES.map((slide, i) => {
            const active = i === index;
            const done = i < index;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={slide.label}
                aria-current={active ? 'step' : undefined}
                className={`h-1.5 rounded-full transition-all outline-none focus:outline-none focus-visible:outline-none shrink-0 ${
                  active
                    ? 'w-8 bg-brand-primary'
                    : done
                      ? 'w-4 bg-brand-primary/45'
                      : 'w-4 bg-brand-surface-light'
                }`}
              />
            );
          })}
        </nav>

        <a
          href={LIVE_DEMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs sm:text-base font-semibold text-brand-primary hover:text-brand-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-4 rounded-sm whitespace-nowrap shrink-0 sm:justify-self-end sm:col-start-3"
        >
          Probar Alyo
        </a>
      </header>

      <main
        className="relative h-full w-full"
        aria-label={`Sección ${index + 1}: ${SLIDES[index].label}`}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={SLIDES[index].id}
            className="absolute inset-0"
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              reduced
                ? { duration: 0.2 }
                : { type: 'tween', duration: 0.55, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <Slide />
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2.5">
        <nav
          className="flex sm:hidden items-center justify-center gap-1.5"
          aria-label="Progreso"
          aria-live="polite"
        >
          {SLIDES.map((slide, i) => {
            const active = i === index;
            const done = i < index;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={slide.label}
                aria-current={active ? 'step' : undefined}
                className={`rounded-full transition-all outline-none focus:outline-none focus-visible:outline-none shrink-0 ${
                  active
                    ? 'h-1.5 w-1.5 bg-brand-primary scale-125'
                    : done
                      ? 'h-1.5 w-1.5 bg-brand-primary/50'
                      : 'h-1.5 w-1.5 bg-brand-surface-light'
                }`}
              />
            );
          })}
        </nav>

        <button
          type="button"
          onClick={isLast ? prev : next}
          className="text-brand-text-muted hover:text-brand-primary transition-colors rounded-full p-2 outline-none focus:outline-none focus-visible:outline-none focus-visible:outline-offset-0 active:outline-none"
          aria-label={isLast ? 'Sección anterior' : 'Siguiente sección'}
        >
          <motion.span
            aria-hidden
            className={`block ${isLast ? 'rotate-180' : ''}`}
            animate={reduced ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown size={28} strokeWidth={2.25} />
          </motion.span>
        </button>
      </div>

      <p className="sr-only">
        En mobile, deslizá vertical u horizontalmente para cambiar de sección. También podés usar la
        flecha inferior, los puntos de progreso o las flechas del teclado.
      </p>
    </div>
  );
}
