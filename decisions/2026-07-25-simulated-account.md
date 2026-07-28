# ADR: Cuenta simulada local (demo day)

**Fecha:** 2026-07-25  
**Estado:** supersedida por [2026-07-28-no-auth-mvp](2026-07-28-no-auth-mvp.md)

## Contexto

Para demo day y deploy estático hace falta sensación de “crear cuenta / ingresar” y separar datos por usuario, sin backend ni sync entre celulares.

## Decisión

- Auth 100% en `localStorage`: `alyo_users` + `alyo_session`.
- Prefs, onboarded, sesiones, avatar y notifs **namespaced** por email (`alyo_*__email`).
- Password solo local (demo); copy: no usar contraseña real; datos viven en este dispositivo.
- Flujo: splash (siempre) → auth si no hay sesión → onboarding si falta perfil → shell.
- Cerrar sesión: limpia `alyo_session`, conserva datos del usuario en el dispositivo.
- Sync entre celulares / backend = P1+ (otro ADR).

## Consecuencias

- `authStorage.ts`, `AuthScreen.tsx`, gate en `App.tsx`.
- Migración: legacy sin namespace se asocia al primer registro/login.
- `?fresh=1` limpia auth + keys `alyo_*`.
