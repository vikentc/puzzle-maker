import type { Difficulty } from './hintSelector';

const STORAGE_KEY_SOLVES = 'pentomino_5x12_solves_v1';
const STORAGE_KEY_PREFS = 'pentomino_5x12_prefs_v1';

export interface SolveRecord {
  solutionId: number;
  difficulty: Difficulty;
  bestTimeMs: number;
  lastTimeMs: number;
  solveCount: number;
  solvedAt: string; // ISO date
}

export interface UserPrefs {
  showLetters: boolean;
}

type SolvesMap = Record<string, SolveRecord>;

function makeKey(solutionId: number, difficulty: Difficulty): string {
  return `${solutionId}:${difficulty}`;
}

export function loadAllSolves(): SolvesMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SOLVES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function getSolveRecord(
  solutionId: number,
  difficulty: Difficulty
): SolveRecord | null {
  const map = loadAllSolves();
  return map[makeKey(solutionId, difficulty)] ?? null;
}

export function saveSolveTime(
  solutionId: number,
  difficulty: Difficulty,
  timeMs: number
): { record: SolveRecord; isNewBest: boolean } {
  const map = loadAllSolves();
  const key = makeKey(solutionId, difficulty);
  const existing = map[key];

  const isNewBest = !existing || timeMs < existing.bestTimeMs;
  const record: SolveRecord = {
    solutionId,
    difficulty,
    bestTimeMs: existing ? Math.min(existing.bestTimeMs, timeMs) : timeMs,
    lastTimeMs: timeMs,
    solveCount: existing ? existing.solveCount + 1 : 1,
    solvedAt: new Date().toISOString(),
  };

  map[key] = record;
  try {
    localStorage.setItem(STORAGE_KEY_SOLVES, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors gracefully
  }

  return { record, isNewBest };
}

export function getSolvedCountForDifficulty(difficulty: Difficulty): number {
  const map = loadAllSolves();
  let count = 0;
  for (const rec of Object.values(map)) {
    if (rec.difficulty === difficulty) count++;
  }
  return count;
}

export function getAllSolvedSorted(): SolveRecord[] {
  const map = loadAllSolves();
  return Object.values(map).sort(
    (a, b) => new Date(b.solvedAt).getTime() - new Date(a.solvedAt).getTime()
  );
}

export function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (!raw) return { showLetters: true };
    const parsed = JSON.parse(raw);
    return {
      showLetters: typeof parsed?.showLetters === 'boolean' ? parsed.showLetters : true,
    };
  } catch {
    return { showLetters: true };
  }
}

export function savePrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

/** Formats milliseconds into MM:SS.d (or H:MM:SS.d if >= 1 hour). */
export function formatDuration(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms));
  const tenths = Math.floor((clamped % 1000) / 100);
  const totalSeconds = Math.floor(clamped / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const ss = String(seconds).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${mm}:${ss}.${tenths}`;
  }
  return `${mm}:${ss}.${tenths}`;
}
