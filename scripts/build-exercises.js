#!/usr/bin/env node
/**
 * build-exercises.js — Totarikus content ingestion pipeline
 *
 * Reads:   content/<campaign-N>/positions/<NNN>/exercise.json
 *          content/<campaign-N>/positions/<NNN>/source.pgn   (for PGN exercises)
 *
 * Outputs: src/exercises.generated.js  (window.GENERATED_EXERCISES array)
 *
 * Run:     node scripts/build-exercises.js
 *
 * Uses lib/chess.min.js (chess.js 0.10.3) — no npm install required.
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// chess.js exports {Chess} via CommonJS — works in Node without modification
const { Chess } = require('../lib/chess.min.js');

const ROOT        = path.join(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const OUT_FILE    = path.join(ROOT, 'src', 'exercises.generated.js');

// ── Colour helpers ──────────────────────────────────────────────────────────
const RED    = s => `\x1b[31m${s}\x1b[0m`;
const YELLOW = s => `\x1b[33m${s}\x1b[0m`;
const GREEN  = s => `\x1b[32m${s}\x1b[0m`;
const BOLD   = s => `\x1b[1m${s}\x1b[0m`;

let warnings = 0;
let errors   = 0;

function warn(id, msg) { warnings++; console.warn(YELLOW(`  ⚠  [${id}] ${msg}`)); }
function fail(id, msg) { errors++;   console.error(RED  (`  ✗  [${id}] ${msg}`)); }
function ok  (id, msg) { console.log(GREEN(`  ✓  [${id}] ${msg}`)); }

// ── Find all exercise.json files, sorted by path ────────────────────────────
function findExerciseFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const camp of fs.readdirSync(dir).sort()) {
    const campPath = path.join(dir, camp);
    if (!fs.statSync(campPath).isDirectory()) continue;

    const posDir = path.join(campPath, 'positions');
    if (!fs.existsSync(posDir)) continue;

    for (const pos of fs.readdirSync(posDir).sort()) {
      const exFile = path.join(posDir, pos, 'exercise.json');
      if (fs.existsSync(exFile)) results.push(exFile);
    }
  }
  return results;
}

// ── Parse PGN header tags → plain object ────────────────────────────────────
function parsePgnHeaders(pgn) {
  const headers = {};
  const re = /\[(\w+)\s+"([^"]*)"\]/g;
  let m;
  while ((m = re.exec(pgn)) !== null) headers[m[1]] = m[2];
  return headers;
}

// ── Strip PGN down to a bare move list (English SAN tokens) ─────────────────
function extractSanTokens(pgn) {
  let s = pgn;
  // Remove header section
  s = s.replace(/\[[^\]]*\]/g, '');
  // Remove comments
  s = s.replace(/\{[^}]*\}/g, '');
  // Remove variations (single level)
  s = s.replace(/\([^)]*\)/g, '');
  // Remove NAGs
  s = s.replace(/\$\d+/g, '');
  // Remove move numbers (e.g. "13...", "14.")
  s = s.replace(/\d+\.+/g, '');
  // Remove result markers
  s = s.replace(/1-0|0-1|1\/2-1\/2|\*/g, '');
  return s.trim().split(/\s+/).filter(Boolean);
}

// ── Extract display SAN from a label like "14.Dg3" or "14...Ce4" ────────────
function labelToDisplaySan(label) {
  return label.replace(/^\d+\.+/, '').trim();
}

// ── Calculate how many half-moves to replay before the critical position ─────
// critical.moment === "before" + sideToMove + moveNumber:
// We stop JUST BEFORE that side plays that move number.
function halfMovesBeforeCritical(headers, critical) {
  const startFen    = headers.FEN || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const parts       = startFen.split(' ');
  const startColor  = parts[1];                                 // 'w' or 'b'
  const startMoveN  = parseInt(parts[5], 10);                   // full-move number

  const targetColor = critical.sideToMove === 'white' ? 'w' : 'b';
  const targetMoveN = critical.moveNumber;

  let cur  = startColor;
  let mNum = startMoveN;
  let half = 0;

  // Walk forward until it is targetColor's turn on targetMoveN
  while (!(cur === targetColor && mNum === targetMoveN)) {
    half++;
    // Increment full-move number AFTER black plays
    if (cur === 'b') mNum++;
    cur = cur === 'w' ? 'b' : 'w';
    if (half > 400) throw new Error(`halfMovesBeforeCritical overflow — check critical fields`);
  }
  return half;
}

