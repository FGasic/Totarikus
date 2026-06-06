# AUTH_PROGRESS_PLAN.md — Plan técnico: cuentas de usuario, progreso persistente y desbloqueo de campañas

> Estado: **borrador de planificación — no implementado**. Este documento desarrolla en detalle la arquitectura ya aprobada en `DECISIONS.md` (entradas "Arquitectura para cuentas de usuario..." y "Ajustes de alcance para cuentas de usuario"). No introduce decisiones nuevas; donde hace falta una decisión que Franco aún no aprobó explícitamente, se marca como **pendiente de aprobación** (sección 19).
>
> Generado: 2026-06-06. Última actualización del plan v2 aprobado: ver `DECISIONS.md`.

---

## 1. Resumen ejecutivo

Totarikus es hoy un sitio 100% estático (HTML/CSS/JS sin build, desplegado en Vercel) sin ningún mecanismo de persistencia: el progreso del usuario (`S.campaignDone`) vive solo en memoria del navegador y se pierde al recargar la página. No hay cuentas, no hay login, no hay base de datos.

El objetivo es agregar cuentas reales (email + contraseña), un nickname visible, progreso persistente entre sesiones y dispositivos, y desbloqueo progresivo de campañas — **sin convertir el frontend en una aplicación con backend propio**. La opción evaluada y aprobada es Supabase (Auth + Postgres + Row Level Security), que permite que un frontend estático hable directo con la base de datos de forma segura porque la seguridad vive en políticas RLS del lado del servidor, no en el cliente.

El modo invitado se mantiene intacto: jugar sin cuenta seguirá funcionando exactamente igual que hoy. Solo los usuarios logueados obtienen progreso persistente y desbloqueo real de campañas.

Este plan cubre arquitectura, modelo de datos, SQL, políticas de seguridad, cambios de frontend, riesgos, fases y checklist de pruebas — todo a nivel de diseño. Ninguna línea de código de producción se modifica como parte de este documento.

## 2. Arquitectura recomendada para cuentas de usuario

- **Frontend**: sigue siendo estático (HTML/CSS/JS vanilla, sin framework, sin build step de aplicación), desplegado en Vercel exactamente como hoy.
- **Backend de autenticación y datos**: Supabase, consumido directamente desde el navegador vía `@supabase/supabase-js` (cliente JS oficial, cargado desde CDN o como dependencia ligera).
- **Modelo de seguridad**: no hay servidor propio que valide permisos. La seguridad se aplica en la base de datos mediante Row Level Security (RLS) — cada fila de cada tabla decide, según `auth.uid()`, si el usuario que hace la consulta puede leerla o escribirla.
- **Sesión**: gestionada por `supabase-auth-js` (incluido en el SDK), que persiste el token de sesión en el almacenamiento del navegador y lo refresca automáticamente. Esto es infraestructura de Supabase, no "manejo manual de contraseñas" — Totarikus nunca ve ni almacena contraseñas en texto plano.
- **Flujo de datos para progreso**: el cliente, ya autenticado, hace `insert` directo de eventos de progreso (`exercise_events`) contra Postgres a través de la API de Supabase (PostgREST). RLS garantiza que un usuario solo pueda insertar filas con su propio `user_id` y solo pueda leer las suyas.
- **Resultado**: Totarikus sigue siendo, en términos de despliegue, un sitio estático en Vercel. Lo único nuevo es que ese sitio estático ahora también habla con un servicio externo (Supabase) usando claves públicas por diseño.

Este enfoque preserva la arquitectura estática actual al 100% — no se agrega un servidor Node, no se agregan funciones serverless, no cambia el pipeline de build/deploy.

## 3. Evaluación de Supabase Auth + Supabase Postgres + RLS

**A favor:**
- Auth gestionada (email + contraseña) sin tener que construir hashing, tokens, recuperación de contraseña, etc. — evita por completo "autenticación casera", que está explícitamente prohibida.
- Postgres real con SQL estándar; permite modelar relaciones (`profiles` ↔ `auth.users`, `exercise_events` ↔ `profiles`) con integridad referencial.
- RLS es exactamente el mecanismo que se necesita para que un cliente *sin backend propio* pueda hablar directo con la base de datos de forma segura: la política de seguridad vive en la base de datos, no en el código del cliente (que siempre es inspeccionable).
- SDK JS oficial (`@supabase/supabase-js`) maduro, bien documentado, pensado para exactamente este caso de uso (apps estáticas/SPA).
- Tier gratuito suficiente para la escala actual de Totarikus (proyecto pequeño, pocos usuarios esperados en el corto plazo).
- `SUPABASE_URL` y `SUPABASE_ANON_KEY` son públicas por diseño — no rompen el principio de "no secretos en el frontend" (ver sección 8).

