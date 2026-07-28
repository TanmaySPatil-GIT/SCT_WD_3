import { useState, useEffect, useCallback, useRef } from 'react';
import { checkWinner, checkDraw, getAiMove } from '../logic/ticTacToeEngine';
import { playClaimSound, playTimerTick } from '../logic/soundManager';
import { recordGameResult } from '../logic/profileManager';
import { auth } from '../config/firebase';

export function useTicTacToe() {
  // Navigation & Settings State
  const [gameMode, setGameMode] = useState(null); // 'pvp' | 'ai' | null
  const [userSymbol, setUserSymbol] = useState('X'); // 'X' or 'O' (in AI mode)
  const [isTimedMode, setIsTimedMode] = useState(false);
  const [moveTimeLeft, setMoveTimeLeft] = useState(10);
  const [aiDifficulty, setAiDifficulty] = useState('hard'); // 'easy' | 'medium' | 'hard'
  const [matchFormat, setMatchFormat] = useState('single'); // 'single' | 'bo3' | 'bo5'
  const [boardSize, setBoardSize] = useState(3); // 3 (3x3) | 4 (4x4) | 5 (5x5)

  const runLength = boardSize === 3 ? 3 : 4; // 3 in a row for 3x3, 4 in a row for 4x4 & 5x5

  // Game Board State
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState('X'); // 'X' always moves first
  const [gameStatus, setGameStatus] = useState('in_progress'); // 'in_progress' | 'win' | 'draw'
  const [winnerInfo, setWinnerInfo] = useState(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Undo Move Stack (for Local 2-Player mode) & Full Game Move Sequence Replay
  const [moveHistory, setMoveHistory] = useState([]);
  const [moveSequence, setMoveSequence] = useState([]);

  // Independent Overall Scoreboards & Streaks per mode (pvp vs ai)
  const [modeScores, setModeScores] = useState({
    pvp: { xWins: 0, oWins: 0, draws: 0 },
    ai: { xWins: 0, oWins: 0, draws: 0 },
  });

  const [modeStreaks, setModeStreaks] = useState({
    pvp: { xStreak: 0, oStreak: 0 },
    ai: { xStreak: 0, oStreak: 0 },
  });

  // Best-of Match Score & Winner State
  const [matchScores, setMatchScores] = useState({ xWins: 0, oWins: 0, draws: 0 });
  const [matchWinner, setMatchWinner] = useState(null); // 'X' | 'O' | null

  const aiSymbol = userSymbol === 'X' ? 'O' : 'X';
  const aiTimeoutRef = useRef(null);
  const moveTimerRef = useRef(null);
  const gameModeRef = useRef(gameMode);
  const matchFormatRef = useRef(matchFormat);
  const matchScoresRef = useRef(matchScores);
  const boardSizeRef = useRef(boardSize);
  const runLengthRef = useRef(runLength);

  // Sync refs
  useEffect(() => {
    gameModeRef.current = gameMode;
    matchFormatRef.current = matchFormat;
    matchScoresRef.current = matchScores;
    boardSizeRef.current = boardSize;
    runLengthRef.current = runLength;
  }, [gameMode, matchFormat, matchScores, boardSize, runLength]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
      if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    };
  }, []);

  // Compute required wins for Best-of format
  const winsNeeded = matchFormat === 'bo3' ? 2 : matchFormat === 'bo5' ? 3 : 1;

  /**
   * Evaluates state changes after a move
   */
  const evaluateBoardState = useCallback((currentBoard) => {
    const activeMode = gameModeRef.current;
    const currentFormat = matchFormatRef.current;
    const currentSize = boardSizeRef.current;
    const currentRunLength = runLengthRef.current;
    const requiredWins = currentFormat === 'bo3' ? 2 : currentFormat === 'bo5' ? 3 : 1;

    const win = checkWinner(currentBoard, currentSize, currentRunLength);
    if (win) {
      setWinnerInfo(win);
      setGameStatus('win');

      // Update overall session scores & streaks
      if (activeMode) {
        const nextXStreak = win.winner === 'X' ? modeStreaks[activeMode].xStreak + 1 : 0;
        const nextOStreak = win.winner === 'O' ? modeStreaks[activeMode].oStreak + 1 : 0;

        setModeScores((prev) => ({
          ...prev,
          [activeMode]: {
            ...prev[activeMode],
            xWins: win.winner === 'X' ? prev[activeMode].xWins + 1 : prev[activeMode].xWins,
            oWins: win.winner === 'O' ? prev[activeMode].oWins + 1 : prev[activeMode].oWins,
          },
        }));
        setModeStreaks((prev) => ({
          ...prev,
          [activeMode]: {
            xStreak: nextXStreak,
            oStreak: nextOStreak,
          },
        }));

        // Record persistent profile stats for signed-in user
        if (auth.currentUser && !auth.currentUser.isAnonymous) {
          let outcome = 'win';
          let streakCount = nextXStreak;
          if (activeMode === 'ai') {
            outcome = win.winner === userSymbol ? 'win' : 'loss';
            streakCount = win.winner === userSymbol ? (userSymbol === 'X' ? nextXStreak : nextOStreak) : 0;
          }
          recordGameResult(auth.currentUser, outcome, streakCount);
        }
      }

      // Update Best-of match scores if in Best-of mode
      if (currentFormat !== 'single') {
        setMatchScores((prev) => {
          const newX = win.winner === 'X' ? prev.xWins + 1 : prev.xWins;
          const newO = win.winner === 'O' ? prev.oWins + 1 : prev.oWins;

          if (newX >= requiredWins) setMatchWinner('X');
          else if (newO >= requiredWins) setMatchWinner('O');

          return { ...prev, xWins: newX, oWins: newO };
        });
      }

      return true;
    }

    if (checkDraw(currentBoard, currentSize, currentRunLength)) {
      setGameStatus('draw');
      if (activeMode) {
        setModeScores((prev) => ({
          ...prev,
          [activeMode]: {
            ...prev[activeMode],
            draws: prev[activeMode].draws + 1,
          },
        }));
      }

      if (currentFormat !== 'single') {
        setMatchScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
      }

      return true;
    }

    return false;
  }, []);

  /**
   * Handles user cell click
   */
  const handleCellClick = useCallback(
    (index) => {
      if (
        board[index] !== null ||
        gameStatus !== 'in_progress' ||
        isAiThinking ||
        (gameMode === 'ai' && turn === aiSymbol)
      ) {
        return;
      }

      playClaimSound(turn);

      // Save current board & turn to move history stack before applying move
      setMoveHistory((prev) => [...prev, { board: [...board], turn }]);
      setMoveSequence((prev) => [...prev, { cellIndex: index, player: turn }]);

      const newBoard = [...board];
      newBoard[index] = turn;
      setBoard(newBoard);

      const isGameOver = evaluateBoardState(newBoard);
      if (!isGameOver) {
        setTurn((prev) => (prev === 'X' ? 'O' : 'X'));
      }
    },
    [board, gameStatus, isAiThinking, gameMode, turn, aiSymbol, evaluateBoardState]
  );

  /**
   * Undo Last Move (Only active in Local 2-Player pvp mode)
   */
  const undoLastMove = useCallback(() => {
    if (gameMode !== 'pvp' || moveHistory.length === 0) return;

    // Pop the previous move state from history stack
    const previousState = moveHistory[moveHistory.length - 1];
    setMoveHistory((prev) => prev.slice(0, -1));
    setMoveSequence((prev) => prev.slice(0, -1));

    // Restore board and turn
    setBoard(previousState.board);
    setTurn(previousState.turn);

    // If game had finished, revert status to in_progress
    if (gameStatus !== 'in_progress') {
      setGameStatus('in_progress');
      setWinnerInfo(null);
    }
  }, [gameMode, moveHistory, gameStatus]);

  /**
   * AI Turn Effect with artificial delay (350-450ms) using selected difficulty & board size
   */
  useEffect(() => {
    if (
      gameMode === 'ai' &&
      gameStatus === 'in_progress' &&
      turn === aiSymbol &&
      !isAiThinking
    ) {
      setIsAiThinking(true);

      const delay = Math.floor(Math.random() * 150) + 350;
      aiTimeoutRef.current = setTimeout(() => {
        const bestMoveIndex = getAiMove(board, aiSymbol, aiDifficulty, boardSize, runLength);
        if (bestMoveIndex !== null && bestMoveIndex !== undefined) {
          playClaimSound(aiSymbol);
          setMoveSequence((prev) => [...prev, { cellIndex: bestMoveIndex, player: aiSymbol }]);

          const newBoard = [...board];
          newBoard[bestMoveIndex] = aiSymbol;
          setBoard(newBoard);

          const isGameOver = evaluateBoardState(newBoard);
          if (!isGameOver) {
            setTurn(userSymbol);
          }
        }
        setIsAiThinking(false);
      }, delay);
    }
  }, [board, turn, gameMode, gameStatus, aiSymbol, userSymbol, isAiThinking, aiDifficulty, boardSize, runLength, evaluateBoardState]);

  /**
   * Timed Mode Countdown per move
   */
  useEffect(() => {
    if (isTimedMode && gameStatus === 'in_progress' && !isAiThinking) {
      setMoveTimeLeft(10);
      if (moveTimerRef.current) clearInterval(moveTimerRef.current);

      moveTimerRef.current = setInterval(() => {
        setMoveTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(moveTimerRef.current);
            // Handle timeout forfeit on current turn player
            const activeMode = gameModeRef.current;
            const forfeiterSymbol = turn;
            const winnerSymbol = forfeiterSymbol === 'X' ? 'O' : 'X';

            setGameStatus('win');
            setWinnerInfo({ winner: winnerSymbol, combination: [] });
            if (activeMode) {
              setModeScores((prevScores) => ({
                ...prevScores,
                [activeMode]: {
                  ...prevScores[activeMode],
                  xWins: winnerSymbol === 'X' ? prevScores[activeMode].xWins + 1 : prevScores[activeMode].xWins,
                  oWins: winnerSymbol === 'O' ? prevScores[activeMode].oWins + 1 : prevScores[activeMode].oWins,
                },
              }));
              setModeStreaks((prevStreaks) => ({
                ...prevStreaks,
                [activeMode]: {
                  xStreak: winnerSymbol === 'X' ? prevStreaks[activeMode].xStreak + 1 : 0,
                  oStreak: winnerSymbol === 'O' ? prevStreaks[activeMode].oStreak + 1 : 0,
                },
              }));
            }
            return 0;
          }
          if (prev <= 4) {
            playTimerTick();
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    }

    return () => {
      if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    };
  }, [isTimedMode, gameStatus, turn, isAiThinking]);

  /**
   * Selects Game Mode, Human Symbol, Timed Mode toggle, AI Difficulty, Match Format, and Board Size
   */
  const selectMode = (
    mode,
    symbol = 'X',
    timedMode = false,
    difficulty = 'hard',
    format = 'single',
    size = 3
  ) => {
    setGameMode(mode);
    setUserSymbol(symbol);
    setIsTimedMode(Boolean(timedMode));
    setAiDifficulty(difficulty);
    setMatchFormat(format);
    setBoardSize(size);
    setMoveTimeLeft(10);
    setBoard(Array(size * size).fill(null));
    setTurn('X');
    setGameStatus('in_progress');
    setWinnerInfo(null);
    setIsAiThinking(false);
    setMoveHistory([]);
    setMoveSequence([]);
    setMatchScores({ xWins: 0, oWins: 0, draws: 0 });
    setMatchWinner(null);
  };

  /**
   * Resets the board for the next game in the same mode/series (preserves matchScores)
   */
  const restartGame = () => {
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    setMoveTimeLeft(10);
    setBoard(Array(boardSize * boardSize).fill(null));
    setTurn('X');
    setGameStatus('in_progress');
    setWinnerInfo(null);
    setIsAiThinking(false);
    setMoveHistory([]);
    setMoveSequence([]);

    // If match was already completed, reset match score for a new series
    if (matchWinner) {
      setMatchScores({ xWins: 0, oWins: 0, draws: 0 });
      setMatchWinner(null);
    }
  };

  /**
   * Resets Best-of match scores and starts a new series in the same mode
   */
  const resetMatch = () => {
    setMatchScores({ xWins: 0, oWins: 0, draws: 0 });
    setMatchWinner(null);
    restartGame();
  };

  /**
   * Returns back to mode selection screen
   */
  const changeMode = () => {
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    setGameMode(null);
    setBoardSize(3);
    setMoveTimeLeft(10);
    setBoard(Array(9).fill(null));
    setTurn('X');
    setGameStatus('in_progress');
    setWinnerInfo(null);
    setIsAiThinking(false);
    setMoveHistory([]);
    setMoveSequence([]);
    setMatchScores({ xWins: 0, oWins: 0, draws: 0 });
    setMatchWinner(null);
  };

  /**
   * Resets overall session scoreboard totals & streaks ONLY for the active mode
   */
  const resetScores = () => {
    const activeMode = gameModeRef.current;
    if (activeMode && modeScores[activeMode]) {
      setModeScores((prev) => ({
        ...prev,
        [activeMode]: { xWins: 0, oWins: 0, draws: 0 },
      }));
      setModeStreaks((prev) => ({
        ...prev,
        [activeMode]: { xStreak: 0, oStreak: 0 },
      }));
      setMatchScores({ xWins: 0, oWins: 0, draws: 0 });
      setMatchWinner(null);
    }
  };

  // Expose mode-specific scores and streaks
  const activeScores = (gameMode && modeScores[gameMode]) || { xWins: 0, oWins: 0, draws: 0 };
  const activeStreaks = (gameMode && modeStreaks[gameMode]) || { xStreak: 0, oStreak: 0 };

  return {
    gameMode,
    userSymbol,
    aiSymbol,
    board,
    boardSize,
    runLength,
    turn,
    gameStatus,
    winnerInfo,
    isAiThinking,
    aiDifficulty,
    matchFormat,
    matchScores,
    matchWinner,
    winsNeeded,
    moveSequence,
    canUndo: gameMode === 'pvp' && moveHistory.length > 0,
    scores: activeScores,
    streaks: activeStreaks,
    isTimedMode,
    moveTimeLeft,
    handleCellClick,
    undoLastMove,
    selectMode,
    restartGame,
    resetMatch,
    changeMode,
    resetScores,
  };
}
