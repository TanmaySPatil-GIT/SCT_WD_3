export const DAILY_PUZZLES = [
  {
    id: 'puzzle_1',
    title: 'Block the Vertical Run',
    description: 'Opponent (O) is 1 move away from completing column 2! Click the cell to block them.',
    board: ['X', 'O', 'X', null, 'O', null, null, null, null],
    playerSymbol: 'X',
    winningCellIndex: 7,
    explanation: 'Cell 7 blocks O from completing vertical column [1, 4, 7]!',
  },
  {
    id: 'puzzle_2',
    title: 'Instant Diagonal Victory',
    description: 'You (X) have 2 marks aligned on the main diagonal! Click the winning cell.',
    board: ['X', 'O', null, 'O', 'X', null, null, null, null],
    playerSymbol: 'X',
    winningCellIndex: 8,
    explanation: 'Cell 8 completes the main diagonal [0, 4, 8] for an immediate win!',
  },
  {
    id: 'puzzle_3',
    title: 'Horizontal Speed Strike',
    description: 'You (X) have 2 marks in the top row! Complete your line for the win.',
    board: ['X', 'X', null, 'O', 'O', null, null, null, null],
    playerSymbol: 'X',
    winningCellIndex: 2,
    explanation: 'Cell 2 completes horizontal row [0, 1, 2]!',
  },
  {
    id: 'puzzle_4',
    title: 'Anti-Diagonal Cross',
    description: 'You (X) have top-right and center marks! Claim the bottom-left to win.',
    board: [null, 'O', 'X', 'O', 'X', null, null, null, 'O'],
    playerSymbol: 'X',
    winningCellIndex: 6,
    explanation: 'Cell 6 completes the anti-diagonal run [2, 4, 6]!',
  },
  {
    id: 'puzzle_5',
    title: 'Vertical Column Triumph',
    description: 'You (X) have top and center in column 2! Deliver the finishing move.',
    board: ['O', 'X', null, null, 'X', 'O', null, null, null],
    playerSymbol: 'X',
    winningCellIndex: 7,
    explanation: 'Cell 7 completes vertical column [1, 4, 7]!',
  },
  {
    id: 'puzzle_6',
    title: 'Corner Block Emergency',
    description: 'Opponent (O) is threatening a row win on row 3! Block them immediately.',
    board: ['X', null, null, 'X', null, null, 'O', 'O', null],
    playerSymbol: 'X',
    winningCellIndex: 8,
    explanation: 'Cell 8 blocks O from completing bottom row [6, 7, 8]!',
  },
  {
    id: 'puzzle_7',
    title: 'Left Column Finish',
    description: 'You (X) hold cell 0 and cell 3! Finish left column for victory.',
    board: ['X', 'O', null, 'X', 'O', null, null, null, null],
    playerSymbol: 'X',
    winningCellIndex: 6,
    explanation: 'Cell 6 completes vertical column [0, 3, 6]!',
  },
];

const STORAGE_DATE_KEY = 'duel_arena_daily_last_completed';
const STORAGE_STREAK_KEY = 'duel_arena_daily_streak';

/**
 * Returns today's date string formatted as YYYY-MM-DD
 */
export function getTodayDateString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * Gets the daily puzzle scenario indexed by day of year.
 */
export function getTodayPuzzle() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  const puzzleIndex = dayOfYear % DAILY_PUZZLES.length;
  return {
    ...DAILY_PUZZLES[puzzleIndex],
    dateString: getTodayDateString(),
  };
}

export function isDailyCompletedToday() {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(STORAGE_DATE_KEY) === getTodayDateString();
}

export function getDailyStreak() {
  if (typeof window === 'undefined') return 0;
  return parseInt(localStorage.getItem(STORAGE_STREAK_KEY) || '0', 10);
}

export function recordDailyCompletion() {
  if (typeof window === 'undefined') return 1;

  const today = getTodayDateString();
  const lastCompleted = localStorage.getItem(STORAGE_DATE_KEY);
  let streak = parseInt(localStorage.getItem(STORAGE_STREAK_KEY) || '0', 10);

  if (lastCompleted !== today) {
    // If completed yesterday, increment streak; otherwise reset to 1
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    if (lastCompleted === yesterdayStr) {
      streak += 1;
    } else {
      streak = 1;
    }

    localStorage.setItem(STORAGE_DATE_KEY, today);
    localStorage.setItem(STORAGE_STREAK_KEY, String(streak));
  }

  return streak;
}
