# ADR: Splash + cover de bienvenida

**Fecha:** 2026-07-22  
**Estado:** aceptada

## Contexto

Faltaba ritual de entrada de marca; onboarding solo no alcanzaba para identidad.

## Decisión

- Splash “Alyo” en **cada** apertura (también usuarios ya onboarded).
- Luego cover: “Tu coach de aliento adaptativo” + footprints/path animado.
- Si no onboarded → onboarding; si sí → shell.

## Consecuencias

- `WelcomeFlow.tsx` / `AlyoSplash`; no cambiar tokens del DS.
