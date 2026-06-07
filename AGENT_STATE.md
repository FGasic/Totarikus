# AGENT_STATE.md — Estado operativo de Totarikus

> Última actualización: 2026-06-07 — por Claude (Cowork) — **Fase 0 de Supabase/Auth implementada y verificada localmente**; pendiente de commit con aprobación de Franco.

## Snapshot actual
- Rama: `master`
- Último commit local estable: `2e8a7bd0ad17083f776b8346d25b5005150dad54` ("chore: record auth architecture decisions")
- Árbol: con cambios de **Fase 0** pendientes de commit (ver "Qué se hizo en la sesión más reciente")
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
- **Sesión 2026-06-06 (continuación)**: Franco revisó la sección 19 y **aprobó las 6 decisiones de implementación**: (1) SDK de Supabase por CDN con versión fija, con degradación a modo invitado si no carga; (2) archivos frontend `src/supabase-config.js` / `src/supabase-client.js` / `src/auth.js`; (3) PK `bigint generated always as identity` para `exercise_events`; (4) nickname único, 3–24 caracteres, solo letras/números/`_`/`-`, login exclusivamente por email+contraseña; (5) principio de diseño visual mínimo y no intrusivo para auth, con propuesta visual concreta a aprobar por separado antes de implementar UI; (6) avance fase por fase, sin aprobación automática de fases futuras. Estas decisiones quedaron registradas en `DECISIONS.md` (entrada "Decisiones de implementación para arquitectura de cuentas/progreso") y commiteadas (`2e8a7bd`).
- **Sesión 2026-06-07 — Fase 0 implementada**: Franco creó el proyecto Supabase y compartió las credenciales públicas (`SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`; nunca la secret/service_role key). Se implementó **solo el alcance de Fase 0**:
  - SDK de `@supabase/supabase-js` cargado por CDN (jsdelivr) con **versión fija `2.107.0`** (sin "latest" ni tags flotantes), agregado en `index.html` de forma síncrona y en el orden correcto (antes de los scripts que dependen de él).
  - `src/supabase-config.js` (nuevo): expone `window.TOTARIKUS_SUPABASE_CONFIG` con los valores públicos `url` y `publishableKey` — seguro de commitear, documentado con advertencias explícitas sobre qué NO debe ir ahí (secret/service_role key, passwords, tokens).
  - `src/supabase-client.js` (nuevo): IIFE que inicializa el cliente y expone `window.TotarikusSupabase` (objeto cliente o `null`), con triple fallback a modo invitado (config ausente, SDK ausente, o error en `createClient`) — siempre con `console.warn` no bloqueante, nunca con excepción.
  - **Explícitamente NO se hizo** (fuera de alcance de Fase 0, según lo acordado): UI de login/registro, tablas en Supabase, lógica de progreso, cambios al flujo de ajedrez, cambios de diseño visual, ni deploy.
  - **Verificación**: `npm run validate` → PASS 7/7. Se levantó un servidor estático local (`python -m http.server`) y se cargó la web vía Chrome — render normal (Campaña I desbloqueada, II–VIII bloqueadas, igual que antes), consola sin errores/warnings, `window.TotarikusSupabase` se inicializó como cliente real con las credenciales de Franco, y los 3 recursos nuevos cargaron con `200 OK`. Se probó además la rama de "modo invitado" ejecutando el código real de `supabase-client.js` en dos escenarios simulados (SDK ausente / config ausente): ambos degradan limpiamente a `null` + warning, sin excepciones. El servidor local se apagó al terminar. Se confirmó por `grep` que ningún otro archivo del proyecto referencia `TotarikusSupabase`/`TOTARIKUS_SUPABASE_CONFIG` — el flujo de juego existente queda intacto.
  - **Franco aprobó Fase 0** ("Fase 0 aprobada") y autorizó el commit `feat: add Supabase client bootstrap with guest-mode fallback`.

## Pendiente / a medio camino
- Fase 0 implementada y verificada — pendiente solo del commit (en curso en esta sesión, con aprobación de Franco) y, más adelante, del deploy (requiere aprobación explícita separada).
- Plan de cuentas de usuario: arquitectura base aprobada (ver DECISIONS.md), detalle técnico en `docs/AUTH_PROGRESS_PLAN.md`, decisiones de implementación aprobadas y registradas, y ahora **Fase 0 completada**. Fases 1–5 sin iniciar.

## Bloqueadores activos
- Ninguno técnico. Fase 0 está implementada, verificada y aprobada por Franco. El siguiente paso (Fase 1 — esquema SQL en el dashboard de Supabase) requiere autorización explícita de Franco para comenzar — no debe iniciarse automáticamente.

## Próxima acción segura para retomar
Con Fase 0 commiteada: esperar autorización explícita de Franco para iniciar **Fase 1 — Esquema de base de datos** (SQL de tablas `profiles`/`exercise_events` con PK `bigint generated always as identity`, trigger de perfil, políticas RLS — directo en el dashboard de Supabase, sin tocar el repo). No avanzar de fase sin aprobación, y no hacer deploy sin aprobación explícita separada.
