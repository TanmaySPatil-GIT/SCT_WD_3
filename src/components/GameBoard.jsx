import React from 'react';
import Cell from './Cell';

export default function GameBoard({
  board,
  onCellClick,
  winnerInfo,
  gameStatus,
  isAiThinking,
  turn,
  boardSize = 3,
  markTheme = 'classic',
}) {
  const winningCombo = winnerInfo?.combination || [];

  // Dynamic SVG Winning Line Calculation mapped to a 300x300 viewBox grid
  const calculateLineCoords = (combo, size) => {
    if (!combo || combo.length < 2) return null;
    const cellSize = 300 / size;

    const firstIdx = combo[0];
    const lastIdx = combo[combo.length - 1];

    const r1 = Math.floor(firstIdx / size);
    const c1 = firstIdx % size;
    const x1 = (c1 + 0.5) * cellSize;
    const y1 = (r1 + 0.5) * cellSize;

    const r2 = Math.floor(lastIdx / size);
    const c2 = lastIdx % size;
    const x2 = (c2 + 0.5) * cellSize;
    const y2 = (r2 + 0.5) * cellSize;

    return { x1, y1, x2, y2 };
  };

  const lineCoords = calculateLineCoords(winningCombo, boardSize);
  const strokeColor = '#FFB84D'; // Warm Gold accent win line

  // Grid columns class based on boardSize
  const gridColsClass =
    boardSize === 5
      ? 'grid-cols-5 gap-1.5 md:gap-2.5'
      : boardSize === 4
      ? 'grid-cols-4 gap-2 md:gap-3'
      : 'grid-cols-3 gap-3 md:gap-4';

  return (
    <div
      className={`relative w-full max-w-md mx-auto aspect-square p-3 sm:p-4 rounded-3xl glass-panel flex items-center justify-center transition-all duration-300 ${
        gameStatus === 'win' ? 'animate-shake border-[#FFB84D]/60 glow-gold' : ''
      } ${gameStatus === 'draw' ? 'desaturate-calm' : ''}`}
    >
      {/* Dynamic NxN Grid */}
      <div className={`grid ${gridColsClass} w-full h-full`}>
        {board.map((cellValue, index) => (
          <Cell
            key={index}
            value={cellValue}
            onClick={() => onCellClick(index)}
            isWinningCell={winningCombo.includes(index)}
            isDisabled={gameStatus !== 'in_progress' || isAiThinking}
            currentTurn={turn}
            boardSize={boardSize}
            markTheme={markTheme}
          />
        ))}
      </div>

      {/* SVG Animated Gold Winning Trail Line Overlay */}
      {lineCoords && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none p-3 sm:p-4 z-20"
          viewBox="0 0 300 300"
        >
          <line
            x1={lineCoords.x1}
            y1={lineCoords.y1}
            x2={lineCoords.x2}
            y2={lineCoords.y2}
            stroke={strokeColor}
            strokeWidth={boardSize === 5 ? '6' : boardSize === 4 ? '7.5' : '9'}
            strokeLinecap="round"
            className="winning-line drop-shadow-[0_0_20px_rgba(255,184,77,0.9)]"
          />
        </svg>
      )}
    </div>
  );
}
