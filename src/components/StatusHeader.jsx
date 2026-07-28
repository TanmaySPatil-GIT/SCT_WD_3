import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Loader2, WifiOff, Award } from 'lucide-react';
import { playWinSound, playDrawSound } from '../logic/soundManager';

export default function StatusHeader({
  turn,
  gameStatus,
  winnerInfo,
  isAiThinking,
  gameMode,
  userSymbol,
  mySymbol,
  isMyTurn,
  opponentDisconnected,
  myRematchRequested,
  aiDifficulty,
  matchWinner,
}) {
  useEffect(() => {
    if (gameStatus === 'win' || matchWinner) {
      playWinSound();
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors:
          (matchWinner || winnerInfo?.winner) === 'X'
            ? ['#00E5FF', '#38bdf8', '#ffffff']
            : ['#FF5D5D', '#fb7185', '#ffffff'],
      });
    } else if (gameStatus === 'draw') {
      playDrawSound();
    }
  }, [gameStatus, winnerInfo, matchWinner]);

  // Punchy status copy voice
  const getStatusDisplay = () => {
    if (matchWinner) {
      let matchWinnerTitle = `PLAYER ${matchWinner} WINS THE MATCH!`;
      if (gameMode === 'ai') {
        matchWinnerTitle = matchWinner === userSymbol ? 'YOU WON THE MATCH!' : 'COMPUTER WON THE MATCH!';
      }
      return (
        <div className="flex items-center justify-center gap-3 font-display font-extrabold text-2xl md:text-3xl tracking-wider animate-pop-in">
          <Trophy className="w-8 h-8 text-[#FFB84D] animate-bounce" />
          <span
            className={
              matchWinner === 'X'
                ? 'text-[#00E5FF] text-glow-cyan'
                : 'text-[#FF5D5D] text-glow-coral'
            }
          >
            {matchWinnerTitle}
          </span>
        </div>
      );
    }

    if (opponentDisconnected || gameStatus === 'abandoned') {
      return (
        <div className="flex items-center justify-center gap-2 text-[#FF5D5D] font-display font-extrabold text-xl animate-pop-in">
          <WifiOff className="w-6 h-6 animate-pulse" />
          <span>OPPONENT DISCONNECTED</span>
        </div>
      );
    }

    if (gameStatus === 'win') {
      let winnerName = `${winnerInfo?.winner} CLAIMS VICTORY!`;
      if (gameMode === 'ai') {
        winnerName =
          winnerInfo?.winner === userSymbol ? 'YOU WIN!' : 'COMPUTER WINS!';
      } else if (gameMode === 'online') {
        winnerName =
          winnerInfo?.winner === mySymbol ? 'YOU WIN!' : 'OPPONENT WINS!';
      }

      return (
        <div className="flex items-center justify-center gap-3 font-display font-extrabold text-2xl md:text-3xl tracking-wider animate-pop-in">
          <Trophy className="w-8 h-8 text-[#FFB84D] animate-bounce" />
          <span
            className={
              winnerInfo?.winner === 'X'
                ? 'text-[#00E5FF] text-glow-cyan'
                : 'text-[#FF5D5D] text-glow-coral'
            }
          >
            {winnerName}
          </span>
        </div>
      );
    }

    if (gameStatus === 'draw') {
      return (
        <div className="font-display font-black text-2xl md:text-3xl text-slate-300 tracking-wider animate-pop-in">
          STALEMATE
        </div>
      );
    }

    if (isAiThinking) {
      return (
        <div className="flex items-center justify-center gap-3 font-display font-bold text-lg text-purple-300">
          <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
          <span>COMPUTER IS CALCULATING...</span>
        </div>
      );
    }

    // Turn indicator punchy copy
    let turnText = `${turn}'S TURN`;
    if (gameMode === 'ai') {
      turnText = turn === userSymbol ? 'YOUR TURN' : "COMPUTER'S TURN";
    } else if (gameMode === 'online') {
      turnText = isMyTurn ? 'YOUR TURN' : "OPPONENT'S TURN";
    }

    return (
      <div className="flex items-center justify-center gap-3">
        <span className="text-slate-400 font-display font-bold text-base md:text-lg uppercase">
          TURN:
        </span>
        <span
          className={`font-display font-extrabold text-2xl px-3.5 py-1 rounded-xl border tracking-wide ${
            turn === 'X'
              ? 'bg-cyan-500/10 border-cyan-500/30 text-[#00E5FF] text-glow-cyan'
              : 'bg-rose-500/10 border-rose-500/30 text-[#FF5D5D] text-glow-coral'
          }`}
        >
          {turnText}
        </span>
      </div>
    );
  };

  return (
    <div
      className="w-full max-w-md mx-auto mb-5 py-4 px-6 rounded-2xl glass-panel text-center"
      aria-live="polite"
      aria-atomic="true"
    >
      {getStatusDisplay()}
      {gameMode === 'ai' && aiDifficulty && (
        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-[11px] font-mono font-bold text-purple-300 uppercase">
          <Award className="w-3 h-3 text-purple-400" />
          <span>DIFFICULTY: {aiDifficulty}</span>
        </div>
      )}
      {gameMode === 'online' && myRematchRequested && gameStatus !== 'in_progress' && (
        <p className="text-xs font-mono text-amber-300/90 mt-2 animate-pulse">
          Rematch requested... Waiting for opponent.
        </p>
      )}
    </div>
  );
}
