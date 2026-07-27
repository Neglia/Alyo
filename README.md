# Alyo — Coach de fitness emocional

Prototipo de curso: coach de aliento en tono rioplatense para caminar o correr.  
UI + onboarding + sesión con mensajes adaptativos, GPS opcional y voz (Web Speech / ElevenLabs).

## Qué es (y qué no es)

- **Sí:** flujo de producto (splash, onboarding, entrenar, resumen) con **sesión real (P1)** cuando hay GPS.
- **No:** app de producción completa (sin cuentas/sync, sin mapa de recorrido). El coach usa reglas locales (`coachData.ts`), no Gemini en runtime.

## Correr en local

**Requisito:** Node.js

1. `npm install`
2. `npm run dev` → **http://localhost:3000/** (HTTP por defecto; Simple Browser / desktop OK)

### Probar GPS en el celular (importante)

Chrome/Safari **no piden permiso de ubicación** en `http://192.168.x.x` (no es contexto seguro). Por eso hace falta **HTTPS**.

1. PC y celu en la **misma Wi‑Fi**.
2. Arrancá con HTTPS de desarrollo:  
   `VITE_DEV_HTTPS=1 npm run dev`  
   (Windows PowerShell: `$env:VITE_DEV_HTTPS=1; npm run dev`)
3. Abrí la URL **Network** con `https://` (ej. `https://192.168.1.13:3000/`).
4. En el celu aceptá el aviso de certificado (Avanzado → continuar).
5. Arrancá un entrenamiento: diálogo de **ubicación** o botón **Activar GPS**.
6. Badge esperado: **GPS activo**.

Si abrís por `http://` en la IP de la red, Alyo muestra el aviso *“GPS requiere HTTPS”* y queda en demo.

- En **desktop** el GPS casi no sirve; usá el celu o **Más → Config → Forzar métricas demo**.
- **Wake Lock** intenta mantener la pantalla encendida mientras la sesión corre (no pausada).

### Voz ElevenLabs (opcional)

1. Copiá `.env.example` → `.env` y poné `ELEVENLABS_API_KEY`.
2. En otra terminal: `npm run server` (proxy TTS en `:3002`; Vite reenvía `/api`).
3. Con voz activada, los alientos usan ElevenLabs; si no hay key o el server está apagado → **Web Speech**.

No subas `.env` con secretos al repo.

## Stack

React 19 · Vite · Tailwind · Motion · Lucide · Express (solo proxy TTS)

## P0 — Honestidad

- Meta semanal con fechas reales (`completedAt`).
- Frecuencia de aliento: 5 / 6 / 8 min.
- Datos en `localStorage`.

## P1 — Sesión real (checklist)

- [x] GPS (distancia/ritmo) con filtro de precisión.
- [x] Wake Lock durante la sesión activa.
- [x] Métricas unificadas hacia el coach e historial.
- [x] Modo demo automático + **Forzar métricas demo** en Config.
- [x] Badge de estado + aviso si el origen no es HTTPS.
