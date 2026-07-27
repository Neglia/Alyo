# Skill: Copy del coach

## Cuándo

Crear/editar mensajes de aliento, moods, summaries.

## Cargar

1. `contexto/message_tone.md` (o `message_tone.md` si hace falta profundidad)
2. `src/data/coachData.ts` (solo sección a tocar)
3. Opcional: `gotchas/known.md` filas de cadence/PR

## Procedimiento

1. Respetar orden de 8 reglas; no meter copy que las contradiga.
2. Voseo; ≤25 palabras (inicio ≤15); sin culpa/sargento/emojis audio.
3. Si es variante: proponer 2–3 opciones; humana elige (ficha4d: no delegar voz final).
4. Adaptar lexicón correr/caminar vía `applyActivityLexicon` o equivalente.
5. No hardcodear meta=3; usar variables de rendimiento/prefs.

## DoD

Mensaje pasa checklist de `message_tone.md` §2 + §8; no rompe prioridad.
