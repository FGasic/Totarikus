/* session.js — App state (S), screen manager (show), initHome, startOpening,
   session flow (countdown, opponent move, thinking phase), doMove, goReveal,
   _prepareFullReveal (populates the full #revelation screen). */

/* ============================================================
   APP STATE
   ============================================================ */
const S = {
  phase: 'home',        // home | presenting | moving | thinking | lineplay | rival
  selected: null, legal: [],
  hlFrom: null, hlTo: null,
  lineIdx: 0, movesPlayed: [],
  deviated: false,
  // deviation recovery — saved when user plays a legal but wrong move
  preErrorFen:       null,   // board FEN immediately before the wrong move
  preErrorHlFrom:    null,   // highlight 'from' that was showing before the wrong move
  preErrorHlTo:      null,   // highlight 'to' that was showing before the wrong move
  deviationLineIdx:  0,      // mainLine index at the moment of deviation
  deviationExpected: null,   // mainLine entry the user should have played
  countTimer: null,     // Phase A: setTimeout handle
  thinkTimer: null,     // Phase C: setInterval handle
  thinkTime: 0,         // Phase C: seconds elapsed
  // premove-lite — one buffered user move captured while the opponent reply is in flight
  premove: null,        // { from, to } (to may be null while only the source is chosen)
  premoveArmed: false,  // true only while a user move is expected after the current reply
  campaignDone: [false,false,false,false,false,false,false,false],
};

/* ============================================================
   TIMING — interaction tuning (calculation-tool feel)
   ============================================================ */
const COUNTDOWN_SECONDS = 3;   // visible pre-opponent countdown; overrides per-exercise presentationSeconds
const RIVAL_LEAD_MS     = 300; // brief beat after a correct user move before the opponent reply animates

/* ============================================================
   SCREEN MANAGER
   ============================================================ */
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  // Side panels must be closed when leaving session — they are position:fixed
  // and would otherwise overlay the revelation or home screens.
  if (id !== 'session') {
    ['sPanelLeft','sPanelRight'].forEach(pid => {
      const p = document.getElementById(pid);
      if (p) p.classList.remove('open');
    });
  }
}

/* ============================================================
   HOME
   ============================================================ */
function initHome() {
  // Close revelation side panels if they were left open
  ['sPanelLeft', 'sPanelRight'].forEach(id => {
    const p = document.getElementById(id);
    if (p) p.classList.remove('open');
  });

  const grid = document.getElementById('homeGrid');
  grid.innerHTML = '';
  for (let i = 1; i <= 8; i++) {
    const wrap = document.createElement('div');
    wrap.className = 'shield' + (i === 1 ? ' open' : '');
    if (S.campaignDone[i - 1]) wrap.classList.add('done');
    wrap.innerHTML = makeShieldSVG(i, i === 1, S.campaignDone[i - 1]);
    if (i === 1) wrap.addEventListener('click', startOpening);
    grid.appendChild(wrap);
  }
  show('home');
  S.phase = 'home';
}

/* ============================================================
   OPENING ANIMATION
   Session board renders behind the overlay — no black cut.
   ============================================================ */
