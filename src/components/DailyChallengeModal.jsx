import React, { useState, useEffect } from 'react';
import {
  Calendar,
  X,
  Flame,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Shield,
  HelpCircle,
} from 'lucide-react';
import {
  getTodayPuzzle,
  isDailyCompletedToday,
  getDailyStreak,
  recordDailyCompletion,
} from '../logic/dailyChallenge';
import { triggerWinConfetti } from '../logic/confettiManager';
import { playClaimSound } from '../logic/soundManager';
import Cell from './Cell';

export default function DailyChallengeModal({ isOpen, onClose, isGuest, markTheme }) {
  const [puzzle, setPuzzle] = useState(getTodayPuzzle());
  const [currentBoard, setCurrentBoard] = useState(puzzle.board);
  const [isCompleted, setIsCompleted] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [streak, setStreak] = useState(getDailyStreak());

  useEffect(() => {
    if (isOpen) {
      const todayPuz = getTodayPuzzle();
      setPuzzle(todayPuz);
      setCurrentBoard(todayPuz.board);
      setIsCompleted(isDailyCompletedToday());
      setIsCorrect(isDailyCompletedToday() ? true : null);
      setSelectedCell(isDailyCompletedToday() ? todayPuz.winningCellIndex : null);
      setStreak(getDailyStreak());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCellClick = (index) => {
    if (isCompleted || currentBoard[index] !== null) return;

    playClaimSound(puzzle.playerSymbol);
    setSelectedCell(index);

    const newBoard = [...currentBoard];
    newBoard[index] = puzzle.playerSymbol;
    setCurrentBoard(newBoard);

    if (index === puzzle.winningCellIndex) {
      setIsCorrect(true);
      setIsCompleted(true);
      const newStreak = recordDailyCompletion();
      setStreak(newStreak);
      triggerWinConfetti(3);
    } else {
      setIsCorrect(false);
    }
  };

  const handleRetry = () => {
    setCurrentBoard(puzzle.board);
    setSelectedCell(null);
    setIsCorrect(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-pop-in">
      <div className="relative w-full max-w-md rounded-3xl glass-panel p-6 sm:p-8 border border-slate-700/80 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-slate-100 text-center">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full glass-button text-slate-400 hover:text-white z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex justify-center mb-3">
          <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/40 glow-gold">
            <Calendar className="w-7 h-7" />
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 font-mono text-[11px] text-amber-300 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>DAILY PUZZLE ({puzzle.dateString})</span>
        </div>

        <h2 className="font-display font-extrabold text-2xl tracking-wider text-slate-100 mb-1">
          {puzzle.title}
        </h2>
        <p className="text-xs text-slate-300 font-body mb-4 px-2">
          {puzzle.description}
        </p>

        {/* Guest Warning Banner */}
        {isGuest && (
          <div className="mb-4 p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[11px] font-mono flex items-center justify-center gap-2">
            <Shield className="w-4 h-4" />
            <span>Playing as Guest. Sign up to save daily streaks!</span>
          </div>
        )}

        {/* Interactive Puzzle Grid */}
        <div className="w-64 h-64 mx-auto mb-4 p-3 rounded-3xl glass-panel grid grid-cols-3 gap-2 border border-slate-800">
          {currentBoard.map((val, idx) => (
            <Cell
              key={idx}
              value={val}
              onClick={() => handleCellClick(idx)}
              isWinningCell={isCorrect && idx === puzzle.winningCellIndex}
              isDisabled={isCompleted || isCorrect === false}
              currentTurn={puzzle.playerSymbol}
              boardSize={3}
              markTheme={markTheme}
            />
          ))}
        </div>

        {/* Feedback Messages */}
        {isCorrect === true && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold animate-bounce flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>PUZZLE SOLVED! +1 DAILY STREAK</span>
          </div>
        )}

        {isCorrect === false && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              <span>Incorrect Cell!</span>
            </span>
            <button
              type="button"
              onClick={handleRetry}
              className="py-1 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[11px] flex items-center gap-1 active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              RETRY
            </button>
          </div>
        )}

        {/* Explanation & Streak Footer */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400/40" />
            <span>DAILY STREAK: {streak} DAYS</span>
          </div>
          <span className="text-slate-400">RESET AT MIDNIGHT</span>
        </div>
      </div>
    </div>
  );
}
