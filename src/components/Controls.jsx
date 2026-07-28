import React from 'react';
import { RotateCcw, ArrowLeft, RefreshCw, Users, Undo2 } from 'lucide-react';

export default function Controls({
  gameMode,
  gameStatus,
  onRestart,
  onChangeMode,
  onResetScores,
  onRequestRematch,
  onFindNewOpponent,
  myRematchRequested,
  canUndo,
  onUndo,
}) {
  if (gameMode === 'online') {
    const isGameOver = gameStatus === 'win' || gameStatus === 'draw' || gameStatus === 'abandoned';

    return (
      <div className="w-full max-w-md mx-auto mt-6 flex flex-col gap-3">
        {/* Post-game Online Action Options */}
        {isGameOver && gameStatus !== 'abandoned' ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onRequestRematch}
              disabled={myRematchRequested}
              className={`py-3.5 px-4 rounded-2xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-all ${
                myRematchRequested
                  ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/25 active:scale-95'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              {myRematchRequested ? 'Rematch Requested' : 'Rematch'}
            </button>

            <button
              type="button"
              onClick={onFindNewOpponent}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs md:text-sm font-bold shadow-lg shadow-cyan-600/25 flex items-center justify-center gap-2 active:scale-95"
            >
              <Users className="w-4 h-4" />
              Find New Opponent
            </button>
          </div>
        ) : null}

        {/* Change / Leave Mode Row */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onChangeMode}
            className="flex-1 py-3 px-4 rounded-2xl glass-button text-xs md:text-sm font-bold text-slate-300 hover:text-white flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400" />
            {isGameOver ? 'Change Mode' : 'Leave Game'}
          </button>

          <button
            type="button"
            onClick={onResetScores}
            className="py-3 px-3 rounded-2xl glass-button text-slate-400 hover:text-slate-200"
            title="Reset Scoreboard"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto mt-6 flex items-center justify-between gap-2 sm:gap-3">
      {/* Change Mode Button */}
      <button
        type="button"
        onClick={onChangeMode}
        className="flex-1 py-3 px-3 sm:px-4 rounded-2xl glass-button text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center gap-1.5"
        title="Go back to mode selector"
      >
        <ArrowLeft className="w-4 h-4 text-slate-400" />
        <span>Change Mode</span>
      </button>

      {/* Undo Last Move (Visible ONLY in Local 2-Player pvp mode) */}
      {gameMode === 'pvp' && (
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="py-3 px-3 sm:px-4 rounded-2xl glass-button text-xs font-bold text-amber-300 hover:text-amber-200 border border-amber-500/30 hover:border-amber-400 disabled:opacity-30 disabled:border-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 transition-all"
          title="Undo last move"
        >
          <Undo2 className="w-4 h-4 text-amber-400" />
          <span>UNDO</span>
        </button>
      )}

      {/* Restart Round Button */}
      <button
        type="button"
        onClick={onRestart}
        className="flex-1 py-3 px-3 sm:px-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/20 hover:shadow-cyan-500/35 transition-all flex items-center justify-center gap-1.5 active:scale-95"
        title="Restart current round"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Restart</span>
      </button>

      {/* Reset Scores Button */}
      <button
        type="button"
        onClick={onResetScores}
        className="py-3 px-3 rounded-2xl glass-button text-slate-400 hover:text-slate-200"
        title="Reset Scoreboard"
      >
        <RefreshCw className="w-4 h-4" />
      </button>
    </div>
  );
}
