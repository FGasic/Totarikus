/* supabase-client.js — Supabase client bootstrap (Fase 0)
   Ver TASKS.md / docs/AUTH_PROGRESS_PLAN.md / DECISIONS.md.

   Qué hace este archivo (y nada más, por ahora):
   - Inicializa un cliente de Supabase si el SDK cargó (vía CDN, ver index.html)
     y la configuración pública está presente (ver supabase-config.js).
   - Expone ese cliente (o `null`) en `window.TotarikusSupabase`.
   - NO inicia sesión, NO crea UI, NO toca tablas, NO toca progreso.

   Modo invitado / degradación con gracia:
   Totarikus debe seguir siendo 100% jugable sin cuenta, igual que hoy,
   incluso si:
     - el SDK de Supabase no llega a cargar desde el CDN (red, bloqueo, etc.), o
     - la configuración pública no está disponible.
   En cualquiera de esos casos, `window.TotarikusSupabase` queda en `null`
   y se registra una advertencia no bloqueante en consola — el resto de la
   aplicación (session.js, campaign.js, etc.) no debe verse afectado, porque
   en Fase 0 nada del flujo de juego consume todavía este cliente.
*/

(function initTotarikusSupabaseClient() {
  window.TotarikusSupabase = null;

  var config = window.TOTARIKUS_SUPABASE_CONFIG;
  if (!config || !config.url || !config.publishableKey) {
    console.warn('[Totarikus] Supabase config no disponible — continuando en modo invitado.');
    return;
  }

  // El SDK se carga por CDN (ver index.html) y expone el global `supabase`
  // con un método `createClient`. Si el script no cargó (red, CSP, bloqueo
  // de terceros, etc.), `window.supabase` no existirá.
  if (typeof window.supabase === 'undefined' || typeof window.supabase.createClient !== 'function') {
    console.warn('[Totarikus] SDK de Supabase no disponible — continuando en modo invitado.');
    return;
  }

  try {
    window.TotarikusSupabase = window.supabase.createClient(config.url, config.publishableKey);
  } catch (error) {
    window.TotarikusSupabase = null;
    console.warn('[Totarikus] No se pudo inicializar el cliente de Supabase — continuando en modo invitado.', error);
  }
})();
