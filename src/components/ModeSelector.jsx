import React, { useState } from 'react';
import {
  Users,
  Bot,
  Globe,
  Sparkles,
  Play,
  Timer,
  Zap,
  ShieldAlert,
  Award,
  Swords,
  Grid,
  Trophy,
  Calendar,
} from 'lucide-react';

export default function ModeSelector({
  onSelectMode,
  onOpenLeaderboard,
  onOpenDailyChallenge,
  onOpenPlayOnlineOptions,
}) {
  const [selectedMode, setSelectedMode] = useState('pvp'); // 'pvp' | 'ai' | 'online'
  const [userSymbol, setUserSymbol] = useState('X'); // 'X' | 'O'
  const [isTimedMode, setIsTimedMode] = useState(false); // Timed mode toggle (off by default)
  const [aiDifficulty, setAiDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const [matchFormat, setMatchFormat] = useState('single'); // 'single' | 'bo3' | 'bo5'
  const [boardSize, setBoardSize] = useState(3); // 3 (3x3) | 4 (4x4) | 5 (5x5)

  const handleStartGame = () => {
    if (selectedMode === 'online') {
      if (onOpenPlayOnlineOptions) {
        onOpenPlayOnlineOptions(isTimedMode);
      } else {
        onSelectMode('online', userSymbol, isTimedMode);
      }
    } else {
      onSelectMode(
        selectedMode,
        userSymbol,
        isTimedMode,
        aiDifficulty,
        matchFormat,
        boardSize
      );
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-6 md:p-8 rounded-3xl glass-panel text-center animate-pop-in border border-slate-800">
      {/* Title Header & Leaderboard CTA */}
      <div className="flex justify-between items-center mb-2">
        <div className="w-8" />
        <div className="flex justify-center items-center gap-3">
          <Sparkles className="w-8 h-8 text-[#FFB84D] animate-pulse" />
          <h1 className="font-display text-4xl md:text-5xl font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-[#00E5FF] via-purple-400 to-[#FF5D5D]">
            DUEL ARENA
          </h1>
        </div>

        {/* Global Leaderboard Button */}
        {onOpenLeaderboard && (
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="p-2 rounded-2xl glass-button text-amber-300 hover:text-amber-200 border border-amber-500/30 hover:border-amber-400 flex items-center justify-center glow-gold"
            title="Global Leaderboard"
          >
            <Trophy className="w-5 h-5 text-[#FFB84D]" />
          </button>
        )}
      </div>

      <p className="text-slate-400 text-sm md:text-base font-body mb-6">
        Claim your grid. Outsmart your rival.
      </p>

      {/* Top Banner Row: Leaderboard & Daily Challenge */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
        {onOpenLeaderboard && (
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="py-2.5 px-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/30 text-amber-300 font-mono text-xs font-bold flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#FFB84D]" />
              <span>GLOBAL LEADERBOARD</span>
            </span>
            <span className="text-[11px] underline underline-offset-2 text-slate-300">
              RANKS &rarr;
            </span>
          </button>
        )}

        {onOpenDailyChallenge && (
          <button
            type="button"
            onClick={onOpenDailyChallenge}
            className="py-2.5 px-4 rounded-2xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-mono text-xs font-bold flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#00E5FF]" />
              <span>DAILY CHALLENGE</span>
            </span>
            <span className="text-[11px] underline underline-offset-2 text-slate-300">
              PLAY &rarr;
            </span>
          </button>
        )}
      </div>

      {/* Mode Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-6">
        {/* Local 2-Player Option */}
        <button
          type="button"
          onClick={() => setSelectedMode('pvp')}
          className={`relative p-4 rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all duration-300 border focus-visible:ring-2 focus-visible:ring-[#FFB84D] ${
            selectedMode === 'pvp'
              ? 'bg-[#12161F]/90 border-[#00E5FF] glow-cyan scale-[1.02]'
              : 'bg-[#12161F]/40 border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
          }`}
        >
          <div
            className={`p-3 rounded-xl ${
              selectedMode === 'pvp'
                ? 'bg-cyan-500/20 text-[#00E5FF]'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Users className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-100 uppercase">vs Friend</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Local 2-Player</p>
          </div>
        </button>

        {/* Vs Computer AI Option */}
        <button
          type="button"
          onClick={() => setSelectedMode('ai')}
          className={`relative p-4 rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all duration-300 border focus-visible:ring-2 focus-visible:ring-[#FFB84D] ${
            selectedMode === 'ai'
              ? 'bg-[#12161F]/90 border-purple-400 glow-coral scale-[1.02]'
              : 'bg-[#12161F]/40 border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
          }`}
        >
          <div
            className={`p-3 rounded-xl ${
              selectedMode === 'ai'
                ? 'bg-purple-500/20 text-purple-400'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Bot className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-100 uppercase">vs Computer</h3>
            <p className="text-[11px] text-purple-300/80 font-medium mt-0.5">
              3 AI Difficulties
            </p>
          </div>
        </button>

        {/* Online Multiplayer Option */}
        <button
          type="button"
          onClick={() => setSelectedMode('online')}
          className={`relative p-4 rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all duration-300 border focus-visible:ring-2 focus-visible:ring-[#FFB84D] ${
            selectedMode === 'online'
              ? 'bg-[#12161F]/90 border-emerald-400 glow-cyan scale-[1.02]'
              : 'bg-[#12161F]/40 border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
          }`}
        >
          <div
            className={`p-3 rounded-xl ${
              selectedMode === 'online'
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Globe className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-100 uppercase">Play Online</h3>
            <p className="text-[11px] text-emerald-300/80 font-medium mt-0.5">
              Quick or Friend Room
            </p>
          </div>
        </button>
      </div>

      {/* Board Size Selector (Only for PvP and AI modes) */}
      {selectedMode !== 'online' && (
        <div className="mb-6 p-4 bg-[#0B0E14]/80 rounded-2xl border border-slate-800 animate-pop-in">
          <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300 mb-2.5 flex items-center justify-center gap-1.5 font-bold">
            <Grid className="w-4 h-4 text-emerald-400" />
            <span>Select Board Size</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {/* 3x3 Classic */}
            <button
              type="button"
              onClick={() => setBoardSize(3)}
              className={`py-2 px-2 rounded-xl border text-center transition-all ${
                boardSize === 3
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-display text-sm font-extrabold uppercase">3x3 Classic</div>
              <div className="text-[10px] text-slate-400 font-mono">3 in a row</div>
            </button>

            {/* 4x4 Grid */}
            <button
              type="button"
              onClick={() => setBoardSize(4)}
              className={`py-2 px-2 rounded-xl border text-center transition-all ${
                boardSize === 4
                  ? 'bg-cyan-500/20 border-[#00E5FF] text-[#00E5FF] font-bold shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-display text-sm font-extrabold uppercase">4x4 Grid</div>
              <div className="text-[10px] text-slate-400 font-mono">4 in a row</div>
            </button>

            {/* 5x5 Grid */}
            <button
              type="button"
              onClick={() => setBoardSize(5)}
              className={`py-2 px-2 rounded-xl border text-center transition-all ${
                boardSize === 5
                  ? 'bg-purple-500/20 border-purple-400 text-purple-300 font-bold shadow-[0_0_12px_rgba(192,132,252,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-display text-sm font-extrabold uppercase">5x5 Grid</div>
              <div className="text-[10px] text-slate-400 font-mono">4 in a row</div>
            </button>
          </div>
          {boardSize > 3 && selectedMode === 'ai' && (
            <p className="text-[11px] font-mono text-amber-300/90 mt-2">
              Note: AI difficulty uses smart tactical heuristics on larger boards for fast performance.
            </p>
          )}
        </div>
      )}

      {/* AI Difficulty Selector (Only for Vs Computer mode) */}
      {selectedMode === 'ai' && (
        <div className="mb-6 p-4 bg-[#0B0E14]/80 rounded-2xl border border-slate-800 animate-pop-in">
          <label className="block text-xs font-mono uppercase tracking-wider text-purple-300 mb-2.5 flex items-center justify-center gap-1.5 font-bold">
            <Bot className="w-4 h-4 text-purple-400" />
            <span>Select AI Difficulty</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {/* Easy AI */}
            <button
              type="button"
              onClick={() => setAiDifficulty('easy')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                aiDifficulty === 'easy'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="w-4 h-4 mx-auto mb-1 text-emerald-400" />
              <div className="font-display text-sm font-extrabold uppercase">Easy</div>
              <div className="text-[10px] text-slate-400 font-mono">Casual</div>
            </button>

            {/* Medium AI */}
            <button
              type="button"
              onClick={() => setAiDifficulty('medium')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                aiDifficulty === 'medium'
                  ? 'bg-amber-500/20 border-[#FFB84D] text-[#FFB84D] font-bold shadow-[0_0_12px_rgba(255,184,77,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-4 h-4 mx-auto mb-1 text-[#FFB84D]" />
              <div className="font-display text-sm font-extrabold uppercase">Medium</div>
              <div className="text-[10px] text-slate-400 font-mono">Tactical</div>
            </button>

            {/* Hard AI */}
            <button
              type="button"
              onClick={() => setAiDifficulty('hard')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                aiDifficulty === 'hard'
                  ? 'bg-rose-500/20 border-[#FF5D5D] text-[#FF5D5D] font-bold shadow-[0_0_12px_rgba(255,93,93,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Award className="w-4 h-4 mx-auto mb-1 text-[#FF5D5D]" />
              <div className="font-display text-sm font-extrabold uppercase">Hard</div>
              <div className="text-[10px] text-slate-400 font-mono">
                {boardSize > 3 ? 'Heuristic' : 'Unbeatable'}
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Match Format Selector (Single, Best of 3, Best of 5 - for PvP and AI) */}
      {selectedMode !== 'online' && (
        <div className="mb-6 p-4 bg-[#0B0E14]/80 rounded-2xl border border-slate-800 animate-pop-in">
          <label className="block text-xs font-mono uppercase tracking-wider text-[#00E5FF] mb-2.5 flex items-center justify-center gap-1.5 font-bold">
            <Swords className="w-4 h-4 text-[#00E5FF]" />
            <span>Match Series Format</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setMatchFormat('single')}
              className={`py-2 px-2 rounded-xl border text-center transition-all ${
                matchFormat === 'single'
                  ? 'bg-cyan-500/20 border-[#00E5FF] text-[#00E5FF] font-bold shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-display text-sm font-bold uppercase">Single</div>
              <div className="text-[10px] text-slate-400 font-mono">1 Game</div>
            </button>

            <button
              type="button"
              onClick={() => setMatchFormat('bo3')}
              className={`py-2 px-2 rounded-xl border text-center transition-all ${
                matchFormat === 'bo3'
                  ? 'bg-purple-500/20 border-purple-400 text-purple-300 font-bold shadow-[0_0_12px_rgba(192,132,252,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-display text-sm font-bold uppercase">Best of 3</div>
              <div className="text-[10px] text-slate-400 font-mono">First to 2</div>
            </button>

            <button
              type="button"
              onClick={() => setMatchFormat('bo5')}
              className={`py-2 px-2 rounded-xl border text-center transition-all ${
                matchFormat === 'bo5'
                  ? 'bg-amber-500/20 border-[#FFB84D] text-[#FFB84D] font-bold shadow-[0_0_12px_rgba(255,184,77,0.3)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="font-display text-sm font-bold uppercase">Best of 5</div>
              <div className="text-[10px] text-slate-400 font-mono">First to 3</div>
            </button>
          </div>
        </div>
      )}

      {/* Symbol Picker (Only for AI Mode) */}
      {selectedMode === 'ai' && (
        <div className="mb-6 p-4 bg-[#0B0E14]/80 rounded-2xl border border-slate-800 animate-pop-in">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2.5 font-bold">
            Choose Your Symbol
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setUserSymbol('X')}
              className={`py-2.5 rounded-xl font-display font-black text-xl transition-all border ${
                userSymbol === 'X'
                  ? 'bg-cyan-500/20 border-[#00E5FF] text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]'
                  : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              X <span className="text-xs font-normal text-slate-400 ml-1">(First)</span>
            </button>
            <button
              type="button"
              onClick={() => setUserSymbol('O')}
              className={`py-2.5 rounded-xl font-display font-black text-xl transition-all border ${
                userSymbol === 'O'
                  ? 'bg-rose-500/20 border-[#FF5D5D] text-[#FF5D5D] shadow-[0_0_15px_rgba(255,93,93,0.3)]'
                  : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              O <span className="text-xs font-normal text-slate-400 ml-1">(Second)</span>
            </button>
          </div>
        </div>
      )}

      {/* Timed Mode Toggle Switch */}
      <div className="mb-8 p-4 rounded-2xl bg-[#0B0E14]/60 border border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3 text-left">
          <div className={`p-2 rounded-xl ${isTimedMode ? 'bg-amber-500/20 text-[#FFB84D]' : 'bg-slate-800 text-slate-400'}`}>
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-slate-200 uppercase tracking-wide">
              Timed Mode (10s / Turn)
            </div>
            <div className="text-[11px] text-slate-400">
              Players forfeit round if move timer runs out
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsTimedMode((prev) => !prev)}
          className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#FFB84D] ${
            isTimedMode ? 'bg-[#FFB84D]' : 'bg-slate-800'
          }`}
          aria-label="Toggle Timed Mode"
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-slate-950 transition-transform duration-200 ${
              isTimedMode ? 'translate-x-6 bg-slate-950' : 'translate-x-0 bg-slate-400'
            }`}
          />
        </button>
      </div>

      {/* Start Game CTA */}
      <button
        type="button"
        onClick={handleStartGame}
        className="w-full py-4 px-6 rounded-2xl font-display font-black text-xl tracking-widest flex items-center justify-center gap-3 bg-gradient-to-r from-[#00E5FF] via-purple-600 to-[#FF5D5D] hover:opacity-95 text-white shadow-lg shadow-cyan-500/25 transition-all duration-300 active:scale-[0.98]"
      >
        <Play className="w-6 h-6 fill-current" />
        {selectedMode === 'online' ? 'PLAY ONLINE OPTIONS' : 'START DUEL'}
      </button>
    </div>
  );
}
