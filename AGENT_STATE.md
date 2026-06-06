# AGENT_STATE.md — Estado operativo de Totarikus

> Última actualización: 2026-06-06 — por Claude (Cowork) — Franco aprobó las decisiones de implementación de la arquitectura Auth/Progress (sección 19 de docs/AUTH_PROGRESS_PLAN.md); registradas en DECISIONS.md. Implementación NO iniciada.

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
- **Sesión autónoma 2026-06-06**: se redactó `docs/AUTH_PROGRESS_PLAN.md` — un plan técnico detallado (20 secciones) que desarrolla en detalle el plan ya aprobado en DECISIONS.md, e identificó 6 "decisiones de implementación más finas" (sección 19) pendientes de aprobación. Se commiteó como `chore: draft auth and progress architecture plan`.
- **Sesión 2026-06-06 (continuación)**: Franco revisó la sección 19 y **aprobó las 6 decisiones de implementación**: (1) SDK de Supabase por CDN con versión fija, con degradación a modo invitado si no carga; (2) archivos frontend `src/supabase-config.js` / `src/supabase-client.js` / `src/auth.js`; (3) PK `bigint generated always as identity` para `exercise_events`; (4) nickname único, 3–24 caracteres, solo letras/números/`_`/`-`, login exclusivamente por email+contraseña; (5) principio de diseño visual mínimo y no intrusivo para auth, con propuesta visual concreta a aprobar por separado antes de implementar UI; (6) avance fase por fase, sin aprobación automática de fases futuras. Estas decisiones quedaron registradas en `DECISIONS.md` (entrada "Decisiones de implementación para arquitectura de cuentas/progreso"). **No se implementó nada de código ni se creó ningún proyecto Supabase** — siguen siendo solo documentación de planificación/coordinación.

## Pendiente / a medio camino
- Cambios pendientes de commit: `DECISIONS.md`, `TASKS.md` y `AGENT_STATE.md` (actualizados) — todos archivos de documentación de coordinación, ningún cambio de código de aplicación.
- Plan de cuentas de usuario: arquitectura base aprobada (ver DECISIONS.md), detalle técnico desarrollado en `docs/AUTH_PROGRESS_PLAN.md`, y ahora también las decisiones de implementación más finas aprobadas y registradas. Implementación NO iniciada — ninguna fase ha comenzado.

## Bloqueadores activos
- Único bloqueador activo: que **Franco cree el proyecto Supabase y comparta `SUPABASE_URL`/`SUPABASE_ANON_KEY`** (nunca la `service_role key`) para destrabar la Fase 0. Las decisiones de arquitectura y de implementación ya están todas aprobadas — no quedan decisiones abiertas conocidas que bloqueen el inicio de la Fase 0.

## Próxima acción segura para retomar
Confirmar con Franco si el proyecto Supabase ya existe. Si sí → iniciar Fase 0 (ver TASKS.md y docs/AUTH_PROGRESS_PLAN.md): agregar cliente/config de Supabase (SDK por CDN, versión fija, con fallback a modo invitado), sin tocar pantallas existentes, y reportar antes de cualquier commit.
