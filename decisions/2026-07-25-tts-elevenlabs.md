# ADR: Voz coach ElevenLabs + fallback Web Speech

**Fecha:** 2026-07-25  
**Estado:** aceptada

## Contexto

`speechSynthesis` es OS-dependent (calidad/voz es-AR inestable). Para demo/P1 se quiere voz más humana sin meter la API key en el browser.

## Decisión

- Cliente: `speakCoachText` en `src/lib/coachVoice.ts` → POST `/api/tts`; si falla → Web Speech (prefer es-AR → es-*).
- Proxy: `server/tts.ts` (Express, `npm run server`, default `:3002`); key solo en `.env` (`ELEVENLABS_API_KEY`).
- Vite proxy `/api` → `localhost:3002`.
- Voz opcional vía `prefs.voiceEnabled` + mute en sesión; cancel al pausar/salir.
- Sin TTS cloud en el build estático solo: sin server/key, el producto sigue usable con Web Speech.

## Consecuencias

- Ship “voz premium” implica hostear el proxy (rate limit, cuota ElevenLabs, monitoreo).
- Costo/latencia por aliento; no cachear audio aún.
- No exponer `ELEVENLABS_API_KEY` en `VITE_*` ni en el cliente.
