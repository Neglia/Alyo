# Estado actual — Alyo

**Actualizado:** 2026-07-28

## Hecho (P0 + P1 sesión)

- [x] Shell móvil: Inicio / Entrenar (ánimo) / sesión / resumen / Más
- [x] Onboarding gate + prefs unificadas (`preferences.ts`)
- [x] Splash + cover cada apertura
- [x] Coach reglas 8 prioridades + sesgo por prefs (`coachData.ts`)
- [x] Stats semana/PR/días (`sessionStats.ts` + `completedAt`)
- [x] Cadencia 5/6/8 min; migración intervals viejos
- [x] Demo honesty (label, no seed notifs, no PR random)
- [x] GPS opcional + fallback demo + force demo (`geoTracking.ts`, ADR 2026-07-25)
- [x] Wake Lock en sesión activa
- [x] TTS: ElevenLabs via proxy → fallback Web Speech (`coachVoice.ts`, ADR 2026-07-25)
- [x] Memoria agente: `AGENTS.md` + `decisions|state|skills|gotchas|logs|contexto`
- [x] Disclaimer seguridad en onboarding (paso final) + Más → Config (`SafetyNotice`)
- [x] ErrorBoundary + `safeStorage` / avatar comprimido
- [x] Copy privacidad ubicación (sesión + Más → Ajustes); preview crash `?errorPreview=1`
- [x] A11y pass: `prefers-reduced-motion`, focus-visible, Escape en overlays
- [x] Tests coach (`npm test` → `coachData.test.ts`)
- [x] Sin Gemini runtime (dep removida; ADR 2026-07-25)
- [x] Sin cuenta demo: splash → onboarding (perfil) → shell; perfil local único (ADR 2026-07-28)
- [x] Coach: 0 sesiones = tono “empezar hábito”, no “volviste” (historial vacío ≠ Rule 2)

## Pendiente — beta (P0 ship)

Checklist accionable: [`state/ship-beta-p0.md`](ship-beta-p0.md)

Prioridad inmediata:

1. ~~Smoke GPS/voz en celu~~ → **en cola** (probar después)
2. Hosting HTTPS / deploy estático (lunes)

## Pendiente — producción real (P1+)

- Hosting HTTPS + proxy TTS con límites
- Sync entre celulares o export/import (hoy perfil solo local)
- Loop constancia (reenganche; no push inventado sin ADR)
- Mapa/track opcional; background tracking (web limitado)
- Telemetría de hábito (funnel → 3×/semana)
- Calificación resumen → sesgo real o simplificar UI

## Blockers

- Ninguno para demo de curso.
- Voz premium en prod = requiere deploy del proxy + presupuesto ElevenLabs.
- GPS en LAN local = HTTPS (`VITE_DEV_HTTPS=1` o túnel); si no → demo.

## No hacer (salvo ADR)

Backend/auth completo · push notifs reales · intervals <5 min · inventar design tokens · Gemini runtime · exponer API keys en cliente · mentir badge GPS/demo
