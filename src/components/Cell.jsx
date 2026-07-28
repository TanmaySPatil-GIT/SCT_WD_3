import React from 'react';
import { getMarkTheme } from '../logic/markThemes';

export default function Cell({
  value,
  onClick,
  isWinningCell,
  isDisabled,
  currentTurn,
  boardSize = 3,
  markTheme = 'classic',
}) {
  const theme = getMarkTheme(markTheme);

  // Scale mark size and typography based on grid density
  const svgSizeClass =
    boardSize === 5
      ? 'w-6 h-6 sm:w-8 sm:h-8'
      : boardSize === 4
      ? 'w-8 h-8 sm:w-11 sm:h-11'
      : 'w-12 h-12 md:w-16 md:h-16';

  const emojiTextClass =
    boardSize === 5
      ? 'text-xl sm:text-2xl'
      : boardSize === 4
      ? 'text-2xl sm:text-3xl'
      : 'text-4xl sm:text-5xl';

  const ghostTextClass =
    boardSize === 5 ? 'text-2xl' : boardSize === 4 ? 'text-3xl' : 'text-5xl';

  const minDimensionClass =
    boardSize === 5 ? 'min-w-[36px] min-h-[36px]' : 'min-w-[40px] min-h-[40px]';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled || value !== null}
      aria-label={value ? `Cell marked as ${value}` : 'Empty cell'}
      className={`group relative aspect-square ${minDimensionClass} rounded-2xl flex items-center justify-center transition-all duration-300 select-none overflow-hidden border focus-visible:ring-2 focus-visible:ring-[#FFB84D] focus-visible:outline-none ${
        isWinningCell
          ? value === 'X'
            ? 'bg-cyan-950/70 border-[#00E5FF] glow-cyan scale-[1.04] z-10'
            : 'bg-rose-950/70 border-[#FF5D5D] glow-coral scale-[1.04] z-10'
          : value !== null
          ? 'bg-[#12161F]/90 border-slate-800'
          : isDisabled
          ? 'bg-[#12161F]/40 border-slate-800/60 cursor-not-allowed'
          : 'bg-[#12161F]/70 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700 active:scale-95 cursor-pointer'
      }`}
    >
      {/* Ghost Hover Preview for Empty Cell */}
      {!value && !isDisabled && (
        <span
          className={`opacity-0 group-hover:opacity-25 transition-opacity duration-200 font-display font-black ${ghostTextClass} ${
            currentTurn === 'X' ? 'text-[#00E5FF]' : 'text-[#FF5D5D]'
          }`}
        >
          {theme.type === 'emoji' ? (currentTurn === 'X' ? theme.xMark : theme.oMark) : currentTurn}
        </span>
      )}

      {/* Render Mark based on selected theme */}
      {value === 'X' && (
        theme.type === 'emoji' ? (
          <span className={`${emojiTextClass} animate-pop-in drop-shadow-[0_0_10px_rgba(0,229,255,0.6)]`}>
            {theme.xMark}
          </span>
        ) : (
          <svg
            className={`${svgSizeClass} text-[#00E5FF] drop-shadow-[0_0_14px_rgba(0,229,255,0.75)]`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={boardSize === 5 ? '3' : '3.5'}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" className="etch-path-x1" />
            <line x1="6" y1="6" x2="18" y2="18" className="etch-path-x2" />
          </svg>
        )
      )}

      {value === 'O' && (
        theme.type === 'emoji' ? (
          <span className={`${emojiTextClass} animate-pop-in drop-shadow-[0_0_10px_rgba(255,93,93,0.6)]`}>
            {theme.oMark}
          </span>
        ) : (
          <svg
            className={`${svgSizeClass} text-[#FF5D5D] drop-shadow-[0_0_14px_rgba(255,93,93,0.75)]`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={boardSize === 5 ? '3' : '3.5'}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="8" className="etch-path-o" />
          </svg>
        )
      )}
    </button>
  );
}
