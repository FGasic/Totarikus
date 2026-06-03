/* exercises.js — Exercise data model (ExerciseConfig), EXERCISE variable, loaders
   Edit this file to add/modify exercises. No UI code here.
   Future: loadExerciseFromPGN() will parse ChessBase PGN automatically. */

/* ============================================================
   EXERCISE ARCHITECTURE — PGN-Ready Data Model
   
   Current: ExerciseConfig loaded directly (FEN-based)
   Future: loadExerciseFromPGN(rawPGN) will parse a ChessBase PGN
   and populate the same structure automatically.
   ============================================================ */
const ExerciseConfig = {
  // === SOURCE ===
  rawPGN: null,
  metadata: {
    event: 'Lichess.org', round: '5',
    white: 'Averin, Nikolay', black: 'Jacobson, Brandon',
    result: '0-1', date: '2026.05.06',
    whiteElo: 2416, blackElo: 2594, eco: 'B40',
  },

  // Concept + lesson only shown in revelation — never during exercise
  concept: 'La jugada profiláctica',
  lesson:  'Prevenir antes de atacar.',
  medal:   'prophylaxis',

  // === PHASE A — initial position (before opponent move) ===
  initialFen: 'r1bqkb1r/pp1n1p1p/4p1p1/3pP3/3N1P2/2PB1Q2/P1PB2PP/R4RK1 b kq - 0 13',

  // === PHASE B — opponent's move to animate on the board ===
  opponentMove: { from: 'd7', to: 'c5', san: '13...Cc5' },

  // === PHASE C — critical FEN after opponent move; user plays from here ===
  criticalFen:  'r1bqkb1r/pp3p1p/4p1p1/2npP3/3N1P2/2PB1Q2/P1PB2PP/R4RK1 w kq - 0 14',
  sideToMove:   'w',

  // === TIMING ===
  presentationSeconds: 5,

  // === SOLUTION ===
  solutionMove: { from: 'f3', to: 'g3', san: 'Dg3' },
  fenAfterMain: 'r1bqkb1r/pp3p1p/4p1p1/2npP3/3N1P2/2PB2Q1/P1PB2PP/R4RK1 b kq - 1 14',

  // === LINES ===
  mainLine: [
    { from:'f3', to:'g3', san:'Dg3', isUser:true,  label:'14.Dg3'  },
    { from:'c5', to:'e4', san:'Ce4', isUser:false,  label:'14...Ce4'},
  ],
  variations: [],
  comments:   {},

  // === REVELATION TEXT ===
  explanationShort:
    '<strong>14.Dg3</strong> es la clave. La dama se retira profilácticamente, controlando f4 y vigilando Ce4. ' +
    'Si las negras juegan <strong>14...Ce4</strong> de todas formas, Axe4 recupera con ventaja. ' +
    'La jugada del torneo, <strong>14.a4</strong>, cedió la iniciativa de inmediato.',

  lessonFull:
    'En la Siciliana, la profilaxis no es pasividad: es inteligencia aplicada antes de que el rival ejecute su plan. ' +
    'La dama en f3 quedaba expuesta al salto Ce4. <strong>Dg3 cierra esa amenaza</strong> y mantiene la presión ' +
    'sobre el flanco de rey sin conceder contraejuego. El jugador que identifica el plan rival y lo neutraliza ' +
    '—sin urgencia, sin ceder la iniciativa— demuestra comprensión profunda.',

  errors:
    '<strong>14.a4</strong> fue la jugada del torneo. Parece activa en el flanco de dama, pero ignora Ce4 ' +
    'y permite que las negras organicen contraataque inmediato.<br><br>' +
    '<strong>14.Cd6+</strong> parece agresivo, pero tras ...Rf8 el caballo queda expuesto sin compensación.',

  plausibleErrors: [
    { from:'b5', to:'d6', label:'14.Cd6+', why:'Tras ...Rf8 el caballo queda expuesto.' },
    { from:'a2', to:'a4', label:'14.a4',   why:'Ignora ...Ce4. La ventaja se evapora.' },
  ],

  // === RECORDED AT RUNTIME ===
  userMove: null,
  thinkingTimeSeconds: null,
};

/* Active exercise (set by load functions) */
let EXERCISE = null;

function loadExerciseFromConfig(config) {
  EXERCISE = config;
  return config;
}

function loadExerciseFromPGN(rawPGN) {
  /* FUTURE IMPLEMENTATION:
   * Parse PGN string from ChessBase.
   * Extract:
   *   - Header tags → metadata
   *   - Move sequence → mainLine (or parse to criticalMoment)
   *   - Comments in { } → comments map
   *   - Variations in ( ) → variations array
   *   - NAGs (!, ?, !!, etc.) → decoration
   *   - Critical moment marker (custom comment or tag) → criticalMoment.fen
   *   - Solution (from comment pattern or special tag) → solutionMove
   * Returns ExerciseConfig-compatible object.
   */
  console.info('[Totarikus] PGN import: not yet implemented. Supply ExerciseConfig directly.');
  return null;
}