# Skill: UI / design system

## Cuándo

Layouts, componentes, estilos, onboarding visual, modales.

## Cargar

1. `contexto/design.md`
2. `src/index.css` (tokens)
3. Componente hermano similar (MoodSelector / Onboarding / modal abandon) como referencia
4. Solo el/los `.tsx` a editar

## Procedimiento

1. Reusar tokens `brand-*` y patrones existentes; no hex sueltos salvo ya en DS.
2. Botones: `rounded-full`, sentence-case, primary=gradiente, secondary=outline.
3. Sin glows, sin ALL-CAPS, sin tipografías nuevas.
4. Mantener frame móvil; no rediseñar a desktop dashboard.
5. Motion: sutil (fade/scale/spring); no ruido.

## DoD

Visual indistinguible del DS; flujo no roto; sin tokens inventados.
