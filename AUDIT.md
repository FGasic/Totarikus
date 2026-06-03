# AUDIT.md — Totarikus
> Auditoría técnica del prototipo legacy. Generada en fase de estabilización (2026-06-03).

---

## 1. Inventario técnico del prototipo

### Archivo legacy
| Campo | Valor |
|---|---|
| Archivo | `legacy/totarikus_chat_legacy.html` |
| Tamaño | 181.9 KB |
| Líneas totales | 1746 |
| Versión | `totarikus_31.html` (guardado desde browser) |

### Distribución del archivo
| Sección | Líneas | Descripción |
|---|---|---|
| `<head>` + dependencias | 1–10 | Meta, Google Fonts (css2), chess.min.js |
| `<style>` (CSS embebido) | 11–469 | 459 líneas — incluye base64 JPEG de ~73 KB |
| `<body>` HTML | 471–805 | 335 líneas — 4 secciones + 2 paneles fijos |
| `<script>` JS | 806–1731 | 926 líneas — toda la lógica de la app |
| SVG clipPath oculto | 1733–1746 | `#shieldClip` para recorte de escudos |

---

## 2. CSS embebido — inventario

### Variables globales (`:root`)
```
--black:     #080604
--gold:      #d4a84b
--gold-dim:  #8a6828
--gold-ghost:#3a2510
--cream:     #e8d9b8
--cream-dim: #b09870
--seal:      #7a1a10
--text:      #a8906a
--ghost:     #4a3a22
--ca:        url(data:image/jpeg;base64,...) ← 73.3 KB, ahora en assets/img/campaign-base.jpg
```

### Secciones CSS (por sección comentada)
| Sección | Contenido principal |
|---|---|
| Reset + root | `*`, `html`, `body`, `body::before` (noise SVG inline), `.screen` |
| Campaign artwork | `.camp-bg` (usa `--ca`), `.camp-ui`, `.shield.open:hover` |
| HOME | `#home`, `.h-head`, `.h-brand`, `.h-rule`, `.h-grid`, `.shield`, `.h-foot` |
| OPENING | `#opening`, `.oa-bg`, `.oa-svg`, `@keyframes shieldReveal`, `bgFade` |
| SESSION | `#session`, `.s-inner`, `.s-topbar`, `.s-timing-area`, timers, `.board-outer`, `.board-border`, `#board`, `.sq`, filtros de piezas, coords, `.move-row`, `.piece-ghost`, `.s-side-panel`, `.sp-*` |
| REVELATION | `#revelation`, `.r-layout`, `.r-header`, `.r-body`, `.r-left/right`, `.rev-*`, `.btn-return` |
| CANDLE | `@keyframes cGlow/cF1/cF2/cF3`, `.c-glow`, `.c-f1/f2/f3` |
| PARCHMENT UNFURL | `@keyframes parchUnfurl`, `.oa-parchment`, `.oap-top/bottom/body` |
| ANIMATIONS | `@keyframes fadeDown/fadeUp`, `@media(max-width:860px)` |

### Assets embebidos en CSS
| Asset | Tipo | Tamaño | Estado |
|---|---|---|---|
| `--ca` (imagen campaña) | JPEG base64 | 73.3 KB | **Extraída** → `assets/img/campaign-base.jpg` |
| `body::before` noise | SVG inline URL-encoded | ~0.3 KB | En base.css (aceptable, es SVG pequeño) |

---

## 3. HTML body — inventario de secciones

### Screens (`.screen`)
| ID | Descripción | Generado por |
|---|---|---|
| `#home` | Colección de 8 escudos | JS `initHome()` rellena `#homeGrid` |
| `#opening` | Overlay de apertura del pergamino | CSS animation `parchUnfurl` |
| `#session` | Sala del tablero + paneles laterales | JS `startOpening()` → `startSession()` |
| `#revelation` | Pantalla completa de revelación | JS `goReveal()` → `_prepareFullReveal()` ← **BUG** |

