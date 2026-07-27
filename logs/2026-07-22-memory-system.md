# Log 2026-07-22 — Sistema de memoria agente

**Objetivo:** Persistencia de contexto entre sesiones (bajo token).

**Hecho:** `AGENTS.md` + `contexto/{design,message_tone,decisiones}` + `decisions/` + `state/` + `skills/` + `gotchas/` + `logs/` + regla Cursor alwaysApply.

**Decisión:** extractos densos en `contexto/`; canónicos largos siguen en raíz (`design.md`, `message_tone.md`).

**Next:** usar arranque “Lee AGENTS.md + state/current.md”; cerrar sesiones con `skills/session-close.md`.