function startOpening() {
  loadExerciseFromConfig(ExerciseConfig);
  ExerciseConfig.userMove = null;
  ExerciseConfig.thinkingTimeSeconds = null;
  const E = EXERCISE;

  // Show session immediately so board is visible behind the opening overlay
  show('session');
  S.phase = 'presenting';
  S.selected = null; S.legal = [];
  S.lineIdx  = 0; S.movesPlayed = [];
  S.deviated = false; S.thinkTime = 0;
  S.hlFrom   = null;  S.hlTo      = null;
  S.preErrorFen = null; S.preErrorHlFrom = null; S.preErrorHlTo = null;
  S.deviationLineIdx = 0; S.deviationExpected = null;
  S.premove = null; S.premoveArmed = false;
  if (S.countTimer) { clearTimeout(S.countTimer);  S.countTimer = null; }
  if (S.thinkTimer) { clearInterval(S.thinkTimer); S.thinkTimer = null; }
  document.getElementById('sCampNum').textContent = 'I';
  document.getElementById('moveLog').innerHTML = '';
  ['sPanelLeft','sPanelRight'].forEach(id=>{
    const p=document.getElementById(id); if(p) p.classList.remove('open');
  });
  const veil = document.getElementById('boardVeil');
  if (veil) { veil.className = 'board-veil'; veil.style.display = ''; }

  initChess(E.initialFen);
  buildCoords('board', 'boardRanks', 'boardFiles');
  renderBoard('board', chessGame, null, null, null, [], false);
  document.getElementById('boardBorder').classList.add('locked');
  document.getElementById('boardBorder').classList.remove('active');

  // Overlay opening — parchment unfurls ceremonially over pre-rendered board
  const openingEl = document.getElementById('opening');
  const oaBg      = openingEl.querySelector('.oa-bg');
  const oaParch   = document.getElementById('oaParchment');
  openingEl.style.display = 'flex';
  openingEl.style.pointerEvents = 'all';
  if (oaBg)    { oaBg.style.animation   = 'none'; oaBg.style.opacity   = '1'; }
  if (oaParch) { oaParch.style.animation = 'none';
                 oaParch.style.clipPath  = 'inset(49% 0 49% 0)';
                 oaParch.style.opacity   = '1'; }
  void openingEl.getBoundingClientRect();
  if (oaBg)    oaBg.style.animation    = 'bgFade 3.7s ease forwards';
  if (oaParch) oaParch.style.animation = 'parchUnfurl 3.7s cubic-bezier(.2,.68,.2,1) forwards';

  S.countTimer = setTimeout(() => {
    openingEl.style.display = 'none';
    openingEl.style.pointerEvents = 'none';
    if (oaParch) { oaParch.style.animation = 'none';
                   oaParch.style.clipPath  = 'inset(49% 0 49% 0)';
                   oaParch.style.opacity   = '1'; }
    showOpponentMove();   // manuscript serves as presentation; skip countdown here
  }, 3700);
}

/* ============================================================
   SESSION — 3-phase temporal flow
   Phase A (presenting): initialFen shown, board locked (startOpening skips countdown)
   Phase B (moving):     animate opponent move, still locked
   Phase C (thinking):   board unlocked, ascending timer starts
   ============================================================ */
function setTimingArea(content) {
  const el = document.getElementById('sTimingArea');
  if (el) el.innerHTML = content;
}

function startSession() {
  loadExerciseFromConfig(ExerciseConfig);
  ExerciseConfig.userMove = null;
  ExerciseConfig.thinkingTimeSeconds = null;

  const E = EXERCISE;
  show('session');

  S.phase     = 'presenting';
  S.selected  = null; S.legal    = [];
  S.lineIdx   = 0;    S.movesPlayed = [];
  S.deviated  = false;
  S.thinkTime = 0;
  S.hlFrom    = null; S.hlTo = null;
  S.preErrorFen = null; S.preErrorHlFrom = null; S.preErrorHlTo = null;
  S.deviationLineIdx = 0; S.deviationExpected = null;
  S.premove = null; S.premoveArmed = false;
  if (S.countTimer) { clearTimeout(S.countTimer); S.countTimer = null; }
  if (S.thinkTimer) { clearInterval(S.thinkTimer); S.thinkTimer = null; }

  document.getElementById('sCampNum').textContent = 'I';
  document.getElementById('moveLog').innerHTML = '';

  // Load initial position (before opponent move), board locked
  initChess(E.initialFen);
  buildCoords('board', 'boardRanks', 'boardFiles');
  renderBoard('board', chessGame, null, null, null, [], true);
  document.getElementById('boardBorder').classList.add('locked');
  document.getElementById('boardBorder').classList.remove('active');

  runCountdown(COUNTDOWN_SECONDS, showOpponentMove);
}

function runCountdown(from, onDone) {
  let n = from;
  function tick() {
    if (n < 1) { setTimingArea(''); onDone(); return; }
    // Re-inject element each tick so CSS animation replays
    setTimingArea('<div class="s-count-num cd-in">' + n + '</div>');
    n--;
    S.countTimer = setTimeout(tick, 1000);
  }
  tick();
}