### Paneles fijos (`position:fixed`)
| ID | Posición | Descripción |
|---|---|---|
| `#sPanelLeft` | Izquierda | Veredicto, tiempo, errores plausibles |
| `#sPanelRight` | Derecha | Concepto, explicación, línea principal |

### SVG hidden
- `#shieldClip` — `clipPathUnits="objectBoundingBox"` — forma del escudo heráldico

---

## 4. JS embebido — inventario de funciones

### Módulos extraídos

| Archivo | Origen (líneas legacy) | Funciones / Objetos principales |
|---|---|---|
| `src/exercises.js` | 807–892 | `ExerciseConfig`, `EXERCISE`, `loadExerciseFromConfig()`, `loadExerciseFromPGN()` (stub) |
| `src/campaign.js` | 893–1067 | `makeShieldSVG(num, open, done)` |
| `src/board.js` | 1068–1252 | `chessGame`, `rcSq()`, `sqRC()`, `initChess()`, `getLegalDestinations()`, `executeMove()`, `getPieceAt()`, `currentTurn()`, `PIECE_CDN`, `renderBoard()`, `updateSquareStates()`, `syncBoard()`, `animatePieceMove()`, `buildCoords()` |
| `src/drag.js` | 1253–1342 | `drag` (objeto), `getSquareAtPoint()`, `createGhost()`, event listeners mousedown/mousemove/mouseup |
| `src/session.js` | 1343–1731 | `S` (estado), `show()`, `initHome()`, `startOpening()`, `startSession()`, `setTimingArea()`, `runCountdown()`, `showOpponentMove()`, `enterThinkingPhase()`, `startThinkTimer()`, `handleClick()`, `refresh()`, `doMove()`, `playRival()`, `setPhaseUI()`, `setStep()`, `logMove()`, `goReveal()`, event listeners, boot |

### Máquina de estados (`S.phase`)
```
home → presenting → moving → thinking → lineplay → (goReveal) → [revelation screen]
```

### Dependencias entre módulos (orden de carga requerido)
```
chess.min.js (lib)
  → exercises.js  (sin deps de JS propios)
  → campaign.js   (sin deps de JS propios)
  → board.js      (usa: Chess de chess.min.js)
  → drag.js       (usa: getPieceAt, PIECE_CDN, getLegalDestinations, S, EXERCISE, doMove, rcSq)
  → session.js    (usa: todo lo anterior)
```

---

## 5. Verificación del render (confirmado en preview)

| Check | Estado | Notas |
|---|---|---|
| A. Piezas negras visibles en casillas oscuras | ⚠️ Sin verificar en juego | Requiere llegar a fase de cálculo |
| B. Llama animada centrada sobre la mecha | ✅ Visible en campaña I | Flame overlay sobre el asset funciona |
| C. Numeral romano aparece una vez dentro del escudo | ✅ Correcto | Campaña I: numeral en la imagen. II–VIII: numeral en overlay top strip |
| D. Asset de campaña llena correctamente el escudo | ✅ Confirmado | `background-size:84%` activo, imagen desde archivo local |
| E. Highlights ámbar/sepia (no amarillo/verde) | ✅ En CSS | `#7C4210` / `#5A2C08` / `#784010` |
| F. Animación del pergamino sin flash ni corte | ⚠️ Sin verificar | Requiere clic en campaña I |
| G. Tras jugada del usuario, tablero no se reconstruye | ✅ Arquitecturalmente | `syncBoard()` + `updateSquareStates()` nunca hacen `innerHTML=''` |
| H. Paneles de revelación fijos sin desplazar tablero | ✅ En CSS | `position:fixed`, `top:0`, `height:100vh` |

