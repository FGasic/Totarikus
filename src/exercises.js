/* exercises.js — Exercise loader
   Source of truth:  content/ directory (exercise.json + PGN/FEN files)
   Generated output: src/exercises.generated.js  (window.GENERATED_EXERCISES)
   Regenerate:       node scripts/build-exercises.js

   Do NOT hardcode exercise data here.
   Edit content/<campaign-N>/positions/<NNN>/exercise.json instead,
   then re-run the build script.
*/

/* GENERATED_EXERCISES is defined in src/exercises.generated.js,
   which is loaded before this file (see index.html script order). */
const ExerciseConfig = (typeof GENERATED_EXERCISES !== 'undefined' && GENERATED_EXERCISES.length > 0)
  ? GENERATED_EXERCISES[0]
  : null;

if (!ExerciseConfig) {
  console.error('[Totarikus] No exercises loaded. Run: node scripts/build-exercises.js');
}

/* Active exercise — set by loadExerciseFromConfig() */
let EXERCISE = null;

function loadExerciseFromConfig(config) {
  EXERCISE = config;
  return config;
}

function loadExerciseFromPGN(rawPGN) {
  /* Use scripts/build-exercises.js to generate exercises from PGN.
     The build script reads content/ and outputs exercises.generated.js. */
  console.info('[Totarikus] loadExerciseFromPGN: use scripts/build-exercises.js instead.');
  return null;
}