function showOpponentMove() {
  S.phase = 'moving';
  const om   = EXERCISE.opponentMove;
  const veil = document.getElementById('boardVeil');

  // Highlight the from-square — NO board rebuild, existing DOM untouched
  updateSquareStates('board', om.from, null, null, []);

  // Subtle atmospheric dim (purely cosmetic, not hiding any flash)
  if (veil) { veil.style.display = ''; veil.className = 'board-veil dim'; }

  // Brief pause so from-square highlight is visible, then animate the move
  setTimeout(() => {
    // Animate the piece ghost from source to destination
    animatePieceMove('board', om.from, om.to, () => {
      // Animation complete: advance chess.js state to match what the DOM shows
      const result = chessGame.move({ from: om.from, to: om.to, promotion: 'q' });
      if (!result) {
        // Fallback: chess.js rejected move, sync from criticalFen
        console.warn('[Totarikus] opponentMove rejected by chess.js; syncing criticalFen');
        initChess(EXERCISE.criticalFen);
        syncBoard('board', chessGame);   // non-destructive sync
      }
      // Update en passant / castling side effects (rook, captured pawn off-square)
      syncBoard('board', chessGame);
      // Update highlights
      S.hlFrom = om.from; S.hlTo = om.to;
      updateSquareStates('board', S.hlFrom, S.hlTo, null, []);
      // Reveal board fully, then enter thinking phase
      if (veil) veil.className = 'board-veil clear';
      setTimeout(() => { if (veil) veil.style.display = 'none'; }, 650);
      setTimeout(enterThinkingPhase, 550);
    });
  }, 300);
}

function enterThinkingPhase() {
  S.phase = 'thinking';
  const veil = document.getElementById('boardVeil');
  if (veil) {
    veil.className = 'board-veil clear';
    setTimeout(() => { if (veil) veil.style.display = 'none'; }, 700);
  }
  document.getElementById('boardBorder').classList.remove('locked');
  document.getElementById('boardBorder').classList.add('active');
  startThinkTimer();
}

function startThinkTimer() {
  S.thinkTime = 0;
  setTimingArea('<div class="s-think-time" id="sThinkTime">0:00</div>');
  S.thinkTimer = setInterval(() => {
    S.thinkTime++;
    const el = document.getElementById('sThinkTime');
    if (el) el.textContent = Math.floor(S.thinkTime / 60) + ':' + String(S.thinkTime % 60).padStart(2, '0');
  }, 1000);
}

/* ============================================================
   BOARD CLICK (click + click)
   ============================================================ */
document.getElementById('board').addEventListener('click', e => {
  if (drag.justDragged) { drag.justDragged = false; return; }
  const sqEl = e.target.closest('[data-sq]');
  if (!sqEl) return;
  // While the opponent reply is in flight, capture a buffered premove instead of a live move
  if (S.phase === 'rival' && S.premoveArmed) { handlePremoveClick(sqEl.dataset.sq); return; }
  if (S.phase !== 'thinking' && S.phase !== 'lineplay') return;
  handleClick(sqEl.dataset.sq);
});

function handleClick(sq) {
  const side  = EXERCISE ? EXERCISE.sideToMove : 'w';
  const piece = getPieceAt(sq);
  if (S.selected) {
    if (S.legal.includes(sq))                 { doMove(S.selected, sq); return; }
    if (piece && piece.color === side)         { S.selected = sq; S.legal = getLegalDestinations(sq); refresh(); return; }
    S.selected = null; S.legal = []; refresh();
    return;
  }
  if (piece && piece.color === side && currentTurn() === side) {
    S.selected = sq; S.legal = getLegalDestinations(sq); refresh();
  }
}

function refresh() {
  // Never rebuilds the board — only updates CSS classes on existing squares
  updateSquareStates('board', S.hlFrom, S.hlTo, S.selected, S.legal);
}

/* ============================================================
   MOVE EXECUTION
   ============================================================ */
