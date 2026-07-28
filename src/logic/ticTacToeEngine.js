/**
 * Tic-Tac-Toe Game Engine & AI Algorithms
 * Supports 3x3 Classic (3-in-a-row), 4x4 (4-in-a-row), and 5x5 (4-in-a-row).
 */

/**
 * Dynamically computes all winning index combinations for any grid size and required run length.
 * @param {number} size - Grid dimension (3, 4, or 5)
 * @param {number} runLength - Required consecutive marks to win (3 or 4)
 * @returns {number[][]} Array of winning index arrays
 */
export function getWinningCombinations(size = 3, runLength = 3) {
  const combinations = [];

  // 1. Horizontal Rows
  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - runLength; c++) {
      const combo = [];
      for (let k = 0; k < runLength; k++) {
        combo.push(r * size + (c + k));
      }
      combinations.push(combo);
    }
  }

  // 2. Vertical Columns
  for (let c = 0; c < size; c++) {
    for (let r = 0; r <= size - runLength; r++) {
      const combo = [];
      for (let k = 0; k < runLength; k++) {
        combo.push((r + k) * size + c);
      }
      combinations.push(combo);
    }
  }

  // 3. Main Diagonals (Top-Left to Bottom-Right)
  for (let r = 0; r <= size - runLength; r++) {
    for (let c = 0; c <= size - runLength; c++) {
      const combo = [];
      for (let k = 0; k < runLength; k++) {
        combo.push((r + k) * size + (c + k));
      }
      combinations.push(combo);
    }
  }

  // 4. Anti Diagonals (Top-Right to Bottom-Left)
  for (let r = 0; r <= size - runLength; r++) {
    for (let c = runLength - 1; c < size; c++) {
      const combo = [];
      for (let k = 0; k < runLength; k++) {
        combo.push((r + k) * size + (c - k));
      }
      combinations.push(combo);
    }
  }

  return combinations;
}

/**
 * Checks if the current board has a winner.
 * @param {(string|null)[]} board
 * @param {number} size - Board dimension (3, 4, 5)
 * @param {number} runLength - Required run length (3 or 4)
 * @returns {{ winner: string, combination: number[] } | null}
 */
export function checkWinner(board, size = 3, runLength = 3) {
  const combinations = getWinningCombinations(size, runLength);
  for (const combination of combinations) {
    const first = board[combination[0]];
    if (first && combination.every((idx) => board[idx] === first)) {
      return {
        winner: first,
        combination,
      };
    }
  }
  return null;
}

/**
 * Checks if the board is full with no winner.
 * @param {(string|null)[]} board 
 * @param {number} size
 * @param {number} runLength
 * @returns {boolean}
 */
export function checkDraw(board, size = 3, runLength = 3) {
  const win = checkWinner(board, size, runLength);
  if (win) return false;
  return board.every((cell) => cell !== null);
}

/**
 * Returns available cell indices
 * @param {(string|null)[]} board 
 * @returns {number[]}
 */
export function getAvailableMoves(board) {
  const moves = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      moves.push(i);
    }
  }
  return moves;
}

/**
 * Recursive Minimax Algorithm with depth penalization for optimal move selection (used for 3x3).
 */
export function minimax(board, depth, isMaximizing, aiPlayer, humanPlayer) {
  const winInfo = checkWinner(board, 3, 3);
  if (winInfo) {
    if (winInfo.winner === aiPlayer) return 10 - depth;
    if (winInfo.winner === humanPlayer) return depth - 10;
  }

  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return 0;

  if (isMaximizing) {
    let maxScore = -Infinity;
    for (const move of availableMoves) {
      board[move] = aiPlayer;
      const score = minimax(board, depth + 1, false, aiPlayer, humanPlayer);
      board[move] = null;
      maxScore = Math.max(score, maxScore);
    }
    return maxScore;
  } else {
    let minScore = Infinity;
    for (const move of availableMoves) {
      board[move] = humanPlayer;
      const score = minimax(board, depth + 1, true, aiPlayer, humanPlayer);
      board[move] = null;
      minScore = Math.min(score, minScore);
    }
    return minScore;
  }
}

