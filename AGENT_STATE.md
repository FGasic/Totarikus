# AGENT_STATE.md — Estado operativo de Totarikus

> Última actualización: 2026-06-06 — por Claude (Cowork)

## Snapshot actual
- Rama: `master`
- Último commit local estable: `f322c935616e868e89ffda7715b53f7dce4260f5` ("chore: enforce lf line endings")
- Árbol: limpio, sin cambios sin commitear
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

## Pendiente / a medio camino
- Sin cambios de código pendientes de commit.
- Plan de cuentas de usuario: aprobado, implementación NO iniciada.

## Bloqueadores activos
- Falta que Franco cree el proyecto Supabase y comparta `SUPABASE_URL`/`SUPABASE_ANON_KEY` para iniciar Fase 0.

## Próxima acción segura para retomar
Confirmar con Franco si el proyecto Supabase ya existe. Si sí → Fase 0 (ver TASKS.md): agregar cliente/config de Supabase, sin tocar pantallas existentes.
