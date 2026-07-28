import React from 'react';
import { Trophy, Download, Flame, X, RotateCcw, Users, Swords, Film } from 'lucide-react';
import { exportResultCardImage } from '../logic/canvasExporter';

export default function ResultCardModal({
  isOpen,
  onClose,
  gameStatus,
  winnerInfo,
  mySymbol,
  gameMode,
  board,
  streak = 0,
  onPlayAgain,
  myRematchRequested,
  matchFormat = 'single',
  matchScores = { xWins: 0, oWins: 0, draws: 0 },
  matchWinner = null,
  onWatchReplay,
}) {
  if (!isOpen) return null;

  const isWin = gameStatus === 'win';
  const isDraw = gameStatus === 'draw';
  const isAbandoned = gameStatus === 'abandoned';

  const boardSize = Math.round(Math.sqrt(board.length)) || 3;

  let resultTitle = 'GAME OVER';
  let winnerSymbol = winnerInfo?.winner || matchWinner || null;

  if (matchWinner) {
    if (gameMode === 'ai') {
      resultTitle = matchWinner === mySymbol ? 'MATCH VICTORY!' : 'MATCH DEFEAT!';
    } else {
      resultTitle = `PLAYER ${matchWinner} WINS MATCH!`;
    }
  } else if (isWin) {
    if (gameMode === 'online') {
      resultTitle = winnerInfo?.winner === mySymbol ? 'VICTORY!' : 'DEFEAT!';
    } else if (gameMode === 'ai') {
      resultTitle = winnerInfo?.winner === mySymbol ? 'VICTORY!' : 'DEFEAT!';
    } else {
      resultTitle = `PLAYER ${winnerInfo?.winner} WINS!`;
    }
  } else if (isDraw) {
    resultTitle = 'STALEMATE';
  } else if (isAbandoned) {
    resultTitle = 'OPPONENT LEFT';
  }

  const modeLabel =
    gameMode === 'online'
      ? 'Online Match (3x3)'
      : gameMode === 'ai'
      ? `Vs Computer (${boardSize}x${boardSize})`
      : `2-Player Local (${boardSize}x${boardSize})`;

  const handleExport = () => {
    exportResultCardImage({
      resultTitle,
      winnerSymbol,
      board,
      modeName: modeLabel,
      streak,
    });
  };

  const miniGridColsClass =
    boardSize === 5
      ? 'grid-cols-5 gap-1 text-xs font-bold'
      : boardSize === 4
      ? 'grid-cols-4 gap-1 text-sm font-extrabold'
      : 'grid-cols-3 gap-1.5 text-xl font-black';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-pop-in">
      <div className="relative w-full max-w-sm rounded-3xl glass-panel p-6 border border-slate-700/80 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-center">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full glass-button text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="flex justify-center mb-3">
          {isWin || matchWinner ? (
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/40 glow-gold animate-bounce">
              <Trophy className="w-8 h-8" />
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-slate-800 text-slate-400 border border-slate-700">
              <RotateCcw className="w-8 h-8" />
            </div>
          )}
        </div>

        {/* Result Banner */}
        <h2 className="font-display font-extrabold text-3xl tracking-wider mb-1 text-slate-100">
          <span
            className={
              isWin || matchWinner
                ? winnerSymbol === 'X'
                  ? 'text-cyan-400 text-glow-cyan'
                  : 'text-rose-400 text-glow-coral'
                : 'text-amber-400'
            }
          >
            {resultTitle}
          </span>
        </h2>
        <p className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-3">
          {modeLabel}
        </p>

        {/* Running Match Series Banner in Modal */}
        {matchFormat !== 'single' && (
          <div className="mb-4 py-1.5 px-3 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-between text-xs font-mono text-purple-200">
            <span className="flex items-center gap-1">
              <Swords className="w-3.5 h-3.5 text-purple-400" />
              {matchFormat === 'bo3' ? 'Best of 3' : 'Best of 5'}
            </span>
            <span className="font-bold">
              X: {matchScores.xWins} - O: {matchScores.oWins}
            </span>
          </div>
        )}

        {/* Dynamic Mini Rendered Board */}
        <div className={`w-44 h-44 mx-auto mb-4 p-2 rounded-2xl bg-slate-900/90 border border-slate-800 grid ${miniGridColsClass} shadow-inner`}>
          {board.map((cellVal, idx) => (
            <div
              key={idx}
              className={`rounded-xl flex items-center justify-center border ${
                cellVal === 'X'
                  ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-400'
                  : cellVal === 'O'
                  ? 'bg-rose-950/40 border-rose-500/30 text-rose-400'
                  : 'bg-slate-950/30 border-slate-800/40'
              }`}
            >
              {cellVal}
            </div>
          ))}
        </div>

        {/* Streak Counter */}
        {streak > 0 && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-400 font-mono font-bold text-xs mb-4">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>WIN STREAK: {streak}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 mt-2">
          {onWatchReplay && (
            <button
              type="button"
              onClick={onWatchReplay}
              className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs md:text-sm flex items-center justify-center gap-2 active:scale-95"
            >
              <Film className="w-4 h-4 text-[#00E5FF]" />
              Watch Move Replay
            </button>
          )}

          <button
            type="button"
            onClick={handleExport}
            className="w-full py-3 px-4 rounded-2xl glass-button font-bold text-xs md:text-sm text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 hover:border-cyan-400 flex items-center justify-center gap-2 active:scale-95"
          >
            <Download className="w-4 h-4" />
            Save Result Card (.png)
          </button>

          {onPlayAgain && (
            <button
              type="button"
              onClick={onPlayAgain}
              disabled={myRematchRequested}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-extrabold text-xs md:text-sm shadow-lg flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {gameMode === 'online' ? (
                <>
                  <Users className="w-4 h-4" />
                  {myRematchRequested ? 'Rematch Requested' : 'Play Again / Rematch'}
                </>
              ) : matchWinner ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  Start New Match Series
                </>
              ) : matchFormat !== 'single' ? (
                <>
                  <Swords className="w-4 h-4" />
                  Next Game in Series
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" />
                  Play Next Round
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
