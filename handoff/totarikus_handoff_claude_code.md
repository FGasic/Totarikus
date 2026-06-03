# Totarikus — Handoff final para Claude Code

> Documento generado desde dos fuentes: resumen externo de ChatGPT (`totarikus_handoff_summary.md`) + recuperación completa del hilo de Claude Chat donde se construyó el artefacto. Toda información marcada con **[PENDIENTE]** debe verificarse abriendo el archivo real en Claude Code.

---

## 1. Objetivo actual

Totarikus busca una web/MVP de alta calidad para presentar a **Tobi** (entrenador ajedrecístico de alto nivel), quien aportará el material medular del producto: posiciones críticas seleccionadas de partidas reales, PGN completo, variantes comentadas, errores plausibles curados y explicación pedagógica profunda.

La demo no pretende ser un producto terminado. Pretende ser suficientemente convincente para que Tobi pueda decir:

> "Mis posiciones, mis variantes y mis comentarios pueden vivir aquí de forma valiosa, atractiva y pedagógicamente potente."

Para ello, la web debe ser **visualmente premium, funcionalmente honesta y editable** sin que Tobi tenga que tocar código estructural.

---

## 2. Visión del producto

Totarikus es un **santuario digital de momentos críticos de ajedrez real**. No es una app de puzzles, no es Lichess, no es Chessable.

Principio rector: **Una posición. Una decisión. Ajedrez real.**

Identidad visual y experiencial:
- Laboratorio monástico / cámara de estudio medieval.
- Oscuridad sobria, oro envejecido, atmósfera de vela.
- Tablero protagonista absoluto.
- Sin gamificación, sin rankings, sin notificaciones.
- La solución llega **después** del cálculo, nunca antes.
- Usuario objetivo: jugadores ≥2000 Elo, maestros, aspirantes serios.

Palabras clave de identidad: ajedrez real, cálculo, momento crítico, revelación, campaña, colección, santuario, pergamino, vela, oro envejecido, tablero protagonista, profundidad conceptual.

---

## 3. Estado actual del artefacto

### Nombre y ubicación

El prototipo se desarrolló como archivo único HTML en el entorno de Claude Chat/Code bajo la ruta:
```
/mnt/user-data/outputs/totarikus.html
```

**Esta ruta no es persistente entre sesiones de Claude Code.** El archivo debe ser recuperado del historial del chat o del último artefacto descargado manualmente por el usuario.

### Peso aproximado

El último HTML verificado medía aproximadamente **135 KB** (incluyendo la imagen de campaña embebida como base64 JPEG 88% quality, comprimida a 420×630 desde 1024×1536).

### Qué funciona (verificado computacionalmente en el hilo)

- Colección de 8 campañas con escudos medievales heráldicos (cartas verticales).
- Asset visual real de vela + pergamino embebido como base64 en CSS variable `--ca`.
- Estructura de carta: `.camp-bg` (imagen real) + `.camp-ui` (SVG overlay con borde dorado, scrims, numeral, texto).
- Clip-path SVG (`id="shieldClip"`) que recorta la imagen exactamente a la silueta del escudo.
- Llama animada con `feTurbulence + feDisplacementMap + <animate baseFrequency>` (técnica Camillo Visini).
- Transición de apertura del pergamino: `parchUnfurl` — animación CSS de cilindros y cuerpo del pergamino.
- Carga de posición desde FEN usando `chess.js 0.10.3` (cdnjs).
- `renderBoard()` — renderer custom con piezas cburnett desde Lichess CDN.
- `syncBoard()` + `updateSquareStates()` + `animatePieceMove()` — arquitectura sin rebuild de DOM en transiciones.
- Flujo de fases: countdown 5s → jugada rival con animación → cronómetro ascendente → turno usuario → validación → revelación.
- Validación de movimientos legales vía chess.js.
- Panel revelación izquierdo ("◇ Otras líneas") y derecho ("✦ La idea") — `position:fixed`, no desplazan el tablero.
- Drop-cap en texto de explicación (Cinzel Decorative, 2.1em, flotante).
- Highlights en amber/sepia (no amarillo): `#7C4210` / `#5A2C08` / `#784010`.
- Borde del tablero con técnica de gradient border (`background-clip: padding-box, border-box`).
- Casillas oscuras tipo espresso (`#2A1206`), casillas claras en pergamino cálido (`#D9B47A`).
- Piezas con filtros CSS: blancas ivory (`sepia(20%) brightness(.90)`), negras espresso (`sepia(14%) brightness(.30) saturate(.65)`).
- Glow de vela en panel derecho (gradiente radial ámbar desde arriba).
- Máquina de estados en objeto `S` (ver sección 8).

