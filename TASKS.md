# TASKS.md — Tablero de trabajo de Totarikus

> Estados: pendiente · en curso · bloqueada · completada

## Higiene de repositorio
- [x] Resolver `.git/index.lock` y ruido CRLF/LF — completada (`f322c935616e868e89ffda7715b53f7dce4260f5`). Ver DECISIONS.md.
- [x] Crear documentación operativa de coordinación (AGENTS.md, AGENT_STATE.md, DECISIONS.md, TASKS.md, VALIDATION.md) — completada. Ver DECISIONS.md.

## Documentación de planificación
- [ ] Redactar plan técnico detallado de cuentas/progreso/desbloqueo en `docs/AUTH_PROGRESS_PLAN.md` (20 secciones: arquitectura, modelo de datos, SQL de tablas y RLS, fases, riesgos, checklist, decisiones abiertas, datos que debe aportar Franco) — **pendiente de revisión de Franco**. No es trabajo en curso ni implementación: es documentación de diseño que desarrolla en detalle el plan ya aprobado en DECISIONS.md, e identifica decisiones de implementación más finas (sección 19 del documento) que aún requieren confirmación de Franco antes de tocar código.

## Feature: cuentas de usuario + progreso persistente
Plan aprobado por Franco (ver DECISIONS.md). Detalle técnico ampliado en `docs/AUTH_PROGRESS_PLAN.md`. Fases:

- [ ] **Fase 0 — Setup sin UI**: Franco crea proyecto Supabase y comparte `SUPABASE_URL`/`SUPABASE_ANON_KEY`; agente agrega cliente/config de Supabase y dependencia `@supabase/supabase-js` si corresponde; sin tocar pantallas existentes. — **bloqueada**: esperando que Franco cree el proyecto.
- [ ] **Fase 1 — Esquema de base de datos**: SQL de tablas `profiles`/`exercise_events`, trigger de perfil, políticas RLS — directo en el dashboard de Supabase, sin tocar el repo.
- [ ] **Fase 2 — Auth opcional + nickname**: pantallas de registro/login/logout, verificación de nickname disponible, mostrar nickname con sesión activa.
- [ ] **Fase 3 — Emisión de eventos**: `session.js` emite `seen`/`attempted`/`completed`, solo con sesión activa.
- [ ] **Fase 4 — Desbloqueo progresivo real**: combinar eventos del usuario + qué campañas tienen contenido real.
- [ ] **Fase 5 — QA cross-device y pulido**.

## Próxima acción segura
Confirmar con Franco si el proyecto Supabase ya está creado. Si sí → Fase 0.