**En contra / costos:**
- Introduce una dependencia externa (disponibilidad, cambios de pricing, cambios de API) que el proyecto no tiene hoy.
- Requiere que Franco cree y administre un proyecto Supabase (cuenta, dashboard, backups, límites del plan gratuito).
- Curva de aprendizaje de RLS: las políticas mal escritas son la forma más común de exponer datos en proyectos Supabase; requieren revisión cuidadosa y pruebas (ver sección 16).
- El cliente JS agrega peso a la página (aunque es moderado y puede cargarse de forma diferida).

**Conclusión**: la combinación Supabase Auth + Postgres + RLS es la opción recomendada y la que mejor encaja con "mantener el frontend estático sin backend propio". No se identifica una alternativa que cumpla el mismo objetivo con menor complejidad o riesgo (ver sección 4).

## 4. Alternativas consideradas y por qué se descartan o postergan

| Alternativa | Por qué se descarta o posterga |
|---|---|
| **Backend propio (Node/Express + base de datos propia)** | Implica agregar un servidor, hosting de backend, gestión de infraestructura y, probablemente, romper la arquitectura estática actual en Vercel. Mucho mayor superficie de mantenimiento para el beneficio buscado. |
| **Auth casera (tablas propias de usuarios + contraseñas hasheadas a mano)** | Prohibido explícitamente por las reglas del proyecto ("no implementar autenticación casera ni manejo manual de contraseñas"). Además es la fuente más común de vulnerabilidades graves en proyectos pequeños. |
| **Firebase Auth + Firestore** | Cumpliría un rol similar a Supabase (BaaS con auth gestionada), pero Firestore usa un modelo NoSQL con reglas de seguridad propias (no SQL/RLS), lo que dificulta modelar relaciones como "campaña N requiere campaña N-1 completada" de forma declarativa. Además el ecosistema de Firebase está más orientado a Google Cloud, mientras que Supabase es Postgres estándar — más portable y más alineado con el modelo relacional que ya describe este plan. Se descarta a favor de Supabase, que ya fue evaluada y preferida por Franco. |
| **Auth0 / Clerk / otros proveedores de identidad dedicados** | Resuelven solo el problema de autenticación, no el de almacenamiento de progreso — habría que sumar igualmente una base de datos (p. ej. Supabase solo-DB, o similar), duplicando la integración y el costo de mantenimiento sin ganancia real frente a usar Supabase para ambas cosas. |
| **localStorage / IndexedDB (sin backend)** | Es lo que el proyecto casi tiene hoy (de hecho ni siquiera eso — el progreso vive solo en memoria). No cumple el requisito explícito de Franco: "el progreso no debe depender de caché ni localStorage" y "si el usuario entra desde otro dispositivo, su progreso debe mantenerse". Se descarta por no cumplir el objetivo central. |
| **Supabase solo como base de datos, auth propia** | No tiene sentido: Supabase Auth viene incluido, está integrado con RLS vía `auth.uid()`, y separar ambos solo agregaría complejidad sin beneficio. |

No se identifican alternativas que ameriten posponer la decisión ya tomada por Franco (Supabase Auth + Postgres + RLS). Este plan la desarrolla en detalle sin reabrirla.

## 5. Modelo de datos propuesto

Dos tablas nuevas en el esquema `public` de Supabase, más la tabla `auth.users` que Supabase administra automáticamente.

### `profiles`
Extiende `auth.users` con datos visibles de la aplicación (Supabase no permite agregar columnas directamente a `auth.users`).

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `uuid` | PK; FK a `auth.users.id`; se llena automáticamente vía trigger al registrarse |
| `nickname` | `text` | único, visible en la UI; no es credencial de login |
| `created_at` | `timestamptz` | default `now()` |

### `exercise_events`
Registro **append-only** (solo inserción, nunca update/delete desde el cliente) de la interacción del usuario con cada ejercicio. De aquí se deriva todo: progreso, finalización de campaña, estadísticas futuras.

| Columna | Tipo | Notas |
|---|---|---|
| `id` | `bigint` / `uuid` | PK |
| `user_id` | `uuid` | FK a `auth.users.id` (vía `auth.uid()` en RLS) |
| `exercise_id` | `text` | coincide con el `id` usado en `content/` y `exercises.generated.js` (ej. `campaign-1-001`) |
| `campaign_id` | `text` o `int` | redundante respecto a `exercise_id` pero útil para consultas de desbloqueo sin tener que parsear IDs |
| `event_type` | `text` (`'seen' \| 'attempted' \| 'completed'`) | restringido por `CHECK` |
| `created_at` | `timestamptz` | default `now()` |