### Qué está inestable o pendiente (última iteración del hilo)

- **Llama animada:** posicionamiento vertical inconsistente — la `<animate>` desplaza la llama lateralmente en algunos renders. Requiere verificación visual real.
- **Piezas negras:** legibilidad en casillas oscuras era el issue activo al cortar. El peón en a7 (casilla oscura) podía perderse. Requiere comprobación con screenshot.
- **Numerales romanos:** historial de duplicación (aparecían dentro y fuera del escudo simultáneamente). En la versión final el numeral debía estar solo dentro del arte (`font-size="108"`, opacidad 5.5% como watermark heráldico + pequeño numeral en franja superior del overlay SVG). **Verificar en Claude Code.**
- **Background size del asset:** últimamente estaba en `84%` (con margen de paspartú). Versiones anteriores usaban `contain` o `cover 18%`. Verificar cuál quedó activo.
- **Responsividad:** el tablero usa `clamp(336px, 44vw, 472px)`. Comportamiento en móvil no verificado.
- **Reveal flow completo:** la pantalla de revelación tiene panel izquierdo y derecho funcionales, pero el flujo de "Análisis completo" (botón adicional) puede estar stub. **Pendiente de verificar en Claude Code.**
- **Función de regreso:** `btnReturn → initHome()` — verificar que no haya estado sucio al volver a home.
- **FEN tras la línea principal:** `fenAfterMain` en `goReveal()` tiene lógica condicional (`S.deviated ? E.criticalFen : E.fenAfterMain || E.criticalFen`). Verificar que el tablero de revelación cargue la posición correcta.

---

## 4. Assets visuales usados

### Asset principal de campaña

- **Descripción:** imagen fotorrealista de una vela con candelero dorado ornamental, pergamino enrollado con sello de lacre rojo, fondo oscuro con ornamentos heráldicos, marco dorado.
- **Origen:** imagen generada externamente (no CSS, no SVG dibujado).
- **Formato en código:** JPEG base64 embebido en `:root { --ca: url("data:image/jpeg;base64,...") }`.
- **Dimensiones de embed:** 420×630px, calidad 88%, ~78KB en base64.
- **Uso:** aplicado en todas las cartas vía `.camp-bg { background: var(--ca) center 18% / ... }`.

**Acción requerida en Claude Code:** extraer la base64 de `--ca` y guardar como `/assets/img/campaign-base.jpg` (o `.webp`). Luego actualizar el CSS para referenciar el archivo real en lugar del blob embebido. Esto reduce el HTML en ~78KB y hace el asset reutilizable.

### Piezas de ajedrez

- **Set:** cburnett (SVG estándar de Lichess).
- **CDN:** `https://lichess1.org/assets/piece/cburnett/`
- **Convenio de nombres:** `wK.svg`, `wQ.svg`, `wR.svg`, `wB.svg`, `wN.svg`, `wP.svg` (blancas); `bK.svg`, `bQ.svg`, `bR.svg`, `bB.svg`, `bN.svg`, `bP.svg` (negras).
- **Ruta a proponer en Claude Code:** `/assets/pieces/cburnett/wK.svg` etc. (descargar o referenciar).

**Problema conocido:** si el archivo se abre sin conexión a internet, las piezas no cargan. Para uso en demo local o Hostinger, descargar los 12 SVG y referenciar desde `/assets/pieces/`.

### Imágenes de referencia usadas (no embebidas)

- Imagen tipo "Age of Empires" con pergaminos cálidos — usada para definir paleta de casillas del tablero.
- Imagen de referencia de vela+pergamino heráldica (la que generó el asset de campaña).
- **Estas imágenes no están en el HTML.** Son solo referencia visual del proceso. **Pendiente de verificar en Claude Code si el usuario las guardó localmente.**

---

## 5. Decisiones visuales consolidadas

### Paleta general

