import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

/**
 * Weighted inertia smooth scrolling (Lenis).
 * - Lower wheelMultiplier (0.65) -> more wheel travel for shorter, calmer scroll distance
 * - Low lerp (0.085) -> silky momentum glide after you stop scrolling
 * - Keeps native touch scrolling untouched on mobile phones
 * - Respects prefers-reduced-motion and pauses automatically when body scroll is locked
 */
export const SmoothScroll = () => {
  const { pathname } = useLocation();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      wheelMultiplier: 0.65,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    // Pause inertia scrolling whenever a modal or preloader locks document.body overflow
    const syncBodyLock = () => {
      const locked = document.body.style.overflow === 'hidden';
      if (locked) lenis.stop();
      else lenis.start();
    };
    syncBodyLock();

    const observer = new MutationObserver(syncBodyLock);
    observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    return () => {
      observer.disconnect();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Jump cleanly to top on route navigation
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
};

export default SmoothScroll;