### ¿`campaign_progress`?
**No se recomienda crear esta tabla.** El estado "¿el usuario completó la campaña N?" es 100% derivable de `exercise_events` (¿existe un evento `completed` para cada `exercise_id` de esa campaña, según el contenido real en `content/`?). Agregar una tabla de estado materializado introduciría un segundo lugar donde el progreso "vive", con el riesgo de que se desincronice del log de eventos — justo el problema que el modelo append-only busca evitar. Esto también es coherente con la decisión ya aprobada de "no tabla `campaigns` en Supabase": el contenido y el estado derivado siguen siendo responsabilidad del repo + del log de eventos, no de tablas de estado adicionales en Supabase.

### ¿`position_progress`?
**Tampoco se recomienda**, por la misma razón: el progreso a nivel de ejercicio individual ya queda registrado en `exercise_events` (un `exercise_id` por fila). Una tabla separada de "progreso por posición" sería redundante con el log de eventos y agregaría una superficie más para que RLS y lógica de sincronización puedan fallar.

**Resumen**: dos tablas (`profiles`, `exercise_events`) son suficientes. Todo lo demás (progreso por campaña, por ejercicio, desbloqueo) se calcula a partir de `exercise_events` combinado con el contenido estático del repo.

## 6. SQL propuesto para tablas

> SQL ilustrativo para revisión de Franco. Se ejecutaría directamente en el SQL editor del dashboard de Supabase (Fase 1), no desde el repo — Totarikus no tiene ni tendrá un sistema de migraciones versionado como parte de este plan inicial.

```sql
-- Tabla de perfiles (extiende auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null unique,
  created_at timestamptz not null default now(),
  constraint nickname_length check (char_length(nickname) between 3 and 24)
);

-- Trigger: crear automáticamente un profile al registrarse
-- (el nickname se pasa como metadata en el signup; ver sección 9/10 del frontend)
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, new.raw_user_meta_data ->> 'nickname');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Tabla de eventos de progreso (append-only)
create table public.exercise_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  campaign_id text not null,
  event_type text not null check (event_type in ('seen', 'attempted', 'completed')),
  created_at timestamptz not null default now()
);

create index exercise_events_user_id_idx on public.exercise_events (user_id);
create index exercise_events_user_campaign_idx on public.exercise_events (user_id, campaign_id);
```

## 7. SQL propuesto para Row Level Security

```sql
-- Habilitar RLS en ambas tablas (obligatorio: sin esto, las tablas quedan abiertas)
alter table public.profiles enable row level security;
alter table public.exercise_events enable row level security;

-- profiles: cualquiera autenticado puede leer nicknames (para mostrarlos en UI),
-- pero solo el dueño puede modificar su propio perfil.
create policy "Los perfiles son visibles para usuarios autenticados"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Los usuarios pueden actualizar su propio perfil"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- No se crea policy de INSERT para profiles desde el cliente:
-- la fila se crea solo vía el trigger (security definer) al registrarse.
-- No se crea policy de DELETE: los perfiles no se borran desde el cliente.

-- exercise_events: cada usuario solo ve y crea SUS PROPIOS eventos.
create policy "Los usuarios pueden ver sus propios eventos"
  on public.exercise_events for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Los usuarios pueden insertar sus propios eventos"
  on public.exercise_events for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Deliberadamente NO se crean policies de UPDATE ni DELETE sobre exercise_events.
-- Sin una policy que lo permita, RLS rechaza la operación por defecto:
-- esto es lo que hace el modelo "append-only" cumplible a nivel de base de datos,
-- no solo de convención en el cliente.
```

**Punto clave de diseño**: la propiedad "append-only" de `exercise_events` no depende de que el frontend "se porte bien" — está garantizada por la ausencia de políticas RLS de `update`/`delete`. Cualquier intento directo (p. ej. desde la consola del navegador) de modificar o borrar un evento será rechazado por Postgres. Esto es exactamente lo que el checklist de pruebas debe verificar (sección 17).

## 8. Qué claves/configuración se necesita

