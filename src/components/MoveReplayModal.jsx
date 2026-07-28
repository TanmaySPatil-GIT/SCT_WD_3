import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Film,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import Cell from './Cell';

export default function MoveReplayModal({
  isOpen,
  onClose,
  moveSequence = [],
  boardSize = 3,
  markTheme = 'classic',
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const timerRef = useRef(null);

  const totalSteps = moveSequence.length;

  // Reset to beginning on modal open
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      setIsPlaying(true);
    }
  }, [isOpen]);

  // Auto-advance moves every 750ms when playing
  useEffect(() => {
    if (isOpen && isPlaying) {
      if (currentStep >= totalSteps) {
        setIsPlaying(false);
        return;
      }

      timerRef.current = setTimeout(() => {
        setCurrentStep((prev) => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 750);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isOpen, isPlaying, currentStep, totalSteps]);

  if (!isOpen) return null;

  // Reconstruct board state up to currentStep
  const reconstructedBoard = Array(boardSize * boardSize).fill(null);
  for (let i = 0; i < currentStep; i++) {
    const move = moveSequence[i];
    if (move && move.cellIndex !== undefined) {
      reconstructedBoard[move.cellIndex] = move.player;
    }
  }

  const lastMove = currentStep > 0 ? moveSequence[currentStep - 1] : null;

  const handleTogglePlay = () => {
    if (currentStep >= totalSteps) {
      setCurrentStep(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setIsPlaying(true);
  };

  // Grid columns class based on boardSize
  const gridColsClass =
    boardSize === 5
      ? 'grid-cols-5 gap-1.5'
      : boardSize === 4
      ? 'grid-cols-4 gap-2'
      : 'grid-cols-3 gap-3';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-pop-in">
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
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30 glow-cyan">
            <Film className="w-7 h-7" />
          </div>
        </div>

        <h2 className="font-display font-extrabold text-2xl tracking-wider text-slate-100 mb-1">
          MATCH REPLAY
        </h2>
        <p className="text-xs font-mono text-slate-400 mb-4 uppercase tracking-widest">
          {lastMove ? `STEP ${currentStep} OF ${totalSteps}: PLAYER ${lastMove.player} MOVED` : 'INITIAL BOARD STATE'}
        </p>

        {/* Reconstruct Grid Board */}
        <div className="w-full aspect-square max-w-[280px] mx-auto mb-5 p-3 rounded-3xl glass-panel flex items-center justify-center border border-slate-800">
          <div className={`grid ${gridColsClass} w-full h-full`}>
            {reconstructedBoard.map((val, idx) => (
              <Cell
                key={idx}
                value={val}
                onClick={() => {}}
                isWinningCell={lastMove?.cellIndex === idx}
                isDisabled={true}
                currentTurn="X"
                boardSize={boardSize}
                markTheme={markTheme}
              />
            ))}
          </div>
        </div>

        {/* Scrubber Range Slider */}
        <div className="mb-4 px-2">
          <input
            type="range"
            min={0}
            max={totalSteps}
            value={currentStep}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentStep(parseInt(e.target.value, 10));
            }}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#00E5FF]"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
            <span>START</span>
            <span>STEP {currentStep} / {totalSteps}</span>
            <span>END</span>
          </div>
        </div>

        {/* Playback Action Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStep((prev) => Math.max(0, prev - 1));
            }}
            disabled={currentStep === 0}
            className="p-3 rounded-2xl glass-button text-slate-300 hover:text-white disabled:opacity-40"
            title="Previous Move"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="py-3 px-6 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-600 text-slate-950 font-display font-bold text-base flex items-center gap-2 shadow-lg shadow-cyan-500/20 active:scale-95"
          >
            {isPlaying ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>{currentStep >= totalSteps ? 'REPLAY AGAIN' : 'PLAY'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStep((prev) => Math.min(totalSteps, prev + 1));
            }}
            disabled={currentStep >= totalSteps}
            className="p-3 rounded-2xl glass-button text-slate-300 hover:text-white disabled:opacity-40"
            title="Next Move"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="p-3 rounded-2xl glass-button text-slate-400 hover:text-amber-400"
            title="Restart Replay"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