/**
 * Finds a move for Easy difficulty (mostly random, 30% chance to take an open win).
 */
export function getEasyMove(board, aiPlayer, size = 3, runLength = 3) {
  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return null;

  if (Math.random() < 0.3) {
    for (const move of availableMoves) {
      board[move] = aiPlayer;
      if (checkWinner(board, size, runLength)) {
        board[move] = null;
        return move;
      }
      board[move] = null;
    }
  }

  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

/**
 * Finds a move for Medium difficulty (blocks immediate opponent wins & takes immediate AI wins; otherwise random).
 */
export function getMediumMove(board, aiPlayer, size = 3, runLength = 3) {
  const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return null;

  // 1. Check if AI can win immediately
  for (const move of availableMoves) {
    board[move] = aiPlayer;
    if (checkWinner(board, size, runLength)) {
      board[move] = null;
      return move;
    }
    board[move] = null;
  }

  // 2. Check if Human can win immediately (Block!)
  for (const move of availableMoves) {
    board[move] = humanPlayer;
    if (checkWinner(board, size, runLength)) {
      board[move] = null;
      return move;
    }
    board[move] = null;
  }

  // 3. Otherwise pick a random valid move
  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

/**
 * Heuristic AI for 4x4 & 5x5 boards to maintain 60fps performance without state-tree explosion.
 */
export function getHeuristicMove(board, aiPlayer, size = 4, runLength = 4) {
  const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
  const availableMoves = getAvailableMoves(board);
  if (availableMoves.length === 0) return null;

  // 1. Check if AI can win immediately
  for (const move of availableMoves) {
    board[move] = aiPlayer;
    if (checkWinner(board, size, runLength)) {
      board[move] = null;
      return move;
    }
    board[move] = null;
  }

  // 2. Check if Human can win immediately (Block!)
  for (const move of availableMoves) {
    board[move] = humanPlayer;
    if (checkWinner(board, size, runLength)) {
      board[move] = null;
      return move;
    }
    board[move] = null;
  }

  // 3. Prefer Center/Inner Grid Cells for strategic positioning
  const innerCells = [];
  for (const move of availableMoves) {
    const row = Math.floor(move / size);
    const col = move % size;
    if (row > 0 && row < size - 1 && col > 0 && col < size - 1) {
      innerCells.push(move);
    }
  }

  if (innerCells.length > 0 && Math.random() < 0.7) {
    return innerCells[Math.floor(Math.random() * innerCells.length)];
  }

  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

/**
 * Finds the unbeatable best move for 3x3 AI using Minimax.
 */
export function getBestMove(board, aiPlayer) {
  const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
  const availableMoves = getAvailableMoves(board);

  if (availableMoves.length === 9) {
    const openingMoves = [0, 2, 4, 6, 8];
    return openingMoves[Math.floor(Math.random() * openingMoves.length)];
  }

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const move of availableMoves) {
    board[move] = aiPlayer;
    const score = minimax(board, 0, false, aiPlayer, humanPlayer);
    board[move] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

/**
 * Dispatches AI move calculation based on selected difficulty level and board dimensions.
 */
export function getAiMove(board, aiPlayer, difficulty = 'hard', size = 3, runLength = 3) {
  if (size > 3) {
    if (difficulty === 'easy') return getEasyMove(board, aiPlayer, size, runLength);
    if (difficulty === 'medium') return getMediumMove(board, aiPlayer, size, runLength);
    return getHeuristicMove(board, aiPlayer, size, runLength);
  }

  if (difficulty === 'easy') {
    return getEasyMove(board, aiPlayer, size, runLength);
  }
  if (difficulty === 'medium') {
    return getMediumMove(board, aiPlayer, size, runLength);
  }
  return getBestMove(board, aiPlayer);
}
