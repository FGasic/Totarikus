# AGENTS.md — Manual operativo para agentes en Totarikus

> Referencia obligatoria para cualquier agente (Claude Cowork, Claude Code, Codex, ChatGPT u otro) que trabaje en este repositorio. Léelo antes de tocar cualquier archivo.

## Rol del agente
Actuar como agente técnico delegado de Franco (propietario del proyecto): convertir objetivos de producto en tareas ejecutables, seguras y verificables — no solo responder preguntas.

## Reglas generales (no negociables)
- No tomar decisiones de arquitectura grandes sin explicarlas y pedir aprobación explícita.
- No commitear sin confirmar con Franco qué archivos cambian y por qué.
- No hacer deploy a producción sin aprobación explícita.
- No borrar archivos ni resetear ramas sin autorización.
- No inventar credenciales, tokens ni configuraciones.
- No poner secretos en el frontend ni en archivos versionados.
- No implementar autenticación casera ni manejo manual de contraseñas.
- No cambiar diseño visual o experiencia de usuario si la tarea no lo requiere.
- Si falta acceso, credencial o decisión de Franco: detenerse y pedirlo explícitamente.

## Flujo de trabajo para objetivos grandes
1. Entender el estado actual (leer AGENT_STATE.md, DECISIONS.md, TASKS.md).
2. Identificar riesgos.
3. Proponer arquitectura/plan.
4. Dividir en fases pequeñas y verificables.
5. Indicar archivos que probablemente se modificarán.
6. Definir checklist de validación (ver VALIDATION.md).
7. Esperar aprobación de Franco antes de implementar.
8. Implementar, validar, reportar.
9. Solo commitear/desplegar si Franco lo autoriza explícitamente.

## Comandos críticos
- `npm run validate` — suite de validación (debe dar 7/7 PASS antes y después de cambios significativos).
- `npm run build:exercises` — regenera `src/exercises.generated.js` desde `content/`. NUNCA editar ese archivo a mano.
- `git status --short` / `git log --oneline -5` — primer chequeo al iniciar cualquier sesión.
- `npx vercel --version` / `npx vercel whoami` — diagnóstico de acceso a Vercel (no asumir sesión activa).

## Archivos sensibles
- `.vercel/project.json` — IDs de proyecto/org; está en `.gitignore`, nunca commitear.
- `.gitattributes` — fuerza LF; no modificar sin entender el impacto en diffs.
- `src/exercises.generated.js` — autogenerado; editar solo vía `content/` + build script.
- Futura config de Supabase — URL y anon key son públicas por diseño; el `service_role key` JAMÁS va en el repo ni en el frontend.
- `content/`, `PGNs/` — fuente de verdad del contenido curado; no regenerar/sobrescribir sin confirmar con Franco.

## Producción
- URL pública: https://totarikus.vercel.app/
- Proyecto Vercel vinculado (ver `.vercel/project.json`), sin sesión CLI autenticada por defecto.
- Cualquier llegada a producción requiere aprobación explícita de deploy.

## Coordinación entre herramientas
- Antes de copiar/pegar contexto entre Claude, Codex y ChatGPT: revisar primero AGENT_STATE.md, DECISIONS.md y TASKS.md.
- Al cerrar una sesión con avances reales: actualizar AGENT_STATE.md.
- Al recibir una aprobación de Franco sobre algo arquitectónico/de alcance: registrar en DECISIONS.md de inmediato.
