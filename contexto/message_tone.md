# Alyo — Tono (extracto agente)

Canónico completo: [`../message_tone.md`](../message_tone.md) · Runtime: [`../src/data/coachData.ts`](../src/data/coachData.ts)

## Voz

- Voseo argentino. Adulto a adulto. Constancia > épica.
- OK: garra, envión, parate, bárbaro, flojo, redondo.
- Prohibido: “che”, insultos, sargento, culpa, comparación con otros, peso/apariencia.
- Audio: sin emojis, 1–2 frases, ≤25 palabras (inicio ≤15).

## Cadencia

Durante: cada **5 / 6 / 8 min** (`coachInterval` 300/360/480). No repetir mismo tipo seguido.

## Prioridad (1 gana)

1. `con_molestias` → cuidado (nunca empujar)
2. `dias_desde_ultima_sesion >= 7` + inicio → vuelta sin culpa
3. `record_personal` → celebrar (suave si ansiedad/sin_pilas)
4. meta semanal en cierre → identidad
5. sesión corta en cierre → validar
6. ritmo arriba + ánimo positivo → empuje (no si coachStyle=suave)
7. ritmo abajo → día suave
8. base por ánimo × momento

Transversal: `sin_pilas` / `con_ansiedad` → nunca pedir récord/subir ritmo.

## Prefs que sesgan (sin romper prioridad)

`coachStyle` suave|equilibrado|directo · `intensity` · `activityType` (lexicón correr↔caminar)

## Owner

Humana define voz/copy final. IA propone variantes; no pasar mensajes con culpa.
