import type { PieceLetter } from '../data/solutions';

export interface PieceStyle {
  letter: PieceLetter;
  name: string;
  /** Main rich fill color */
  fill: string;
  /** Lighter top-left highlight tone */
  highlight: string;
  /** Deeper bottom-right shadow tone */
  shadow: string;
  /** Contrasting text color for the centered letter */
  text: string;
  /** Subtle internal dashed line stroke */
  innerLine: string;
  /** Canonical [row, col] cells for mini tray previews */
  canonical: readonly (readonly [number, number])[];
}

export const PIECE_STYLES: Record<PieceLetter, PieceStyle> = {
  F: {
    letter: 'F',
    name: 'F-Pentomino',
    fill: '#D95745',
    highlight: '#EC8070',
    shadow: '#A7392B',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.42)',
    canonical: [
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
  },
  I: {
    letter: 'I',
    name: 'I-Pentomino',
    fill: '#2E6F95',
    highlight: '#5293B8',
    shadow: '#1D4D6B',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.40)',
    canonical: [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ],
  },
  L: {
    letter: 'L',
    name: 'L-Pentomino',
    fill: '#E7AB3A',
    highlight: '#F5C96B',
    shadow: '#B9821E',
    text: '#2D2926',
    innerLine: 'rgba(45, 41, 38, 0.28)',
    canonical: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
    ],
  },
  N: {
    letter: 'N',
    name: 'N-Pentomino',
    fill: '#478E6A',
    highlight: '#6BB08C',
    shadow: '#2E664A',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.40)',
    canonical: [
      [0, 1],
      [1, 1],
      [2, 0],
      [2, 1],
      [3, 0],
    ],
  },
  P: {
    letter: 'P',
    name: 'P-Pentomino',
    fill: '#975287',
    highlight: '#B975AA',
    shadow: '#6E3661',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.40)',
    canonical: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
  },
  T: {
    letter: 'T',
    name: 'T-Pentomino',
    fill: '#229288',
    highlight: '#49B5AB',
    shadow: '#156A62',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.40)',
    canonical: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
      [2, 1],
    ],
  },
  U: {
    letter: 'U',
    name: 'U-Pentomino',
    fill: '#E07938',
    highlight: '#F29D62',
    shadow: '#B2571F',
    text: '#2D2926',
    innerLine: 'rgba(45, 41, 38, 0.28)',
    canonical: [
      [0, 0],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
  },
  V: {
    letter: 'V',
    name: 'V-Pentomino',
    fill: '#4E5CA8',
    highlight: '#7482CA',
    shadow: '#35407E',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.40)',
    canonical: [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
  },
  W: {
    letter: 'W',
    name: 'W-Pentomino',
    fill: '#8FB03A',
    highlight: '#B0CE60',
    shadow: '#678321',
    text: '#2D2926',
    innerLine: 'rgba(45, 41, 38, 0.28)',
    canonical: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
      [2, 2],
    ],
  },
  X: {
    letter: 'X',
    name: 'X-Pentomino',
    fill: '#B8375B',
    highlight: '#D75E7F',
    shadow: '#89213E',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.42)',
    canonical: [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 1],
    ],
  },
  Y: {
    letter: 'Y',
    name: 'Y-Pentomino',
    fill: '#58A8C8',
    highlight: '#82C6E0',
    shadow: '#38819F',
    text: '#2D2926',
    innerLine: 'rgba(45, 41, 38, 0.28)',
    canonical: [
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 1],
      [3, 1],
    ],
  },
  Z: {
    letter: 'Z',
    name: 'Z-Pentomino',
    fill: '#8F634A',
    highlight: '#B3866D',
    shadow: '#684430',
    text: '#FFFDF9',
    innerLine: 'rgba(255, 250, 244, 0.38)',
    canonical: [
      [0, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [2, 2],
    ],
  },
};

export interface CellCoord {
  r: number;
  c: number;
}

export interface EdgeSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  side: 'top' | 'right' | 'bottom' | 'left';
}

export interface InternalSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface PieceGeometry {
  letter: PieceLetter;
  cells: CellCoord[];
  /** Ordered outer boundary vertices in grid coordinate units */
  polygon: Array<{ x: number; y: number }>;
  /** Outer unit-length edges tagged by side (for bevel highlights/shadows) */
  outerEdges: EdgeSegment[];
  /** Shared internal unit-length edges between adjacent cells of the same piece */
  internalEdges: InternalSegment[];
  /** Best grid cell center for placing the piece letter cleanly inside the block */
  labelPos: { x: number; y: number };
}

/**
 * Extracts unified geometric features (outer polygon, beveled sides, internal shared lines,
 * and visually centered label anchor) for a piece given its cells.
 */
