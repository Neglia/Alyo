# ADR: Sin cuenta demo en el MVP de curso

**Fecha:** 2026-07-28  
**Estado:** aceptada  
**Supersede:** [2026-07-25-simulated-account](2026-07-25-simulated-account.md)

## Contexto

La cuenta simulada (Crear/Ingresar + keys por email) sumaba fricción sin sync real ni valor para la demo del curso. El gate de producto útil es el onboarding (nombre + prefs).

## Decisión

- Flujo: splash (siempre) → onboarding si falta perfil válido → shell. Sin auth.
- Un solo perfil local: keys sin namespace (`alyo_preferences`, `alyo_onboarded`, `alyo_sessions`, etc.).
- Onboarding una sola vez vía `hasValidUserProfile()` (no por conteo de sesiones).
- Migración one-shot: si hay keys `alyo_*__email` de demos previas y no hay unscoped, copiar al perfil local e ignorar `alyo_users` / `alyo_session`.
- Auth real / sync entre dispositivos = P1+ (otro ADR).

## Consecuencias

- Se quita `AuthScreen` y Cerrar sesión de Más.
- `activeUserKey` siempre devolvió la key base; `clearAllAlyoStorage` / `?fresh=1` / `?onboarding=1` se mantienen.