function doMove(from, to) {
  // Capture board state BEFORE executing the move (needed for Reintentar recovery)
  const preMoveF   = chessGame.fen();
  const prevHlFrom = S.hlFrom;
  const prevHlTo   = S.hlTo;

  const result = executeMove(from, to);
  if (!result) { S.selected = null; S.legal = []; refresh(); return; }

  // Stop think timer and record move + time
  if (S.phase === 'thinking') {
    if (S.thinkTimer) { clearInterval(S.thinkTimer); S.thinkTimer = null; }
    if (EXERCISE) {
      EXERCISE.thinkingTimeSeconds = S.thinkTime;
      EXERCISE.userMove = { from, to, san: result.san };
    }
  }

  S.hlFrom = from; S.hlTo = to;
  S.selected = null; S.legal = [];
  syncBoard('board', chessGame);             // sync any special moves (castling, en passant)
  updateSquareStates('board', S.hlFrom, S.hlTo, null, []);

  const expected   = EXERCISE.mainLine[S.lineIdx];
  const isCorrect  = expected && expected.isUser && from === expected.from && to === expected.to;
  const displaySan = isCorrect ? expected.san : result.san;

  S.movesPlayed.push({ from, to, san: displaySan, correct: isCorrect, isUser: true });

  // Freeze the timer display, colour it by correctness
  const tEl = document.getElementById('sThinkTime');
  if (tEl) tEl.style.color = isCorrect ? 'var(--gold)' : '#c06050';

  document.getElementById('boardBorder').classList.remove('active');

  if (isCorrect) {
    S.lineIdx++;
    S.phase = 'rival'; // block live moves during opponent reply (premove still captured)
    if (S.lineIdx < EXERCISE.mainLine.length) {
      S.premoveArmed = true;  // a user move follows the opponent reply → allow buffering
      setTimeout(() => playRival(S.lineIdx), RIVAL_LEAD_MS);
    } else {
      S.premoveArmed = false;
      setTimeout(goReveal, 800);
    }
  } else {
    S.deviated         = true;
    S.preErrorFen      = preMoveF;
    S.preErrorHlFrom   = prevHlFrom;
    S.preErrorHlTo     = prevHlTo;
    S.deviationLineIdx = S.lineIdx;
    S.deviationExpected = EXERCISE.mainLine[S.lineIdx] || null;
    S.phase = 'lineplay';
    setTimeout(goReveal, 1000);
  }
}

function playRival(idx) {
  const mv = EXERCISE.mainLine[idx];
  if (!mv || mv.isUser) { continueLineOrReveal(); return; }
  S.phase = 'rival';
  // Highlight the from-square, then slide the piece (consistent with the first opponent move)
  updateSquareStates('board', mv.from, null, null, []);
  animatePieceMove('board', mv.from, mv.to, () => {
    // Animation finished — advance chess.js state to match what the DOM now shows
    const result = executeMove(mv.from, mv.to);
    if (!result) { console.warn('Rival move failed:', mv); goReveal(); return; }
    S.hlFrom = mv.from; S.hlTo = mv.to; S.lineIdx++;
    S.movesPlayed.push({ from: mv.from, to: mv.to, san: mv.san, correct: true, isUser: false });
    syncBoard('board', chessGame);                  // reconcile special moves (castle / en passant)
    updateSquareStates('board', S.hlFrom, S.hlTo, null, []);
    continueLineOrReveal();                          // unlock immediately — no artificial delay
  });
}

function continueLineOrReveal() {
  const next = EXERCISE.mainLine[S.lineIdx];
  if (!next) { goReveal(); return; }
  if (next.isUser) {
    S.phase = 'lineplay';
    document.getElementById('boardBorder').classList.remove('locked');
    document.getElementById('boardBorder').classList.add('active');
    S.premoveArmed = false;   // it is the user's turn now
    flushPremove();           // execute a buffered move if it is valid in this position
    return;
  }
  // Another consecutive opponent move (unusual but safe)
  setTimeout(() => playRival(S.lineIdx), 200);
}

/* ============================================================
   PREMOVE-LITE — one buffered user move during the opponent reply
   Capture is best-effort (squares only); legality is validated at flush
   against the real post-reply board. Never mutates board state while
   the reply is animating.
   ============================================================ */
function showPremove() {
  document.querySelectorAll('#board .premove-from, #board .premove-to')
    .forEach(el => el.classList.remove('premove-from', 'premove-to'));
  if (!S.premove) return;
  if (S.premove.from) {
    const f = document.querySelector('#board [data-sq="' + S.premove.from + '"]');
    if (f) f.classList.add('premove-from');
  }
  if (S.premove.to) {
    const t = document.querySelector('#board [data-sq="' + S.premove.to + '"]');
    if (t) t.classList.add('premove-to');
  }
}

function clearPremove() {
  S.premove = null;
  document.querySelectorAll('#board .premove-from, #board .premove-to')
    .forEach(el => el.classList.remove('premove-from', 'premove-to'));
}

function setPremove(from, to) { S.premove = { from, to }; showPremove(); }

