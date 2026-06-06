# AGENT_STATE.md — Estado operativo de Totarikus

> Última actualización: 2026-06-06 — por Claude (Cowork) — sesión autónoma: redacción de docs/AUTH_PROGRESS_PLAN.md

## Snapshot actual
- Rama: `master`
- Último commit local estable: `f322c935616e868e89ffda7715b53f7dce4260f5` ("chore: enforce lf line endings") — pendiente de un nuevo commit de documentación, ver abajo
- Árbol: con cambios de documentación de planificación pendientes de commit (ver "Qué se hizo en la sesión más reciente")
- `.git/index.lock`: resuelto y eliminado
- `.gitattributes`: commiteado, fuerza LF
- `npm run validate`: pasando — 7/7 PASS
- Producción: https://totarikus.vercel.app/ (proyecto Vercel vinculado, CLI sin sesión autenticada)

> **Importante**: el último commit local estable NO implica que esté desplegado en producción. Vercel no redespliega automáticamente solo porque exista un commit local — cualquier commit nuevo requiere un deploy explícito (y aprobado por Franco) para llegar a https://totarikus.vercel.app/. Antes de asumir "esto ya está en producción", verificar el estado real del deploy en Vercel.

## Qué se hizo en la sesión más reciente
- Auditoría completa de accesos/herramientas disponibles para el agente delegado.
- Higiene de repositorio: eliminación de `.git/index.lock` huérfano, limpieza de ruido CRLF/LF en `index.html` y `src/session.js` (idénticos a HEAD salvo fin de línea), creación y commit de `.gitattributes`.
- Plan técnico (v1 + ajustes v2) para cuentas de usuario + progreso persistente con Supabase — aprobado por Franco con ajustes de alcance (ver DECISIONS.md).
- Propuesta y creación de esta estructura de documentación operativa de 5 archivos.
- **Sesión autónoma 2026-06-06**: se redactó `docs/AUTH_PROGRESS_PLAN.md` — un plan técnico detallado (20 secciones: arquitectura, evaluación de Supabase/RLS, alternativas descartadas, modelo de datos, SQL de tablas y políticas RLS, claves/configuración, modo invitado, eventos de progreso, regla de desbloqueo, archivos a tocar/no tocar, riesgos, checklist de pruebas, fases, decisiones abiertas y datos que debe aportar Franco) que desarrolla en detalle el plan ya aprobado en DECISIONS.md. **No se implementó nada de código ni se creó ningún proyecto Supabase**: es exclusivamente documentación de planificación. Se actualizaron también `TASKS.md` (nuevo ítem pendiente, no en curso) y este archivo. **`DECISIONS.md` no fue modificado** — el documento identifica decisiones de implementación más finas (sección 19) que aún requieren aprobación explícita de Franco y no las da por aprobadas.

## Pendiente / a medio camino
- Cambios pendientes de commit: `docs/AUTH_PROGRESS_PLAN.md` (nuevo), `TASKS.md` y `AGENT_STATE.md` (actualizados) — todos archivos de documentación de planificación, ningún cambio de código de aplicación.
- Plan de cuentas de usuario: aprobado a nivel de arquitectura (ver DECISIONS.md); ahora también desarrollado en detalle técnico en `docs/AUTH_PROGRESS_PLAN.md`. Implementación NO iniciada.

## Bloqueadores activos
- Falta que Franco cree el proyecto Supabase y comparta `SUPABASE_URL`/`SUPABASE_ANON_KEY` para iniciar Fase 0.
- Antes de iniciar Fase 0, conviene que Franco revise y confirme las "decisiones de implementación más finas" listadas en la sección 19 de `docs/AUTH_PROGRESS_PLAN.md` (forma de incorporar el SDK, nombres de archivos nuevos, tipo de PK para `exercise_events`, reglas del nickname, diseño visual de paneles de auth).

## Próxima acción segura para retomar
1. Confirmar con Franco si `docs/AUTH_PROGRESS_PLAN.md` refleja correctamente el plan, y si autoriza el commit de la documentación de planificación (`docs/AUTH_PROGRESS_PLAN.md`, `TASKS.md`, `AGENT_STATE.md`).
2. Confirmar con Franco si el proyecto Supabase ya existe y revisar con él las decisiones abiertas de la sección 19 del plan. Si todo está confirmado → Fase 0 (ver TASKS.md): agregar cliente/config de Supabase, sin tocar pantallas existentes.