- **`SUPABASE_URL`**: URL del proyecto (ej. `https://xxxxx.supabase.co`). Pública por diseño — identifica el proyecto, no otorga permisos por sí sola.
- **`SUPABASE_ANON_KEY`** (a veces llamada `anon`/`public` key): clave pública pensada explícitamente para usarse en clientes (navegadores, apps móviles). Otorga acceso "como usuario anónimo o autenticado", y **todo** lo que puede hacer está gobernado por las políticas RLS — sin una policy que lo permita, esta clave no permite leer ni escribir nada.
- **Qué NO usar jamás en el frontend ni commitear**: `SUPABASE_SERVICE_ROLE_KEY` (clave de servicio). Esta clave **se salta RLS por completo** — es equivalente a acceso de administrador sobre la base de datos. Si llegara a estar en el repo o en cualquier archivo servido al navegador, cualquier visitante podría leer y escribir cualquier dato de cualquier usuario. No tiene ningún uso legítimo en una arquitectura 100% frontend como la de Totarikus.
- **Decisión ya aprobada (Opción A, ver DECISIONS.md)**: `SUPABASE_URL` y `SUPABASE_ANON_KEY` se commitean en un archivo de configuración público del frontend (p. ej. `src/supabase-config.js`), en lugar de agregar un build step para inyectarlas como variables de entorno. Esto es seguro precisamente porque ambas claves son públicas por diseño y su seguridad depende de RLS, no de mantenerlas en secreto.
- **Resumen de regla**: "¿esta clave puede vivir en el navegador de cualquier visitante?" → si la respuesta es sí (URL, anon key), puede commitearse. Si la respuesta es no (service role key, contraseñas de la base de datos, tokens de administración del dashboard), **nunca** entra al repo ni al frontend.

## 9. Cómo mantener modo invitado

- La aplicación debe seguir siendo completamente jugable sin sesión iniciada, de principio a fin, con el comportamiento idéntico al actual.
- El cliente de Supabase se inicializa siempre (con la `anon key`), pero **todas** las llamadas que dependen de un usuario (lectura/escritura de `profiles` o `exercise_events`) se condicionan a que exista una sesión activa (`supabase.auth.getSession()` / `onAuthStateChange`).
- Si no hay sesión: la UI no muestra nickname, no intenta leer ni escribir progreso, y el estado de campañas se calcula exactamente como hoy (solo Campaña I abierta, basada en datos estáticos/en memoria — sin persistencia, igual que ahora).
- El login/registro se ofrece como una opción adicional y visible, pero nunca como un requisito para empezar a jugar. Esto es consistente con la decisión ya aprobada ("modo invitado se mantiene... login opcional").
- Punto de prueba crítico (ver sección 17): jugar de punta a punta sin cuenta debe verse y comportarse exactamente igual que la demo pública actual.

## 10. Cómo guardar progreso solo para usuarios logueados

- El guardado de progreso (inserción de filas en `exercise_events`) se dispara **únicamente** cuando `supabase.auth.getSession()` devuelve una sesión válida.
- Flujo típico en `session.js` (a nivel conceptual, sin tocar el archivo todavía):
  1. El usuario interactúa con un ejercicio (lo ve, lo intenta, lo completa).
  2. Si hay sesión activa: se llama `supabase.from('exercise_events').insert({ user_id: session.user.id, exercise_id, campaign_id, event_type })`.
  3. Si no hay sesión: no ocurre ninguna llamada de red relacionada con progreso; el comportamiento es idéntico al modo invitado actual (estado en memoria, se pierde al recargar).
- El estado de UI (qué campañas se muestran abiertas/bloqueadas) se recalcula:
  - **con sesión**: a partir de una consulta a `exercise_events` (eventos `completed` agrupados por campaña, comparados contra el contenido real de cada campaña).
  - **sin sesión**: igual que hoy, basado únicamente en el estado en memoria de la sesión de juego actual.
- Esto asegura que "guardar progreso" sea aditivo: nunca reemplaza ni interfiere con el comportamiento actual para quienes no tienen cuenta.

## 11. Eventos de progreso (`seen`, `attempted`, `completed`)

Tres tipos de evento, cada uno una fila nueva (nunca una actualización) en `exercise_events`:

- **`seen`**: el usuario abrió/visualizó un ejercicio (entró a la pantalla de cálculo). Útil para medir exposición a contenido, sin implicar ningún logro.
- **`attempted`**: el usuario hizo al menos un intento de jugada sobre el ejercicio (independientemente de si acertó). Útil para distinguir "lo vio" de "lo intentó".
- **`completed`**: el usuario completó exitosamente el ejercicio (llegó a la fase de revelación con la línea correcta, según la lógica actual de `session.js`). **Este es el único evento relevante para el desbloqueo de campañas** (ver sección 12).

Notas de diseño:
- No se valida en el cliente "si ya existe un evento `completed` para este ejercicio, no insertar de nuevo" como regla de negocio estricta — el modelo append-only acepta duplicados (el usuario puede completar el mismo ejercicio varias veces, p. ej. para repasar). La lógica de desbloqueo (sección 12) usa "¿existe **al menos un**`completed`?", por lo que duplicados no afectan la corrección, solo agregan filas.
- Cada evento incluye `campaign_id` de forma redundante (derivable de `exercise_id`) para simplificar las consultas de desbloqueo sin tener que mantener un mapeo cliente-servidor de IDs.

