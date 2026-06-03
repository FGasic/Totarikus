/* board.js — Chess logic (chess.js 0.10.3 wrapper), local piece assets, board renderer,
   incremental DOM operations (syncBoard, updateSquareStates, animatePieceMove). */

/* ============================================================
   CHESS LOGIC — chess.js 0.10.3
   Single source of truth for game state and move validation.
   ============================================================ */
let chessGame = null;

function rcSq(r, c) { return String.fromCharCode(97 + c) + (8 - r); }
function sqRC(sq)   { return { r: 8 - parseInt(sq[1]), c: sq.charCodeAt(0) - 97 }; }

function initChess(fen)           { chessGame = new Chess(fen); }
function getLegalDestinations(sq) { if (!chessGame) return []; return chessGame.moves({ square: sq, verbose: true }).map(m => m.to); }
function executeMove(from, to)    { return chessGame.move({ from, to, promotion: 'q' }); }
function getPieceAt(sq)           { return chessGame ? chessGame.get(sq) : null; }
function currentTurn()            { return chessGame ? chessGame.turn() : null; }

/* ============================================================
   PIECE ASSETS — cburnett SVG (local, offline-safe)
   ============================================================ */
const PIECE_CDN = 'assets/pieces/cburnett/';

/* ============================================================
   BOARD RENDERER
   Takes chess.js instance — never a manual array.
   ============================================================ */
function renderBoard(boardId, game, hlFrom, hlTo, selSq, legalSqs, animate) {
  const el = document.getElementById(boardId);
  if (!el || !game) return;
  el.innerHTML = '';
  const rows = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = rcSq(r, c);
      const d  = document.createElement('div');
      d.className = 'sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
      d.dataset.sq = sq;
      if (sq === hlFrom) d.classList.add('hl-from');
      if (sq === hlTo)   d.classList.add('hl-to');
      if (sq === selSq)  d.classList.add('selected');
      if (legalSqs && legalSqs.includes(sq)) {
        d.classList.add('legal');
        if (rows[r][c]) d.classList.add('occ');
      }
      const piece = rows[r][c];
      if (piece) {
        const code = piece.color + piece.type.toUpperCase();
        const img  = document.createElement('img');
        img.src    = PIECE_CDN + code + '.svg';
        img.alt    = code;
        img.draggable = false;
        img.dataset.side = piece.color;  // 'w' or 'b'
        img.style.cssText = 'width:92%;height:92%;display:block;pointer-events:none;user-select:none;';
        if (animate) {
          img.style.animation = 'piecePop .26s cubic-bezier(.34,1.56,.64,1) both';
          img.style.animationDelay = (r * 8 + c) * .011 + 's';
        }
        d.appendChild(img);
      }
      el.appendChild(d);
    }
  }
}

/* ============================================================
   INCREMENTAL BOARD OPERATIONS
   These never call innerHTML — they mutate existing DOM only.
   ============================================================ */

/* Update highlight/selection/legal classes without touching pieces */
function updateSquareStates(boardId, hlFrom, hlTo, selSq, legalSqs) {
  const el = document.getElementById(boardId);
  if (!el) return;
  el.querySelectorAll('.sq').forEach(sq => {
    const s = sq.dataset.sq;
    sq.classList.remove('hl-from','hl-to','selected','legal','occ');
    if (s === hlFrom) sq.classList.add('hl-from');
    if (s === hlTo)   sq.classList.add('hl-to');
    if (s === selSq)  sq.classList.add('selected');
    if (legalSqs && legalSqs.includes(s)) {
      sq.classList.add('legal');
      if (sq.querySelector('img')) sq.classList.add('occ');
    }
  });
}

/* Sync piece images from chess.js — only touches squares that changed */
function syncBoard(boardId, game) {
  const el = document.getElementById(boardId);
  if (!el || !game) return;
  const rows = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq    = rcSq(r, c);
      const sqEl  = el.querySelector('[data-sq="' + sq + '"]');
      if (!sqEl) continue;
      const img   = sqEl.querySelector('img');
      const piece = rows[r][c];
      if (!piece && img) {
        img.remove();
      } else if (piece && !img) {
        const code = piece.color + piece.type.toUpperCase();
        const newImg = document.createElement('img');
        newImg.src = PIECE_CDN + code + '.svg';
        newImg.draggable = false;
        newImg.dataset.side = piece.color;
        newImg.style.cssText = 'width:92%;height:92%;display:block;pointer-events:none;user-select:none;';
        sqEl.appendChild(newImg);
      } else if (piece && img) {
        const expected = piece.color + piece.type.toUpperCase();
        if (!img.src.endsWith(expected + '.svg')) {
          img.src = PIECE_CDN + expected + '.svg';
          img.dataset.side = piece.color;
        }
      }
    }
  }
}

/* Animate a piece moving from one square to another.
   Uses a fixed-position ghost so overflow:hidden on squares is irrelevant.
   Calls back after the animation, by which time the DOM is updated. */
function animatePieceMove(boardId, from, to, callback) {
  const el = document.getElementById(boardId);
  if (!el) { if (callback) callback(); return; }
  const fromSq = el.querySelector('[data-sq="' + from + '"]');
  const toSq   = el.querySelector('[data-sq="' + to   + '"]');
  if (!fromSq || !toSq) { if (callback) callback(); return; }
  const pieceImg = fromSq.querySelector('img');
  if (!pieceImg) { if (callback) callback(); return; }

  const fromRect = fromSq.getBoundingClientRect();
  const toRect   = toSq.getBoundingClientRect();
  const sz       = fromRect.width;

  // Remove captured piece from destination (regular capture)
  const captured = toSq.querySelector('img');
  if (captured) captured.remove();

  // Hide the original so it doesn't double-render
  pieceImg.style.opacity = '0';

  // Create a fixed ghost at the exact same screen position
  const ghost = document.createElement('img');
  ghost.src = pieceImg.src;
  ghost.style.cssText = [
    'position:fixed','z-index:600','pointer-events:none',
    'width:'  + (sz * 0.92) + 'px',
    'height:' + (sz * 0.92) + 'px',
    'left:'   + (fromRect.left + sz * 0.04) + 'px',
    'top:'    + (fromRect.top  + sz * 0.04) + 'px',
    'transition:left 0.28s cubic-bezier(.4,0,.2,1),top 0.28s cubic-bezier(.4,0,.2,1)',
    'filter:drop-shadow(0 4px 10px rgba(0,0,0,.55))',
  ].join(';');
  document.body.appendChild(ghost);

  // Animate on the next two frames (ensures transition fires)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      ghost.style.left = (toRect.left + sz * 0.04) + 'px';
      ghost.style.top  = (toRect.top  + sz * 0.04) + 'px';
    });
  });

  setTimeout(() => {
    ghost.remove();
    toSq.appendChild(pieceImg);   // move real element to destination
    pieceImg.style.opacity = '';  // restore visibility
    if (callback) callback();
  }, 310);
}

function buildCoords(boardId, ranksId, filesId) {
  const ranksEl = document.getElementById(ranksId);
  const filesEl = document.getElementById(filesId);
  if (!ranksEl || !filesEl) return;
  ranksEl.innerHTML = '';
  filesEl.innerHTML = '';
  ['a','b','c','d','e','f','g','h'].forEach(f => {
    const s = document.createElement('span'); s.textContent = f;
    filesEl.appendChild(s);
  });
  for (let r = 8; r >= 1; r--) {
    const s = document.createElement('span'); s.textContent = r;
    ranksEl.appendChild(s);
  }
}