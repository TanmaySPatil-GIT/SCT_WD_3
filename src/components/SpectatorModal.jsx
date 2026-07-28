import React, { useState, useEffect } from 'react';
import { Eye, X, Globe, EyeOff, AlertTriangle, Loader2 } from 'lucide-react';
import { spectateOnlineGame } from '../logic/onlineManager';
import GameBoard from './GameBoard';

export default function SpectatorModal({
  isOpen,
  onClose,
  gameId,
  isFriendRoom = false,
  markTheme = 'classic',
}) {
  const [gameRoom, setGameRoom] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && gameId) {
      setError(null);
      const unsub = spectateOnlineGame(
        gameId,
        (updatedRoom) => {
          setGameRoom(updatedRoom);
        },
        (err) => {
          console.error("Spectator error:", err);
          setError("Room not found or disconnected.");
        },
        isFriendRoom
      );

      return () => unsub();
    }
  }, [isOpen, gameId, isFriendRoom]);

  if (!isOpen) return null;

  const turnSymbol = gameRoom
    ? gameRoom.turn === gameRoom.playerX
      ? 'X'
      : 'O'
    : 'X';

  const spectatorCount = Math.max(1, gameRoom?.spectatorCount || 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-pop-in">
      <div className="relative w-full max-w-lg rounded-3xl glass-panel p-6 sm:p-8 border border-purple-500/40 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-slate-100 text-center flex flex-col items-center">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full glass-button text-slate-400 hover:text-white z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Spectator Header Badge */}
        <div className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 font-mono text-xs font-bold animate-pulse">
          <Eye className="w-4 h-4 text-purple-400" />
          <span>SPECTATING MATCH (READ ONLY)</span>
        </div>

        {error ? (
          <div className="py-12 px-4 text-center">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h3 className="font-display font-bold text-xl text-rose-300 mb-1">
              SPECTATOR ERROR
            </h3>
            <p className="text-xs font-mono text-slate-400 mb-4">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-6 rounded-2xl bg-slate-800 text-slate-200 text-xs font-mono font-bold"
            >
              CLOSE
            </button>
          </div>
        ) : !gameRoom ? (
          <div className="py-16 text-center flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
            <span className="font-mono text-xs text-slate-400">CONNECTING TO LIVE ROOM...</span>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            {/* Live Viewer Count & Players Info */}
            <div className="w-full flex items-center justify-between mb-4 px-2 font-mono text-xs">
              <div className="flex items-center gap-2 text-slate-300 font-bold">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>{gameRoom.playerXName || 'Player X'} vs {gameRoom.playerOName || 'Player O'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-purple-300 font-bold bg-purple-950/40 px-2.5 py-1 rounded-xl border border-purple-500/30">
                <Eye className="w-3.5 h-3.5 text-purple-400" />
                <span>{spectatorCount} Watching</span>
              </div>
            </div>

            {/* Turn Status Banner */}
            <div className="mb-4 text-xs font-mono text-slate-400">
              STATUS:{' '}
              <span className="font-bold text-slate-200 uppercase">
                {gameRoom.status === 'in_progress'
                  ? `TURN: PLAYER ${turnSymbol}`
                  : `GAME OVER: ${gameRoom.winnerInfo?.winner ? `PLAYER ${gameRoom.winnerInfo.winner} WON` : 'STALEMATE'}`}
              </span>
            </div>

            {/* Read-only Game Board */}
            <GameBoard
              board={gameRoom.board}
              onCellClick={() => {}}
              winnerInfo={gameRoom.winnerInfo}
              gameStatus={gameRoom.status}
              isAiThinking={false}
              turn={turnSymbol}
              boardSize={3}
              markTheme={markTheme}
            />

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono font-bold text-xs flex items-center justify-center gap-2"
            >
              <EyeOff className="w-4 h-4" />
              LEAVE SPECTATOR VIEW
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
