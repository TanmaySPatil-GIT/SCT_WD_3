import React, { useEffect, useState } from 'react';

const PRESET_EMOTES = ['👍', '🔥', '😮', '👏', 'GG', '🤯'];

export default function EmotePicker({ onSendEmote, activeEmote, isDisabled }) {
  const [displayedEmote, setDisplayedEmote] = useState(null);

  useEffect(() => {
    if (activeEmote && activeEmote.text) {
      setDisplayedEmote(activeEmote);
      const timer = setTimeout(() => {
        setDisplayedEmote(null);
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [activeEmote]);

  return (
    <div className="relative w-full max-w-md mx-auto my-3 flex flex-col items-center">
      {/* Floating Reaction Bubble */}
      {displayedEmote && (
        <div className="absolute -top-12 z-30 px-4 py-2 rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-300 font-extrabold text-2xl shadow-[0_0_20px_rgba(255,184,77,0.4)] animate-bounce">
          <span className="mr-1 text-xs text-slate-300 uppercase font-mono">
            {displayedEmote.sender}:
          </span>
          {displayedEmote.text}
        </div>
      )}

      {/* Emote Selector Buttons */}
      <div className="flex items-center justify-center gap-1.5 p-2 rounded-2xl glass-panel border border-slate-800">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-2 hidden sm:inline">
          Emotes:
        </span>
        {PRESET_EMOTES.map((emoji) => (
          <button
            key={emoji}
            type="button"
            disabled={isDisabled}
            onClick={() => onSendEmote(emoji)}
            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-xl glass-button flex items-center justify-center text-lg hover:scale-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            title={`Send ${emoji} emote`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
