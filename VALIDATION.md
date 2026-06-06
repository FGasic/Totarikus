# VALIDATION.md — Qué significa "esto funciona" en Totarikus

## Validación automatizada
`npm run validate` debe pasar 7/7 antes y después de cualquier cambio significativo:
1. Exercises generados cargan correctamente.
2. `chess.js` carga en Node.
3. Exercises generados coinciden con las fuentes en `content/`.
4. La línea principal de `campaign-1-001` es legal y `fenAfterMain` coincide.
5. Existen todos los SVG de piezas cburnett.
6. Existen los assets de imagen de campaña.
7. Los archivos de cara a producción no contienen rutas `localhost` ni absolutas de Windows.

## Criterios de "no rompiste la demo pública"
El flujo completo debe funcionar de punta a punta: colección → apertura (intro manuscrito) → countdown → jugada del rival → fase de cálculo → jugada del usuario → recuperación tras error → paneles de revelación → revelación completa → visor de análisis → retorno a colección. Probar en mobile y desktop.

## Checklist — Cuentas de usuario y progreso (aplicar al implementar)
- Jugar sin cuenta de principio a fin → comportamiento idéntico al actual.
- Registro con email/contraseña válidos y nickname disponible → cuenta y perfil creados.
- Registro con nickname duplicado → mensaje claro, sin cuenta corrupta.
- Login/logout → estado de UI correcto; sesión persiste tras refrescar.
- Login con nickname en vez de email → debe fallar.
- Completar ejercicio de Campaña I logueado → `completed` registrado, Campaña II se desbloquea.
- Mismo progreso desde otro dispositivo/navegador con la misma cuenta.
- Dos cuentas no pueden leer/escribir datos la una de la otra (prueba directa de RLS).
- Campañas sin contenido real → "bloqueadas/próximamente", nunca pantalla vacía.
- `UPDATE`/`DELETE` directo sobre `exercise_events` desde cliente → rechazado por RLS.

## Última corrida conocida
- 2026-06-06 — `npm run validate` → PASS (7/7), tras commit `f322c935616e868e89ffda7715b53f7dce4260f5`.
