import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';

export default function UniverseBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);
      const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const isDark = theme === 'dark';
    let bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    const updateGradient = () => {
      bgGradient = ctx.createLinearGradient(0, 0, 0, height);
      if (isDark) {
        bgGradient.addColorStop(0, '#030712');
        bgGradient.addColorStop(1, '#010308');
      } else {
        bgGradient.addColorStop(0, '#f8fafc'); // very light blue/gray
        bgGradient.addColorStop(1, '#eff6ff'); // soft very light blue
      }
    };
    updateGradient();

    const starCount = Math.floor((width * height) / 1000); // Density
    const stars: Array<{ x: number, y: number, r: number, alpha: number, layer: number, twinkleSpeed: number, offset: number }> = [];

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * (isDark ? 1.5 : 1.2),
        alpha: Math.random(),
        layer: Math.floor(Math.random() * 3) + 1,
        twinkleSpeed: (Math.random() * 0.02) + 0.005,
        offset: Math.random() * Math.PI * 2,
      });
    }

    let time = 0;

    const render = () => {
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      time += prefersReducedMotion ? 0 : 1;

      stars.forEach(star => {
        // Subtle drift
        if (!prefersReducedMotion) {
          star.y -= (0.1 / star.layer);
          if (star.y < 0) {
            star.y = height;
            star.x = Math.random() * width;
          }
        }

        // Twinkle
        const twinkle = Math.sin(time * star.twinkleSpeed + star.offset) * 0.5 + 0.5;
        const maxAlpha = isDark ? (star.layer === 3 ? 1 : 0.6) : (star.layer === 3 ? 0.8 : 0.4);
        const currentAlpha = star.alpha * maxAlpha * (prefersReducedMotion ? 1 : (0.5 + 0.5 * twinkle));

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        
        // Faint color variations for brighter stars
        if (isDark) {
          if (star.layer === 3 && star.r > 1) {
            const colorType = Math.floor(star.offset * 10) % 3;
            if (colorType === 0) ctx.fillStyle = `rgba(200, 220, 255, ${currentAlpha})`;
            else if (colorType === 1) ctx.fillStyle = `rgba(255, 230, 210, ${currentAlpha})`;
            else ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
          }
        } else {
          // Light mode stars (faint navy/blue)
          ctx.fillStyle = `rgba(15, 23, 42, ${currentAlpha * 0.4})`;
        }
        
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      updateGradient();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme, prefersReducedMotion]);

  return (
    <div 
      className="fixed inset-0 overflow-hidden pointer-events-none select-none transition-opacity duration-1000"
      style={{ zIndex: -10 }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />
      {/* Nebulas */}
      <div 
        className={`absolute inset-0 ${theme === 'dark' ? 'mix-blend-screen opacity-50' : 'mix-blend-multiply opacity-40'}`}
        style={{
          background: theme === 'dark' 
            ? 'radial-gradient(circle at 15% 25%, rgba(60, 20, 120, 0.15) 0%, transparent 40%), radial-gradient(circle at 85% 75%, rgba(20, 80, 140, 0.15) 0%, transparent 40%), radial-gradient(circle at 50% 50%, rgba(80, 20, 80, 0.05) 0%, transparent 50%)'
            : 'radial-gradient(circle at 15% 25%, rgba(14, 165, 233, 0.08) 0%, transparent 40%), radial-gradient(circle at 85% 75%, rgba(99, 102, 241, 0.08) 0%, transparent 40%)'
        }}
      />
      {/* Soft Vignette Overlay for Depth */}
      <div 
        className="absolute inset-0" 
        style={{
          background: theme === 'dark'
            ? 'radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.4) 100%)'
            : 'radial-gradient(circle at center, transparent 40%, rgba(255,255,255,0.4) 100%)'
        }}
      />
    </div>
  );
}
