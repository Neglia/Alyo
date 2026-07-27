---
name: Violet-to-Blue
colors:
  surface: '#1B1D2E'
  surface-dim: '#111320'
  surface-bright: '#242739'
  surface-container-lowest: '#0A0C1C'
  surface-container-low: '#1B1D2E'
  surface-container: '#242739'
  surface-container-high: '#2F3350'
  surface-container-highest: '#3F446D'
  on-surface: '#ECEDF7'
  on-surface-variant: '#9BA0BC'
  inverse-surface: '#ECEDF7'
  inverse-on-surface: '#111320'
  outline: '#2F3350'
  outline-variant: '#1B1D2E'
  surface-tint: '#7C8CFF'
  primary: '#7C8CFF'
  on-primary: '#0A0C1C'
  primary-container: '#8B5CF6'
  on-primary-container: '#ECEDF7'
  inverse-primary: '#3B82F6'
  secondary: '#5B9BD5'
  on-secondary: '#0A0C1C'
  secondary-container: '#242739'
  on-secondary-container: '#9BA0BC'
  tertiary: '#3B82F6'
  on-tertiary: '#0A0C1C'
  tertiary-container: '#262A44'
  on-tertiary-container: '#ECEDF7'
  error: '#FF7C7C'
  on-error: '#400000'
  error-container: '#800000'
  on-error-container: '#FFC0C0'
  primary-fixed: '#8B5CF6'
  primary-fixed-dim: '#7C8CFF'
  on-primary-fixed: '#0A0C1C'
  on-primary-fixed-variant: '#3B82F6'
  secondary-fixed: '#5B9BD5'
  secondary-fixed-dim: '#5B9BD5'
  on-secondary-fixed: '#0A0C1C'
  on-secondary-fixed-variant: '#242739'
  tertiary-fixed: '#3B82F6'
  tertiary-fixed-dim: '#3B82F6'
  on-tertiary-fixed: '#0A0C1C'
  on-tertiary-fixed-variant: '#262A44'
  background: '#111320'
  on-background: '#ECEDF7'
  surface-variant: '#242739'
typography:
  headline-xl:
    fontFamily: Poppins
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Poppins
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Poppins
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  body-md:
    fontFamily: Poppins
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Poppins
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Poppins
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.1em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  base: 8px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 40px
  max-width: 1280px
---

## Brand & Style

This design system targets high-performance sports and fitness platforms. The brand personality is aggressive, energetic, and precise, designed to evoke a sense of urgency and elite athleticism. 

The aesthetic is a fusion of **Modern Corporate** structure and **High-Contrast Bold** accents. It utilizes a deep, tech-focused dark mode foundation to allow the vibrant primary color to pop, creating a focused environment where performance data and calls-to-action are impossible to ignore. The UI should feel like a high-end digital cockpit—utilitarian but premium.

## Colors

The palette is anchored by a high-octane Violet-to-Blue theme (`#7C8CFF` primary, `#8B5CF6` to `#3B82F6` gradient, `#5B9BD5` secondary positive feedback) used exclusively for primary interactions, progress indicators, and critical brand moments. 

- **Primary**: `#7C8CFF` (Bright Violet-Blue). Reserved for key interactive "Action" states.
- **Surface/Secondary**: `#1B1D2E`. The main screen/panel background to reduce eye strain and provide deep modern contrast.
- **Background/Base**: `#111320`. The outermost dark background.
- **Elevated/Tertiary**: `#242739` (Surface container). Used for cards, headers, and floating containers to create depth.
- **Text/Neutral**: High-purity modern white/light-grey (`#ECEDF7`) for maximum legibility, with reduced opacity or variant tints (`#9BA0BC`) for secondary and tertiary hierarchies.

## Typography

The typography system is unified under the **Poppins** family to provide a geometric, clean, and highly professional appearance across all layers of the interface.

