import './styles.css';
import { TOTAL_SOLUTIONS, getSolutionGrid } from './data/solutions';
import {
  DIFFICULTY_CONFIG,
  selectStartingPieces,
  type Difficulty,
} from './lib/hintSelector';
import {
  formatDuration,
  getAllSolvedSorted,
  getSolveRecord,
  getSolvedCountForDifficulty,
  loadAllSolves,
  loadPrefs,
  savePrefs,
  saveSolveTime,
} from './lib/storage';
import { SolveTimer, type TimerStatus } from './lib/timer';
import { parseUrlHash, syncUrlHash } from './lib/urlSync';
import { renderBoardSvg } from './components/BoardSvg';

interface AppState {
  solutionId: number;
  difficulty: Difficulty;
  showSolution: boolean;
  showLetters: boolean;
}

// ============================================================================
// DOM References
// ============================================================================

const elBoardMount = document.getElementById('board-mount') as HTMLElement;
const elPuzzleTitle = document.getElementById('puzzle-title') as HTMLElement;
const elDifficultyTag = document.getElementById('puzzle-difficulty-tag') as HTMLElement;
const elSolvedBadge = document.getElementById('solved-badge') as HTMLElement;
const elSolvedBadgeText = document.getElementById('solved-badge-text') as HTMLElement;
const elSolutionLegend = document.getElementById('solution-legend') as HTMLElement;
const elHeaderSolvedCount = document.getElementById('header-solved-count') as HTMLElement;

const elToggleLetters = document.getElementById('toggle-letters') as HTMLInputElement;
const elInputNum = document.getElementById('input-puzzle-num') as HTMLInputElement;
const elSelectPuzzle = document.getElementById('select-puzzle') as HTMLSelectElement;
const elBtnPrev = document.getElementById('btn-prev') as HTMLButtonElement;
const elBtnNext = document.getElementById('btn-next') as HTMLButtonElement;
const elBtnRandom = document.getElementById('btn-random') as HTMLButtonElement;
const elBtnOpenHistory = document.getElementById('btn-open-history') as HTMLButtonElement;

const elTimerDisplay = document.getElementById('timer-display') as HTMLOutputElement;
const elTimerStatusPill = document.getElementById('timer-status-pill') as HTMLElement;
const elBtnTimerPrimary = document.getElementById('btn-timer-primary') as HTMLButtonElement;
const elBtnTimerFinish = document.getElementById('btn-timer-finish') as HTMLButtonElement;
const elBtnTimerReset = document.getElementById('btn-timer-reset') as HTMLButtonElement;

const elBtnToggleSolution = document.getElementById('btn-toggle-solution') as HTMLButtonElement;
const elBtnToggleSolutionLabel = document.getElementById('btn-toggle-solution-label') as HTMLElement;

const elDifficultyButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-difficulty]')
);

// Native Modal Dialogs
const dialogConfirmReveal = document.getElementById('dialog-confirm-reveal') as HTMLDialogElement;
const elConfirmRevealPuzzle = document.getElementById('confirm-reveal-puzzle') as HTMLElement;

const dialogCelebrate = document.getElementById('dialog-celebrate') as HTMLDialogElement;
const elCelebratePbBadge = document.getElementById('celebrate-pb-badge') as HTMLElement;
const elCelebrateMeta = document.getElementById('celebrate-meta') as HTMLElement;
const elCelebrateTime = document.getElementById('celebrate-time') as HTMLElement;
const elCelebrateBest = document.getElementById('celebrate-best') as HTMLElement;

const dialogHistory = document.getElementById('dialog-history') as HTMLDialogElement;
const elHistorySummary = document.getElementById('history-summary') as HTMLElement;
const elHistoryList = document.getElementById('history-list') as HTMLElement;

// ============================================================================
// App State & Timer
// ============================================================================

const initialHash = parseUrlHash(window.location.hash);
const initialPrefs = loadPrefs();

const state: AppState = {
  solutionId: initialHash?.solutionId ?? 1,
  difficulty: initialHash?.difficulty ?? 'medium',
  showSolution: false,
  showLetters: initialPrefs.showLetters,
};

const timer = new SolveTimer((elapsedMs, status) => {
  updateTimerUI(elapsedMs, status);
});

// ============================================================================
// Rendering
// ============================================================================

function renderBoard(): void {
  const grid = getSolutionGrid(state.solutionId);
  const { startingPieces } = selectStartingPieces(state.solutionId, state.difficulty);
  elBoardMount.innerHTML = renderBoardSvg({
    grid,
    startingPieces,
    showSolution: state.showSolution,
    showLetters: state.showLetters,
  });
}