| Elemento | Color / descripción |
|---|---|
| Fondo base | Negro cálido / marrón muy oscuro |
| Oro principal | `#c8a040` — `#d4a820` (borde escudo, ornamentos) |
| Bronce/ámbar | `#7C4210` — `#5A2C08` — `#784010` (highlights tablero) |
| Pergamino cálido | `#D9B47A` (casillas claras tablero) |
| Espresso oscuro | `#2A1206` (casillas oscuras tablero) |
| Ivory piezas blancas | filtro `sepia(20%) brightness(.90)` sobre cburnett |
| Obsidiana piezas negras | filtro `sepia(14%) brightness(.30) saturate(.65)` sobre cburnett |
| Panel revelación bg | gradiente radial ámbar desde arriba (luz de vela) |

### Colección de campañas

- Cartas verticales (ratio 140:217) como escudos heráldicos.
- Asset realista de vela+pergamino, no dibujado con CSS.
- Numerales romanos I–VIII **dentro del arte** del escudo: watermark de fondo a 108px (opacidad 5.5%) + numeral pequeño en franja superior overlay.
- Campañas bloqueadas con `brightness(.20) saturate(.08)`.
- Campaña activa iluminada, hover con `brightness(1.06)`.
- Llama SVG animada con feTurbulence (orgánica, no mecánica).

### Tablero

- Cómodo para análisis largo: sobrio, no espectacular.
- Textura de madera/pergamino con gradientes sutiles, no sobreproducida.
- Borde con técnica gradient border (madera pulida, luz incidente).
- Coordenadas de tablero (`a–h`, `1–8`) en los bordes externos — estilo análisis.
- Tablero siempre estático en el layout, nunca desplazado.

### Tipografía

- Cinzel / Cinzel Decorative (Google Fonts) — títulos, conceptos, drop caps.
- EB Garamond (Google Fonts) — texto largo de explicaciones, `line-height: 1.82`.
- Letras espaciadas en small caps para etiquetas secundarias.

---

## 6. Cosas que NO deben repetirse

Lista de errores documentados en el proceso de desarrollo:

1. **No dibujar velas ni pergaminos con CSS básico.** Se probó; el resultado fue plano, tipo Paint. Siempre usar asset fotorrealista.
2. **No confiar en el resumen textual de Claude si el render contradice la pantalla.** La pantalla manda. Exigir screenshot o `grep` de selectores reales.
3. **No usar panel inferior que desplace el tablero.** En iteraciones tempranas el panel de revelación empujaba el tablero hacia arriba. La solución correcta es `position:fixed` para los paneles laterales.
4. **No sobreproducir casillas del tablero.** Se intentaron texturas muy cargadas; el resultado distraía de las piezas. Textura sutil, no espectáculo visual.
5. **No oscurecer piezas negras hasta perder legibilidad.** Las piezas negras en casillas oscuras (`#2A1206`) deben tener contorno/silhouette visible. El peón en a7 es el caso crítico.
6. **No usar highlights amarillos o naranja brillante.** La familia ámbar-sepia es la correcta.
7. **No duplicar numerales romanos.** El numeral debe estar solo una vez en el arte del escudo con jerarquía clara.
8. **No permitir llama/glow desplazada lateralmente.** La alineación mecha → llama → glow es vertical.
9. **No mezclar correcciones de lógica y estética en una misma tarea.** Siempre tareas atómicas.
10. **No hacer `renderBoard()` (rebuild de DOM) durante transiciones de jugada.** El flash visual es inevitable. Usar `syncBoard()` + `animatePieceMove()` para movimientos individuales.
11. **No asumir que el archivo fue escrito correctamente sin verificación.** Usar `os.path.getsize()` o `grep` para confirmar.
12. **No pedir a Claude Code que "mejore Totarikus" como primera instrucción.** Primera misión: auditar y estabilizar.

---

## 7. Flujo de experiencia esperado

El flujo completo, estado por estado:

1. **Home / colección:** pantalla de 8 cartas de campaña. Una dirección principal, una campaña activa (I). El usuario selecciona.

2. **Apertura del pergamino:** transición ceremonial — el escudo de campaña se expande y el pergamino se abre (`parchUnfurl`). Sin zoom agresivo, sin corte a negro. El texto del pergamino presenta el contexto de la partida: torneo, jugadores, número de jugada, color al mover.

3. **Sala del tablero:** la posición aparece cargada desde FEN. El tablero es el protagonista. Información mínima visible: quién mueve, número de jugada. El concepto pedagógico está **oculto**.

