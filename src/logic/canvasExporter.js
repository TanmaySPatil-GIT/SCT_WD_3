/**
 * Export Result Card as downloadable PNG image using HTML5 Canvas.
 * Dynamically supports 3x3, 4x4, and 5x5 board grids.
 */
export function exportResultCardImage({
  resultTitle = "GAME OVER",
  winnerSymbol = null,
  board = Array(9).fill(null),
  modeName = "2-Player Local",
  streak = 0,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 650;
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  const totalCells = board.length;
  const size = Math.round(Math.sqrt(totalCells)) || 3;

  // Background obsidian card
  ctx.fillStyle = '#0B0E14';
  ctx.fillRect(0, 0, 600, 650);

  // Outer border with subtle neon glow
  ctx.strokeStyle = '#12161F';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 588, 638);

  ctx.strokeStyle = winnerSymbol === 'X' ? '#00E5FF' : winnerSymbol === 'O' ? '#FF5D5D' : '#FFB84D';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 568, 618);

  // Header Title
  ctx.font = '700 24px "Rajdhani", sans-serif';
  ctx.fillStyle = '#FFB84D';
  ctx.textAlign = 'center';
  ctx.fillText('⚔️ DUEL ARENA', 300, 55);

  // Result Title
  ctx.font = '900 36px "Rajdhani", sans-serif';
  ctx.fillStyle = winnerSymbol === 'X' ? '#00E5FF' : winnerSymbol === 'O' ? '#FF5D5D' : '#F8FAFC';
  ctx.fillText(resultTitle.toUpperCase(), 300, 105);

  // Mode badge
  ctx.font = '600 16px "Inter", sans-serif';
  ctx.fillStyle = '#8A93A6';
  ctx.fillText(`MODE: ${modeName.toUpperCase()} (${size}x${size})`, 300, 138);

  if (streak > 0) {
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FFB84D';
    ctx.fillText(`🔥 WIN STREAK: ${streak}`, 300, 165);
  }

  // Draw Dynamic NxN Board Grid
  const canvasBoardSize = 340;
  const startX = (600 - canvasBoardSize) / 2;
  const startY = 200;
  const cellSize = canvasBoardSize / size;

  ctx.fillStyle = '#12161F';
  ctx.fillRect(startX, startY, canvasBoardSize, canvasBoardSize);

  // Grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = size === 5 ? 2.5 : size === 4 ? 3 : 4;
  ctx.beginPath();

  // Vertical grid lines
  for (let i = 1; i < size; i++) {
    const x = startX + i * cellSize;
    ctx.moveTo(x, startY + 8);
    ctx.lineTo(x, startY + canvasBoardSize - 8);
  }

  // Horizontal grid lines
  for (let j = 1; j < size; j++) {
    const y = startY + j * cellSize;
    ctx.moveTo(startX + 8, y);
    ctx.lineTo(startX + canvasBoardSize - 8, y);
  }
  ctx.stroke();

  // Render board cells
  const markRadius = cellSize * 0.28;
  const markOffset = cellSize * 0.26;

  board.forEach((val, idx) => {
    const row = Math.floor(idx / size);
    const col = idx % size;
    const cx = startX + col * cellSize + cellSize / 2;
    const cy = startY + row * cellSize + cellSize / 2;

    if (val === 'X') {
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = size === 5 ? 5 : size === 4 ? 7 : 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - markOffset, cy - markOffset);
      ctx.lineTo(cx + markOffset, cy + markOffset);
      ctx.moveTo(cx + markOffset, cy - markOffset);
      ctx.lineTo(cx - markOffset, cy + markOffset);
      ctx.stroke();
    } else if (val === 'O') {
      ctx.strokeStyle = '#FF5D5D';
      ctx.lineWidth = size === 5 ? 5 : size === 4 ? 7 : 10;
      ctx.beginPath();
      ctx.arc(cx, cy, markRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Footer branding
  ctx.font = '500 14px "Inter", sans-serif';
  ctx.fillStyle = '#8A93A6';
  ctx.fillText('DUEL ARENA TIC-TAC-TOE', 300, 595);

  // Trigger download
  try {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `duel-arena-result-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error("Failed to export result card image:", err);
  }
}