## 12. Regla exacta de desbloqueo

- **Campaña I**: desbloqueada por defecto para todo el mundo (con o sin cuenta), igual que hoy.
- **Campaña N (N > 1)**: se desbloquea para un usuario logueado **si y solo si**:
  1. La Campaña N-1 tiene contenido real publicado en el repo (es decir, existe en `content/` y fue incluida en `exercises.generated.js` — ver hallazgo de que hoy solo `content/campaign-1` existe), **y**
  2. Existe, para ese usuario, **al menos un evento `completed`** en `exercise_events` para **cada** `exercise_id` que pertenece a la Campaña N-1 según el contenido real generado.
- Si la Campaña N-1 no tiene contenido real (como las campañas II–VIII hoy), la Campaña N permanece bloqueada/"próximamente" indefinidamente — no hay forma de "completarla" porque no existe, y por lo tanto tampoco tiene sentido desbloquear lo que vendría después. Esto es consistente con la decisión ya aprobada de mostrar siempre "bloqueada/próximamente" para campañas sin contenido, nunca pantallas vacías.
- **Importante**: la lista de "qué ejercicios pertenecen a la Campaña N-1" es siempre la fuente estática (`exercises.generated.js`, derivada de `content/`), nunca una tabla en Supabase — coherente con la decisión "sin tabla `campaigns` en Supabase".

## 13. Cómo detectar que una campaña fue completada

Algoritmo conceptual (se ejecutaría en el cliente, tras autenticarse, para decidir qué shields mostrar abiertos):

1. Obtener, desde el contenido estático ya cargado (`GENERATED_EXERCISES`), la lista de `exercise_id` que pertenecen a la campaña que se quiere evaluar.
2. Si esa lista está vacía → la campaña no tiene contenido real → tratar como "sin contenido" (bloqueada/próximamente), sin necesidad de consultar Supabase.
3. Si la lista no está vacía, consultar `exercise_events` filtrando por `user_id = auth.uid()`, `campaign_id = <esa campaña>`, `event_type = 'completed'`, y obtener el conjunto de `exercise_id` distintos con al menos un evento `completed`.
4. Comparar: si el conjunto de "completados con al menos un evento" incluye **todos** los `exercise_id` de la lista del paso 1 → la campaña está completada → la siguiente campaña se considera desbloqueada (sujeto también a que esa siguiente campaña tenga contenido real).
5. Si falta alguno → la campaña está "en progreso" o "no iniciada" (se sigue mostrando como abierta para jugar, pero no habilita la siguiente).

Esta lógica se puede resolver con una sola consulta agregada (`select exercise_id, count(*) from exercise_events where user_id = ... and campaign_id = ... and event_type = 'completed' group by exercise_id`) más una comparación en el cliente contra la lista estática — no requiere lógica de servidor adicional ni funciones de base de datos más allá de las tablas y políticas ya descritas.

## 14. Qué archivos se tocarían en Fase 1 (y fases siguientes)

> Nota: la Fase 1 tal como está descrita en `TASKS.md` es de **esquema de base de datos** (se ejecuta en el dashboard de Supabase, no toca el repo). Los archivos de abajo corresponden al conjunto de cambios de frontend que se irían introduciendo a lo largo de las Fases 0, 2 y 3 — se listan juntos aquí para que Franco tenga visibilidad completa del "radio de impacto" esperado en el repo, no porque vayan a tocarse todos de una vez.

Archivos que probablemente se crean o modifican (a lo largo de todo el proyecto, no de una sola fase):
- **Nuevo**: archivo de configuración pública de Supabase (ej. `src/supabase-config.js`) — contiene `SUPABASE_URL` y `SUPABASE_ANON_KEY`.
- **Nuevo**: módulo cliente de Supabase (ej. `src/supabase-client.js`) — inicializa `createClient(...)` y expone helpers de auth/datos al resto de la app.
- **Nuevo**: módulo/UI de autenticación (ej. `src/auth.js` + marcado HTML/CSS asociado) — pantallas o paneles de registro, login, logout, estado de sesión, nickname.
- **Modificado**: `index.html` — para incluir el nuevo script del SDK de Supabase y los nuevos módulos, y agregar los puntos de entrada de UI de auth (botones/paneles de login, indicador de sesión).
- **Modificado**: `src/session.js` — para emitir eventos de progreso (`seen`/`attempted`/`completed`) cuando hay sesión activa, sin alterar el comportamiento cuando no la hay.
- **Modificado**: `src/campaign.js` / lógica de `initHome()` en `session.js` — para calcular el estado de desbloqueo combinando contenido real + eventos del usuario, en lugar del array estático actual `S.campaignDone`.
- **Posiblemente modificado**: `package.json` — si se decide instalar `@supabase/supabase-js` como dependencia (vs. cargarlo desde CDN en `index.html`); a definir en Fase 0.
- **Nuevo (opcional)**: estilos específicos para los paneles de auth (ej. `styles/auth.css`), si no encajan limpiamente en los archivos de estilos existentes.

