#!/usr/bin/env node
/**
 * Totarikus validation layer.
 *
 * Verifies generated exercise integrity, chess replay correctness, local assets,
 * and deployment-facing source files for machine-specific paths.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const GENERATED_FILE = path.join(ROOT, 'src', 'exercises.generated.js');
const CHESS_FILE = path.join(ROOT, 'lib', 'chess.min.js');

const REQUIRED_PIECES = [
  'wK.svg', 'wQ.svg', 'wR.svg', 'wB.svg', 'wN.svg', 'wP.svg',
  'bK.svg', 'bQ.svg', 'bR.svg', 'bB.svg', 'bN.svg', 'bP.svg',
];

const DEPLOYMENT_SCAN_ROOTS = [
  'index.html',
  'src',
  'styles',
  'content',
];

const CAMPAIGN_ASSET_PATHS = [
  'assets/img/campaign-base.jpg',
];

let failures = 0;
let warnings = 0;

function rel(filePath) {
  return path.relative(ROOT, filePath).replace(/\\/g, '/');
}

function pass(message) {
  console.log(`PASS ${message}`);
}

function warn(message) {
  warnings += 1;
  console.warn(`WARN ${message}`);
}

function fail(message) {
  failures += 1;
  console.error(`FAIL ${message}`);
}

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function fileExists(relativePath) {
  return fs.existsSync(path.join(ROOT, relativePath));
}

function walkFiles(startPath, predicate) {
  const absolute = path.join(ROOT, startPath);
  if (!fs.existsSync(absolute)) return [];

  const stat = fs.statSync(absolute);
  if (stat.isFile()) return predicate(absolute) ? [absolute] : [];

  const results = [];
  for (const entry of fs.readdirSync(absolute)) {
    const entryPath = path.join(absolute, entry);
    const entryStat = fs.statSync(entryPath);
    if (entryStat.isDirectory()) {
      results.push(...walkFiles(rel(entryPath), predicate));
    } else if (predicate(entryPath)) {
      results.push(entryPath);
    }
  }
  return results;
}

function findContentExercises() {
  const files = [];
  if (!fs.existsSync(CONTENT_DIR)) return files;

  const campaignDirs = fs.readdirSync(CONTENT_DIR).sort();
  for (const campaignDir of campaignDirs) {
    const positionsDir = path.join(CONTENT_DIR, campaignDir, 'positions');
    if (!fs.existsSync(positionsDir)) continue;

    for (const positionDir of fs.readdirSync(positionsDir).sort()) {
      const exercisePath = path.join(positionsDir, positionDir, 'exercise.json');
      if (fs.existsSync(exercisePath)) files.push(exercisePath);
    }
  }
  return files;
}

function loadGeneratedExercises() {
  if (!fs.existsSync(GENERATED_FILE)) {
    fail('src/exercises.generated.js does not exist. Run: node scripts/build-exercises.js');
    return [];
  }

  const source = readText(GENERATED_FILE);
  const sandbox = { window: {} };
  try {
    vm.runInNewContext(source, sandbox, { filename: GENERATED_FILE });
  } catch (error) {
    fail(`src/exercises.generated.js could not be evaluated: ${error.message}`);
    return [];
  }

  const exercises = sandbox.window.GENERATED_EXERCISES;
  if (!Array.isArray(exercises)) {
    fail('src/exercises.generated.js does not define window.GENERATED_EXERCISES as an array');
    return [];
  }

  pass(`generated exercises loaded (${exercises.length})`);
  return exercises;
}

function loadChess() {
  if (!fs.existsSync(CHESS_FILE)) {
    fail('lib/chess.min.js does not exist');
    return null;
  }

  try {
    const chessModule = require(CHESS_FILE);
    const Chess = chessModule.Chess || chessModule;
    const smoke = new Chess();
    if (typeof smoke.fen !== 'function' || typeof smoke.move !== 'function') {
      fail('chess.js loaded, but required API methods are missing');
      return null;
    }
    pass('chess.js loads in Node');
    return Chess;
  } catch (error) {
    fail(`chess.js could not load in Node: ${error.message}`);
    return null;
  }
}

function validateGeneratedCoverage(generated) {
  const contentFiles = findContentExercises();
  const generatedIds = new Set(generated.map(ex => ex && ex.id).filter(Boolean));
  const contentIds = new Set();

  for (const file of contentFiles) {
    try {
      const exercise = JSON.parse(readText(file));
      if (!exercise.id) {
        fail(`${rel(file)} is missing id`);
        continue;
      }
      contentIds.add(exercise.id);
      if (!generatedIds.has(exercise.id)) {
        fail(`${exercise.id} exists in content but not in generated exercises`);
      }
    } catch (error) {
      fail(`${rel(file)} could not be parsed: ${error.message}`);
    }
  }

  for (const id of generatedIds) {
    if (!contentIds.has(id)) {
      fail(`${id} exists in generated exercises but not in content`);
    }
  }

  if (contentFiles.length === generated.length && failures === 0) {
    pass('all generated exercises match content sources');
  } else {
    pass(`content exercises found: ${contentFiles.length}; generated exercises found: ${generated.length}`);
  }
}

function validateRequiredExerciseFields(exercise) {
  const required = ['initialFen', 'criticalFen', 'solutionMove', 'mainLine'];
  for (const key of required) {
    if (exercise[key] === undefined || exercise[key] === null || exercise[key] === '') {
      fail(`${exercise.id || '<unknown>'} is missing ${key}`);
    }
  }

  if (!Array.isArray(exercise.mainLine) || exercise.mainLine.length === 0) {
    fail(`${exercise.id || '<unknown>'} mainLine must be a non-empty array`);
  }

  if (exercise.solutionMove) {
    for (const key of ['from', 'to']) {
      if (!exercise.solutionMove[key]) fail(`${exercise.id || '<unknown>'} solutionMove is missing ${key}`);
    }
  }
}

function validateExerciseReplay(exercise, Chess) {
  const id = exercise.id || '<unknown>';
  if (!Chess || !exercise.criticalFen || !Array.isArray(exercise.mainLine)) return;

  let game;
  try {
    game = new Chess(exercise.criticalFen);
  } catch (error) {
    fail(`${id} criticalFen is invalid: ${error.message}`);
    return;
  }

  for (let i = 0; i < exercise.mainLine.length; i += 1) {
    const move = exercise.mainLine[i];
    if (!move || !move.from || !move.to) {
      fail(`${id} mainLine[${i}] is missing from/to`);
      return;
    }

    const result = game.move({ from: move.from, to: move.to, promotion: 'q' });
    if (!result) {
      fail(`${id} mainLine[${i}] ${move.label || `${move.from}-${move.to}`} is illegal from current FEN`);
      return;
    }
  }

  const replayedFen = game.fen();
  if (exercise.fenAfterMain !== replayedFen) {
    fail(`${id} fenAfterMain mismatch. Expected ${exercise.fenAfterMain}; replayed ${replayedFen}`);
    return;
  }

  pass(`${id} mainLine replay is legal and fenAfterMain matches`);
}

function validatePieces() {
  const base = path.join(ROOT, 'assets', 'pieces', 'cburnett');
  for (const piece of REQUIRED_PIECES) {
    const piecePath = path.join(base, piece);
    if (!fs.existsSync(piecePath)) {
      fail(`missing piece asset assets/pieces/cburnett/${piece}`);
    }
  }
  pass('all cburnett piece SVGs exist');
}

function extractAssetReferences(filePath) {
  const text = readText(filePath);
  const refs = [];
  const patterns = [
    /(?:src|href)\s*=\s*["']([^"']+)["']/gi,
    /url\(\s*["']?([^"')]+)["']?\s*\)/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const ref = match[1];
      if (!ref || ref.startsWith('data:') || ref.startsWith('http://') || ref.startsWith('https://')) continue;
      if (ref.startsWith('#') || ref.startsWith('mailto:') || ref.startsWith('tel:')) continue;
      refs.push(ref.split('#')[0].split('?')[0]);
    }
  }

  return refs;
}

function validateCampaignImages() {
  for (const asset of CAMPAIGN_ASSET_PATHS) {
    if (!fileExists(asset)) {
      fail(`missing campaign image ${asset}`);
    }
  }

  const cssFiles = walkFiles('styles', file => file.endsWith('.css'));
  const referencedCampaignAssets = new Set();
  for (const cssFile of cssFiles) {
    for (const ref of extractAssetReferences(cssFile)) {
      if (ref.includes('campaign')) {
        const normalized = path.normalize(path.join(path.dirname(rel(cssFile)), ref)).replace(/\\/g, '/');
        referencedCampaignAssets.add(normalized);
      }
    }
  }

  for (const asset of referencedCampaignAssets) {
    if (!fileExists(asset)) {
      fail(`referenced campaign image does not exist: ${asset}`);
    }
  }

  pass('campaign image assets exist');
}

function validateNoMachineSpecificPaths() {
  const files = DEPLOYMENT_SCAN_ROOTS.flatMap(scanRoot =>
    walkFiles(scanRoot, file => /\.(html|css|js|json|pgn|fen)$/i.test(file))
  );

  const localhostPattern = /\b(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?\b/i;
  const absoluteWindowsPattern = /(?:^|[^A-Za-z])(?:[A-Za-z]:\\|file:\/\/\/?[A-Za-z]:\/)/;

  for (const file of files) {
    const text = readText(file);
    if (localhostPattern.test(text)) {
      fail(`${rel(file)} contains a localhost-style path`);
    }
    if (absoluteWindowsPattern.test(text)) {
      fail(`${rel(file)} contains an absolute Windows path`);
    }
  }

  pass('deployment-facing files contain no localhost or absolute Windows paths');
}

function main() {
  console.log('=== Totarikus validation ===');

  const generated = loadGeneratedExercises();
  const Chess = loadChess();

  validateGeneratedCoverage(generated);

  for (const exercise of generated) {
    validateRequiredExerciseFields(exercise);
    validateExerciseReplay(exercise, Chess);
  }

  validatePieces();
  validateCampaignImages();
  validateNoMachineSpecificPaths();

  console.log('');
  if (failures > 0) {
    console.error(`Validation failed: ${failures} failure(s), ${warnings} warning(s).`);
    process.exit(1);
  }

  if (warnings > 0) {
    console.warn(`Validation passed with ${warnings} warning(s).`);
  } else {
    console.log('Validation passed.');
  }
}

main();
