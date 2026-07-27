# Alyo — AGENTS.md

Coach de fitness emocional (prototipo de curso). UI móvil: ánimo → sesión con aliento adaptativo (voseo rioplatense) → resumen. Sesión: GPS real con fallback demo; coach por reglas locales; voz ElevenLabs (proxy) → Web Speech; datos en `localStorage`.

## Reglas de oro (contexto)

1. El context window es caro y volátil. La memoria real vive en archivos.
2. Nunca cargar todo el historial ni todos los archivos del proyecto.
3. Cargar solo lo estrictamente necesario para la tarea actual.
4. Al final de cada sesión importante: actualizar `state/`, registrar en `decisions/`, comprimir en `logs/`.
5. Preferir referenciar archivos antes que copiar contenido largo al prompt.
6. Convertir procedimientos repetitivos en skills (`skills/`).
7. Mantener este `AGENTS.md` conciso (≤300 líneas) y de alta densidad.

## Identidad

| Qué | Valor |
|-----|--------|
| Producto | Alyo = coach; el usuario = nombre del onboarding |
| Stack | React 19 · Vite · Tailwind 4 · Motion · Lucide · Express (proxy TTS) |
| Runtime coach | `src/data/coachData.ts` (no Gemini en runtime) |
| Métricas sesión | GPS (`geoTracking.ts`) o demo; `forceDemoMetrics` fuerza simulación |
| Voz | `coachVoice.ts`: `/api/tts` ElevenLabs → Web Speech |
| Persistencia | `localStorage` (`alyo_*`) |
| Idioma UI/copy | Español rioplatense (voseo) |
| Forma | Frame móvil (`max-w-md`); desktop = teléfono centrado |

## Invariantes (no negociar sin decisión documentada)

- **Voz del producto**: humana define copy; IA propone layouts/variantes. Cero culpa, cero sargento, cero emojis en audio.
- **Design system**: respetar `design.md` + tokens en `src/index.css`. No inventar colores/tipografías.
- **Cadencia aliento**: 5 / 6 / 8 min (`coachInterval` 300/360/480). No volver a intervalos de segundos.
- **8 reglas de prioridad** del coach (molestias > vuelta > récord > meta > sesión corta > empuje > día suave > base). Ver `message_tone.md`.
- **Demo honest**: badge fiel al modo (GPS activo vs “Modo demo · métricas simuladas”); sin notificaciones inventadas; sin mentir métricas.
- **Auth gate (demo local)**: sin `alyo_session` → pantalla Crear/Ingresar post-splash. Datos en este dispositivo; sin sync cloud.
- **Onboarding gate**: sin perfil válido (`alyo_onboarded__email` + nombre ≥2 chars) no entra al shell. Splash en cada apertura.
- **Nombre "Pau"** = basura legacy → tratar como sin nombre / re-onboard.
- **Éxito de producto**: constancia (ej. 3×/semana), no cantidad de mensajes ni sesiones largas.

## Orden de lectura (mínimo → ampliar)

| Prioridad | Archivo | Cuándo |
|-----------|---------|--------|
| 0 | `AGENTS.md` (este) | Siempre al inicio |
| 1 | `state/current.md` | Estado hecho/pendiente/blockers |
| 2 | `contexto/decisiones.md` | Índice de ADRs; abrir solo el ADR relevante |
| 3 | `contexto/design.md` o `design.md` | UI / visual |
| 4 | `contexto/message_tone.md` o `message_tone.md` | Copy / coach |
| 5 | `gotchas/known.md` | Antes de tocar persistencia, stats, TTS |
| 6 | Código puntual | Solo archivos de la tarea (ver mapa) |
| 7 | `logs/` | Solo si necesitás contexto de una sesión pasada |
| 8 | `contexto/ficha4d.md` | Criterios de entrega del curso |

**No leer** `node_modules/`, ni dumps de chat, ni todos los componentes “por si acaso”.

## Mapa de código (cargar por tarea)