// Click/tap capture while the opponent reply is in flight (phase 'rival', armed).
function handlePremoveClick(sq) {
  const side  = EXERCISE ? EXERCISE.sideToMove : 'w';
  const piece = getPieceAt(sq);
  // Tapping an own piece selects / re-selects the source (keep only the latest)
  if (piece && piece.color === side) { setPremove(sq, null); return; }
  // With a source pending, the next tap on another square sets the destination
  if (S.premove && S.premove.from && !S.premove.to && sq !== S.premove.from) {
    setPremove(S.premove.from, sq);
    return;
  }
  // Nothing meaningful to buffer
  clearPremove();
}

// Validate the buffered move against the actual current board and run it.
function flushPremove() {
  const pm = S.premove;
  clearPremove();                                   // clear first so nothing lingers
  if (!pm || !pm.from || !pm.to) return;
  const side  = EXERCISE ? EXERCISE.sideToMove : 'w';
  const piece = getPieceAt(pm.from);
  if (!piece || piece.color !== side || currentTurn() !== side) return;   // illegal → discard
  if (!getLegalDestinations(pm.from).includes(pm.to)) return;             // illegal → discard
  doMove(pm.from, pm.to);   // legal → normal path (handles correct + 'Otra línea' deviation)
}

/* ============================================================
   DEVIATION RECOVERY — three pedagogical actions
   ============================================================ */

// Button 1 — restore the board to the pre-error position and let user retry
function doRetry() {
  if (!S.preErrorFen) return;

  S.premoveArmed = false; clearPremove();

  // Close side panels
  ['sPanelLeft','sPanelRight'].forEach(id => {
    const p = document.getElementById(id); if (p) p.classList.remove('open');
  });

  // Remove the last wrong user move from history
  const lastUserIdx = S.movesPlayed.reduce((best, m, i) => m.isUser ? i : best, -1);
  if (lastUserIdx >= 0) S.movesPlayed.splice(lastUserIdx, 1);

  // Restore board to pre-error position
  initChess(S.preErrorFen);
  syncBoard('board', chessGame);
  S.hlFrom = S.preErrorHlFrom; S.hlTo = S.preErrorHlTo;
  updateSquareStates('board', S.hlFrom, S.hlTo, null, []);

  // Restore exercise state to the deviation point
  S.lineIdx  = S.deviationLineIdx;
  S.deviated = false;
  S.selected = null; S.legal = [];

  // Reset timer color to neutral
  const tEl = document.getElementById('sThinkTime');
  if (tEl) tEl.style.color = 'var(--gold-dim)';

  // Unlock board for the user
  S.phase = 'lineplay';
  document.getElementById('boardBorder').classList.remove('locked');
  document.getElementById('boardBorder').classList.add('active');
}

// Button 2 — restore board to pre-error position, then auto-play the correct continuation
function doShowContinuation() {
  if (!S.preErrorFen) return;

  S.premoveArmed = false; clearPremove();

  // Close side panels
  ['sPanelLeft','sPanelRight'].forEach(id => {
    const p = document.getElementById(id); if (p) p.classList.remove('open');
  });

  // Restore board to pre-error position
  initChess(S.preErrorFen);
  syncBoard('board', chessGame);
  S.hlFrom = S.preErrorHlFrom; S.hlTo = S.preErrorHlTo;
  updateSquareStates('board', S.hlFrom, S.hlTo, null, []);

  // Restore line index and lock board (user just watches)
  S.lineIdx  = S.deviationLineIdx;
  S.selected = null; S.legal = [];
  S.phase    = 'rival';
  document.getElementById('boardBorder').classList.remove('active');
  document.getElementById('boardBorder').classList.add('locked');

  // Reset timer color
  const tEl = document.getElementById('sThinkTime');
  if (tEl) tEl.style.color = 'var(--gold-dim)';

  // Auto-play the correct continuation (all remaining main-line moves)
  setTimeout(() => autoPlayFromIdx(S.lineIdx), 600);
}

// Auto-play every remaining main-line move with highlights and delays
function autoPlayFromIdx(idx) {
  const mv = EXERCISE.mainLine[idx];
  if (!mv) { setTimeout(goReveal, 500); return; }

  S.phase = 'rival';
  // Briefly highlight the from-square before the move
  updateSquareStates('board', mv.from, null, null, []);

  setTimeout(() => {
    const result = executeMove(mv.from, mv.to);
    if (!result) { console.warn('[Totarikus] autoPlay move failed:', mv); goReveal(); return; }
    S.hlFrom = mv.from; S.hlTo = mv.to; S.lineIdx++;
    syncBoard('board', chessGame);
    updateSquareStates('board', S.hlFrom, S.hlTo, null, []);
    setTimeout(() => autoPlayFromIdx(S.lineIdx), 700);
  }, 300);
}

