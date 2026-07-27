# ADR: Onboarding gate + prefs unificadas

**Fecha:** 2026-07-21  
**Estado:** aceptada

## Contexto

App entraba directo a Inicio con nombre demo “Pau”; `meta_semanal=3` fijo; toggles de Config parcialmente desconectados del workout.

## Decisión

- Onboarding **obligatorio** (gate A): sin `alyo_onboarded` + nombre válido, no shell.
- Campos: nombre, correr/caminar, meta semanal, duración objetivo, intensidad, estilo coach, voz, frecuencia, avisos.
- Fuente única: `alyo_preferences` (+ sync legacy keys).
- Wiring: `weeklyGoal`, `plannedDurationMin`, `coachStyle`, `intensity`, `activityType`, `voiceEnabled`, `alertsEnabled`, `coachInterval` → coach / ActiveWorkout / Inicio.
- Iconos actividad: caminar=`Footprints`, correr=`Zap`.
- Fuera de alcance: cambiar paleta/tipografía/DS.

## Consecuencias

- `preferences.ts` + `Onboarding.tsx` + gate en `App.tsx`.
- Más → Config edita la misma fuente.
- “Pau” se limpia como nombre inválido.