4. **Countdown 5 segundos:** antes de que el rival juegue, un conteo sobrio (5–4–3–2–1) marca el inicio.

5. **Jugada rival:** animación de la pieza negra moviendose (`animatePieceMove`) — Cn×c5 (según el ejercicio demo). Sin rebuild del tablero.

6. **Cronómetro ascendente:** el usuario calcula. El tiempo corre hacia arriba (mide cuánto tardó, no castiga). El tablero está bloqueado hasta que el usuario decida jugar.

7. **Jugada del usuario:** el tablero se desbloquea. El usuario puede mover piezas blancas. Solo movimientos legales. Al mover, se registra la jugada.

8. **Validación:** el sistema compara la jugada con la línea curada. Puede ser: jugada principal, jugada equivalente, error plausible curado o jugada libre. Si es un error plausible, el sistema puede reproducir la refutación antes de la revelación.

9. **Revelación:** sin desplazar el tablero. Los paneles laterales aparecen con `transform: translateX(0)`:
   - Panel izquierdo (◇ Otras líneas): tiempo de cálculo, errores plausibles, alternativas descartadas con explicación breve.
   - Panel derecho (✦ La idea): concepto pedagógico (Cinzel Decorative grande), línea principal de jugadas, explicación curada en EB Garamond con drop-cap, tag pedagógico en itálica.

10. **Vuelta al home / guardado:** botón sobrio. El álbum personal es un estado adicional, no el foco de la demo.

---

## 8. Arquitectura ajedrecística: estado actual y objetivo

### Implementación actual (hilo Claude Chat)

- **Motor:** `chess.js 0.10.3` desde `https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js`
- **Renderer:** función custom `renderBoard(boardId, chessGame, hlFrom, hlTo, selected, legalDests, reversed)` — construye el tablero con `document.createElement`. Se llama **solo para la construcción inicial** o reset completo.
- **Actualizaciones sin rebuild:** `syncBoard(boardId, chessGame)` — mueve piezas DOM sin `innerHTML = ''`. `updateSquareStates(boardId, hlFrom, hlTo, selected, legalDests)` — actualiza clases CSS de casillas sin tocar piezas.
- **Animación de movimiento:** `animatePieceMove(boardId, from, to, chessGame)` — ghost animation vía `position:fixed` z-index:600.
- **Estado de sesión:** objeto `S` con campos: `phase`, `hlFrom`, `hlTo`, `lineIdx`, `movesPlayed`, `userMove`, `deviated`, `thinkingTimeSeconds`.
- **Chessground:** fue **solicitado pero no implementado**. Se usó un renderer custom por mayor control sobre la estética. Pendiente evaluar si conviene migrar.

### Datos del ejercicio demo

```javascript
const EXERCISE = {
  id: "campaign-1-exercise-1",
  campaignId: "I",
  opening: "Siciliana B40",

  // FEN antes de la jugada rival (posición tras 13...Cd7)
  initialFen: "r1bqkb1r/pp1n1p1p/4p1p1/2pP4/3N1P2/2PB1Q2/P1PB2PP/R4RK1 b kq - 0 13",

  // FEN tras la jugada rival 13...Cc5 (rival ya se movió)
  criticalFen: "r1bqkb1r/pp3p1p/4p1p1/2npP3/3N1P2/2PB1Q2/P1PB2PP/R4RK1 w kq - 0 14",

  opponentMove: { from: "d7", to: "c5", san: "Cc5" },

  sideToMove: "w",  // blancas juegan

  // FEN tras la jugada principal 14.Dg3
  fenAfterMain: "r1bqkb1r/pp3p1p/4p1p1/2npP3/3N1P2/2PB2Q1/P1PB2PP/R4RK1 b kq - 1 14",

  solutionMove: "Qg3",
  solutionSan: "14.Dg3",

  mainLine: [
    { from: "f3", to: "g3", san: "Dg3", isUser: true,  label: "14.Dg3" },
    { from: "c5", to: "e4", san: "Ce4", isUser: false, label: "14...Ce4" },
  ],

  alternativeLines: [
    { move: "Aa4",  label: "Natural pero imprecisa", comment: "..." },
    { move: "Cd6+", label: "Forzada pero insuficiente", comment: "..." },
  ],

  concept: {
    hiddenBeforeSolution: true,
    title: "La jugada profiláctica",
    explanation: "Antes de avanzar, Blancas previenen Ce4. La dama en g3 vigila e5 y libera f3...",
    tag: "Profilaxis",
  },

  metadata: {
    source: "Tobi",
    event: "",
    players: "",
    opening: "Siciliana B40",
    tags: ["profilaxis", "medio-juego", "dama-activa"],
  }
};
```

