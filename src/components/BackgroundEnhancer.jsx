import React, { useState, useEffect } from 'react';

/**
 * Ambient background component with floating ghost X/O glyphs,
 * radial gradient color orbs, dot-grid texture overlay, and subtle mouse parallax.
 */
export default function BackgroundEnhancer() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Check if user prefers reduced motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    let animationFrameId;

    const handleMouseMove = (e) => {
      // Calculate normalized offset from center (-1 to 1)
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const targetX = (e.clientX - centerX) / centerX;
      const targetY = (e.clientY - centerY) / centerY;

      if (animationFrameId) cancelAnimationFrame(animationFrameId);

      animationFrameId = requestAnimationFrame(() => {
        setMousePos({ x: targetX * 15, y: targetY * 15 });
      });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0 select-none"
    >
      {/* 1. Dot-Grid Texture Overlay */}
      <div className="absolute inset-0 bg-dot-grid opacity-30" />

      {/* 2. Soft Radial Gradient Color Orbs */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-[110px] opacity-15 transition-transform duration-700 ease-out"
        style={{
          background: 'radial-gradient(circle, #00E5FF 0%, transparent 70%)',
          top: '-100px',
          left: '-100px',
          transform: `translate3d(${mousePos.x * 0.8}px, ${mousePos.y * 0.8}px, 0)`,
        }}
      />

      <div
        className="absolute w-[600px] h-[600px] rounded-full blur-[130px] opacity-15 transition-transform duration-700 ease-out"
        style={{
          background: 'radial-gradient(circle, #FF5D5D 0%, transparent 70%)',
          bottom: '-120px',
          right: '-120px',
          transform: `translate3d(${mousePos.x * -1}px, ${mousePos.y * -1}px, 0)`,
        }}
      />

      <div
        className="absolute w-[450px] h-[450px] rounded-full blur-[100px] opacity-10 transition-transform duration-700 ease-out"
        style={{
          background: 'radial-gradient(circle, #FFB84D 0%, transparent 70%)',
          top: '40%',
          left: '50%',
          transform: `translate(-50%, -50%) translate3d(${mousePos.x * 0.5}px, ${mousePos.y * 0.5}px, 0)`,
        }}
      />

      {/* 3. Floating Ghost Glyphs (Bolder X and O SVG Shapes with soft colored glow & 16% opacity) */}
      {/* Top Left X (Cyan) */}
      <div
        className="absolute top-[12%] left-[8%] animate-drift-slow"
        style={{
          opacity: 0.16,
          transform: `translate3d(${mousePos.x * 1.2}px, ${mousePos.y * 1.2}px, 0)`,
          filter: 'drop-shadow(0 0 20px rgba(0, 229, 255, 0.75))',
        }}
      >
        <svg width="140" height="140" viewBox="0 0 100 100" fill="none" stroke="#00E5FF" strokeWidth="14">
          <line x1="20" y1="20" x2="80" y2="80" strokeLinecap="round" />
          <line x1="80" y1="20" x2="20" y2="80" strokeLinecap="round" />
        </svg>
      </div>

      {/* Bottom Left O (Coral) */}
      <div
        className="absolute bottom-[15%] left-[12%] animate-drift-reverse"
        style={{
          opacity: 0.16,
          transform: `translate3d(${mousePos.x * 0.7}px, ${mousePos.y * 0.7}px, 0)`,
          filter: 'drop-shadow(0 0 20px rgba(255, 93, 93, 0.75))',
        }}
      >
        <svg width="160" height="160" viewBox="0 0 100 100" fill="none" stroke="#FF5D5D" strokeWidth="14">
          <circle cx="50" cy="50" r="32" />
        </svg>
      </div>

      {/* Top Right O (Coral) */}
      <div
        className="absolute top-[18%] right-[10%] animate-drift-reverse"
        style={{
          opacity: 0.16,
          transform: `translate3d(${mousePos.x * -0.9}px, ${mousePos.y * -0.9}px, 0)`,
          filter: 'drop-shadow(0 0 20px rgba(255, 93, 93, 0.75))',
        }}
      >
        <svg width="180" height="180" viewBox="0 0 100 100" fill="none" stroke="#FF5D5D" strokeWidth="14">
          <circle cx="50" cy="50" r="34" />
        </svg>
      </div>

      {/* Bottom Right X (Cyan) */}
      <div
        className="absolute bottom-[20%] right-[8%] animate-drift-slow"
        style={{
          opacity: 0.16,
          transform: `translate3d(${mousePos.x * -1.3}px, ${mousePos.y * -1.3}px, 0)`,
          filter: 'drop-shadow(0 0 20px rgba(0, 229, 255, 0.75))',
        }}
      >
        <svg width="130" height="130" viewBox="0 0 100 100" fill="none" stroke="#00E5FF" strokeWidth="14">
          <line x1="20" y1="20" x2="80" y2="80" strokeLinecap="round" />
          <line x1="80" y1="20" x2="20" y2="80" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
