/* supabase-config.js — Public Supabase project configuration
   Fase 0 (ver TASKS.md / docs/AUTH_PROGRESS_PLAN.md / DECISIONS.md).

   IMPORTANT — qué va y qué NO va en este archivo:
   - SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY son valores PÚBLICOS por diseño:
     identifican el proyecto y permiten al cliente hablar con Supabase, pero
     NO otorgan ningún permiso por sí solos. Toda la seguridad real vive en
     las políticas de Row Level Security (RLS) del lado de la base de datos
     (ver docs/AUTH_PROGRESS_PLAN.md, secciones 7 y 8).
   - Es seguro commitear este archivo tal cual.
   - JAMÁS debe agregarse aquí (ni en ningún archivo del frontend):
       · la "secret key" / "service_role key"
       · contraseñas de la base de datos
       · tokens de acceso personal o de organización de Supabase
     Esas claves se saltan RLS por completo — equivalen a acceso de
     administrador. Si alguna vez aparecen, NO deben pegarse en el repo.

   Estos valores fueron provistos por Franco (dueño del proyecto) como
   datos públicos de Fase 0. No son inventados ni de relleno.
*/

window.TOTARIKUS_SUPABASE_CONFIG = {
  url: 'https://kyvrtttcqausnwykmcdp.supabase.co',
  publishableKey: 'sb_publishable_UdjZtta6BD0N-_G5zYVtYQ_GCzP_1zS',
};