**Principio crítico:** el campo `concept.title` y `concept.explanation` deben estar **ocultos al usuario** hasta que complete su jugada. La UI no debe revelar "La jugada profiláctica" en ningún elemento visible antes de la revelación.

### Máquina de estados (objeto `S`)

```
Home → Orientation → CalculationLocked → CalculationReady
     → CommitmentInput → LinePlay → DeviationPlayout
     → Revelation → Archived → Album
```

Funciones clave del flujo:
- `initHome()` — boot y reset a home
- `parchUnfurl()` — transición pergamino
- `runCountdown()` — countdown 5s
- `showOpponentMove()` — jugada rival + animación
- `enterThinkingPhase()` — cronómetro ascendente, tablero bloqueado
- `doMove(from, to)` — jugada del usuario + validación
- `playRival(moveObj)` — jugada del rival en línea
- `goReveal()` — apertura de paneles de revelación
- `btnReturn → initHome()` — vuelta al home

---

## 9. Bugs y problemas visuales pendientes

Los siguientes issues estaban **activos o sin verificación final** al cierre del hilo de Claude Chat:

| # | Área | Problema | Gravedad |
|---|---|---|---|
| 1 | Piezas negras | Legibilidad en casillas oscuras `#2A1206`. Peón en a7 puede desaparecer. | Alta |
| 2 | Llama SVG | Desplazamiento lateral de la animación `feTurbulence`. Llama puede no estar centrada sobre la mecha. | Alta |
| 3 | Numerales romanos | Riesgo de duplicación (watermark interno + overlay externo solapados). Verificar render real. | Alta |
| 4 | Asset campaña | `background-size` del `.camp-bg` — no confirmado si quedó en `84%` o `contain`. Verificar con screenshot. | Media |
| 5 | Piezas blancas | Filtro ivory (`brightness(.90)`) puede quedar demasiado atenuado o con contraste insuficiente en casillas claras. | Media |
| 6 | Pergamino | `oap-top/oap-bottom` (cilindros) pueden verse planos sin la profundidad deseada. Verificar sombras internas. | Media |
| 7 | Panel revelación | El flujo "Análisis completo" puede ser un stub sin funcionalidad real. Verificar. | Media |
| 8 | Responsividad | No verificado en viewport < 600px. El `clamp(336px, 44vw, 472px)` puede romperse en móvil. | Baja (demo desktop) |
| 9 | Estado al volver | `initHome()` puede dejar estado sucio en `S` o piezas DOM huérfanas. Verificar reset completo. | Baja |
| 10 | Piezas cburnett | Dependencia de CDN de Lichess. Offline → sin piezas. Para demo a Tobi, descargar los 12 SVG localmente. | Baja (con internet) |

---

## 10. Skills y recursos relevantes

### Skill auxiliar de diseño: `adrian-saenz-hostinger-premium-website`

Esta skill **no es el núcleo técnico de ajedrez**. Su ámbito de utilidad para Totarikus:

**Sí sirve para:**
- Estructura de proyecto plana y desplegable en Hostinger sin build.
- Diseño editorial premium con atmósfera dark/warm.
- Animaciones sobrias en HTML/CSS/JS sin frameworks.
- Cache-buster para assets.
- Safe init (splash con red de seguridad ante errores JS).
- README para cliente no técnico (futuro README para Tobi).
- Variables de configuración en `config.js` editables sin tocar UI.
- Cuidado de assets y estructura de carpetas.

**No sirve para:**
- Arquitectura de ejercicios ajedrecísticos (FEN/PGN/variantes).
- Validación de movimientos.
- Renderer de tablero.
- Máquina de estados de sesión.

Uso recomendado: como **referencia de polish y robustez**, combinada con la arquitectura propia de Totarikus.

### Técnicas SVG/CSS relevantes confirmadas en el hilo

