# Gotchas conocidos

| Síntoma | Causa | Fix / evitar |
|---------|-------|----------------|
| Meta semanal en 0 con historial viejo | Sessions sin `completedAt` | Guardar siempre `completedAt` ISO; no contar legacy |
| Mensajes cada pocos segundos | Interval legacy 15–120s | Solo 300/360/480; `normalizePreferences` migra a 300 |
| PR falso | Antes: mood energía + `Math.random` | Usar `isPersonalRecordPace` vs historial |
| Nombre “Pau” reaparece | Demo seed viejo | Tratar como vacío; `hasValidUserProfile` |
| Avatar rompe storage | Base64 grande en `localStorage` | `compressAvatarDataUrl` + `safeSetItem` (si cuota: dropea foto, no prefs) |
| Crash = pantalla blanca | Error de render sin boundary | `ErrorBoundary` en `main.tsx` → “Algo se trabó” + Recargar |
| TTS no suena / voz rara | `speechSynthesis` OS-dependent | Fallback silencioso; no asumir es-AR |
| ElevenLabs no suena | Proxy apagado / sin key / `/api` no proxied | `npm run server` + `.env`; sin eso → Web Speech |
| GPS no pide permiso en celu | Origen `http://192.168.x.x` (no secure) | `VITE_DEV_HTTPS=1` o túnel HTTPS; ver badge “GPS requiere HTTPS” |
| GPS en desktop “no anda” | Precisión Wi‑Fi / sin movimiento | Probar en celu o Forzar métricas demo |
| “Avisos motivacionales” suenan a push | Solo mensajes in-workout | Copy UI claro; no implementar push sin ADR |
| Gemini “falta API key” | Dep env legacy; coach es local | No requerir `.env` para demo |
| Desktop “roto” | Frame móvil intencional | No convertir a layout desktop ancho |
| Contar semana con `date` string | Formato display ≠ timestamp | Usar `completedAt` + `startOfWeek` lunes |
| Romper MasTab al editar perfil | Handlers avatar/save frágiles | Editar con cuidado; verificar `handleAvatarChange`/`handleSaveProfile` |
| Prefs solo en `alyo_*__email` | Era de cuenta demo namespaced | `migrateScopedToUnscoped()` al boot; keys canónicas sin namespace |
| `?fresh=1` no limpia todo | Antes solo onboarded/prefs | `clearAllAlyoStorage()` borra todo `alyo_*` |
| Primera sesión dice “Volviste” | `daysSinceLastSession([])` devolvía 8 → Rule 2 | Vacío → `null`; pool primera sesión en inicio |
