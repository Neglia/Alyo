# ADR: Sin Gemini en runtime (quitar dep residual)

**Fecha:** 2026-07-25  
**Estado:** aceptada

## Contexto

Quedaba `@google/genai` y `GEMINI_API_KEY` en el proyecto aunque el coach corre por reglas locales (`coachData.ts`). Generaba falsa dependencia de API key y ruido en installs.

## Decisión

- Remover `@google/genai` de `package.json`.
- Sacar `GEMINI_API_KEY` / `APP_URL` de `.env.example`.
- No reintroducir Gemini runtime sin ADR nuevo.

## Consecuencias

- Demo y beta no necesitan `.env` de Google.
- TTS sigue opcional vía ElevenLabs proxy.