- **SVG filters:** `feTurbulence + feDisplacementMap` con `<animate attributeName="baseFrequency">` — llama orgánica (técnica Camillo Visini).
- **Gradient border via background-clip:** `background-clip: padding-box, border-box` — borde de tablero con metalicidad.
- **ClipPath SVG con objectBoundingBox:** escudo con clip exacto a la silueta heráldica.
- **CSS custom properties como contenedor de base64:** `--ca: url("data:image/jpeg;base64,...")` — un solo lugar para el asset de campaña.
- **Blend modes:** `mix-blend-mode: screen` — potencial para glow de llama.
- **Ghost piece animation:** `position:fixed; z-index:600` para animación de movimiento de pieza sin afectar DOM del tablero.
- **GSAP/ScrollTrigger:** mencionado como opción futura pero no implementado en el prototipo.

---

## 11. Estructura de carpetas recomendada para Claude Code

```
totarikus/
├── index.html                    # Entry point principal
├── README.md                     # Descripción del proyecto + instrucciones para Tobi
│
├── assets/
│   ├── img/
│   │   ├── campaign-base.jpg     # Imagen vela+pergamino (extraída de base64)
│   │   └── [future assets]
│   └── pieces/
│       └── cburnett/
│           ├── wK.svg  wQ.svg  wR.svg  wB.svg  wN.svg  wP.svg
│           └── bK.svg  bQ.svg  bR.svg  bB.svg  bN.svg  bP.svg
│
├── lib/
│   ├── chess.min.js              # chess.js 0.10.3 (descargado localmente)
│   └── gsap.min.js               # [opcional, futuro]
│
├── styles/
│   ├── base.css                  # Variables CSS globales, reset, tipografía
│   ├── collection.css            # Cartas de campaña, escudos, llama, pergamino
│   ├── board.css                 # Tablero, casillas, piezas, highlights
│   ├── panels.css                # Paneles de revelación laterales
│   └── animations.css            # parchUnfurl, countdown, transiciones
│
├── src/
│   ├── config.js                 # Constantes globales, paleta, breakpoints
│   ├── exercises.js              # EXERCISE data (editado por Tobi/curador)
│   ├── board.js                  # renderBoard(), syncBoard(), updateSquareStates(), animatePieceMove()
│   ├── campaign.js               # makeShieldSVG(), colección, parchUnfurl()
│   ├── timing.js                 # runCountdown(), cronómetro ascendente
│   ├── session.js                # Máquina de estados S, doMove(), playRival(), goReveal()
│   └── main.js                   # initHome(), boot, event listeners globales
│
└── legacy/
    └── totarikus_chat_prototype.html   # Último HTML del hilo de Claude Chat (congelado)
```

---

## 12. Primera misión de Claude Code

Claude Code **no debe empezar rediseñando ni "mejorando" visualmente**. Primera misión: auditar, ordenar y congelar una base funcional.

Secuencia obligatoria:

1. **Crear la carpeta** `totarikus/` con la estructura de arriba.
2. **Guardar el HTML del hilo** en `legacy/totarikus_chat_prototype.html` exactamente como está, sin tocar nada.
3. **Extraer assets embebidos:**
   - Base64 de `--ca` → `/assets/img/campaign-base.jpg`
   - Descargar los 12 SVG de cburnett → `/assets/pieces/cburnett/`
   - Descargar `chess.min.js` → `/lib/chess.min.js`
4. **Auditar el CSS:** identificar reglas duplicadas, variables CSS usadas/no usadas, selectores huérfanos. Listar en un `AUDIT.md`.
5. **Auditar el JS:** identificar funciones y comprobar que todas las referencias están conectadas. Mapear el flujo de estados.
6. **Verificar el render real:** abrir el HTML en un browser. Tomar screenshot. Comparar contra criterios de aceptación de la sección 9 (bugs pendientes).
7. **Documentar qué funciona y qué no** en el `AUDIT.md`.
8. **Commit inicial:** `git init`, `git add .`, `git commit -m "feat: freeze chat prototype as legacy base"`.
9. **Solo después de esto**, empezar correcciones por tareas atómicas (una por commit).

---

## 13. Criterios de éxito para la demo a Tobi

La demo está lista cuando:

