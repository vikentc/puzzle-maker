# Pentomino 5×12 — Physical Tabletop Companion

A clean, mobile-friendly, tactile web application for solving all **1,010 unique 5×12 Pentomino puzzles** with a physical set of pieces.

## Features

- **1,010 Unique 5×12 Solutions Offline:** Bundled locally with zero latency.
- **Tactile Woodcraft Board:** Unified SVG pentomino shapes with beveled highlights/shadows, dashed internal grid lines, distinct high-contrast colors, and toggleable piece letters.
- **Deterministic Difficulty Presets:**
  - **Easy:** 7 starting pieces (5 to solve)
  - **Medium:** 5 starting pieces (7 to solve)
  - **Hard:** 3 starting pieces (9 to solve)
- **Puzzle Navigation & URL Sync:** `Prev`/`Next`, numeric input (`1–1010`), full puzzle dropdown with solved badges, **Random** picker, and `#5x12-{id}-{difficulty}` hash syncing.
- **Solve Timer & Local Progress:** Drift-free stopwatch (`Start`, `Pause/Resume`, `Finish`, `Reset`) with personal best times saved per puzzle and difficulty in `localStorage`.
- **Reveal / Hide Solution:** Confirmation-guarded full solution overlay with clear visual distinction between starting hints and revealed pieces.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