function populatePuzzleDropdown(): void {
  const solves = loadAllSolves();
  const frag = document.createDocumentFragment();

  for (let i = 1; i <= TOTAL_SOLUTIONS; i++) {
    const opt = document.createElement('option');
    opt.value = String(i);
    const rec = solves[`${i}:${state.difficulty}`];
    opt.textContent = rec
      ? `✓ #${i} (${formatDuration(rec.bestTimeMs)})`
      : `Challenge #${i}`;
    frag.appendChild(opt);
  }

  elSelectPuzzle.replaceChildren(frag);
  elSelectPuzzle.value = String(state.solutionId);
}

function updateDropdownSingleOption(solutionId: number): void {
  const opt = elSelectPuzzle.options[solutionId - 1];
  if (!opt) return;
  const rec = getSolveRecord(solutionId, state.difficulty);
  opt.textContent = rec
    ? `✓ #${solutionId} (${formatDuration(rec.bestTimeMs)})`
    : `Challenge #${solutionId}`;
}

function updateMetaUI(): void {
  const cfg = DIFFICULTY_CONFIG[state.difficulty];
  elPuzzleTitle.textContent = `Challenge #${state.solutionId}`;
  elDifficultyTag.textContent = `${cfg.label} · ${cfg.hintCount} pcs`;

  // Sync inputs
  elInputNum.value = String(state.solutionId);
  elSelectPuzzle.value = String(state.solutionId);
  elToggleLetters.checked = state.showLetters;

  // Difficulty pill states
  for (const btn of elDifficultyButtons) {
    const isActive = btn.dataset.difficulty === state.difficulty;
    btn.setAttribute('aria-checked', String(isActive));
  }

  // Solved badge for current (puzzle, difficulty)
  const record = getSolveRecord(state.solutionId, state.difficulty);
  if (record) {
    elSolvedBadge.hidden = false;
    elSolvedBadgeText.textContent = `Best ${formatDuration(record.bestTimeMs)}`;
  } else {
    elSolvedBadge.hidden = true;
  }

  // Solved count across all difficulties
  const totalSolvedEntries = Object.keys(loadAllSolves()).length;
  elHeaderSolvedCount.textContent = String(totalSolvedEntries);

  // Solution toggle button & legend
  elBtnToggleSolution.setAttribute('aria-pressed', String(state.showSolution));
  elBtnToggleSolutionLabel.textContent = state.showSolution
    ? 'Hide Solution'
    : 'Reveal Full Solution';
  elSolutionLegend.hidden = !state.showSolution;
}

function updateTimerUI(elapsedMs: number, status: TimerStatus): void {
  elTimerDisplay.textContent = formatDuration(elapsedMs);
  elTimerStatusPill.dataset.status = status;

  if (status === 'idle') {
    elTimerStatusPill.textContent = 'Ready';
    elBtnTimerPrimary.dataset.mode = 'start';
    elBtnTimerPrimary.innerHTML = `
      <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M6 4.5l10 5.5-10 5.5z" />
      </svg>
      <span>Start</span>
    `;
    elBtnTimerFinish.disabled = true;
    elBtnTimerReset.disabled = true;
  } else if (status === 'running') {
    elTimerStatusPill.textContent = 'Running';
    elBtnTimerPrimary.dataset.mode = 'pause';
    elBtnTimerPrimary.innerHTML = `
      <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
        <rect x="5" y="4.5" width="3.5" height="11" rx="1" />
        <rect x="11.5" y="4.5" width="3.5" height="11" rx="1" />
      </svg>
      <span>Pause</span>
    `;
    elBtnTimerFinish.disabled = false;
    elBtnTimerReset.disabled = false;
  } else if (status === 'paused') {
    elTimerStatusPill.textContent = 'Paused';
    elBtnTimerPrimary.dataset.mode = 'resume';
    elBtnTimerPrimary.innerHTML = `
      <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M6 4.5l10 5.5-10 5.5z" />
      </svg>
      <span>Resume</span>
    `;
    elBtnTimerFinish.disabled = false;
    elBtnTimerReset.disabled = false;
  } else {
    elTimerStatusPill.textContent = 'Finished';
    elBtnTimerPrimary.dataset.mode = 'start';
    elBtnTimerPrimary.innerHTML = `
      <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M6 4.5l10 5.5-10 5.5z" />
      </svg>
      <span>Restart</span>
    `;
    elBtnTimerFinish.disabled = true;
    elBtnTimerReset.disabled = false;
  }
}

