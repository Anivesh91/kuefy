import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';

const ThemeContext = createContext(null);

const applyThemeClass = (nextTheme) => {
  const root = document.documentElement;
  const isDark = nextTheme === 'dark';
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';
  document.body.classList.toggle('dark', isDark);
};

/**
 * Pre-renders a smooth organic ink-blot sprite (with soft watercolor rim and
 * satellite splatter droplets) ONCE onto an offscreen canvas PNG data URL.
 * Scaling a cached bitmap mask avoids per-frame CPU SVG filter lag -> silky 60fps.
 */
const INK_CACHE = new Map();

const getInkBlotMaskUrl = (variant = 0) => {
  if (INK_CACHE.has(variant)) return INK_CACHE.get(variant);

  const size = 256;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Deterministic pseudo-random per variant so each click looks organic & stays cached
  let s = (variant + 1) * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const seed = rand() * Math.PI * 2;

  ctx.clearRect(0, 0, size, size);

  const drawOrganicPuddle = (baseR, blurPx, alpha, phaseShift = 0, wobble = 0.2) => {
    ctx.save();
    ctx.filter = blurPx > 0 ? `blur(${blurPx}px)` : 'none';
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const t = a + phaseShift;
      const n =
        1 +
        wobble *
          (0.45 * Math.sin(t * 3 + seed) +
            0.3 * Math.sin(t * 5 - seed * 1.4) +
            0.18 * Math.cos(t * 7 + seed * 0.9) +
            0.1 * Math.sin(t * 11 - seed * 2.1));
      const r = baseR * n;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Soft watercolor halo + crisp organic core
  drawOrganicPuddle(64, 5, 0.55, 0.2, 0.22);
  drawOrganicPuddle(58, 1.8, 1, 0, 0.2);
  drawOrganicPuddle(52, 0.6, 1, -0.35, 0.16);

  // Satellite ink splatter droplets hugging the perimeter
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const dist = 54 + rand() * 32;
    const r = 4 + rand() * 11;
    const dx = cx + Math.cos(angle) * dist;
    const dy = cy + Math.sin(angle) * dist;
    ctx.save();
    ctx.filter = `blur(${(0.8 + rand() * 1.2).toFixed(1)}px)`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * (0.9 + rand() * 0.5), r * (0.7 + rand() * 0.3), angle, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const url = `url("${canvas.toDataURL('image/png')}")`;
  INK_CACHE.set(variant, url);
  return url;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('kuefy_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        return savedTheme;
      }
      if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch (e) {
      console.warn('Could not read theme from localStorage:', e);
    }
    return 'light';
  });

  const isTransitioningRef = useRef(false);
  const variantRef = useRef(0);

  // Warm cache for 3 organic ink-blot sprites on mount so first click is instant & zero-jank
  useEffect(() => {
    try {
      getInkBlotMaskUrl(0);
      getInkBlotMaskUrl(1);
      getInkBlotMaskUrl(2);
    } catch {
      // ignore on unsupported environments
    }
  }, []);

  useEffect(() => {
    applyThemeClass(theme);
    try {
      localStorage.setItem('kuefy_theme', theme);
    } catch (e) {
      console.warn('Could not save theme to localStorage:', e);
    }
  }, [theme]);

  const toggleTheme = useCallback(
    (event) => {
      const nextTheme = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Graceful instant switch if unsupported, reduced motion, or mid-transition
      if (
        typeof document === 'undefined' ||
        typeof document.startViewTransition !== 'function' ||
        prefersReduced ||
        isTransitioningRef.current
      ) {
        setTheme(nextTheme);
        return;
      }

      // Origin coordinate: exact pointer click, button center (keyboard), or viewport center
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      if (event?.clientX || event?.clientY) {
        x = event.clientX;
        y = event.clientY;
      } else if (event?.currentTarget?.getBoundingClientRect) {
        const rect = event.currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      // Core solid blob radius is ~48/256 = 0.1875 of mask box -> 5.6x guarantees full coverage
      const endSize = Math.ceil(endRadius * 5.6);

      const variant = variantRef.current % 3;
      variantRef.current += 1;
      const root = document.documentElement;

      root.style.setProperty('--ink-mask', getInkBlotMaskUrl(variant));
      root.style.setProperty('--ink-start-x', `${x}px`);
      root.style.setProperty('--ink-start-y', `${y}px`);
      root.style.setProperty('--ink-end-size', `${endSize}px`);
      root.style.setProperty('--ink-end-x', `${Math.round(x - endSize / 2)}px`);
      root.style.setProperty('--ink-end-y', `${Math.round(y - endSize / 2)}px`);

      isTransitioningRef.current = true;
      root.classList.add('theme-transitioning');

      let transition;
      try {
        transition = document.startViewTransition(() => {
          flushSync(() => {
            applyThemeClass(nextTheme);
            setTheme(nextTheme);
          });
        });
      } catch {
        root.classList.remove('theme-transitioning');
        isTransitioningRef.current = false;
        setTheme(nextTheme);
        return;
      }

      transition.finished.finally(() => {
        root.classList.remove('theme-transitioning');
        isTransitioningRef.current = false;
      });
    },
    [theme]
  );

  const isDark = theme === 'dark';

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
