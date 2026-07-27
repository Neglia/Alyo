# Log — gap producción + memoria GPS/TTS

**Fecha:** 2026-07-25

## Objetivo

Repasar GPS + voz; alinear memoria con código; checklist P0 ship beta.

## Hallazgos

- GPS y ElevenLabs→Web Speech ya en código; `state`/`AGENTS` estaban desactualizados.
- Producto = prototipo fuerte; prod real pide infra, disclaimer, resiliencia, sync/hábito.

## Cambios (docs)

- ADRs: `gps-session`, `tts-elevenlabs`
- `state/current.md` + `state/ship-beta-p0.md`
- `AGENTS.md`, `gotchas/known.md`, `contexto/decisiones.md`, README HTTPS opt-in

## Next

Implementar ítems A/C del checklist: disclaimer UX → ErrorBoundary/cuota → copy privacidad GPS.