/* ============================================================
   PHASE UTILITIES — no-ops (session has no text panels)
   ============================================================ */
function setPhaseUI(_p) {}
function setStep(_s)    {}
function logMove(_m)    {}

/* ============================================================
   REVELATION — side panels slide in. Board stays still.
   Left: verdict + errors. Right: main concept + explanation.
   ============================================================ */
function goReveal() {
  if (S.thinkTimer) { clearInterval(S.thinkTimer); S.thinkTimer = null; }
  if (S.countTimer) { clearTimeout(S.countTimer);  S.countTimer = null; }
  S.premoveArmed = false; clearPremove();
  S.campaignDone[0] = true;

  const E          = EXERCISE;
  const userMoved  = S.movesPlayed.find(m => m.isUser);  // first user move (for time)
  // When deviated, the wrong move is the LAST user move in the history
  const wrongMoved = S.deviated
    ? (S.movesPlayed.slice().reverse().find(m => m.isUser) || userMoved)
    : null;
  const isCorrect  = !S.deviated && (userMoved ? userMoved.correct : false);

  // ── LEFT PANEL ──────────────────────────────────────────────────
  const verdictEl = document.getElementById('spVerdict');
  verdictEl.textContent = isCorrect ? '✦  Correcto' : '◇  Otra línea';
  verdictEl.className   = 'sp-verdict ' + (isCorrect ? 'correct' : 'wrong');

  if (E.thinkingTimeSeconds !== null) {
    const m   = Math.floor(E.thinkingTimeSeconds / 60);
    const sec = E.thinkingTimeSeconds % 60;
    const col = isCorrect ? 'var(--gold)' : '#b05040';
    document.getElementById('spThinkTime').innerHTML =
      '<span style="color:' + col + '">' + m + ':' +
      String(sec).padStart(2,'0') + '</span> · tiempo de cálculo';
  }
  const altEl = document.getElementById('spAltMoves');
  altEl.innerHTML = '';
  if (S.deviated && userMoved) {
    const expectedSan = S.deviationExpected ? S.deviationExpected.san : '—';
    const wrongSan    = wrongMoved ? wrongMoved.san : (userMoved ? userMoved.san : '—');

    // ── Wrong-move detail row ────────────────────────────────
    const row = document.createElement('div');
    row.className = 'sp-move-row error-move';
    row.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:5px;width:100%">' +
      '<div style="display:flex;align-items:baseline;gap:6px">' +
      '<span style="font-family:\'EB Garamond\',serif;font-size:10px;' +
        'color:var(--text);letter-spacing:.03em">Tu jugada:</span>' +
      '<span class="sp-move-san">' + wrongSan + '</span></div>' +
      '<div style="display:flex;align-items:baseline;gap:6px">' +
      '<span style="font-family:\'EB Garamond\',serif;font-size:10px;' +
        'color:var(--text);letter-spacing:.03em">Esperada:</span>' +
      '<span class="sp-move-san" style="color:var(--gold)">' + expectedSan + '</span></div>' +
      '</div>';
    altEl.appendChild(row);

    // ── Pedagogical hint ─────────────────────────────────────
    const hintEl = document.createElement('div');
    hintEl.style.cssText = 'font-family:\'EB Garamond\',serif;font-style:italic;' +
      'font-size:11px;color:var(--text);line-height:1.45;padding:4px 2px 8px;opacity:.75;';
    hintEl.textContent =
      'Desde aquí puedes reintentar, ver la continuación correcta o abrir el análisis completo.';
    altEl.appendChild(hintEl);

    // ── Three pedagogical action buttons ─────────────────────
    const btn1 = document.createElement('button');
    btn1.className = 'sp-btn sp-btn-action secondary';
    btn1.textContent = '↺ Reintentar desde esta posición';
    btn1.addEventListener('click', doRetry);
    altEl.appendChild(btn1);

    const btn2 = document.createElement('button');
    btn2.className = 'sp-btn sp-btn-action secondary';
    btn2.textContent = '▶ Ver continuación correcta';
    btn2.addEventListener('click', doShowContinuation);
    altEl.appendChild(btn2);

    const btn3 = document.createElement('button');
    btn3.className = 'sp-btn sp-btn-action primary';
    btn3.textContent = '📜 Ver análisis completo';
    btn3.addEventListener('click', () => show('revelation'));
    altEl.appendChild(btn3);
  }
  (E.plausibleErrors || []).forEach(pe => {
    const row = document.createElement('div');
    row.className = 'sp-move-row error-move';
    row.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:3px;width:100%">' +
      '<span class="sp-move-san">' + pe.label + '</span>' +
      '<span class="sp-move-why">' + pe.why + '</span></div>';
    altEl.appendChild(row);
  });

  // ── RIGHT PANEL ─────────────────────────────────────────────────
  document.getElementById('spConcept').textContent   = E.concept  || '—';
  document.getElementById('spLesson').textContent    = E.lesson   || '—';
  document.getElementById('spExplanation').innerHTML = E.explanationShort || '—';

  const mainMovesEl = document.getElementById('spMainMoves');
  mainMovesEl.innerHTML = '';
  E.mainLine.forEach(mv => {
    const row = document.createElement('div');
    row.className = 'sp-move-row' + (mv.isUser ? ' main-move' : '');
    row.innerHTML =
      '<span class="sp-move-san ' + (mv.isUser ? '' : 'sp-move-san-rival') + '">' +
      mv.label + '</span>';
    mainMovesEl.appendChild(row);
  });

  // Freeze timer display
  const tEl = document.getElementById('sThinkTime');
  if (tEl) tEl.style.color = isCorrect ? 'var(--gold)' : '#b05040';

  // Open side panels — board stays immobile.
  // On deviation: left panel only (user must use "Ver análisis completo" for the right panel).
  setTimeout(() => {
    document.getElementById('sPanelLeft').classList.add('open');
    if (!S.deviated) document.getElementById('sPanelRight').classList.add('open');
  }, 120);

  _prepareFullReveal(E);
}

