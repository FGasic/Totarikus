/* drag.js — Drag & drop controller. Handles pointerdown/pointermove/pointerup on #board.
   Depends on: getPieceAt, PIECE_CDN, getLegalDestinations, doMove (session.js), S, EXERCISE. */

/* ============================================================
   DRAG & DROP CONTROLLER
   Supports both click+click and drag+drop.
   Uses distance threshold to distinguish drag from click.
   ============================================================ */
const DRAG_THRESHOLD = 7;
const drag = { pending: false, isDragging: false, fromSq: null, ghost: null, sx: 0, sy: 0, justDragged: false, premoveFrom: null };

function getSquareAtPoint(x, y) {
  const board = document.getElementById('board');
  const r = board.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
  const sz = r.width / 8;
  const c  = Math.floor((x - r.left) / sz);
  const ri = Math.floor((y - r.top) / sz);
  return (c < 0 || c > 7 || ri < 0 || ri > 7) ? null : rcSq(ri, c);
}

function createGhost(e, sq) {
  const piece = getPieceAt(sq);
  if (!piece) return;
  const code  = piece.color + piece.type.toUpperCase();
  const sqSz  = document.getElementById('board').getBoundingClientRect().width / 8;
  const ghost = document.createElement('div');
  ghost.className = 'piece-ghost';
  ghost.style.width  = sqSz + 'px';
  ghost.style.height = sqSz + 'px';
  ghost.style.left   = e.clientX + 'px';
  ghost.style.top    = e.clientY + 'px';
  const img = document.createElement('img');
  img.src = PIECE_CDN + code + '.svg';
  ghost.appendChild(img);
  document.body.appendChild(ghost);
  drag.ghost = ghost;
}

document.getElementById('board').addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const sqEl = e.target.closest('[data-sq]');
  if (!sqEl) return;
  const side  = EXERCISE ? EXERCISE.sideToMove : 'w';
  // Premove drag-capture while the opponent reply is in flight — record the source
  // only; no ghost and no legal-destination highlighting (the position isn't final yet).
  if (S.phase === 'rival' && S.premoveArmed) {
    const p = getPieceAt(sqEl.dataset.sq);
    if (p && p.color === side) drag.premoveFrom = sqEl.dataset.sq;
    return;
  }
  if (S.phase !== 'thinking' && S.phase !== 'lineplay') return;
  const piece = getPieceAt(sqEl.dataset.sq);
  if (!piece || piece.color !== side || currentTurn() !== side) return;
  drag.pending     = true;
  drag.isDragging  = false;
  drag.justDragged = false;
  drag.fromSq      = sqEl.dataset.sq;
  drag.sx = e.clientX;
  drag.sy = e.clientY;
});

document.addEventListener('pointermove', e => {
  if (!drag.pending) return;
  const dist = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
  if (!drag.isDragging && dist > DRAG_THRESHOLD) {
    drag.isDragging = true;
    S.selected = drag.fromSq;
    S.legal    = getLegalDestinations(drag.fromSq);
    refresh();
    createGhost(e, drag.fromSq);
    const srcImg = document.querySelector('[data-sq="' + drag.fromSq + '"] img');
    if (srcImg) srcImg.style.opacity = '.22';
  }
  if (drag.isDragging && drag.ghost) {
    drag.ghost.style.left = e.clientX + 'px';
    drag.ghost.style.top  = e.clientY + 'px';
  }
});

document.addEventListener('pointerup', e => {
  // Finalize a premove drag-capture (source recorded on pointerdown during the reply)
  if (drag.premoveFrom) {
    const from = drag.premoveFrom;
    drag.premoveFrom = null;
    if (S.phase === 'rival' && S.premoveArmed) {
      const toSq = getSquareAtPoint(e.clientX, e.clientY);
      if (toSq && toSq !== from) { setPremove(from, toSq); drag.justDragged = true; }
    }
    return;
  }
  if (!drag.pending) return;
  if (drag.isDragging) {
    if (drag.ghost) { drag.ghost.remove(); drag.ghost = null; }
    const srcImg = document.querySelector('[data-sq="' + drag.fromSq + '"] img');
    if (srcImg) srcImg.style.opacity = '';
    const toSq = getSquareAtPoint(e.clientX, e.clientY);
    if (toSq && S.legal && S.legal.includes(toSq)) {
      doMove(drag.fromSq, toSq);
    } else {
      S.selected = null; S.legal = []; refresh();
    }
    drag.justDragged = true;
  }
  drag.pending    = false;
  drag.isDragging = false;
  drag.fromSq     = null;
});

document.addEventListener('pointercancel', e => {
  drag.premoveFrom = null;
  if (!drag.pending) return;
  if (drag.ghost) { drag.ghost.remove(); drag.ghost = null; }
  const srcImg = drag.fromSq ? document.querySelector('[data-sq="' + drag.fromSq + '"] img') : null;
  if (srcImg) srcImg.style.opacity = '';
  S.selected = null; S.legal = []; refresh();
  drag.pending = false; drag.isDragging = false; drag.fromSq = null;
});