# Skill: Preferencias y storage

## Cuándo

Onboarding, Config, keys `alyo_*`, migraciones.

## Cargar

1. `src/data/authStorage.ts` + `src/data/preferences.ts` + `src/types.ts`
2. `gotchas/known.md` (Pau, intervals, avatar, completedAt)
3. Call sites: `App.tsx`, `MasTab.tsx`, `Onboarding.tsx`

## Procedimiento

1. Toda pref nueva → tipo en `UserPreferences` + default + `normalizePreferences` + UI onboarding/config.
2. Persistir vía `savePreferences` / `completeOnboarding`; keys **sin namespace** (`activeUserKey` = key base).
3. Sessions: incluir `completedAt` ISO al guardar; key `alyo_sessions`.
4. Sin auth demo: un perfil local; `migrateScopedToUnscoped` one-shot si quedan keys `alyo_*__email`.
5. Gate: `hasValidUserProfile()` (onboarded + nombre ≥2). Flujo: splash → onboarding si hace falta → shell.
6. `?fresh=1` limpia todo `alyo_*`; `?onboarding=1` solo limpia onboarded/prefs del perfil local.

## DoD

Round-trip load/save; legacy scoped no corrompe; coach lee prefs nuevas.
