# DECISIONS.md — Registro de decisiones de Totarikus

> Cada entrada: decisión · fecha · quién aprobó · por qué · estado.

## 2026-06-06 — Higiene del repo antes de features grandes
**Decisión**: resolver el lock huérfano de git y el ruido CRLF/LF en `index.html`/`src/session.js`, y agregar `.gitattributes` (`* text=auto eol=lf`).
**Aprobado por**: Franco. **Por qué**: un diff de ~2000 líneas de ruido de fin de línea volvería ilegible cualquier cambio real durante el desarrollo de la feature de cuentas.
**Estado**: vigente — implementado en `f322c935616e868e89ffda7715b53f7dce4260f5`.

## 2026-06-06 — Identidad de autor para commits del agente
**Decisión**: usar `Franco <francogasic2024@gmail.com>` como identidad local de git para commits del agente en este repo.
**Aprobado por**: Franco. **Por qué**: mantener consistencia con el historial existente, en vez de introducir una identidad tipo "agente".
**Estado**: vigente.

## 2026-06-06 — Arquitectura para cuentas de usuario y progreso persistente
**Decisión**: Supabase Auth (email + contraseña) + Supabase Postgres + Row Level Security, manteniendo el frontend 100% estático en Vercel.
**Aprobado por**: Franco. **Por qué**: persistencia real entre dispositivos sin romper la arquitectura estática actual; RLS resuelve seguridad sin backend propio.
**Estado**: vigente — plan aprobado, implementación no iniciada.

## 2026-06-06 — Ajustes de alcance para cuentas de usuario
**Decisiones** (todas aprobadas por Franco en la misma ronda):
- Modo invitado se mantiene: jugar sin cuenta sigue siendo posible; login opcional; solo usuarios logueados tienen progreso persistente.
- Login solo por email + contraseña (nunca por nickname); nickname único pero no es credencial.
- Sin confirmación de email obligatoria en la primera fase.
- Campañas sin contenido real (II–VIII) se muestran "bloqueadas/próximamente" de forma permanente — nunca pantallas vacías.
- Modelo append-only para `exercise_events` (`seen`/`attempted`/`completed`), sin UPDATE/DELETE desde cliente.
- Sin tabla `campaigns` en Supabase — el contenido ajedrecístico sigue siendo fuente estática del repo.
- Config de Supabase en frontend: commitear archivo público con `SUPABASE_URL`/`SUPABASE_ANON_KEY` (Opción A) en vez de agregar build step (Opción B), porque esas claves son públicas por diseño y no vale la pena complejizar el pipeline estático actual.
**Estado**: vigente — plan v2 aprobado, implementación no iniciada.

## 2026-06-06 — Decisiones de implementación para arquitectura de cuentas/progreso (sección 19 de docs/AUTH_PROGRESS_PLAN.md)
**Decisiones** (todas aprobadas por Franco en la misma ronda, en respuesta a las "decisiones abiertas" identificadas en `docs/AUTH_PROGRESS_PLAN.md`):

1. **Carga del SDK de Supabase**: se aprueba cargar `@supabase/supabase-js` desde CDN para Fase 0/Fase 1, **usando una versión fija** (no una URL flotante tipo `latest`). Si el SDK no llega a cargar, la web debe seguir funcionando en modo invitado (degradación con gracia). Esta es una decisión pragmática para mantener Totarikus como sitio estático sin build step por ahora; queda registrado que más adelante se evaluará migrar a npm/build step o vendoring local si el producto crece.
2. **Archivos frontend nuevos**: se aprueban los nombres y ubicación propuestos — `src/supabase-config.js`, `src/supabase-client.js`, `src/auth.js` — manteniendo la convención plana ya existente en `src/`.
3. **PK de `exercise_events`**: se aprueba `bigint generated always as identity`.
4. **Reglas de nickname**: se aprueba que el nickname sea único, con longitud de 3 a 24 caracteres, permitiendo solo letras, números, guion bajo (`_`) y guion (`-`). El login sigue siendo exclusivamente por email + contraseña, nunca por nickname.
5. **Diseño visual de auth**: se aprueba únicamente el principio — diseño mínimo, no intrusivo y coherente con la identidad visual actual de Totarikus. Antes de implementar cualquier UI visual concreta, el agente debe presentar una propuesta breve para aprobación separada. No se autoriza ningún rediseño general de la web.
6. **Avance por fases**: se aprueba avanzar fase por fase (Fase 0 → Fase 5, ver TASKS.md y docs/AUTH_PROGRESS_PLAN.md). Ninguna fase futura queda aprobada automáticamente por aprobar esta ronda de decisiones; cada fase debe cerrar con validación (`npm run validate`), reporte a Franco, y autorización explícita antes de cualquier commit o deploy asociado a esa fase.

**Aprobado por**: Franco. **Por qué**: estas son decisiones de implementación más finas (no de arquitectura de fondo, ya aprobada en la entrada "Arquitectura para cuentas de usuario y progreso persistente") que el plan técnico identificó como necesarias para poder empezar a escribir código sin ambigüedad, manteniendo el control de Franco sobre el ritmo y el alcance.
**Estado**: vigente — decisiones de implementación aprobadas; **implementación NO iniciada**. Bloqueador siguiente: que Franco cree el proyecto Supabase y comparta `SUPABASE_URL`/`SUPABASE_ANON_KEY` para destrabar la Fase 0.

## 2026-06-06 — Estructura de documentación operativa de coordinación
**Decisión**: crear cinco archivos persistentes en la raíz del repo (`AGENTS.md`, `AGENT_STATE.md`, `DECISIONS.md`, `TASKS.md`, `VALIDATION.md`) para reemplazar el copiar/pegar de chats completos entre Claude, Codex y ChatGPT, y dar continuidad ante cortes de contexto o cambios de herramienta.
**Aprobado por**: Franco. **Por qué**: permitir que cualquier agente entienda el estado, las reglas, las decisiones y los criterios de validación del proyecto sin depender de historiales de chat.
**Estado**: vigente — implementado en este commit.
