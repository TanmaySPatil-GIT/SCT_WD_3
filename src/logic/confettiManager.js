import confetti from 'canvas-confetti';

/**
 * Triggers a non-blocking celebratory particle burst on game win.
 * Respects prefers-reduced-motion media query and scales particle density with win streak.
 * @param {number} streak - Current win streak achieved
 */
export function triggerWinConfetti(streak = 1) {
  // Respect prefers-reduced-motion accessibility preference
  if (typeof window !== 'undefined' && window.matchMedia) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
  }

  const colors = ['#00E5FF', '#FF5D5D', '#FFB84D', '#C084FC', '#34D399'];
  const particleCount = streak >= 5 ? 110 : streak >= 3 ? 75 : 45;
  const spread = streak >= 5 ? 100 : streak >= 3 ? 80 : 60;

  try {
    confetti({
      particleCount,
      spread,
      origin: { y: 0.6 },
      colors,
      disableForReducedMotion: true,
      zIndex: 100,
    });

    // Double celebratory burst for 5+ win streak milestones
    if (streak >= 5) {
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors,
          zIndex: 100,
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors,
          zIndex: 100,
        });
      }, 250);
    }
  } catch (err) {
    console.warn("Confetti animation error:", err);
  }
}
