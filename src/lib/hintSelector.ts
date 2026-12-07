import {
  ALL_PIECES,
  BOARD_COLS,
  BOARD_ROWS,
  getSolutionGrid,
  type PieceLetter,
} from '../data/solutions';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  hintCount: number;
  remainingCount: number;
  pillText: string;
  seedSalt: number;
}

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'] as const;

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    hintCount: 7,
    remainingCount: 5,
    pillText: 'Easy (7 pcs)',
    seedSalt: 0x1a2b3c4d,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    hintCount: 5,
    remainingCount: 7,
    pillText: 'Medium (5 pcs)',
    seedSalt: 0x5e6f7a8b,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    hintCount: 3,
    remainingCount: 9,
    pillText: 'Hard (3 pcs)',
    seedSalt: 0x9c0d1e2f,
  },
};

/** Deterministic Mulberry32 PRNG */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Counts 4-connected empty regions left on the board after placing `selected` pieces. */
function countEmptyComponents(
  grid: PieceLetter[][],
  selected: Set<PieceLetter>,
  extraCandidate: PieceLetter
): number {
  const visited = new Uint8Array(BOARD_ROWS * BOARD_COLS);
  let components = 0;

  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const idx = r * BOARD_COLS + c;
      if (visited[idx]) continue;
      const piece = grid[r][c];
      if (selected.has(piece) || piece === extraCandidate) continue;

      components++;
      // BFS flood fill
      const queue: number[] = [idx];
      visited[idx] = 1;
      let head = 0;
      while (head < queue.length) {
        const cur = queue[head++];
        const cr = Math.floor(cur / BOARD_COLS);
        const cc = cur % BOARD_COLS;
        const dirs = [
          [cr - 1, cc],
          [cr + 1, cc],
          [cr, cc - 1],
          [cr, cc + 1],
        ];
        for (const [nr, nc] of dirs) {
          if (nr < 0 || nr >= BOARD_ROWS || nc < 0 || nc >= BOARD_COLS) continue;
          const nIdx = nr * BOARD_COLS + nc;
          if (visited[nIdx]) continue;
          const np = grid[nr][nc];
          if (selected.has(np) || np === extraCandidate) continue;
          visited[nIdx] = 1;
          queue.push(nIdx);
        }
      }
    }
  }

  return components;
}

export interface PuzzleHints {
  startingPieces: Set<PieceLetter>;
  remainingPieces: PieceLetter[];
}

/**
 * Deterministically selects starting hint pieces for a given Solution # and Difficulty.
 * Uses seeded farthest-point centroid sampling combined with an empty-space connectivity
 * heuristic so starting pieces form an engaging, well-distributed physical setup.
 */
export function selectStartingPieces(
  solutionId: number,
  difficulty: Difficulty
): PuzzleHints {
  const config = DIFFICULTY_CONFIG[difficulty];
  const grid = getSolutionGrid(solutionId);
  const seed = Math.imul(solutionId, 2654435761) ^ config.seedSalt;
  const rng = createSeededRng(seed);

  // Compute centroid for each of the 12 pieces
  const centroids = new Map<PieceLetter, { x: number; y: number }>();
  for (const letter of ALL_PIECES) {
    let sx = 0;
    let sy = 0;
    let count = 0;
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        if (grid[r][c] === letter) {
          sx += c + 0.5;
          sy += r + 0.5;
          count++;
        }
      }
    }
    centroids.set(letter, { x: sx / count, y: sy / count });
  }

  const selected = new Set<PieceLetter>();
  const available = [...ALL_PIECES];

  // Pick the first anchor piece deterministically via seeded RNG
  const firstIdx = Math.floor(rng() * available.length);
  const firstPiece = available.splice(firstIdx, 1)[0];
  selected.add(firstPiece);

  // Iteratively select remaining starting pieces maximizing spatial spread and
  // avoiding overly fragmented empty regions
  while (selected.size < config.hintCount && available.length > 0) {
    let bestIdx = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < available.length; i++) {
      const candidate = available[i];
      const pos = centroids.get(candidate)!;

      // Minimum distance to any already-selected piece
      let minDist = Infinity;
      for (const s of selected) {
        const sp = centroids.get(s)!;
        // Scale y slightly since board is 5x12 so vertical spread also contributes nicely
        const dx = pos.x - sp.x;
        const dy = (pos.y - sp.y) * 1.35;
        const d = Math.hypot(dx, dy);
        if (d < minDist) minDist = d;
      }

      // Check empty-space fragmentation
      const emptyRegions = countEmptyComponents(grid, selected, candidate);
      // Ideal: 1 contiguous empty space (or 2 clean regions on Easy/Medium)
      const maxPreferredRegions = difficulty === 'hard' ? 1 : 2;
      const fragmentationPenalty =
        emptyRegions > maxPreferredRegions
          ? (emptyRegions - maxPreferredRegions) * 1.4
          : 0;

      // Small deterministic jitter keeps selections organic across puzzles
      const jitter = rng() * 0.55;
      const score = minDist - fragmentationPenalty + jitter;

      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    const chosen = available.splice(bestIdx, 1)[0];
    selected.add(chosen);
  }

  const remainingPieces = ALL_PIECES.filter((p) => !selected.has(p));
  return {
    startingPieces: selected,
    remainingPieces,
  };
}
