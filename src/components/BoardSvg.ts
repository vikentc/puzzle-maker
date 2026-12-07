import {
  ALL_PIECES,
  BOARD_COLS,
  BOARD_ROWS,
  type PieceLetter,
} from '../data/solutions';
import {
  PIECE_STYLES,
  buildPieceGeometry,
  polygonToRoundedPath,
  type CellCoord,
} from '../lib/pieces';

const CELL = 64;
const FRAME_X = 24;
const FRAME_Y = 24;
const INNER_PAD = 6;
const GRID_X = FRAME_X + INNER_PAD;
const GRID_Y = FRAME_Y + INNER_PAD;
const GRID_W = BOARD_COLS * CELL; // 768
const GRID_H = BOARD_ROWS * CELL; // 320
const VIEW_W = GRID_W + (FRAME_X + INNER_PAD) * 2; // 828
const VIEW_H = GRID_H + (FRAME_Y + INNER_PAD) * 2; // 380

const ROW_LABELS = ['A', 'B', 'C', 'D', 'E'] as const;

export interface BoardRenderOptions {
  grid: PieceLetter[][];
  startingPieces: Set<PieceLetter>;
  showSolution: boolean;
  showLetters: boolean;
  highlightedPiece?: PieceLetter | null;
}

/**
 * Generates an accessible, tactile SVG string representing the 5x12 wooden
 * Pentomino board with unified piece geometry, dashed internal lines,
 * beveled block highlights/shadows, and distinct starting vs revealed styling.
 */