### Módulos JS cargados (verificado en runtime)
| Símbolo | Tipo | Estado |
|---|---|---|
| `Chess` | function | ✅ |
| `ExerciseConfig` | object | ✅ |
| `EXERCISE` | object | ✅ |
| `PIECE_CDN` | string | ✅ (CDN Lichess) |
| `makeShieldSVG` | function | ✅ |
| `renderBoard` | function | ✅ |
| `syncBoard` | function | ✅ |
| `animatePieceMove` | function | ✅ |
| `drag` | object | ✅ |
| `S` | object | ✅ |
| `initHome` | function | ✅ |
| `goReveal` | function | ✅ |
| `_prepareFullReveal` | **undefined** | ❌ **BUG CRÍTICO** |
| 8 shields en `#homeGrid` | DOM | ✅ |

---

## 6. Bugs detectados

| # | Área | Problema | Gravedad | Esfuerzo |
|---|---|---|---|---|
| ~~**1**~~ | ~~JS — Revelation~~ | ~~`_prepareFullReveal(E)` es llamada al final de `goReveal()` pero nunca fue definida~~. **RESUELTO** (2026-06-03): función implementada en `src/session.js` línea 395. | ~~Crítica~~ | ✅ |
| ~~**2**~~ | ~~JS — Revelation~~ | ~~La pantalla `#revelation` no tiene lógica de carga~~. **RESUELTO** con `_prepareFullReveal`. Puebla: `revHeader`, `revConcept`, `revLessonTag`, `revExplain`, `revUserLine`, `revDevBlock/Text`, `revBoard` (Chess), `revMainLine`, `revLessonFull`, `revErrors`. | ~~Alta~~ | ✅ |
| **3** | Assets — Piezas | `PIECE_CDN` apunta a `https://lichess1.org/assets/piece/cburnett/`. En demo offline → sin piezas. Para demo a Tobi se necesitan los 12 SVG descargados en `assets/pieces/cburnett/`. | **Alta** (demo offline) | S |
| **4** | CSS — Duplicate | `.shield.open{overflow:visible;}` aparece **dos veces** en `collection.css` (líneas del legacy ~443 y ~452). Inofensivo pero indica copiar/pegar. | Baja | S |
| **5** | CSS — Responsive | A viewport < 860px el grid pasa a 2 col × 4 filas, pero las tarjetas mantienen `aspect-ratio:140/217`. Cada tarjeta mide ~500px de alto y no caben 4 filas en la pantalla. Overflow visible. La demo es desktop-first, pero afecta al preview. | Baja (demo desktop) | M |
| **6** | JS — startSession | `startSession()` está definida pero **nunca es llamada** — todo el flujo pasa por `startOpening()`. `startSession()` parece un duplicado o residuo de una versión anterior. | Baja (no bloquea) | S |
| **7** | JS — Flame | La llama usa `feTurbulence` con `mix-blend-mode:screen` sobre el asset. Verificación visual pendiente de confirmación en pantalla física. | Media | S |
| **8** | JS — setPhaseUI / setStep / logMove | Tres funciones definidas como no-ops vacíos: `setPhaseUI(_p){}`, `setStep(_s){}`, `logMove(_m){}`. Son residuos de una versión con panel de texto. Se pueden eliminar sin impacto. | Baja | S |

---

## 7. Estructura creada en esta fase

```
Totarikus/
├── index.html                   ← NUEVO entry point (vincula todos los archivos)
├── AUDIT.md                     ← este archivo
├── .claude/
│   └── launch.json              ← servidor Python para preview
│
├── styles/
│   ├── base.css                 ← variables :root, reset, body, noise, .screen
│   ├── collection.css           ← home, shields, candle, parchment unfurl
│   ├── board.css                ← session, board, pieces, side panels
│   ├── revelation.css           ← full revelation screen
│   └── animations.css           ← fadeDown/Up, media queries responsive
│
├── src/
│   ├── exercises.js             ← ExerciseConfig + loaders (editable por Tobi)
│   ├── campaign.js              ← makeShieldSVG()
│   ├── board.js                 ← chess.js wrapper + renderer + sync + animate
│   ├── drag.js                  ← drag & drop controller
│   └── session.js               ← estado S, flujo completo, goReveal, boot
│
├── lib/
│   └── chess.min.js             ← chess.js 0.10.3 (copiado de legacy)
│
├── assets/
│   └── img/
│       └── campaign-base.jpg    ← extraída del base64 de --ca (73.3 KB)
│
├── img/
│   └── campaign-1-reference.png ← imagen de referencia visual (ya existía)
│
└── legacy/                      ← INTACTO — no modificado
    ├── totarikus_chat_legacy.html
    └── totarikus_chat_legacy_files/
        ├── css2
        └── chess.min.js
```