1. La colección se ve premium en 3 segundos.
2. La transición del pergamino al entrar se siente ceremonial, no técnica.
3. La sala del tablero es seria, sobria y funcional para analizar.
4. El tablero es visualmente cómodo: piezas legibles en todas las casillas (incluidas negras en fondo oscuro).
5. El usuario entiende sin ayuda que debe calcular antes de ver la solución.
6. Countdown + jugada rival + cronómetro funcionan sin glitches.
7. El usuario puede hacer una jugada legal y el sistema la valida.
8. La revelación ocurre sin mover el tablero.
9. Las variantes y la explicación se sienten como revelación, no como texto genérico.
10. Tobi puede imaginar sus posiciones, sus variantes y sus comentarios dentro del sistema.
11. El ejercicio demo está en un archivo separado (`exercises.js`) que Tobi podría editar.

---

## 14. Prompt inicial para Claude Code

Pegar este prompt al abrir Claude Code por primera vez en la carpeta del proyecto:

---

```
You are starting work on Totarikus, a premium chess training web app. 
This is not a feature request — it is a technical audit and stabilization task.

DO NOT redesign anything. DO NOT add features. DO NOT change visual direction.

Your first job is to understand exactly what exists.

---

STEP 1 — INVENTORY

List all files in the project. Then read:
- index.html (or legacy/totarikus_chat_prototype.html if that exists)
- Any .css, .js files

Report:
- File sizes
- Total embedded base64 assets (how many, estimated total KB)
- External CDN dependencies (URLs)
- Number of CSS rules/selectors
- Number of JS functions

STEP 2 — ASSET AUDIT

Find the CSS variable --ca in the HTML. It should contain a base64 JPEG.
Extract it and save as /assets/img/campaign-base.jpg.
Confirm file was written and report its size in KB.

Find all chess piece image references. They should point to:
  https://lichess1.org/assets/piece/cburnett/[piece].svg
Download all 12 pieces (wK wQ wR wB wN wP bK bQ bR bB bN bP) to /assets/pieces/cburnett/.
Download chess.min.js from cdnjs to /lib/chess.min.js.
Update all references in HTML to use local paths.

STEP 3 — BUG VERIFICATION

Open the HTML in a browser (or use a tool to inspect the rendered output).
Check and report EACH of the following — YES/NO for each:

A. Black pieces visible on dark squares (especially pawn on a7)?
B. Candle flame centered above wick, no lateral displacement?
C. Roman numeral appears ONCE inside the shield art (not duplicated)?
D. Campaign asset image fills the shield shape correctly (not clipped wrong)?
E. Board highlights use amber/sepia colors (not yellow/green)?
F. Parchment opening animation plays without flash or cut to black?
G. After player's move, board does NOT visually reset/rebuild?
H. Revelation panels appear FIXED on left/right without displacing the board?

STEP 4 — STRUCTURE SETUP

Create this folder structure if it doesn't exist:
  styles/ (base.css, collection.css, board.css, panels.css, animations.css)
  src/ (config.js, exercises.js, board.js, campaign.js, timing.js, session.js, main.js)
  legacy/ (save original HTML here)
  assets/img/ assets/pieces/cburnett/ lib/

DO NOT move any code yet. Only create empty files with comments describing their intended content.

STEP 5 — INITIAL COMMIT

git init (if not already)
git add .
git commit -m "audit: inventory, asset extraction, structure scaffold"

STEP 6 — REPORT

After completing all steps, produce a single AUDIT.md file with:
- Checklist of what works (from Step 3)
- List of bugs found and their severity
- List of CSS selector conflicts or duplicates found
- List of JS functions and their status (working/stub/broken)
- Recommended fix order (highest impact first)
- Estimated effort per fix (S/M/L)

Only after this audit is complete should you begin fixing anything, and only one bug at a time.
```

---

## 15. Estándar de prompts para Claude Code (tareas individuales)

Una vez estabilizada la base, usar este formato para cada corrección:

```
Task: [nombre de la tarea — ej: Fix black piece readability]

Scope:
- Edit only [área exacta].
- Do NOT touch [otras áreas].

Problem:
- [descripción precisa del bug]

Acceptance:
- [criterio verificable 1]
- [criterio verificable 2]
- Works on [casillas/viewports/etc.]
- [componentes adyacentes] unchanged.

After:
- List selectors changed.
- Confirm file written (show file size).
- If possible, describe visual result.
```

---

*Documento generado el 03-06-2026. Fuentes: `totarikus_handoff_summary.md` (ChatGPT) + recuperación del hilo "Arquitectura operativa de Totarikus: del concepto al MVP" (Claude Chat, actualizado 30-05-2026).*