// ── Process one exercise.json ────────────────────────────────────────────────
function processExercise(exFile) {
  const exDir = path.dirname(exFile);
  const ex    = JSON.parse(fs.readFileSync(exFile, 'utf8'));
  const id    = ex.id || exFile;

  console.log(BOLD(`\n  Processing ${id}`));

  // ── PGN path ─────────────────────────────────────────────────────────────
  let rawPGN   = null;
  let headers  = {};
  let sanTokens = [];

  if (ex.sourceType === 'pgn') {
    const pgnFile = path.join(exDir, ex.sourceFile);
    if (!fs.existsSync(pgnFile)) {
      fail(id, `PGN file not found: ${pgnFile}`);
      return null;
    }
    rawPGN    = fs.readFileSync(pgnFile, 'utf8');
    headers   = parsePgnHeaders(rawPGN);
    sanTokens = extractSanTokens(rawPGN);
    ok(id, `PGN loaded — ${sanTokens.length} move(s)`);
  } else if (ex.sourceType === 'fen') {
    if (!ex.fen) { fail(id, 'sourceType=fen but no "fen" field'); return null; }
    ok(id, `FEN source: ${ex.fen}`);
  } else {
    fail(id, `Unknown sourceType "${ex.sourceType}"`);
    return null;
  }

  // ── Starting FEN and chess.js instance ───────────────────────────────────
  const startFen = (ex.sourceType === 'pgn')
    ? (headers.FEN || null)
    : ex.fen;

  if (!startFen) {
    fail(id, 'Cannot determine starting FEN. PGN must include a [FEN] tag.');
    return null;
  }

  const chess = new Chess(startFen);
  if (!chess) { fail(id, 'chess.js failed to load starting FEN'); return null; }

  const initialFen = chess.fen();

  // ── Replay to critical position (PGN path) ───────────────────────────────
  let criticalFen   = null;
  let opponentMove  = null;

  if (ex.sourceType === 'pgn') {
    let halfMoves;
    try {
      halfMoves = halfMovesBeforeCritical(headers, ex.critical);
    } catch (e) {
      fail(id, e.message);
      return null;
    }

    if (halfMoves > sanTokens.length) {
      fail(id, `critical position requires ${halfMoves} half-move(s) but PGN only has ${sanTokens.length}`);
      return null;
    }

    // Replay all but the last half-move to get initialFen context,
    // then play the last one (the opponent move)
    for (let i = 0; i < halfMoves; i++) {
      const mv = chess.move(sanTokens[i], { sloppy: true });
      if (!mv) {
        fail(id, `PGN move #${i + 1} "${sanTokens[i]}" is illegal in position:\n       ${chess.fen()}`);
        return null;
      }
      if (i === halfMoves - 1) {
        // This is the opponent's last move before the critical position
        const displaySan = ex.opponentMoveDisplay || mv.san;
        opponentMove = { from: mv.from, to: mv.to, san: displaySan };
      }
    }

    criticalFen = chess.fen();
    ok(id, `Critical FEN (${halfMoves} half-move(s) played): ${criticalFen}`);

  } else {
    // FEN path — critical position IS the starting FEN
    criticalFen  = startFen;
    opponentMove = null; // FEN exercises have no opponent-move animation
  }

  // ── Validate and compute solution move ──────────────────────────────────
  const solSan = ex.solution.san; // English SAN, e.g. "Qg3"
  chess.load(criticalFen);
  const solResult = chess.move(solSan, { sloppy: true });
  if (!solResult) {
    fail(id, `Solution move "${solSan}" is illegal in critical position`);
    return null;
  }
  ok(id, `Solution "${solSan}" → ${solResult.from}→${solResult.to}`);

  // solutionMove: use display SAN from mainLine[0].label
  const solDisplaySan = ex.solution.mainLine && ex.solution.mainLine[0]
    ? labelToDisplaySan(ex.solution.mainLine[0].label)
    : solSan;
  const solutionMove = { from: solResult.from, to: solResult.to, san: solDisplaySan };

  // ── Validate and compute full mainLine ──────────────────────────────────
  chess.load(criticalFen);
  const mainLine = [];

  for (const entry of ex.solution.mainLine) {
    const mv = chess.move(entry.san, { sloppy: true });
    if (!mv) {
      fail(id, `mainLine move "${entry.san}" is illegal`);
      return null;
    }
    mainLine.push({
      from:   mv.from,
      to:     mv.to,
      san:    labelToDisplaySan(entry.label),
      isUser: entry.isUser,
      label:  entry.label,
    });
  }
  ok(id, `mainLine validated (${mainLine.length} move(s))`);
  const fenAfterMain = chess.fen(); // position after the full main line (used for revelation board)
  ok(id, `fenAfterMain (full line): ${fenAfterMain}`);

  // ── Validate alternatives → plausibleErrors ──────────────────────────────
  const plausibleErrors = [];

  for (const alt of (ex.alternatives || [])) {
    chess.load(criticalFen);
    const mv = chess.move(alt.san, { sloppy: true });

    if (mv) {
      plausibleErrors.push({
        from:  mv.from,
        to:    mv.to,
        label: alt.label,
        why:   alt.why,
      });
      ok(id, `Alternative "${alt.san}" validated (${mv.from}→${mv.to})`);
    } else if (alt.illustrative) {
      // Pedagogical/illustrative moves that are not legal from this position
      warn(id, `Alternative "${alt.san}" is not legal from critical FEN — kept as illustrative with overrides`);
      plausibleErrors.push({
        from:  alt.fromOverride || null,
        to:    alt.toOverride   || null,
        label: alt.label,
        why:   alt.why,
      });
    } else {
      fail(id, `Alternative "${alt.san}" is illegal (not marked illustrative)`);
      return null;
    }
  }

  // ── Build metadata from PGN headers ─────────────────────────────────────
  const metadata = (ex.sourceType === 'pgn') ? {
    event:    headers.Event    || null,
    round:    headers.Round    || null,
    white:    headers.White    || null,
    black:    headers.Black    || null,
    result:   headers.Result   || null,
    date:     headers.Date     || null,
    whiteElo: headers.WhiteElo ? parseInt(headers.WhiteElo, 10) : null,
    blackElo: headers.BlackElo ? parseInt(headers.BlackElo, 10) : null,
    eco:      headers.ECO      || null,
  } : {};

  // ── Assemble the ExerciseConfig-compatible object ────────────────────────
  const config = {
    // identity
    id:       ex.id,
    campaign: ex.campaign,
    // raw source
    rawPGN: rawPGN,
    metadata,
    // lesson
    concept:  ex.concept  || ex.title,
    lesson:   ex.lesson   || ex.subtitle,
    medal:    ex.medal    || null,
    // positions
    initialFen,
    opponentMove,
    criticalFen,
    sideToMove: (ex.critical && ex.critical.sideToMove === 'white') ? 'w' : 'b',
    // timing
    presentationSeconds: ex.presentationSeconds || 5,
    // solution
    solutionMove,
    fenAfterMain,
    // lines
    mainLine,
    variations: [],
    comments:   {},
    // revelation text
    explanationShort: ex.explanationShort || '',
    lessonFull:       ex.lessonFull       || '',
    errors:           ex.errors           || '',
    plausibleErrors,
    // runtime (set during play)
    userMove:            null,
    thinkingTimeSeconds: null,
  };

  return config;
}