function renderAll(): void {
  updateMetaUI();
  renderBoard();
}

// ============================================================================
// State Transitions
// ============================================================================

function loadPuzzle(
  solutionId: number,
  difficulty: Difficulty = state.difficulty,
  options: { pushHistory?: boolean; rebuildDropdown?: boolean } = {}
): void {
  const clamped = Math.max(1, Math.min(TOTAL_SOLUTIONS, Math.floor(solutionId)));
  const difficultyChanged = difficulty !== state.difficulty;

  state.solutionId = clamped;
  state.difficulty = difficulty;
  state.showSolution = false;

  // Switching puzzles or difficulty resets timer cleanly to 00:00.0
  timer.reset();

  if (difficultyChanged || options.rebuildDropdown) {
    populatePuzzleDropdown();
  }

  syncUrlHash(state.solutionId, state.difficulty, options.pushHistory ?? false);
  renderAll();
}

function loadRandomPuzzle(): void {
  let candidate = state.solutionId;
  for (let tries = 0; tries < 8 && candidate === state.solutionId; tries++) {
    candidate = Math.floor(Math.random() * TOTAL_SOLUTIONS) + 1;
  }
  loadPuzzle(candidate, state.difficulty, { pushHistory: true });
}

function renderHistoryModal(): void {
  const records = getAllSolvedSorted();
  const easyCount = getSolvedCountForDifficulty('easy');
  const medCount = getSolvedCountForDifficulty('medium');
  const hardCount = getSolvedCountForDifficulty('hard');

  elHistorySummary.textContent = `Easy: ${easyCount} · Medium: ${medCount} · Hard: ${hardCount} (of 1,010 each)`;

  if (records.length === 0) {
    elHistoryList.innerHTML = `
      <div class="history-empty">
        No solved puzzles recorded yet. Start the timer on any puzzle and tap <strong>Finish</strong> when you complete it on your physical board!
      </div>
    `;
    return;
  }

  elHistoryList.innerHTML = records
    .map(
      (rec) => `
      <button
        type="button"
        class="history-row"
        data-jump-id="${rec.solutionId}"
        data-jump-diff="${rec.difficulty}"
      >
        <span class="history-row-left">
          <span class="history-puzzle-id">Challenge #${rec.solutionId}</span>
          <span class="history-diff-badge">${rec.difficulty}</span>
        </span>
        <span class="history-row-right">
          <span class="history-time">${formatDuration(rec.bestTimeMs)}</span>
          <span class="history-solves">${rec.solveCount}×</span>
        </span>
      </button>
    `
    )
    .join('');
}

// ============================================================================
// Event Listeners
// ============================================================================

// Difficulty Pills
for (const btn of elDifficultyButtons) {
  btn.addEventListener('click', () => {
    const nextDiff = btn.dataset.difficulty as Difficulty;
    if (!nextDiff || nextDiff === state.difficulty) return;
    loadPuzzle(state.solutionId, nextDiff, { pushHistory: true });
  });
}

// Prev / Next / Random
elBtnPrev.addEventListener('click', () => {
  const prevId = state.solutionId <= 1 ? TOTAL_SOLUTIONS : state.solutionId - 1;
  loadPuzzle(prevId, state.difficulty, { pushHistory: true });
});

elBtnNext.addEventListener('click', () => {
  const nextId = state.solutionId >= TOTAL_SOLUTIONS ? 1 : state.solutionId + 1;
  loadPuzzle(nextId, state.difficulty, { pushHistory: true });
});

elBtnRandom.addEventListener('click', () => {
  loadRandomPuzzle();
});

// Number Input
const commitNumberInput = () => {
  const parsed = Number.parseInt(elInputNum.value, 10);
  if (Number.isFinite(parsed)) {
    const clamped = Math.max(1, Math.min(TOTAL_SOLUTIONS, parsed));
    if (clamped !== state.solutionId) {
      loadPuzzle(clamped, state.difficulty, { pushHistory: true });
    } else {
      elInputNum.value = String(state.solutionId);
    }
  } else {
    elInputNum.value = String(state.solutionId);
  }
};

elInputNum.addEventListener('change', commitNumberInput);
elInputNum.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    commitNumberInput();
    elInputNum.blur();
  }
});

// Dropdown Picker
elSelectPuzzle.addEventListener('change', () => {
  const parsed = Number.parseInt(elSelectPuzzle.value, 10);
  if (Number.isFinite(parsed) && parsed !== state.solutionId) {
    loadPuzzle(parsed, state.difficulty, { pushHistory: true });
  }
});

