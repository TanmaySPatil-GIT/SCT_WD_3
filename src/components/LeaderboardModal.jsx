import React, { useState, useEffect } from 'react';
import {
  Trophy,
  X,
  RefreshCw,
  Loader2,
  Flame,
  AlertTriangle,
  Shield,
  Swords,
  Bot,
  Zap,
  User,
} from 'lucide-react';
import { fetchGlobalLeaderboard, getAvatarPreset } from '../logic/profileManager';

export default function LeaderboardModal({ isOpen, onClose, currentUser }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const loadLeaderboard = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await fetchGlobalLeaderboard();
      setLeaderboard(data);
    } catch (err) {
      console.error("Leaderboard fetch error:", err);
      setFetchError("Failed to fetch global leaderboard. Check network or connection.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadLeaderboard();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getPresetIcon = (id) => {
    switch (id) {
      case 'cyber_cyan':
        return <Shield className="w-4 h-4 text-[#00E5FF]" />;
      case 'coral_swords':
        return <Swords className="w-4 h-4 text-[#FF5D5D]" />;
      case 'gold_crown':
        return <Trophy className="w-4 h-4 text-[#FFB84D]" />;
      case 'purple_bot':
        return <Bot className="w-4 h-4 text-purple-400" />;
      case 'emerald_flame':
        return <Flame className="w-4 h-4 text-emerald-400" />;
      case 'amber_bolt':
        return <Zap className="w-4 h-4 text-yellow-400" />;
      default:
        return <User className="w-4 h-4 text-[#00E5FF]" />;
    }
  };

  const isUserInTop = leaderboard.some((item) => item.uid === currentUser?.uid);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-pop-in">
      <div className="relative w-full max-w-lg rounded-3xl glass-panel p-6 sm:p-8 border border-slate-700/80 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-slate-100 max-h-[85vh] flex flex-col">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full glass-button text-slate-400 hover:text-white z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header & Refresh Button */}
        <div className="flex items-center justify-between mb-4 pr-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/40 glow-gold">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-2xl tracking-wider text-slate-100">
                GLOBAL LEADERBOARD
              </h2>
              <p className="text-[11px] font-mono text-slate-400">
                Ranked by All-Time Best Win Streak
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadLeaderboard}
            disabled={isLoading}
            className="p-2.5 rounded-2xl glass-button text-slate-300 hover:text-white disabled:opacity-50"
            title="Refresh Leaderboard"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Fetch Error Card */}
        {fetchError && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-3 text-xs animate-shake">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-mono font-bold text-rose-200">CONNECTION ISSUE</p>
              <p className="mt-0.5 text-slate-300">{fetchError}</p>
            </div>
          </div>
        )}

        {/* Leaderboard Table / Content List */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 my-2">
          {isLoading ? (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-[#00E5FF] animate-spin" />
              <span className="font-mono text-xs text-slate-400">FETCHING TOP PLAYERS...</span>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-mono text-xs">
              No ranked player profiles found yet. Be the first to win and set a streak!
            </div>
          ) : (
            leaderboard.map((item) => {
              const isCurrent = currentUser && item.uid === currentUser.uid;
              const preset = getAvatarPreset(item.avatarId);

              let rankBadgeClass = 'bg-slate-800 text-slate-400 border-slate-700';
              let rankText = `#${item.rank}`;

              if (item.rank === 1) {
                rankBadgeClass = 'bg-amber-500/20 text-amber-300 border-amber-400/50 glow-gold';
                rankText = '🥇 #1';
              } else if (item.rank === 2) {
                rankBadgeClass = 'bg-slate-300/20 text-slate-200 border-slate-300/50';
                rankText = '🥈 #2';
              } else if (item.rank === 3) {
                rankBadgeClass = 'bg-amber-700/20 text-amber-500 border-amber-600/50';
                rankText = '🥉 #3';
              }

              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl flex items-center justify-between border transition-all ${
                    isCurrent
                      ? 'bg-cyan-950/60 border-[#00E5FF] glow-cyan'
                      : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  {/* Rank & User Details */}
                  <div className="flex items-center gap-3">
                    <div
                      className={`px-2.5 py-1 rounded-xl font-mono font-black text-xs border ${rankBadgeClass}`}
                    >
                      {rankText}
                    </div>

                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border ${preset.bgClass}`}
                    >
                      {getPresetIcon(item.avatarId)}
                    </div>

                    <div>
                      <div className="font-display font-bold text-sm text-slate-100 flex items-center gap-1.5">
                        <span className="truncate max-w-[130px] sm:max-w-[180px]">
                          {item.displayName}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-mono text-[#00E5FF] bg-cyan-500/20 px-1.5 py-0.5 rounded-full border border-cyan-500/30">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {item.totalWins} Wins ({item.totalGames} Games)
                      </div>
                    </div>
                  </div>

                  {/* Best Streak Badge */}
                  <div className="flex items-center gap-1 text-amber-400 font-mono font-black text-sm px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-400/30">
                    <Flame className="w-4 h-4 text-amber-400 fill-amber-400/40" />
                    <span>{item.bestStreak}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Current User Rank Footer (if logged in & outside top 20) */}
        {currentUser && !currentUser.isAnonymous && !isUserInTop && !isLoading && (
          <div className="mt-3 pt-3 border-t border-slate-800 text-xs font-mono text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 text-slate-300">
              <User className="w-4 h-4 text-[#00E5FF]" /> Your Rank: Outside Top 20
            </span>
            <span className="text-amber-400 font-bold">Keep winning to climb!</span>
          </div>
        )}
      </div>
    </div>
  );
}
