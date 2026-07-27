# ADR: Sesión real con GPS (P1)

**Fecha:** 2026-07-25  
**Estado:** aceptada  
**Supersede parcial:** “sin GPS” en demo-honesty (el badge demo permanece; GPS es default cuando hay permiso + HTTPS)

## Contexto

El prototipo solo simulaba distancia/ritmo. Para una sesión creíble (entrega + uso en celu) hace falta geolocation web, con fallback honesto a demo.

## Decisión

- Tracker en `src/lib/geoTracking.ts`: Haversine, filtro precisión (~65 m), anti-glitch velocidad, pace en sesión.
- UI: badge **GPS activo** vs **Modo demo · métricas simuladas**; botón **Activar GPS** si hace falta gesto.
- Fallback a demo: permiso denegado, error, timeout (~20 s), contexto inseguro (`http://` LAN).
- `prefs.forceDemoMetrics`: fuerza simulación (clase / proyector).
- Wake Lock durante sesión no pausada (`src/lib/wakeLock.ts`).
- Sin mapa/polyline ni backend de tracks (fuera de alcance P1).
- GPS exige origen seguro: prod HTTPS; local LAN → `VITE_DEV_HTTPS=1`.

## Consecuencias

- Coach e historial pueden usar métricas reales cuando el modo es GPS.
- Documentar fricción certificado self-signed en celu.
- AGENTS / state dejan de listar “GPS” como prohibido; sigue prohibido inventar notifs/push y mentir el badge.
