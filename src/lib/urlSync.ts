import { TOTAL_SOLUTIONS } from '../data/solutions';
import { DIFFICULTIES, type Difficulty } from './hintSelector';

export interface UrlState {
  solutionId: number;
  difficulty: Difficulty;
}

const HASH_PATTERN = /^#?5x12-(\d+)-(easy|medium|hard)$/i;

/** Parses URL hash like `#5x12-42-hard` into validated state, or null if absent/invalid. */
export function parseUrlHash(hash: string): UrlState | null {
  const match = hash.trim().match(HASH_PATTERN);
  if (!match) return null;

  const num = Number.parseInt(match[1], 10);
  const diff = match[2].toLowerCase() as Difficulty;
  if (!Number.isFinite(num) || num < 1 || num > TOTAL_SOLUTIONS) return null;
  if (!DIFFICULTIES.includes(diff)) return null;

  return { solutionId: num, difficulty: diff };
}

/** Formats `#5x12-42-hard` */
export function formatUrlHash(solutionId: number, difficulty: Difficulty): string {
  return `#5x12-${solutionId}-${difficulty}`;
}

/** Updates window.location.hash cleanly using replaceState or hash assignment. */
export function syncUrlHash(
  solutionId: number,
  difficulty: Difficulty,
  pushHistory = false
): void {
  const targetHash = formatUrlHash(solutionId, difficulty);
  if (window.location.hash === targetHash) return;

  if (pushHistory) {
    window.history.pushState(null, '', targetHash);
  } else {
    window.history.replaceState(null, '', targetHash);
  }
}