// Piece Letters Toggle
elToggleLetters.addEventListener('change', () => {
  state.showLetters = elToggleLetters.checked;
  savePrefs({ showLetters: state.showLetters });
  renderBoard();
});

// Timer Controls
elBtnTimerPrimary.addEventListener('click', () => {
  const status = timer.getStatus();
  if (status === 'idle' || status === 'finished') {
    timer.start();
  } else if (status === 'running') {
    timer.pause();
  } else if (status === 'paused') {
    timer.resume();
  }
});

elBtnTimerReset.addEventListener('click', () => {
  timer.reset();
});

elBtnTimerFinish.addEventListener('click', () => {
  const finalMs = timer.finish();
  const { record, isNewBest } = saveSolveTime(
    state.solutionId,
    state.difficulty,
    finalMs
  );

  updateDropdownSingleOption(state.solutionId);
  updateMetaUI();

  // Populate and open native celebration modal
  const cfg = DIFFICULTY_CONFIG[state.difficulty];
  elCelebrateMeta.textContent = `Challenge #${state.solutionId} · ${cfg.label} (${cfg.hintCount} starting pcs)`;
  elCelebrateTime.textContent = formatDuration(finalMs);
  elCelebrateBest.textContent = formatDuration(record.bestTimeMs);
  elCelebratePbBadge.hidden = !isNewBest;

  dialogCelebrate.showModal();
});

dialogCelebrate.addEventListener('close', () => {
  const action = dialogCelebrate.returnValue;
  dialogCelebrate.returnValue = '';

  if (action === 'next-random') {
    loadRandomPuzzle();
  } else if (action === 'reveal') {
    state.showSolution = true;
    updateMetaUI();
    renderBoard();
  }
});

// Reveal / Hide Full Solution
elBtnToggleSolution.addEventListener('click', () => {
  if (state.showSolution) {
    state.showSolution = false;
    updateMetaUI();
    renderBoard();
    return;
  }

  // If already finished, reveal without extra confirmation
  if (timer.getStatus() === 'finished') {
    state.showSolution = true;
    updateMetaUI();
    renderBoard();
    return;
  }

  elConfirmRevealPuzzle.textContent = `Challenge #${state.solutionId}`;
  dialogConfirmReveal.showModal();
});

dialogConfirmReveal.addEventListener('close', () => {
  const choice = dialogConfirmReveal.returnValue;
  dialogConfirmReveal.returnValue = '';

  if (choice === 'reveal') {
    state.showSolution = true;
    updateMetaUI();
    renderBoard();
  }
});

// Solved History Modal
elBtnOpenHistory.addEventListener('click', () => {
  renderHistoryModal();
  dialogHistory.showModal();
});

elHistoryList.addEventListener('click', (e) => {
  const row = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-jump-id]');
  if (!row) return;
  const id = Number.parseInt(row.dataset.jumpId ?? '', 10);
  const diff = row.dataset.jumpDiff as Difficulty;
  dialogHistory.close('jump');
  if (Number.isFinite(id) && diff) {
    loadPuzzle(id, diff, { pushHistory: true });
  }
});

dialogHistory.addEventListener('close', () => {
  dialogHistory.returnValue = '';
});

// Browser Back / Forward URL Hash Sync
window.addEventListener('hashchange', () => {
  const parsed = parseUrlHash(window.location.hash);
  if (!parsed) return;
  if (
    parsed.solutionId !== state.solutionId ||
    parsed.difficulty !== state.difficulty
  ) {
    loadPuzzle(parsed.solutionId, parsed.difficulty, { pushHistory: false });
  }
});

// Keyboard Shortcuts (Space = Start/Pause/Resume, Left/Right = Prev/Next)
window.addEventListener('keydown', (e) => {
  if (
    dialogConfirmReveal.open ||
    dialogCelebrate.open ||
    dialogHistory.open
  ) {
    return;
  }

  const target = e.target as HTMLElement | null;
  const tag = target?.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
    return;
  }

  if (e.code === 'Space' && tag !== 'BUTTON') {
    e.preventDefault();
    elBtnTimerPrimary.click();
  } else if (e.key === 'ArrowLeft' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    elBtnPrev.click();
  } else if (e.key === 'ArrowRight' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    elBtnNext.click();
  }
});

// Progressive enhancement fallback for <dialog closedby="any"> on browsers without support
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e: PointerEvent, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) {
        dialog.close();
      }
    });
  }
}

// ============================================================================
// Initialize Application
// ============================================================================

populatePuzzleDropdown();
syncUrlHash(state.solutionId, state.difficulty, false);
updateTimerUI(0, 'idle');
renderAll();