## 15. Qué archivos NO se deben tocar

- **`src/exercises.generated.js`**: autogenerado desde `content/` vía `scripts/build-exercises.js`. Nunca se edita a mano; si cambia el contenido, se regenera con el script.
- **`content/`**: fuente de verdad del contenido curado (ejercicios, posiciones, líneas). La feature de cuentas no agrega, quita ni reescribe contenido — solo lo consulta para saber qué `exercise_id` existen por campaña.
- **`PGNs/`**: fuente de partidas/posiciones; no relacionado con esta feature.
- **`scripts/build-exercises.js`** y **`scripts/validate.js`**: scripts de build/validación existentes; esta feature no debería requerir cambiarlos (si en algún momento se necesitara una validación nueva relacionada con auth, se propondría como un cambio explícito y separado, no como parte de "tocar lo existente").
- **`lib/chess.min.js`**: motor de ajedrez; sin relación con auth/progreso.
- **`assets/`, `img/`**: assets visuales existentes; esta feature no debería requerir nuevos assets de campaña (los shields ya tienen estados `open`/`closed`/`done`).
- **`.vercel/project.json`**: configuración de despliegue; no se toca como parte de esta feature.
- **`.gitattributes`**: ya resuelto en la fase de higiene; no hay razón para tocarlo aquí.
- **Estilos y estructura visual existentes** (salvo agregados puntuales para UI de auth): la feature no debe alterar el diseño visual ni la experiencia de usuario actual del flujo de juego, solo sumar (de forma opcional y no intrusiva) los puntos de entrada de cuenta/sesión.

## 16. Riesgos técnicos y de seguridad

- **Políticas RLS mal escritas**: el riesgo más serio. Una policy de `select` o `insert` demasiado permisiva podría exponer eventos o perfiles de un usuario a otro. Mitigación: revisión explícita de cada policy antes de aplicarla (este documento ya las detalla en la sección 7), y pruebas directas de "¿la cuenta A puede leer/escribir datos de la cuenta B?" como parte del checklist (sección 17) antes de dar por cerrada cualquier fase que toque RLS.
- **Confusión "público" vs. "secreto" en las claves**: riesgo de que alguien (un agente, un colaborador futuro) confunda la `anon key` (pública, segura de commitear) con la `service_role key` (secreta, nunca debe entrar al repo). Mitigación: este documento (sección 8) y `AGENTS.md` dejan la regla explícita; cualquier nueva clave que aparezca debe clasificarse contra esa regla antes de tocarla.
- **Romper el modo invitado**: si la integración de Supabase no se condiciona correctamente a "hay sesión", podría introducir llamadas de red, errores en consola, o cambios de comportamiento para quienes juegan sin cuenta. Mitigación: todo el código nuevo debe verificar sesión antes de actuar, y el checklist de pruebas exige validar el flujo de invitado de punta a punta sin diferencias perceptibles.
- **Desbloqueo incorrecto por desincronización contenido↔eventos**: si la lista de `exercise_id` por campaña que usa el cliente no coincide exactamente con el contenido real generado (por ejemplo, por una regeneración de `exercises.generated.js` que cambie IDs), la lógica de desbloqueo podría fallar silenciosamente (campaña que nunca se desbloquea, o que se desbloquea sin que corresponda). Mitigación: derivar siempre la lista desde `GENERATED_EXERCISES` en tiempo de ejecución, nunca hardcodearla.
- **Disponibilidad de un servicio externo**: Supabase introduce una dependencia externa; si el servicio tiene una caída, el login y el guardado de progreso fallarían (aunque el modo invitado seguiría funcionando si el código está bien condicionado). Mitigación de diseño: degradar con gracia — si una llamada a Supabase falla, el juego debe seguir siendo jugable como invitado, mostrando un aviso no bloqueante.
- **Límites del plan gratuito de Supabase**: si el proyecto crece, podrían alcanzarse límites de filas, conexiones o ancho de banda. No es un riesgo inmediato dado el tamaño actual del proyecto, pero vale la pena que Franco lo tenga presente al crear el proyecto (elegir la región, revisar límites del plan).
- **Unicidad de nickname con condiciones de carrera**: dos registros simultáneos con el mismo nickname podrían competir contra la restricción `unique`. Mitigación: manejar el error de violación de unicidad en el cliente con un mensaje claro ("ese nickname ya está en uso"), tal como ya prevé el checklist de pruebas existente en `VALIDATION.md`.
- **Errores humanos al pegar claves**: copiar la clave incorrecta (service role en vez de anon) al archivo de configuración pública sería el incidente de seguridad más grave posible en este proyecto. Mitigación: Franco es quien provee las claves (este documento no las inventa ni las solicita todavía — ver sección 20), y el agente debe confirmar explícitamente cuál clave es cuál antes de escribirla en cualquier archivo versionado.

