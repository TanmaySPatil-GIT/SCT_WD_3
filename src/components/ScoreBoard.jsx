import React from 'react';
import { Scale, Flame, Swords, Trophy } from 'lucide-react';

export default function ScoreBoard({
  scores,
  gameMode,
  userSymbol,
  mySymbol,
  playerXName,
  playerOName,
  turn,
  gameStatus,
  xStreak = 0,
  oStreak = 0,
  isTimedMode = false,
  moveTimeLeft = 10,
  matchFormat = 'single',
  matchScores = { xWins: 0, oWins: 0, draws: 0 },
  winsNeeded = 1,
  matchWinner = null,
}) {
  const getPlayerLabel = (symbol) => {
    if (gameMode === 'ai') {
      return symbol === userSymbol ? 'YOU' : 'COMPUTER';
    }
    if (gameMode === 'online') {
      if (symbol === mySymbol) return 'YOU';
      const oppName = symbol === 'X' ? playerXName : playerOName;
      return oppName ? oppName.toUpperCase() : 'OPPONENT';
    }
    return symbol === 'X' ? 'PLAYER 1' : 'PLAYER 2';
  };

  const getStreakIcon = (streakCount) => {
    if (streakCount < 1) return null;
    if (streakCount >= 5) {
      return (
        <span className="inline-flex items-center gap-0.5 text-amber-300 animate-bounce text-xs font-mono font-bold glow-gold" title={`${streakCount} Win Streak!`}>
          <Flame className="w-4 h-4 fill-amber-400 text-amber-400 drop-shadow-[0_0_10px_rgba(255,184,77,0.8)]" />
          <span>{streakCount}</span>
        </span>
      );
    }
    if (streakCount >= 3) {
      return (
        <span className="inline-flex items-center gap-0.5 text-amber-400 animate-pulse text-xs font-mono font-bold" title={`${streakCount} Win Streak!`}>
          <Flame className="w-3.5 h-3.5 fill-amber-400" />
          <span>{streakCount}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 text-slate-400 text-xs font-mono" title={`${streakCount} Win Streak`}>
        <Flame className="w-3 h-3 text-amber-400/70" />
        <span>{streakCount}</span>
      </span>
    );
  };

  const timerPercentage = Math.max(0, Math.min(100, (moveTimeLeft / 10) * 100));

  return (
    <div className="w-full max-w-md mx-auto mb-6 flex flex-col gap-2.5">
      {/* Running Best-of Series Banner (if Best of 3 or 5 format active) */}
      {matchFormat !== 'single' && (
        <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/40 flex items-center justify-between font-mono text-xs shadow-lg">
          <div className="flex items-center gap-2 text-purple-300 font-bold">
            <Swords className="w-4 h-4 text-purple-400" />
            <span className="uppercase tracking-wider">
              {matchFormat === 'bo3' ? 'BEST OF 3' : 'BEST OF 5'}
            </span>
          </div>

          <div className="flex items-center gap-3 font-extrabold text-sm">
            <span className="text-[#00E5FF]">X: {matchScores.xWins}</span>
            <span className="text-slate-500 font-normal">-</span>
            <span className="text-[#FF5D5D]">O: {matchScores.oWins}</span>
          </div>

          <div className="text-[11px] text-slate-400 font-medium">
            {matchWinner ? (
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" /> MATCH WON
              </span>
            ) : (
              <span>FIRST TO {winsNeeded}</span>
            )}
          </div>
        </div>
      )}

      {/* 3 Player Score Cards */}
      <div className="grid grid-cols-3 gap-3">
        {/* X Score Card */}
        <div
          className={`relative p-3 rounded-2xl glass-panel text-center transition-all duration-300 border overflow-hidden ${
            turn === 'X' && gameStatus === 'in_progress'
              ? 'border-[#00E5FF] bg-cyan-950/30 glow-cyan'
              : 'border-slate-800/80'
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-[#00E5FF] font-display font-bold text-xs uppercase mb-0.5">
            <span className="font-black text-base">X</span>
            <span className="truncate">({getPlayerLabel('X')})</span>
            {getStreakIcon(xStreak)}
          </div>
          <div className="text-2xl md:text-3xl font-mono font-extrabold text-slate-100">
            {scores.xWins}
          </div>

          {/* Slim Countdown Progress Bar for Timed Mode */}
          {isTimedMode && turn === 'X' && gameStatus === 'in_progress' && (
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  moveTimeLeft <= 3 ? 'bg-rose-500 animate-pulse' : 'bg-[#00E5FF]'
                }`}
                style={{ width: `${timerPercentage}%` }}
              />
            </div>
          )}
        </div>

        {/* Draws Score Card */}
        <div className="p-3 rounded-2xl glass-panel text-center border border-slate-800/80">
          <div className="flex items-center justify-center gap-1 text-slate-400 font-display font-bold text-xs uppercase mb-0.5">
            <Scale className="w-3.5 h-3.5" />
            <span>DRAWS</span>
          </div>
          <div className="text-2xl md:text-3xl font-mono font-extrabold text-slate-100">
            {scores.draws}
          </div>
        </div>

        {/* O Score Card */}
        <div
          className={`relative p-3 rounded-2xl glass-panel text-center transition-all duration-300 border overflow-hidden ${
            turn === 'O' && gameStatus === 'in_progress'
              ? 'border-[#FF5D5D] bg-rose-950/30 glow-coral'
              : 'border-slate-800/80'
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-[#FF5D5D] font-display font-bold text-xs uppercase mb-0.5">
            <span className="font-black text-base">O</span>
            <span className="truncate">({getPlayerLabel('O')})</span>
            {getStreakIcon(oStreak)}
          </div>
          <div className="text-2xl md:text-3xl font-mono font-extrabold text-slate-100">
            {scores.oWins}
          </div>

          {/* Slim Countdown Progress Bar for Timed Mode */}
          {isTimedMode && turn === 'O' && gameStatus === 'in_progress' && (
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  moveTimeLeft <= 3 ? 'bg-rose-500 animate-pulse' : 'bg-[#FF5D5D]'
                }`}
                style={{ width: `${timerPercentage}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