export function renderBoardSvg(opts: BoardRenderOptions): string {
  const { grid, startingPieces, showSolution, showLetters, highlightedPiece } = opts;

  // Group cells by piece letter
  const pieceCells = new Map<PieceLetter, CellCoord[]>();
  for (const letter of ALL_PIECES) {
    pieceCells.set(letter, []);
  }
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      pieceCells.get(grid[r][c])!.push({ r, c });
    }
  }

  // Visible pieces: starting pieces always; remaining pieces only when showSolution is true
  const visiblePieces = ALL_PIECES.filter(
    (letter) => startingPieces.has(letter) || showSolution
  );

  // Build SVG <defs>: wood frame gradients, piece gradients, clip paths, revealed hatch pattern
  const defs: string[] = [
    `
    <linearGradient id="wood-frame-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7C563C"/>
      <stop offset="45%" stop-color="#62422E"/>
      <stop offset="100%" stop-color="#4B3122"/>
    </linearGradient>
    <linearGradient id="wood-bevel-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,235,210,0.22)"/>
      <stop offset="50%" stop-color="rgba(255,235,210,0)"/>
      <stop offset="100%" stop-color="rgba(25,14,8,0.28)"/>
    </linearGradient>
    <linearGradient id="tray-well-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E4DCD0"/>
      <stop offset="100%" stop-color="#EFE9DF"/>
    </linearGradient>
    <pattern id="revealed-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,252,245,0.26)" stroke-width="2.2"/>
    </pattern>
    <filter id="piece-drop" x="-8%" y="-8%" width="116%" height="118%">
      <feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#2D2016" flood-opacity="0.26"/>
    </filter>
    `,
  ];

  // Piece gradients & clip paths
  const pieceLayerHtml: string[] = [];
  let revealIndex = 0;

  for (const letter of visiblePieces) {
    const style = PIECE_STYLES[letter];
    const cells = pieceCells.get(letter)!;
    const geom = buildPieceGeometry(letter, cells);
    const isStarting = startingPieces.has(letter);
    const isRevealed = !isStarting;
    const isHighlighted = highlightedPiece === letter;

    const gradId = `piece-grad-${letter}`;
    const clipId = `piece-clip-${letter}`;

    defs.push(`
      <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${style.highlight}"/>
        <stop offset="22%" stop-color="${style.fill}"/>
        <stop offset="86%" stop-color="${style.fill}"/>
        <stop offset="100%" stop-color="${style.shadow}"/>
      </linearGradient>
    `);

    const pathD = polygonToRoundedPath(geom.polygon, CELL, GRID_X, GRID_Y, 6.5);
    defs.push(`
      <clipPath id="${clipId}">
        <path d="${pathD}"/>
      </clipPath>
    `);

    // Bevel segments along outer edges (clipped strictly inside the piece)
    const bevelInset = 3.2;
    const highlightLines: string[] = [];
    const shadowLines: string[] = [];

    for (const edge of geom.outerEdges) {
      const x1 = GRID_X + edge.x1 * CELL;
      const y1 = GRID_Y + edge.y1 * CELL;
      const x2 = GRID_X + edge.x2 * CELL;
      const y2 = GRID_Y + edge.y2 * CELL;

      if (edge.side === 'top') {
        highlightLines.push(
          `<line x1="${x1}" y1="${y1 + bevelInset}" x2="${x2}" y2="${y2 + bevelInset}" stroke="rgba(255,252,246,0.44)" stroke-width="5" stroke-linecap="square"/>`
        );
      } else if (edge.side === 'left') {
        highlightLines.push(
          `<line x1="${x1 + bevelInset}" y1="${y1}" x2="${x2 + bevelInset}" y2="${y2}" stroke="rgba(255,252,246,0.34)" stroke-width="5" stroke-linecap="square"/>`
        );
      } else if (edge.side === 'bottom') {
        shadowLines.push(
          `<line x1="${x1}" y1="${y1 - bevelInset}" x2="${x2}" y2="${y2 - bevelInset}" stroke="rgba(35,20,12,0.28)" stroke-width="5.5" stroke-linecap="square"/>`
        );
      } else if (edge.side === 'right') {
        shadowLines.push(
          `<line x1="${x1 - bevelInset}" y1="${y1}" x2="${x2 - bevelInset}" y2="${y2}" stroke="rgba(35,20,12,0.22)" stroke-width="5" stroke-linecap="square"/>`
        );
      }
    }

    // Subtle dashed internal lines separating cells inside the same piece
    const internalLines = geom.internalEdges
      .map((seg) => {
        const x1 = GRID_X + seg.x1 * CELL;
        const y1 = GRID_Y + seg.y1 * CELL;
        const x2 = GRID_X + seg.x2 * CELL;
        const y2 = GRID_Y + seg.y2 * CELL;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${style.innerLine}" stroke-width="1.4" stroke-dasharray="4.5 4.5" stroke-linecap="round"/>`;
      })
      .join('');

    const lx = GRID_X + geom.labelPos.x * CELL;
    const ly = GRID_Y + geom.labelPos.y * CELL;

    const animDelay = isRevealed ? `${revealIndex++ * 35}ms` : '0ms';
    const pieceClass = [
      'board-piece',
      isStarting ? 'board-piece--starting' : 'board-piece--revealed',
      isHighlighted ? 'board-piece--highlighted' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const labelHtml = showLetters
      ? `
      <text
        x="${lx.toFixed(1)}"
        y="${ly.toFixed(1)}"
        text-anchor="middle"
        dominant-baseline="central"
        fill="${style.text}"
        font-family="var(--font-display)"
        font-size="26"
        font-weight="800"
        letter-spacing="0.02em"
        class="board-piece-letter"
      >${letter}</text>
      `
      : '';

    // Subtle indicator dot on revealed pieces (only when letters are hidden or as a gentle corner cue)
    const revealedOverlay = isRevealed
      ? `<path d="${pathD}" fill="url(#revealed-hatch)" pointer-events="none"/>`
      : '';

    const outlineStroke = isHighlighted
      ? '#FAF7F2'
      : isRevealed
        ? '#3E332B'
        : '#2D241E';
    const outlineWidth = isHighlighted ? '4' : isRevealed ? '2.4' : '2.8';
    const outlineDash = isRevealed ? 'stroke-dasharray="7 3"' : '';

    pieceLayerHtml.push(`
      <g class="${pieceClass}" data-piece="${letter}" style="--reveal-delay: ${animDelay}">
        <path d="${pathD}" fill="url(#${gradId})" filter="url(#piece-drop)"/>
        <g clip-path="url(#${clipId})" pointer-events="none">
          ${highlightLines.join('')}
          ${shadowLines.join('')}
          ${revealedOverlay}
          ${internalLines}
        </g>
        <path
          d="${pathD}"
          fill="none"
          stroke="${outlineStroke}"
          stroke-width="${outlineWidth}"
          stroke-linejoin="round"
          ${outlineDash}
        />
        ${labelHtml}
      </g>
    `);
  }

  // Build recessed empty cell grid
  const emptyCells: string[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const x = GRID_X + c * CELL;
      const y = GRID_Y + r * CELL;
      emptyCells.push(`
        <g class="empty-cell">
          <rect
            x="${x + 1.5}"
            y="${y + 1.5}"
            width="${CELL - 3}"
            height="${CELL - 3}"
            rx="4"
            fill="#EFE9DF"
            stroke="#DDD4C5"
            stroke-width="1"
          />
          <path
            d="M ${x + 3.5} ${y + CELL - 4} L ${x + 3.5} ${y + 3.5} L ${x + CELL - 4} ${y + 3.5}"
            fill="none"
            stroke="rgba(92, 64, 51, 0.14)"
            stroke-width="1.6"
            stroke-linecap="round"
          />
          <path
            d="M ${x + CELL - 3.5} ${y + 4} L ${x + CELL - 3.5} ${y + CELL - 3.5} L ${x + 4} ${y + CELL - 3.5}"
            fill="none"
            stroke="rgba(255, 253, 248, 0.72)"
            stroke-width="1.4"
            stroke-linecap="round"
          />
        </g>
      `);
    }
  }

  // Subtle etched column numbers (1..12) and row letters (A..E) on the wooden frame
  const coordLabels: string[] = [];
  for (let c = 0; c < BOARD_COLS; c++) {
    const cx = GRID_X + (c + 0.5) * CELL;
    coordLabels.push(`
      <text
        x="${cx}"
        y="${FRAME_Y * 0.56}"
        text-anchor="middle"
        dominant-baseline="central"
        fill="rgba(248, 237, 222, 0.62)"
        font-family="var(--font-mono)"
        font-size="11.5"
        font-weight="600"
      >${c + 1}</text>
    `);
  }
  for (let r = 0; r < BOARD_ROWS; r++) {
    const cy = GRID_Y + (r + 0.5) * CELL;
    coordLabels.push(`
      <text
        x="${FRAME_X * 0.54}"
        y="${cy}"
        text-anchor="middle"
        dominant-baseline="central"
        fill="rgba(248, 237, 222, 0.62)"
        font-family="var(--font-mono)"
        font-size="11.5"
        font-weight="600"
      >${ROW_LABELS[r]}</text>
    `);
  }

  return `
    <svg
      class="pentomino-board-svg"
      viewBox="0 0 ${VIEW_W} ${VIEW_H}"
      role="img"
      aria-label="5 by 12 Pentomino board showing ${startingPieces.size} starting pieces${showSolution ? ' and full solution revealed' : ''}"
    >
      <defs>
        ${defs.join('')}
      </defs>

      <!-- Outer Walnut/Oak Wooden Frame -->
      <rect
        x="2"
        y="2"
        width="${VIEW_W - 4}"
        height="${VIEW_H - 4}"
        rx="18"
        fill="url(#wood-frame-grad)"
        stroke="#432C1F"
        stroke-width="2"
      />
      <rect
        x="4"
        y="4"
        width="${VIEW_W - 8}"
        height="${VIEW_H - 8}"
        rx="16"
        fill="url(#wood-bevel-grad)"
        stroke="rgba(255,235,212,0.16)"
        stroke-width="1.5"
      />

      <!-- Etched Frame Coordinates -->
      <g class="frame-coords" aria-hidden="true">
        ${coordLabels.join('')}
      </g>

      <!-- Recessed Inner Well -->
      <rect
        x="${GRID_X - 4}"
        y="${GRID_Y - 4}"
        width="${GRID_W + 8}"
        height="${GRID_H + 8}"
        rx="8"
        fill="url(#tray-well-grad)"
        stroke="#3D281B"
        stroke-width="3"
      />

      <!-- 5x12 Recessed Grid Cells -->
      <g class="empty-grid-layer">
        ${emptyCells.join('')}
      </g>

      <!-- Pentomino Pieces -->
      <g class="pieces-layer">
        ${pieceLayerHtml.join('')}
      </g>
    </svg>
  `;
}
