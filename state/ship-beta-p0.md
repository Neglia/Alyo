# Checklist P0 — ship beta (Alyo)

**Meta:** beta usable en celu real (HTTPS), sin mentir métricas ni romper el flujo curso.  
**No es:** producción con cuentas/sync/push. Eso es P1+ (ver `state/current.md`).

## A. Confianza y copy (producto)

- [x] Disclaimer médico/seguridad visible (onboarding paso final + Más → Config); copy en `safetyCopy.ts`
- [x] Copy de permiso ubicación: qué usa Alyo (distancia/ritmo en dispositivo) y qué no sube
- [x] Badge siempre honesto: nunca “GPS activo” con métricas simuladas (código existente + aviso denegado)
- [x] Si fallback a demo: usuario entiende por qué (denegado / sin HTTPS / forzado)

## B. Infra mínima

- [ ] Frontend en hosting HTTPS (no IP `http://`)
- [ ] Proxy TTS desplegado o documentado como “opcional”; key solo server-side
- [ ] Rate limit / tope de chars en `/api/tts` (ya hay max 800; revisar abuse en host público)
- [ ] `.env` fuera del repo; `.env.example` al día
- [ ] Health check TTS (`/api/tts/health`) monitoreable en deploy

## C. Resiliencia

- [x] `ErrorBoundary` en shell (crash ≠ pantalla blanca a mitad de sesión)
- [x] Catch cuota `localStorage` (avatar base64); degradar sin romper prefs
- [ ] Sesión: al error de GPS mid-run, mantener timer y marcar demo sin resetear a 0 sin aviso
- [ ] `npm run lint` limpio en release
- [x] `prefers-reduced-motion` + focus-visible + Escape overlays
- [x] Tests mínimos coach (`npm test`)
- [x] Sin `@google/genai` en runtime

## D. GPS / sesión (smoke celu)

- [ ] `VITE_DEV_HTTPS=1` (o tunnel HTTPS) → permiso ubicación aparece
- [ ] Badge **GPS activo** al caminar; distancia sube con movimiento real
- [ ] Denegar permiso → demo + mensaje claro
- [ ] Force demo en Config → siempre simulado (clase)
- [ ] Wake Lock: pantalla no se apaga en sesión activa (best-effort)

## E. Voz (smoke)

- [ ] Sin `npm run server` / sin key → Web Speech (o silencio) sin romper UI
- [ ] Con server + key → audio ElevenLabs en un aliento
- [ ] Mute / `voiceEnabled=false` no habla
- [ ] Pause/fin cancela audio en curso

## F. Fuera de P0 beta (no bloquear)

- Cuentas / sync · mapa/polyline · push reales · background tracking nativo · analytics · tests coach · quitar `@google/genai` · PWA offline completa
