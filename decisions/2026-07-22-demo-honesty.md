# ADR: Honestidad P0 del prototipo demo

**Fecha:** 2026-07-22  
**Estado:** aceptada

## Contexto

Métricas GPS-like, PRs random, notifs seed, cadence 15s–2min contradecían `message_tone.md` y erosionaban confianza.

## Decisión

- Etiqueta visible: “Modo demo · métricas simuladas”.
- Sin notificaciones seed de logros falsos.
- Semana/racha con `completedAt` + `sessionStats.ts` (lunes local).
- Cadencia coach: solo 5/6/8 min; migrar intervals viejos → 300s.
- PR = ritmo actual estrictamente mejor que historial (no random).
- Modo alto rendimiento = sin confetti (no “más datos”).
- Alyo = coach; usuario = nombre onboarding.

## Consecuencias

- README aclara qué es/no es producción.
- Legacy sessions sin `completedAt` no cuentan en meta semanal.

**Nota (2026-07-25):** GPS real entró como P1 con fallback demo honesto — ver [gps-session](2026-07-25-gps-session.md). El badge demo y la prohibición de notifs falsas siguen vigentes.