## 17. Checklist de pruebas

> Este checklist ya existe, en una primera versión, en `VALIDATION.md` (sección "Cuentas de usuario y progreso"). Se reproduce y amplía aquí como parte del plan, para que quede asociado también a la arquitectura concreta descrita arriba. Al implementar, `VALIDATION.md` debe seguir siendo la fuente única de verdad — este documento no la reemplaza.

- [ ] Jugar sin cuenta de principio a fin → comportamiento idéntico al actual (incluye: sin llamadas de red a Supabase relacionadas con progreso, sin errores en consola).
- [ ] Registro con email/contraseña válidos y nickname disponible → cuenta en `auth.users` y fila correspondiente en `profiles` creadas (verificar el trigger).
- [ ] Registro con nickname duplicado → mensaje claro en la UI, sin cuenta corrupta ni fila huérfana en `auth.users` sin `profile`.
- [ ] Login / logout → estado de UI refleja sesión correctamente; la sesión persiste tras refrescar la página (gracias a la persistencia del SDK).
- [ ] Intentar iniciar sesión con nickname en lugar de email → debe fallar (el login es solo por email, según decisión ya aprobada).
- [ ] Completar un ejercicio de Campaña I logueado → se inserta evento `completed`; si es el último ejercicio pendiente de esa campaña, Campaña II pasa a "desbloqueada" (solo si tiene contenido real).
- [ ] Repetir el mismo progreso desde otro dispositivo/navegador, misma cuenta → el estado (campañas desbloqueadas, ejercicios completados) coincide.
- [ ] **Prueba directa de RLS**: con dos cuentas distintas, intentar leer/escribir filas de `exercise_events` o `profiles` de la otra cuenta directamente vía el cliente de Supabase (no a través de la UI) → debe ser rechazado en ambos sentidos (lectura y escritura).
- [ ] **Prueba directa de append-only**: intentar `update` o `delete` sobre una fila propia de `exercise_events` directamente vía el cliente → debe ser rechazado por RLS (no existen políticas que lo permitan).
- [ ] Campañas sin contenido real (II–VIII hoy) → siempre se muestran "bloqueadas/próximamente", nunca como pantallas vacías o accesibles, sin importar el estado de sesión.
- [ ] Suite automatizada (`npm run validate`) sigue en 7/7 PASS tras cada cambio significativo de frontend.
- [ ] Flujo completo de la demo pública (colección → ... → retorno a colección) probado en mobile y desktop, con y sin sesión iniciada, sin regresiones visuales ni funcionales.

## 18. Fases de implementación

> Reproduce y detalla las fases ya registradas en `TASKS.md` (todas pendientes, ninguna en curso).

- **Fase 0 — Setup sin UI**: Franco crea el proyecto Supabase y comparte `SUPABASE_URL`/`SUPABASE_ANON_KEY`. El agente agrega el cliente/config de Supabase (archivo de configuración pública + módulo cliente) y, si corresponde, la dependencia `@supabase/supabase-js`, sin tocar ninguna pantalla existente ni cambiar comportamiento visible. Resultado verificable: el sitio sigue funcionando exactamente igual, y existe un cliente de Supabase inicializado pero no utilizado por ninguna pantalla todavía.
- **Fase 1 — Esquema de base de datos**: se ejecuta el SQL de las secciones 6 y 7 (tablas `profiles`/`exercise_events`, trigger de creación de perfil, políticas RLS) directamente en el dashboard de Supabase. No toca el repo. Resultado verificable: las tablas existen, RLS está activo, y se puede probar manualmente desde el dashboard que un usuario de prueba solo ve sus propios datos.
- **Fase 2 — Auth opcional + nickname**: se agregan las pantallas/paneles de registro, login, logout; verificación de disponibilidad de nickname; visualización del nickname con sesión activa. El modo invitado permanece intacto y es el camino por defecto. Resultado verificable: un usuario puede crear cuenta, iniciar sesión, ver su nickname, cerrar sesión — y alguien que no quiera cuenta no nota ninguna diferencia.
- **Fase 3 — Emisión de eventos**: `session.js` emite eventos `seen`/`attempted`/`completed` hacia `exercise_events`, solo cuando hay sesión activa. Resultado verificable: jugar logueado deja un rastro correcto en la base de datos; jugar sin cuenta no genera ninguna escritura.
- **Fase 4 — Desbloqueo progresivo real**: se reemplaza el cálculo en memoria (`S.campaignDone`) por el cálculo real descrito en las secciones 12 y 13, combinando eventos del usuario con el contenido real disponible. Resultado verificable: completar Campaña I logueado desbloquea Campaña II (si tiene contenido), y el estado se mantiene entre sesiones y dispositivos.
- **Fase 5 — Endurecimiento y deploy**: revisión final de RLS con pruebas directas (no solo a través de la UI), revisión de manejo de errores y casos límite (servicio caído, nickname duplicado, sesión expirada), validación cruzada de dispositivos/navegadores, y — solo con aprobación explícita de Franco — deploy a producción.