export function buildPieceGeometry(letter: PieceLetter, cells: CellCoord[]): PieceGeometry {
  const cellSet = new Set(cells.map(({ r, c }) => `${r},${c}`));
  const has = (r: number, c: number) => cellSet.has(`${r},${c}`);

  const outerEdges: EdgeSegment[] = [];
  const internalEdges: InternalSegment[] = [];
  const directedNext = new Map<string, { x: number; y: number }>();

  for (const { r, c } of cells) {
    // Top
    if (!has(r - 1, c)) {
      outerEdges.push({ x1: c, y1: r, x2: c + 1, y2: r, side: 'top' });
      directedNext.set(`${c},${r}`, { x: c + 1, y: r });
    }
    // Right
    if (!has(r, c + 1)) {
      outerEdges.push({ x1: c + 1, y1: r, x2: c + 1, y2: r + 1, side: 'right' });
      directedNext.set(`${c + 1},${r}`, { x: c + 1, y: r + 1 });
    } else {
      internalEdges.push({ x1: c + 1, y1: r, x2: c + 1, y2: r + 1 });
    }
    // Bottom
    if (!has(r + 1, c)) {
      outerEdges.push({ x1: c + 1, y1: r + 1, x2: c, y2: r + 1, side: 'bottom' });
      directedNext.set(`${c + 1},${r + 1}`, { x: c, y: r + 1 });
    } else {
      internalEdges.push({ x1: c, y1: r + 1, x2: c + 1, y2: r + 1 });
    }
    // Left
    if (!has(r, c - 1)) {
      outerEdges.push({ x1: c, y1: r + 1, x2: c, y2: r, side: 'left' });
      directedNext.set(`${c},${r + 1}`, { x: c, y: r });
    }
  }

  // Trace closed outer loop
  const rawLoop: Array<{ x: number; y: number }> = [];
  if (outerEdges.length > 0) {
    const startKey = `${outerEdges[0].x1},${outerEdges[0].y1}`;
    let curr = { x: outerEdges[0].x1, y: outerEdges[0].y1 };
    const maxSteps = outerEdges.length + 2;
    for (let i = 0; i < maxSteps; i++) {
      rawLoop.push(curr);
      const next = directedNext.get(`${curr.x},${curr.y}`);
      if (!next) break;
      if (`${next.x},${next.y}` === startKey) break;
      curr = next;
    }
  }

  // Simplify collinear vertices so corners are clean for optional rounding
  const polygon: Array<{ x: number; y: number }> = [];
  const n = rawLoop.length;
  for (let i = 0; i < n; i++) {
    const prev = rawLoop[(i - 1 + n) % n];
    const curr = rawLoop[i];
    const next = rawLoop[(i + 1) % n];
    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    if (dx1 * dy2 - dy1 * dx2 !== 0) {
      polygon.push(curr);
    }
  }

  // Compute centroid and pick the best interior anchor cell for the letter
  let sumX = 0;
  let sumY = 0;
  for (const { r, c } of cells) {
    sumX += c + 0.5;
    sumY += r + 0.5;
  }
  const cx = sumX / cells.length;
  const cy = sumY / cells.length;

  let bestCell = cells[0];
  let bestScore = -Infinity;
  for (const cell of cells) {
    const { r, c } = cell;
    let degree = 0;
    if (has(r - 1, c)) degree++;
    if (has(r + 1, c)) degree++;
    if (has(r, c - 1)) degree++;
    if (has(r, c + 1)) degree++;
    const dist = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
    // Prefer higher-degree junction cells near the visual centroid
    const score = degree * 0.45 - dist;
    if (score > bestScore) {
      bestScore = score;
      bestCell = cell;
    }
  }

  return {
    letter,
    cells,
    polygon,
    outerEdges,
    internalEdges,
    labelPos: { x: bestCell.c + 0.5, y: bestCell.r + 0.5 },
  };
}

/**
 * Converts a simplified orthogonal polygon (in grid coordinates) into an SVG path string
 * with subtle rounded corners (sanded wooden block aesthetic).
 */
export function polygonToRoundedPath(
  polygon: Array<{ x: number; y: number }>,
  cellSize: number,
  offsetX: number,
  offsetY: number,
  cornerRadius: number
): string {
  const n = polygon.length;
  if (n < 3) return '';

  const pts = polygon.map((p) => ({
    x: offsetX + p.x * cellSize,
    y: offsetY + p.y * cellSize,
  }));

  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y);

    const r = Math.min(cornerRadius, len1 / 2, len2 / 2);

    const startX = curr.x + (v1x / len1) * r;
    const startY = curr.y + (v1y / len1) * r;
    const endX = curr.x + (v2x / len2) * r;
    const endY = curr.y + (v2y / len2) * r;

    if (i === 0) {
      parts.push(`M ${startX.toFixed(2)} ${startY.toFixed(2)}`);
    } else {
      parts.push(`L ${startX.toFixed(2)} ${startY.toFixed(2)}`);
    }
    parts.push(`Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)} ${endX.toFixed(2)} ${endY.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}
