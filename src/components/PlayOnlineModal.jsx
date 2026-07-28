import React, { useState } from 'react';
import {
  Globe,
  Users,
  Copy,
  Check,
  X,
  Play,
  Key,
  Loader2,
  AlertTriangle,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';

export default function PlayOnlineModal({
  isOpen,
  onClose,
  onStartQuickMatch,
  onCreateFriendRoom,
  onJoinFriendRoom,
  createdRoomCode,
  isWaitingFriend,
}) {
  const [subView, setSubView] = useState('menu'); // 'menu' | 'create' | 'join'
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [joinError, setJoinError] = useState(null);
  const [isJoining, setIsJoining] = useState(false);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    if (!createdRoomCode) return;
    navigator.clipboard.writeText(createdRoomCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleCreateRoomClick = () => {
    setSubView('create');
    onCreateFriendRoom();
  };

  const handleJoinRoomSubmit = async (e) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;

    setIsJoining(true);
    setJoinError(null);

    const result = await onJoinFriendRoom(joinCodeInput.trim());
    setIsJoining(false);

    if (!result.success) {
      setJoinError(result.error || 'Failed to join room.');
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-pop-in">
      <div className="relative w-full max-w-md rounded-3xl glass-panel p-6 sm:p-8 border border-slate-700/80 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-slate-100 text-center">
        {/* Top Header Buttons */}
        <div className="flex items-center justify-between mb-4">
          {subView !== 'menu' ? (
            <button
              type="button"
              onClick={() => {
                setSubView('menu');
                setJoinError(null);
              }}
              className="p-2 rounded-full glass-button text-slate-400 hover:text-white flex items-center gap-1 text-xs font-mono"
            >
              <ArrowLeft className="w-4 h-4" /> BACK
            </button>
          ) : (
            <div className="w-8" />
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full glass-button text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {subView === 'menu' && (
          /* Main Online Options Sub-Menu */
          <div className="space-y-4">
            <div className="flex justify-center mb-2">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 glow-cyan">
                <Globe className="w-8 h-8" />
              </div>
            </div>

            <h2 className="font-display font-extrabold text-3xl tracking-wider text-slate-100">
              PLAY ONLINE
            </h2>
            <p className="text-xs font-body text-slate-400 mb-6">
              Match with global players or invite a friend via private code.
            </p>

            <div className="grid grid-cols-1 gap-3">
              {/* Quick Match Option */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartQuickMatch();
                }}
                className="p-4 rounded-2xl bg-[#12161F]/90 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-400 flex items-center justify-between group transition-all duration-300"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-100 uppercase">
                      Quick Match
                    </h3>
                    <p className="text-[11px] text-slate-400">Random matchmaking</p>
                  </div>
                </div>
                <Play className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Create Friend Room Option */}
              <button
                type="button"
                onClick={handleCreateRoomClick}
                className="p-4 rounded-2xl bg-[#12161F]/90 hover:bg-cyan-950/40 border border-slate-800 hover:border-[#00E5FF] flex items-center justify-between group transition-all duration-300"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="p-3 rounded-xl bg-cyan-500/20 text-[#00E5FF] group-hover:scale-110 transition-transform">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-100 uppercase">
                      Create Private Room
                    </h3>
                    <p className="text-[11px] text-slate-400">Generate a 5-char code</p>
                  </div>
                </div>
                <Play className="w-5 h-5 text-[#00E5FF] group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Join Friend Room Option */}
              <button
                type="button"
                onClick={() => setSubView('join')}
                className="p-4 rounded-2xl bg-[#12161F]/90 hover:bg-purple-950/40 border border-slate-800 hover:border-purple-400 flex items-center justify-between group transition-all duration-300"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="p-3 rounded-xl bg-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                    <Key className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-100 uppercase">
                      Join Private Room
                    </h3>
                    <p className="text-[11px] text-slate-400">Enter friend's room code</p>
                  </div>
                </div>
                <Play className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {subView === 'create' && (
          /* Create Private Room View */
          <div className="space-y-5">
            <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30 inline-flex glow-cyan">
              <Users className="w-8 h-8" />
            </div>

            <h2 className="font-display font-extrabold text-2xl tracking-wider text-slate-100">
              PRIVATE ROOM CODE
            </h2>

            {createdRoomCode ? (
              <>
                <div className="p-6 rounded-3xl bg-slate-900/90 border-2 border-[#00E5FF] glow-cyan text-center">
                  <div className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-1">
                    SHARE THIS CODE
                  </div>
                  <div className="font-display font-black text-4xl sm:text-5xl tracking-[0.2em] text-[#00E5FF]">
                    {createdRoomCode}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="w-full py-3 px-4 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-[#00E5FF] text-[#00E5FF] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>COPIED TO CLIPBOARD!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>COPY ROOM CODE</span>
                    </>
                  )}
                </button>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-center gap-3 text-xs font-mono text-slate-300">
                  <Loader2 className="w-4 h-4 text-[#00E5FF] animate-spin" />
                  <span>Waiting for friend to join...</span>
                </div>
              </>
            ) : (
              <div className="py-8 flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-[#00E5FF] animate-spin" />
                <span className="font-mono text-xs text-slate-400">GENERATING ROOM CODE...</span>
              </div>
            )}
          </div>
        )}

        {subView === 'join' && (
          /* Join Private Room View */
          <form onSubmit={handleJoinRoomSubmit} className="space-y-5">
            <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 inline-flex">
              <Key className="w-8 h-8" />
            </div>

            <h2 className="font-display font-extrabold text-2xl tracking-wider text-slate-100">
              JOIN PRIVATE ROOM
            </h2>
            <p className="text-xs text-slate-400 font-body">
              Enter the 5-character room code provided by your friend.
            </p>

            {joinError && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-start gap-2.5 animate-shake text-left">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{joinError}</span>
              </div>
            )}

            <div>
              <input
                type="text"
                required
                maxLength={5}
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="E.G. K7M9P"
                className="w-full bg-slate-900/90 border-2 border-slate-800 focus:border-purple-400 text-center font-display font-black text-3xl tracking-[0.2em] uppercase text-purple-300 placeholder-slate-600 rounded-2xl py-3 px-4 outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isJoining || joinCodeInput.trim().length < 5}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-display font-bold text-lg tracking-wider flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 active:scale-95"
            >
              {isJoining ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>JOINING ROOM...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>JOIN ROOM</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