Cada fase debe dejar `npm run validate` en 7/7 y el checklist de la sección 17 (la parte aplicable a esa fase) en verde antes de pasar a la siguiente.

## 19. Qué decisiones debe aprobar Franco antes de implementar

> Importante: las decisiones de alcance y arquitectura de fondo **ya fueron aprobadas** (ver `DECISIONS.md`). Lo que sigue son decisiones de implementación más finas que este plan identificó al bajar la arquitectura a SQL y código concreto, y que conviene que Franco confirme (o ajuste) antes de empezar a escribir código:

1. **Forma de incorporar el SDK**: ¿cargar `@supabase/supabase-js` desde CDN en `index.html` (cero cambios a `package.json`, consistente con "sin build step"), o agregarlo como dependencia npm? Recomendación tentativa: CDN, por ser la opción que menos toca el pipeline actual — pero es una decisión de Franco.
2. **Nombres y ubicación de los archivos nuevos de frontend** (sección 14): ¿`src/supabase-config.js` / `src/supabase-client.js` / `src/auth.js` son nombres y ubicaciones aceptables, o Franco prefiere otra convención?
3. **Tipo de PK para `exercise_events`**: `bigint generated always as identity` (más simple, secuencial) vs. `uuid` (evita exponer volumen de eventos, más consistente con `auth.users`/`profiles`). Ambas son válidas; es una preferencia de diseño de Franco.
4. **Confirmación de la regla de unicidad/longitud del nickname**: el SQL propuesto fija `between 3 and 24` caracteres como ejemplo razonable — Franco puede ajustar el rango o agregar reglas (caracteres permitidos, etc.).
5. **Texto/diseño visual de los paneles de auth**: este plan asume paneles simples y no intrusivos para registro/login/logout/nickname. El diseño visual concreto (dónde aparecen, cómo se ven) debería proponerse y aprobarse por separado antes de implementar la Fase 2, dado que las reglas del proyecto piden no cambiar diseño/UX salvo que la tarea lo requiera.
6. **Aprobación de avanzar fase por fase**: tal como indica `AGENTS.md`, cada fase requiere aprobación explícita antes de implementarse — este plan no debe interpretarse como luz verde para iniciar la Fase 0.

Ninguna de estas seis decisiones se ha registrado como "aprobada" en `DECISIONS.md`; quedan abiertas a confirmación de Franco.

## 20. Qué datos/accesos necesita Franco aportar

Para iniciar la **Fase 0** (la primera que toca el repo), Franco necesita aportar — cuando él lo decida, no antes:

- Confirmación de que el proyecto Supabase existe (o autorización para que se cree — la creación del proyecto en sí es una acción que Franco debe realizar él mismo, dado que implica una cuenta y credenciales propias).
- **`SUPABASE_URL`** del proyecto.
- **`SUPABASE_ANON_KEY`** del proyecto (clave pública/anon — nunca la `service_role`).
- Confirmación de las decisiones abiertas listadas en la sección 19 (al menos las que bloqueen empezar: SDK vía CDN o npm, nombres de archivo).

Explícitamente, **no se necesita ni se debe aportar nunca**:
- La `service_role key`.
- Contraseñas de la base de datos / del dashboard de Supabase.
- Tokens de acceso personal o de organización de Supabase.
- Credenciales de ningún tipo para Vercel (el deploy es una fase posterior y separada, sujeta a su propia aprobación).

Este documento no solicita ninguno de estos datos ahora — los enumera para que, llegado el momento de aprobar la Fase 0, quede claro exactamente qué necesita preparar Franco y qué nunca debería compartir ni pegar en el repo.

---

**Próximo paso sugerido**: que Franco revise este documento, confirme o ajuste las decisiones abiertas de la sección 19, y — cuando lo considere oportuno — apruebe explícitamente el inicio de la Fase 0 (sección 18). Hasta entonces, este documento permanece como referencia de diseño sin ninguna implementación asociada.