// ── Main ────────────────────────────────────────────────────────────────────
function main() {
  console.log(BOLD('\n=== Totarikus — build-exercises.js ==='));

  const exFiles = findExerciseFiles(CONTENT_DIR);
  if (exFiles.length === 0) {
    console.log(YELLOW('No exercise.json files found under content/'));
    process.exit(0);
  }
  console.log(`Found ${exFiles.length} exercise(s)\n`);

  const configs = [];
  for (const f of exFiles) {
    const cfg = processExercise(f);
    if (cfg) configs.push(cfg);
  }

  console.log('');

  if (errors > 0) {
    console.error(RED(`\n✗ Build failed — ${errors} error(s), ${warnings} warning(s). Output not written.\n`));
    process.exit(1);
  }

  // ── Write output file ──────────────────────────────────────────────────
  const lines = [
    `/* AUTO-GENERATED by scripts/build-exercises.js — do not edit manually */`,
    `/* Source of truth: content/ directory                                   */`,
    `/* Regenerate:      node scripts/build-exercises.js                      */`,
    ``,
    `window.GENERATED_EXERCISES = ${JSON.stringify(configs, null, 2)};`,
    ``,
  ];

  fs.writeFileSync(OUT_FILE, lines.join('\n'), 'utf8');

  console.log(GREEN(`\n✓ ${configs.length} exercise(s) written to src/exercises.generated.js`));
  if (warnings > 0) console.log(YELLOW(`  ${warnings} warning(s) — review above`));
  console.log('');
}

main();