/* ============================================================
   ANALYSIS VIEWER — isolated state, never mutates puzzle state S
   ============================================================ */
let analysisPly   = 0;
let analysisFens  = [];   // [criticalFen, afterMove1, afterMove2, …]
let analysisMoves = [];   // [null, label1, label2, …]

function analysisGo(ply) {
  analysisPly = Math.max(0, Math.min(ply, analysisFens.length - 1));
  _renderAnalysisBoard();
  _updateNavLabel();
  _updateNotationActive();
}

function _renderAnalysisBoard() {
  const fen = analysisFens[analysisPly];
  if (!fen) return;
  try {
    const g = new Chess(fen);
    renderBoard('revBoard', g, null, null, null, [], false);
    if (analysisPly > 0) {
      const mv = (EXERCISE.mainLine || [])[analysisPly - 1];
      if (mv) updateSquareStates('revBoard', mv.from, mv.to, null, []);
    }
  } catch (err) {
    console.warn('[Totarikus] analysis board error:', err);
  }
}

function _updateNavLabel() {
  const el = document.getElementById('revNavLabel');
  if (!el) return;
  el.textContent = analysisPly === 0
    ? 'Inicio'
    : (analysisMoves[analysisPly] || '—');
}

function _updateNotationActive() {
  const notationEl = document.getElementById('revNotation');
  if (!notationEl) return;
  let activeEl = null;
  notationEl.querySelectorAll('.rev-move-token').forEach(span => {
    const ply    = parseInt(span.dataset.ply, 10);
    const active = ply === analysisPly;
    span.classList.toggle('active', active);
    if (active) activeEl = span;
  });
  if (activeEl && document.getElementById('revelation').classList.contains('active')) {
    activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

function _buildNotation(E) {
  const notationEl = document.getElementById('revNotation');
  if (!notationEl) return;
  notationEl.innerHTML = '';
  let currentRow = null;

  (E.mainLine || []).forEach((mv, idx) => {
    const ply   = idx + 1;
    const label = mv.label || mv.san;

    // Black move: "N...text"   White move: "N.text"
    const blackM = label.match(/^(\d+)\.\.\.(.+)/);
    const whiteM = !blackM && label.match(/^(\d+)\.(.+)/);
    const isWhite = !!whiteM;

    if (isWhite || currentRow === null) {
      currentRow = document.createElement('div');
      currentRow.className = 'rev-notation-row';
      const numEl = document.createElement('span');
      numEl.className = 'rev-move-num';
      numEl.textContent = (isWhite ? whiteM[1] : (blackM ? blackM[1] : '')) + '.';
      currentRow.appendChild(numEl);
      if (!isWhite) {
        // Black starts a row: placeholder for the missing white move
        const blank = document.createElement('span');
        blank.className = 'rev-move-token';
        blank.style.cssText = 'cursor:default;color:var(--ghost);';
        blank.textContent = ' ';
        currentRow.appendChild(blank);
      }
      notationEl.appendChild(currentRow);
    }

    const moveText = isWhite ? whiteM[2] : (blackM ? blackM[2] : label);
    const span = document.createElement('span');
    span.className = 'rev-move-token' + (mv.isUser ? '' : ' rival');
    span.dataset.ply = String(ply);
    span.textContent = moveText;
    span.addEventListener('click', () => analysisGo(ply));
    currentRow.appendChild(span);
  });
}

/* ============================================================
   FULL REVELATION — populates the #revelation screen.
   Called at the end of goReveal() after side panels open.
   ============================================================ */
function _prepareFullReveal(E) {
  // 1. Header
  const headerEl = document.getElementById('revHeader');
  if (headerEl) headerEl.textContent = 'Campaña I · Análisis';

  // 2. Concept + lesson tag (compact)
  const conceptEl   = document.getElementById('revConcept');
  const lessonTagEl = document.getElementById('revLessonTag');
  if (conceptEl)   conceptEl.textContent   = E.concept || '—';
  if (lessonTagEl) lessonTagEl.textContent = E.lesson  || '—';

  // 3. Build analysis FEN array: criticalFen + replay mainLine
  analysisFens  = [E.criticalFen || E.initialFen];
  analysisMoves = [null];
  try {
    const tmp = new Chess(E.criticalFen || E.initialFen);
    for (const mv of (E.mainLine || [])) {
      const r = tmp.move({ from: mv.from, to: mv.to, promotion: 'q' });
      if (!r) break;
      analysisFens.push(tmp.fen());
      analysisMoves.push(mv.label || mv.san);
    }
  } catch (err) {
    console.warn('[Totarikus] analysis state build error:', err);
  }

  // 4. Deviation summary
  const devBlock = document.getElementById('revDevBlock');
  const devText  = document.getElementById('revDevText');
  if (S.deviated && devBlock && devText) {
    devBlock.style.display = '';
    const wrongMove   = S.movesPlayed.slice().reverse().find(m => m.isUser);
    const actualSan   = (E.userMove && E.userMove.san) ? E.userMove.san
                        : (wrongMove ? wrongMove.san : '—');
    const expectedSan = S.deviationExpected ? S.deviationExpected.san : '—';
    devText.innerHTML = 'Tu jugada: <strong>' + actualSan + '</strong>'
      + ' · Esperada: <strong>' + expectedSan + '</strong>';
  } else if (devBlock) {
    devBlock.style.display = 'none';
  }

  // 5. Build notation
  _buildNotation(E);

  // 6. Initial ply: wrong move → criticalFen (decision point); correct → final
  analysisPly = S.deviated ? 0 : analysisFens.length - 1;

  // 7. Board coords (built once)
  buildCoords('revBoard', 'revRanks', 'revFiles');

  // 8. Render initial board + sync nav UI
  _renderAnalysisBoard();
  _updateNavLabel();
  _updateNotationActive();
}

document.getElementById('btnFullRevPanel').addEventListener('click', () => show('revelation'));
document.getElementById('btnHomeFromPanel').addEventListener('click', initHome);
document.getElementById('btnReturn').addEventListener('click', initHome);

// Analysis viewer navigation buttons
document.getElementById('revNavStart').addEventListener('click', () => analysisGo(0));
document.getElementById('revNavPrev' ).addEventListener('click', () => analysisGo(analysisPly - 1));
document.getElementById('revNavNext' ).addEventListener('click', () => analysisGo(analysisPly + 1));
document.getElementById('revNavEnd'  ).addEventListener('click', () => analysisGo(analysisFens.length - 1));

// Keyboard navigation (ArrowLeft / ArrowRight) when revelation screen is active
document.addEventListener('keydown', e => {
  if (!document.getElementById('revelation').classList.contains('active')) return;
  if (e.key === 'ArrowLeft')  { e.preventDefault(); analysisGo(analysisPly - 1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); analysisGo(analysisPly + 1); }
});

/* ============================================================
   BOOT
   ============================================================ */
initHome();