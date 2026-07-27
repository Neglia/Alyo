# Skill: Cerrar sesión importante

## Cuándo

Fin de trabajo con decisiones, features o bugs no triviales.

## Hacer (mínimo)

1. Actualizar `state/current.md` (hecho / pendiente / blockers).
2. Si hubo decisión de producto/diseño/arquitectura:
   - Crear `decisions/YYYY-MM-DD-slug.md` (contexto → decisión → consecuencias)
   - Link en `contexto/decisiones.md`
3. Si hubo bug/trampa nueva → fila en `gotchas/known.md`.
4. Comprimir sesión en `logs/YYYY-MM-DD-slug.md` (≤40 líneas: objetivo, cambios, decisiones, next).
5. Si el procedimiento se repitió → skill nuevo o actualizar existente.
6. No inflar `AGENTS.md` salvo invariante nueva.

## No hacer

Pegar transcripts largos · duplicar design.md entero · “actualizar todo por las dudas”.
