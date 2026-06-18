# Totarikus

Web premium de entrenamiento ajedrecístico. Una posición. Una decisión. Ajedrez real.

Construida en HTML/CSS/JS plano — sin framework, sin build step. Desplegable en Hostinger o cualquier servidor estático.

---

## Cómo ejecutar localmente

Desde la raíz del proyecto:

```bash
python -m http.server 3333
```

Luego abrir `http://localhost:3333` en el navegador.

> Se requiere un servidor HTTP local porque los assets se cargan por ruta relativa.  
> Abrir `index.html` directamente desde el sistema de archivos no funciona.

---

## Estado actual

El prototipo fue desarrollado en Claude Chat y migrado a estructura de archivos reales en Claude Code.

- **Flujo completo funcional:** colección → apertura → countdown → jugada rival → cálculo → jugada usuario → paneles de revelación → pantalla de revelación completa → retorno a colección.
- **Sin dependencias externas de runtime:** chess.js está en `lib/`, las piezas cburnett están en `assets/pieces/cburnett/`, las fuentes se cargan desde Google Fonts.
- **Sin CDN de Lichess:** las 12 piezas SVG son locales — la app funciona offline.

---

## Estructura del proyecto

```
Totarikus/
├── index.html                   # Entry point
├── README.md
├── AUDIT.md                     # Inventario técnico y bugs detectados
│
├── styles/
│   ├── base.css                 # Variables CSS, reset, body, noise, .screen
│   ├── collection.css           # Home, escudos de campaña, llama, pergamino
│   ├── board.css                # Sesión, tablero, piezas, paneles laterales
│   ├── revelation.css           # Pantalla de revelación completa
│   └── animations.css           # fadeDown/Up, parchUnfurl, media queries
│
├── src/
│   ├── exercises.js             # ← Editar aquí para cambiar posiciones
│   ├── campaign.js              # Generación de escudos SVG (makeShieldSVG)
│   ├── board.js                 # chess.js wrapper, renderBoard, syncBoard, animatePieceMove
│   ├── drag.js                  # Drag & drop del tablero
│   └── session.js               # Estado S, flujo completo, goReveal, _prepareFullReveal
│
├── lib/
│   └── chess.min.js             # chess.js 0.10.3 (local)
│
├── assets/
│   ├── img/
│   │   └── campaign-base.jpg    # Imagen de campaña (vela + pergamino + marco dorado)
│   └── pieces/
│       └── cburnett/            # 12 SVG locales: wK wQ wR wB wN wP bK bQ bR bB bN bP
│
├── img/
│   └── campaign-1-reference.png # Referencia visual del proceso de diseño
│
└── legacy/                      # Prototipo original de Claude Chat — no modificar
    ├── totarikus_chat_legacy.html
    └── totarikus_chat_legacy_files/
        ├── css2
        └── chess.min.js
```

---

## Cómo editar el ejercicio (para Tobi)

Todo el contenido ajedrecístico está en **`src/exercises.js`**. Es el único archivo que hay que editar para cambiar la posición, las variantes y los textos.

Campos editables:

```js
const ExerciseConfig = {
  // Posición inicial (antes de la jugada rival)
  initialFen: '...',

  // Jugada del rival a animar
  opponentMove: { from: 'd7', to: 'c5', san: '13...Cc5' },

  // Posición crítica (después de la jugada rival — el usuario juega desde aquí)
  criticalFen: '...',

  // Jugada solución
  solutionMove: { from: 'f3', to: 'g3', san: 'Dg3' },

  // Posición después de la línea principal
  fenAfterMain: '...',

  // Línea principal (jugadas del usuario + respuesta del rival)
  mainLine: [
    { from:'f3', to:'g3', san:'Dg3', isUser:true,  label:'14.Dg3'   },
    { from:'c5', to:'e4', san:'Ce4', isUser:false,  label:'14...Ce4' },
  ],

  // Concepto pedagógico (oculto hasta la revelación)
  concept: 'La jugada profiláctica',
  lesson:  'Prevenir antes de atacar.',

  // Textos de explicación
  explanationShort: '...',  // panel lateral derecho
  lessonFull:       '...',  // pantalla de revelación — panel derecho
  errors:           '...',  // errores plausibles — pantalla de revelación

  // Errores plausibles (etiqueta + por qué falla)
  plausibleErrors: [
    { from:'b5', to:'d6', label:'14.Cd6+', why:'Tras ...Rf8 el caballo queda expuesto.' },
  ],

  // Metadatos de la partida
  metadata: {
    event: 'Lichess.org', white: 'Averin, Nikolay', black: 'Jacobson, Brandon',
    result: '0-1', date: '2026.05.06', eco: 'B40',
  },
};
```

No es necesario tocar ningún otro archivo para agregar o modificar una posición.

---

## Próximas tareas

- [ ] Verificación visual en desktop (viewport ≥ 860px): paneles de texto en revelación, legibilidad de piezas negras en casillas oscuras, alineación de la llama con la mecha.
- [ ] README_TOBI.md — instrucciones simplificadas para el curador sin conocimientos técnicos.
- [ ] Estructura multi-ejercicio cuando Tobi aporte más posiciones.
- [ ] Implementar `loadExerciseFromPGN()` — carga desde PGN de ChessBase.

---

*Migrado desde Claude Chat a Claude Code — Junio 2026.*

<!-- repo conectado a despliegue automático -->
