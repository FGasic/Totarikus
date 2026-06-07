# TASKS.md — Tablero de trabajo de Totarikus

> Estados: pendiente · en curso · bloqueada · completada

## Higiene de repositorio
- [x] Resolver `.git/index.lock` y ruido CRLF/LF — completada (`f322c935616e868e89ffda7715b53f7dce4260f5`). Ver DECISIONS.md.
- [x] Crear documentación operativa de coordinación (AGENTS.md, AGENT_STATE.md, DECISIONS.md, TASKS.md, VALIDATION.md) — completada. Ver DECISIONS.md.

## Documentación de planificación
- [x] Redactar plan técnico detallado de cuentas/progreso/desbloqueo en `docs/AUTH_PROGRESS_PLAN.md` (20 secciones) — completada. Ver DECISIONS.md.
- [x] Aprobar las decisiones de implementación más finas identificadas en la sección 19 del plan (SDK por CDN con versión fija, archivos frontend `src/supabase-config.js`/`src/supabase-client.js`/`src/auth.js`, PK `bigint identity` para `exercise_events`, reglas de nickname 3–24 caracteres alfanuméricos+`_`/`-`, principio de diseño visual mínimo para auth, avance fase por fase) — **aprobadas por Franco**. Ver DECISIONS.md, entrada "Decisiones de implementación para arquitectura de cuentas/progreso".

## Feature: cuentas de usuario + progreso persistente
Arquitectura base y decisiones de implementación aprobadas por Franco (ver DECISIONS.md y `docs/AUTH_PROGRESS_PLAN.md`). Fases:

- [x] **Fase 0 — Setup sin UI**: **completada y verificada (2026-06-07)**. Franco creó el proyecto Supabase y compartió `SUPABASE_URL`/`SUPABASE_PUBLISHABLE_KEY`. Se agregó el SDK de `@supabase/supabase-js` por CDN con versión fija (`2.107.0`), `src/supabase-config.js` y `src/supabase-client.js` (cliente con fallback triple a modo invitado). Sin UI de login, sin tablas, sin lógica de progreso, sin cambios al flujo de ajedrez ni al diseño visual, sin deploy — exactamente el alcance acordado. Verificado con `npm run validate` (PASS 7/7) y con servidor estático local: la web carga normal, consola limpia, `window.TotarikusSupabase` se inicializa correctamente con las credenciales reales, y el modo invitado degrada limpiamente en sus dos ramas de fallback (SDK ausente / config ausente). Franco aprobó Fase 0 y autorizó el commit `feat: add Supabase client bootstrap with guest-mode fallback`. Ver AGENT_STATE.md para el detalle completo.
- [ ] **Fase 1 — Esquema de base de datos**: pendiente — **requiere autorización explícita de Franco para iniciar** (no se avanza automáticamente tras Fase 0). SQL de tablas `profiles`/`exercise_events` (PK `bigint generated always as identity`), trigger de perfil, políticas RLS — directo en el dashboard de Supabase, sin tocar el repo.
- [ ] **Fase 2 — Auth opcional + nickname**: pantallas de registro/login/logout, verificación de nickname disponible (3–24 caracteres, alfanuméricos + `_`/`-`), mostrar nickname con sesión activa. UI mínima y no intrusiva — requiere propuesta visual breve y aprobación separada antes de implementarse.
- [ ] **Fase 3 — Emisión de eventos**: `session.js` emite `seen`/`attempted`/`completed`, solo con sesión activa.
- [ ] **Fase 4 — Desbloqueo progresivo real**: combinar eventos del usuario + qué campañas tienen contenido real.
- [ ] **Fase 5 — QA cross-device y pulido**.

## Próxima acción segura
Fase 0 completada, verificada y aprobada por Franco. Sin bloqueadores técnicos activos. El siguiente paso es **Fase 1 — Esquema de base de datos**, que requiere autorización explícita de Franco para iniciar (no se avanza de fase automáticamente). Cada fase se implementa solo con autorización explícita y termina con `npm run validate` + reporte antes de cualquier commit/deploy.
