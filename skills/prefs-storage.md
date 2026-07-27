# Skill: Preferencias y storage

## Cuándo

Onboarding, Config, keys `alyo_*`, migraciones.

## Cargar

1. `src/data/authStorage.ts` + `src/data/preferences.ts` + `src/types.ts`
2. `gotchas/known.md` (Pau, intervals, avatar, completedAt)
3. Call sites: `App.tsx`, `AuthScreen.tsx`, `MasTab.tsx`, `Onboarding.tsx`

## Procedimiento

1. Toda pref nueva → tipo en `UserPreferences` + default + `normalizePreferences` + UI onboarding/config.
2. Persistir vía `savePreferences` / `completeOnboarding`; keys namespaced con `activeUserKey` / sesión activa.
3. Sessions: incluir `completedAt` ISO al guardar; key `alyo_sessions__{email}`.
4. Auth demo: `registerUser` / `loginUser` / `logoutUser`; migración legacy en primer login.
5. Validar gates: `hasActiveSession()` → `hasValidUserProfile()`.
6. `?fresh=1` limpia todo `alyo_*`; `?onboarding=1` solo re-onboard del usuario activo.

## DoD

Round-trip load/save; legacy no corrompe; coach lee prefs nuevas.