- **Headlines**: Use **Poppins** in Bold weights. The geometric construction conveys stability and modern power. Use tight letter-spacing for large titles to maintain visual impact.
- **Body**: Use **Poppins** in Regular weight. This ensures a consistent brand voice between marketing and functional UI, remaining highly readable for performance metrics.
- **Data/Labels**: Use **Poppins** in SemiBold or Bold, often in all-caps for labels. By using the same geometric sans-serif for data as headlines, the system achieves a more integrated and premium "corporate athletic" feel.

## Layout & Spacing

The design system utilizes a **Fluid Grid** model based on an 8px square rhythm. 

- **Desktop**: 12-column grid with a 1280px max-width. Large 40px margins provide "breathing room" for high-intensity content.
- **Mobile**: 4-column grid with 16px gutters.
- **Alignment**: Elements should strictly align to the grid to maintain the "engineered" look. Use heavy vertical padding (64px+) between major sections to emphasize the minimalist, focused approach.

## Elevation & Depth

In this dark-themed sporty aesthetic, depth is achieved through **Tonal Layers** rather than traditional shadows.

- **Level 0**: Background (`#111320`).
- **Level 1**: Primary containers (`#1B1D2E`).
- **Level 2**: Inset components or hovered cards (`#242739`).
- **Accent Depth**: To ensure maximum clarity and a pristine flat finish, glowing shadows or glowing LED effects are strictly avoided. Depth is achieved solely through sharp, clean tonal contrasts, high-contrast border strokes, and subtle color-tinted background fills.
- **Outlines**: Use 1px solid strokes in `#2F3350` for card boundaries to keep the UI crisp without adding visual weight.

## Shapes

The shape language is **Pill-shaped**, providing a highly modern and fluid container style that contrasts with the vibrant color palette. The 1rem (16px) base radius makes the interface feel sleek, high-tech, and friendly. This significant curvature creates a "lifestyle" aesthetic, ensuring the platform feels premium and contemporary rather than purely utilitarian.

## Components & Button Hierarchy Rules

- **Shape & Casing**: All interactive buttons use a rounded pill shape (`rounded-full` / `100%`) and must **never use ALL-CAPS (uppercase)** labels to ensure a cleaner, high-end look.
- **Primary Buttons**: Background gradient (`#8B5CF6` to `#3B82F6`) with `#0A0C1C` text. Use SemiBold, lowercase or sentence-case Poppins for the label. Shape is always fully rounded (`rounded-full`). No glowing or drop shadows are applied. (e.g. "Empezar entrenamiento", "Iniciar primer entrenamiento", "Detener").
- **Secondary Buttons**: Transparent background with an outline border (such as a 1px `border-brand-primary/40` or `border-brand-primary/60`) and sentence-case text without icons. (e.g. "Volver al Inicio", "Pausar", "Reanudar").
- **Interactive Action Icons**: Icons are reserved strictly for supportive or dynamic actions (e.g. playing/pausing a timer, navigating with arrows). Secondary return-home flows and static configuration submits must not include an icon to maintain clean, clutter-free typography.
- **Input Fields**: Background utilizes a subtle screen-transparent dark color blend (`bg-brand-screen/60`) with a smooth rounded design (`rounded-full`) and semi-transparent borders (`border-brand-surface-light/80`), transitioning smoothly to high opacity and bright border on focus.
- **Auto-Saving Flows**: Post-workout summaries completely bypass explicit click-to-save buttons to minimize friction. Data is stored automatically upon completion, allowing users to exit via a clean secondary text button directly to the main view.
- **Cards**: Background `#1B1D2E` or `#242739`. No shadows. Use a 1px border. Headlines within cards should be Poppins Bold. Shape should be `rounded-lg` (32px) for major dashboard components.
- **Chips/Status**: Use Poppins SemiBold for labels. For "Live" or "Active" states, use the Violet-to-Blue primary color with a small pulsing dot icon.
- **Progress Bars**: Track color `#262A44`, Indicator color `#7C8CFF`. Use pill-shaped ends for the indicator to match the container's 16px radius.
