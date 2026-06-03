# Totarikus — Content Guide

How to add, validate, and build chess exercises.

---

## Folder structure

```
content/
  campaign-1/
    positions/
      001/
        source.pgn      ← raw PGN (for PGN exercises)
        exercise.json   ← curated lesson data (source of truth)
      002/
        position.fen    ← FEN string file (for FEN exercises, optional)
        exercise.json
```

`exercise.json` is the curator's document. The PGN or FEN provides the chess position;
`exercise.json` provides the pedagogy: what to teach, which move is the solution, and why.

---

## Build pipeline

```
content/**/exercise.json
content/**/source.pgn
        ↓
node scripts/build-exercises.js
        ↓
src/exercises.generated.js   ← loaded by index.html at runtime
```

Run the build script whenever you add or edit an exercise:

```bash
node scripts/build-exercises.js
```

No `npm install` required — the script uses `lib/chess.min.js` directly.

---

## Adding a PGN exercise

### Step 1 — Create the folder

```
content/campaign-1/positions/002/
```

Use three-digit zero-padded numbering (`001`, `002`, …).

### Step 2 — Write `source.pgn`

Include the game headers and enough moves to reach (and just past) the critical moment.
Use a `[SetUp "1"]` + `[FEN "..."]` tag pair if the exercise starts mid-game:

```pgn
[Event "Lichess.org"]
[Site "Lichess.org"]
[Date "2026.01.01"]
[White "Player A"]
[Black "Player B"]
[Result "*"]
[WhiteElo "2400"]
[BlackElo "2500"]
[SetUp "1"]
[FEN "position FEN here b kq - 0 20"]

20... Rd8 21. Bf4 *
```

The PGN must include:
- The opponent's last move (the one that creates the critical position).
- The solution move and at least the main response.

### Step 3 — Write `exercise.json`

```jsonc
{
  "id": "campaign-1-002",
  "campaign": 1,
  "title": "Título de la lección",
  "subtitle": "Subtítulo breve",

  "sourceType": "pgn",
  "sourceFile": "source.pgn",

  // critical: identifies the position where the student must find the move
  "critical": {
    "moveNumber": 21,       // full-move number (e.g. white's 21st)
    "sideToMove": "white",  // "white" or "black"
    "moment": "before"      // "before" = after opponent's last move
  },

  // display label for the opponent's move (Spanish notation, with move number)
  "opponentMoveDisplay": "20...Td8",

  "solution": {
    "san": "Bf4",           // English SAN — used by chess.js for validation
    "mainLine": [
      { "san": "Bf4", "isUser": true,  "label": "21.Af4"   },
      { "san": "Rd4", "isUser": false, "label": "21...Td4" }
    ],
    "idea": "El alfil controla d6 y amenaza ..."
  },

  // alternatives: moves the student might try (will be validated)
  "alternatives": [
    {
      "san":     "Bg5",
      "label":   "21.Ag5",
      "verdict": "incorrect",
      "why":     "No controla los cuadros clave."
    },
    {
      // illustrative: true  → move is NOT legal but kept for pedagogy
      // Use fromOverride / toOverride to supply display squares
      "san":          "Nd6+",
      "label":        "21.Cd6+",
      "verdict":      "illustrative",
      "why":          "Agresivo pero sin seguimiento.",
      "illustrative": true,
      "fromOverride": "e4",
      "toOverride":   "d6"
    }
  ],

  "concepts": ["restricción", "control de casillas"],
  "concept":  "El alfil activo",
  "lesson":   "Activar piezas antes de atacar.",
  "medal":    "activity",

  "presentationSeconds": 5,

  "explanationShort": "HTML con <strong>negritas</strong> para la revelación rápida.",
  "lessonFull":       "Texto completo de la lección (HTML permitido).",
  "errors":           "HTML describiendo los errores típicos."
}
```

### Step 4 — Run the build script

```bash
node scripts/build-exercises.js
```

All green → commit. Any `✗ error` → fix before committing.

---

## Adding a FEN exercise

For positions where you have only a FEN (no full game):

### `exercise.json` (FEN variant)

