import React, { useEffect, useState } from 'react';
import { Loader2, Globe, ArrowLeft, RefreshCw, WifiOff } from 'lucide-react';

export default function SearchingMatch({ onCancel, error, onRetry }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (error) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [error]);

  const formatElapsed = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (error) {
    return (
      <div className="w-full max-w-lg mx-auto p-6 md:p-8 rounded-3xl glass-panel text-center animate-pop-in border border-rose-500/30">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-[#FF5D5D]">
          <WifiOff className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-100 mb-2">CONNECTION ISSUE</h2>
        <p className="text-sm text-slate-300 mb-6 px-4">{error}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="py-3 px-5 rounded-2xl glass-button text-slate-300 hover:text-white text-sm font-bold flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Modes
          </button>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="py-3 px-5 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold shadow-lg shadow-cyan-600/20 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto p-8 md:p-10 rounded-3xl glass-panel text-center animate-pop-in flex flex-col items-center justify-center relative overflow-hidden border border-slate-800">
      {/* Background Gold Pulse Effect */}
      <div className="absolute w-64 h-64 bg-amber-500/10 rounded-full blur-3xl animate-pulse pointer-events-none" />

      {/* Radar Animation Ring with Gold Accent */}
      <div className="relative mb-6 flex items-center justify-center">
        <div className="absolute w-28 h-28 rounded-full border-2 border-[#FFB84D]/30 animate-ping" />
        <div className="absolute w-20 h-20 rounded-full border border-cyan-400/40 animate-pulse" />
        <div className="w-20 h-20 rounded-2xl bg-[#0B0E14]/90 border border-[#FFB84D]/50 flex items-center justify-center shadow-[0_0_30px_rgba(255,184,77,0.3)]">
          <Globe className="w-10 h-10 text-[#FFB84D] animate-spin-slow" />
        </div>
      </div>

      {/* Searching Status Text & Elapsed Counter */}
      <h2 className="font-display font-black text-2xl md:text-3xl text-slate-100 mb-1 tracking-wider flex items-center justify-center gap-2">
        SEARCHING FOR OPPONENT
        <Loader2 className="w-5 h-5 text-[#FFB84D] animate-spin" />
      </h2>
      
      {/* Live Elapsed Counter */}
      <div className="font-mono font-bold text-amber-400 text-lg mb-2">
        Searching... {formatElapsed(elapsedSeconds)}
      </div>

      <p className="text-slate-400 text-xs max-w-xs mb-8">
        Waiting for a random player in the matchmaking queue...
      </p>

      {/* Cancel Search Button */}
      <button
        type="button"
        onClick={onCancel}
        className="py-3.5 px-6 rounded-2xl glass-button text-slate-300 hover:text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
      >
        <ArrowLeft className="w-4 h-4" />
        Cancel Search
      </button>
    </div>
  );
}