---

## 8. Qué se movió desde el HTML legacy

| Qué | Desde (legacy) | Hacia |
|---|---|---|
| Variables CSS + reset + body + screen | `<style>` líneas 11–42 | `styles/base.css` |
| CSS home + opening + candle + parchment | `<style>` líneas 42–469 (parcial) | `styles/collection.css` |
| CSS session + paneles + tablero + piezas | `<style>` líneas 93–305 | `styles/board.css` |
| CSS revelation | `<style>` líneas 306–369 | `styles/revelation.css` |
| CSS animaciones + media queries | `<style>` líneas 459–469 | `styles/animations.css` |
| Base64 JPEG campaign | `--ca:url(data:image/jpeg;...)` en CSS | `assets/img/campaign-base.jpg` |
| chess.min.js | `legacy/totarikus_chat_legacy_files/chess.min.js` | `lib/chess.min.js` |
| ExerciseConfig + loaders | `<script>` líneas 807–892 | `src/exercises.js` |
| makeShieldSVG() | `<script>` líneas 893–1067 | `src/campaign.js` |
| Board renderer + chess logic | `<script>` líneas 1068–1252 | `src/board.js` |
| Drag & drop | `<script>` líneas 1253–1342 | `src/drag.js` |
| Estado S + flujo completo | `<script>` líneas 1343–1731 | `src/session.js` |

**El archivo `legacy/totarikus_chat_legacy.html` NO fue modificado.**

---

## 9. Backlog de correcciones — orden recomendado

| Prioridad | Tarea | Archivo | Esfuerzo |
|---|---|---|---|
| ~~1~~ | ~~Implementar `_prepareFullReveal(E)`~~ | ~~`src/session.js`~~ | ✅ hecho |
| ~~2~~ | ~~Descargar los 12 SVG de cburnett~~ | ~~`src/board.js`~~ | ✅ hecho |
| 3 | Verificar llama animada en pantalla real (screenshot en browser con GPU) — confirmar alineación mecha→llama→glow | `styles/collection.css` | S |
| 4 | Verificar piezas negras en casillas oscuras con screenshot — confirmar peón a7 legible | `styles/board.css` | S |
| 5 | Eliminar `startSession()` (función duplicada no usada) de `src/session.js` | `src/session.js` | S |
| 6 | Eliminar no-ops `setPhaseUI`, `setStep`, `logMove` de `src/session.js` | `src/session.js` | S |
| 7 | Deduplicar `.shield.open{overflow:visible;}` en `styles/collection.css` | `styles/collection.css` | S |
| 8 | Mejorar media query responsive para grid de campañas en viewports < 860px | `styles/animations.css` | M |

---

## 10. Qué sigue pendiente (fuera de esta fase)

- [ ] Implementar `_prepareFullReveal()` con tablero real y contenido curado
- [ ] Descargar piezas cburnett localmente (12 SVG)
- [ ] Verificar visualmente llama, piezas negras y highlights en browser real
- [ ] Crear `README_TOBI.md` — instrucciones para editar posiciones sin tocar código
- [ ] Estructura multi-ejercicio (cuando Tobi aporte más posiciones)
- [ ] Stub `loadExerciseFromPGN()` → implementación real
- [ ] Considerar migración a Chessground para mejor UX de tablero

---

*Auditoría generada: 2026-06-03. Legacy congelado en `legacy/totarikus_chat_legacy.html`. No se modificó ningún comportamiento visual.*