| Tarea | Archivos |
|-------|----------|
| Navegación / gate | `src/App.tsx` (splash → auth → onboarding → shell) |
| Cuenta demo | `src/data/authStorage.ts`, `src/components/AuthScreen.tsx` |
| Prefs / storage | `src/data/preferences.ts`, `src/types.ts` (keys namespaced por email) |
| Coach messages | `src/data/coachData.ts`, `message_tone.md` |
| Stats semana/PR | `src/data/sessionStats.ts` |
| Sesión activa | `src/components/ActiveWorkout.tsx` |
| GPS / wake | `src/lib/geoTracking.ts`, `src/lib/wakeLock.ts` |
| Voz coach | `src/lib/coachVoice.ts`, `server/tts.ts` |
| Ánimo / CTA | `src/components/MoodSelector.tsx` |
| Resumen | `src/components/WorkoutSummary.tsx` |
| Home | `src/components/InicioTab.tsx` |
| Perfil/config | `src/components/MasTab.tsx` |
| Welcome | `src/components/WelcomeFlow.tsx`, `Onboarding.tsx` |
| Disclaimer seguridad | `src/data/safetyCopy.ts`, `SafetyNotice.tsx` |
| Storage / crash | `src/lib/safeStorage.ts`, `ErrorBoundary.tsx` |
| Tokens CSS | `src/index.css` |

## Keys localStorage

`alyo_users` · `alyo_session` · por usuario: `alyo_preferences__{email}` · `alyo_onboarded__{email}` · `alyo_sessions__{email}` · `alyo_notifications_v2__{email}` · `alyo_userAvatar__{email}` · legacy sin namespace (migración al primer login) · sync suelto: `alyo_userName`, `alyo_voiceEnabled`, `alyo_coachInterval`

## Routing de skills

| Tipo de tarea | Skill |
|---------------|--------|
| Cambiar/proponer copy del coach | `skills/coach-copy.md` |
| UI / componentes / tokens | `skills/ui-design-system.md` |
| Cerrar sesión de trabajo con el agente | `skills/session-close.md` |
| Prefs / onboarding / storage / auth demo | `skills/prefs-storage.md` |

Si no hay skill: hacer la tarea y, si el procedimiento se repite, crear skill corto.

## Comportamiento del agente

- Empezar leyendo `AGENTS.md` + `state/current.md`. Luego solo lo necesario.
- Ante decisión de producto/diseño: escribir ADR en `decisions/YYYY-MM-DD-slug.md` y linkear en `contexto/decisiones.md`.
- Ante bug recurrente: anotar en `gotchas/known.md` (síntoma → causa → fix).
- No reintroducir Gemini runtime ni intervals <5 min sin ADR (dep `@google/genai` removida).
- No exponer `ELEVENLABS_API_KEY` al cliente; no mentir badge GPS/demo.
- No hardcodear `meta_semanal = 3`; usar `prefs.weeklyGoal`.
- Copy nuevo: validar contra `message_tone.md` (voseo, no culpa, ≤25 palabras audio).
- UI nueva: tokens `brand-*`, botones `rounded-full` sentence-case (nunca ALL-CAPS), sin glows.

## Definition of Done

- [ ] Cumple invariantes de este archivo
- [ ] UI respeta `design.md` / tokens existentes
- [ ] Copy respeta `message_tone.md` si toca mensajes
- [ ] Prefs/stats usan APIs existentes (`preferences.ts`, `sessionStats.ts`)
- [ ] `npm run lint` (`tsc --noEmit`) sin errores nuevos
- [ ] Flujo intacto: splash → (onboarding si hace falta) → inicio → entrenar → resumen
- [ ] Si toca GPS/voz: smoke según `state/ship-beta-p0.md` (secciones D/E)
- [ ] Si la sesión fue importante: `state/`, ADR y/o `logs/` actualizados

## Memoria persistente (punteros)

```
AGENTS.md                 ← control central
contexto/                 ← producto + diseño (índices densos)
  design.md               ← extracto DS + puntero a design.md raíz
  message_tone.md         ← extracto tono + puntero a message_tone.md raíz
  decisiones.md           ← índice ADR
  ficha4d.md              ← entrega curso
decisions/                ← ADRs datados (qué/por qué)
state/current.md          ← hecho / pendiente / blockers
state/ship-beta-p0.md     ← checklist ship beta
skills/                   ← procedimientos reutilizables
gotchas/known.md          ← trampas conocidas
logs/                     ← resúmenes comprimidos de sesiones
```

Canónicos largos en raíz: `design.md`, `message_tone.md`, `README.md`. Preferir extractos en `contexto/` salvo edición profunda del DS/tono.

## Arranque de sesión (usuario → agente)

Usuario puede decir:

> Lee `AGENTS.md` y `state/current.md`. Tarea: \<objetivo\>. Cargá solo lo necesario.

Agente: leer esos dos → skill si aplica → archivos del mapa → implementar → cerrar con `skills/session-close.md`.