```jsonc
{
  "id": "campaign-1-002",
  "campaign": 1,
  "title": "El punto de ruptura",
  "subtitle": "Encontrar el momento exacto",

  "sourceType": "fen",
  "fen": "r1bqkb1r/pp3p1p/4p1p1/2npP3/3N1P2/2PB1Q2/P1PB2PP/R4RK1 w kq - 0 14",

  // For FEN exercises there is no opponent-move animation.
  // critical still identifies the side to move.
  "critical": {
    "moveNumber": 14,
    "sideToMove": "white",
    "moment": "before"
  },

  "solution": {
    "san": "Qg3",
    "mainLine": [
      { "san": "Qg3", "isUser": true, "label": "14.Dg3" }
    ],
    "idea": "..."
  },

  "alternatives": [],
  "concepts": [],
  "concept": "...",
  "lesson":  "...",
  "medal":   null,
  "presentationSeconds": 5,
  "explanationShort": "...",
  "lessonFull":       "...",
  "errors":           ""
}
```

No `source.pgn` is needed. The `fen` field IS the critical position.

---

## Marking the critical moment

The `critical` block has three fields:

| Field | Meaning |
|---|---|
| `moveNumber` | Full-move number (same as in chess notation: 14 = white's 14th or black's 14th) |
| `sideToMove` | `"white"` or `"black"` — whose move IS the exercise |
| `moment` | Always `"before"` — the critical position is just before this side plays |

**Example:** "Find white's 14th move" → `{ moveNumber: 14, sideToMove: "white", moment: "before" }`

The build script replays the PGN from the starting FEN until it reaches a position where it is that side's turn on that move number. Everything before that point is replayed automatically.

---

## Writing the solution

- `solution.san` — English SAN (chess.js notation). Examples: `"Qg3"`, `"Nc5"`, `"O-O"`, `"e4"`.
- `solution.mainLine` — array of moves in order. First entry must have `"isUser": true` (the student's move). Subsequent entries have `"isUser": false` (opponent responses).
- Each `label` is the display version (Spanish notation + move number). Examples: `"14.Dg3"`, `"14...Ce4"`.
- `solution.idea` — one sentence explaining the point (optional, not currently displayed).

---

## Writing alternatives

`alternatives` entries are moves the student might try. Each requires:

| Field | Required | Meaning |
|---|---|---|
| `san` | ✓ | English SAN for validation |
| `label` | ✓ | Spanish display label (e.g. `"14.a4"`) |
| `verdict` | ✓ | `"incorrect"` or `"illustrative"` |
| `why` | ✓ | One sentence explaining why it fails |
| `illustrative` | only if not legal | `true` — skip legal check, keep for pedagogy |
| `fromOverride` | only if illustrative | Square string for display (e.g. `"b5"`) |
| `toOverride` | only if illustrative | Square string for display (e.g. `"d6"`) |

Use `"illustrative": true` only for moves that describe a conceptual plan (not always a single legal move from the exact FEN), when the pedagogical value outweighs strict legality.

---

## What errors mean

| Message | Cause | Fix |
|---|---|---|
| `PGN file not found` | `sourceFile` path doesn't exist | Check filename in `exercise.json` |
| `PGN move #N "X" is illegal` | Move in the PGN is not legal at that position | Fix the PGN |
| `critical position requires N half-moves but PGN only has M` | PGN is too short | Add more moves to the PGN |
| `Solution move "X" is illegal in critical position` | `solution.san` is wrong or wrong FEN | Fix `solution.san` or verify the FEN |
| `mainLine move "X" is illegal` | A continuation move is wrong | Fix the `san` in `solution.mainLine` |
| `Alternative "X" is illegal (not marked illustrative)` | An alternative isn't a legal move | Either fix `san` or add `"illustrative": true` |
| `Cannot determine starting FEN` | PGN has no `[FEN]` tag and starts from move 1 not the default position | Add `[SetUp "1"]` and `[FEN "..."]` headers |

---

## After the build

The output `src/exercises.generated.js` is committed to the repository so the app works without running the build script. Always commit it alongside the `content/` changes.

Typical workflow for a new exercise:

```bash
# 1. Create content/campaign-N/positions/NNN/
# 2. Write source.pgn and exercise.json
node scripts/build-exercises.js          # validate + generate
# 3. Open http://localhost:3333 and play through the exercise visually
git add content/ src/exercises.generated.js
git commit -m "feat: add campaign-N exercise NNN — <title>"
```
