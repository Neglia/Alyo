# Alyo — Design (extracto agente)

Canónico completo: [`../design.md`](../design.md) · Tokens CSS: [`../src/index.css`](../src/index.css)

## Tokens clave

| Rol | Valor |
|-----|--------|
| Primary | `#7C8CFF` → hover `#5B6DFF` |
| Gradiente CTA | `#8B5CF6` → `#3B82F6` |
| BG outer / screen / surface / border | `#111320` / `#1B1D2E` / `#242739` / `#2F3350` |
| Text | `#ECEDF7` · muted `#9BA0BC` · on-accent `#0A0C1C` |
| Progress track | `#262A44` |
| Font | Poppins (única) |
| Radius btn | `rounded-full` · cards mayores `rounded-lg`/`rounded-2xl` |

Clases: `bg-brand-primary`, `bg-brand-screen`, `bg-brand-surface`, `border-brand-surface-light`, `text-brand-text-onaccent`, `.brand-gradient`.

## Reglas UI duras

- Botones pill `rounded-full`, **nunca ALL-CAPS**; sentence-case.
- Primary = gradiente + texto oscuro. Secondary = outline/transparente, sin icono innecesario.
- Profundidad por capas tonales + borde 1px; **sin glows / LED shadows**.
- Frame: `max-w-md`, shell móvil; desktop = teléfono centrado (no rediseñar a desktop-app).
- Resumen post-workout: auto-save (sin CTA “Guardar” explícito friccional).
- No inventar colores ni tipografías fuera del DS.

## Forma del producto

Splash tipográfico “Alyo” → cuenta demo (Crear/Ingresar) → cover (“Tu coach de aliento adaptativo”) → onboarding (gate) → shell con tabs Inicio / Entrenar / Más.
