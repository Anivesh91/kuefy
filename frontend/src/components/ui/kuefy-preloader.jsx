import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

const INTRO_SESSION_KEY = 'kuefy_intro_seen';

// Choreography timings (ms)
const QUEUE_DURATION_MS = 1120; // 2 crisp FIFO step-forward beats through the gate
const ASSEMBLE_DURATION_MS = 760; // 5 queue dots swarm & snap into monumental "K"
const HOLD_DURATION_MS = 180; // brief editorial pause on sharp "K"
const DISSOLVE_DURATION_MS = 1100; // diagonal wind dust-dissolve erase
const BG_FADE_START_MS = 420; // relative to dissolve start
const BG_FADE_DURATION_MS = 620;
const SAFETY_TIMEOUT_MS = 4600;

const T_ASSEMBLE_START = QUEUE_DURATION_MS;
const T_HOLD_START = T_ASSEMBLE_START + ASSEMBLE_DURATION_MS;
const T_DISSOLVE_START = T_HOLD_START + HOLD_DURATION_MS;

const shouldShowIntro = (pathname, search, reducedMotion) => {
  if (reducedMotion || typeof window === 'undefined') return false;
  if (pathname !== '/') return false;
  const params = new URLSearchParams(search);
  if (params.get('intro') === '1') return true;
  try {
    return !window.sessionStorage.getItem(INTRO_SESSION_KEY);
  } catch {
    return true;
  }
};

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

const easeOutBack = (t) => {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const KuefyPreloader = () => {
  const { pathname, search } = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const [visible, setVisible] = useState(() =>
    shouldShowIntro(pathname, search, prefersReducedMotion)
  );
  const [runKey, setRunKey] = useState(0);
  const canvasRef = useRef(null);
  const bgRef = useRef(null);
  const rootRef = useRef(null);

  // Allow explicit replay anytime via /?intro=1
  useEffect(() => {
    const params = new URLSearchParams(search);
    if (pathname === '/' && params.get('intro') === '1' && !prefersReducedMotion) {
      setVisible(true);
      setRunKey((k) => k + 1);
    }
  }, [pathname, search, prefersReducedMotion]);

  // Respect prefers-reduced-motion dynamically
  useEffect(() => {
    if (prefersReducedMotion && visible) {
      setVisible(false);
    }
  }, [prefersReducedMotion, visible]);

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const canvas = canvasRef.current;
    const bgEl = bgRef.current;
    const rootEl = rootRef.current;
    if (!canvas || !bgEl || !rootEl) return;

    bgEl.style.opacity = '1';
    rootEl.style.pointerEvents = 'auto';

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setVisible(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    let rafId = 0;
    let unlockedScroll = false;

    const unlockScroll = () => {
      if (!unlockedScroll) {
        unlockedScroll = true;
        document.body.style.overflow = prevOverflow;
      }
    };

    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      unlockScroll();
      setVisible(false);
    };

    const safetyTimer = window.setTimeout(finish, SAFETY_TIMEOUT_MS);

    const startAnimation = () => {
      if (cancelled) return;

      const isDark = document.documentElement.classList.contains('dark');
      const inkRgb = isDark ? '250, 250, 250' : '9, 9, 11';
      const inkHex = isDark ? '#FAFAFA' : '#09090B';
      const emeraldRgb = '16, 185, 129';
      const gateColor = isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(9, 9, 11, 0.24)';

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cx = vw / 2;
      const cy = vh / 2;

      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // ---------------- QUEUE LINE GEOMETRY ----------------
      const dotCount = 5;
      const dotRadius = Math.max(7, Math.min(vw * 0.014, 10));
      const dotSpacing = Math.max(32, Math.min(vw * 0.075, 48));
      const lineSpan = (dotCount - 1) * dotSpacing;
      const firstSlotX = cx + lineSpan / 2 - 12; // slot 0 is right before the counter gate
      const gateX = firstSlotX + dotSpacing * 0.56;
      const gateH = dotRadius * 5.2;

      const slotX = (slot) => firstSlotX - slot * dotSpacing;
      const finalDotCoords = Array.from({ length: dotCount }, (_, i) => ({
        x: slotX(i),
        y: cy,
        isLead: i === 0,
      }));

      // ---------------- "K" PIXEL SAMPLING ----------------
      const fontSize = Math.round(Math.max(150, Math.min(vw * 0.34, vh * 0.42, 310)));
      const fontSpec = `800 ${fontSize}px Geist, Inter, system-ui, -apple-system, sans-serif`;

      const offW = Math.ceil(fontSize * 1.15);
      const offH = Math.ceil(fontSize * 1.25);
      const off = document.createElement('canvas');
      off.width = offW;
      off.height = offH;
      const offCtx = off.getContext('2d', { willReadFrequently: true });

      offCtx.clearRect(0, 0, offW, offH);
      offCtx.font = fontSpec;
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';
      offCtx.fillStyle = inkHex;
      offCtx.fillText('K', offW / 2, offH / 2 + fontSize * 0.02);

      const imgData = offCtx.getImageData(0, 0, offW, offH).data;

      let minY = offH;
      let maxY = 0;
      let minX = offW;
      let maxX = 0;
      for (let y = 0; y < offH; y++) {
        for (let x = 0; x < offW; x++) {
          if (imgData[(y * offW + x) * 4 + 3] > 120) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
      }

      const glyphW = Math.max(1, maxX - minX);
      const glyphH = Math.max(1, maxY - minY);
      const offsetX = Math.round(cx - offW / 2);
      const offsetY = Math.round(cy - offH / 2);

      // High-DPI razor-sharp "K" layer for crisp lock-in & dissolve frontier
      const crisp = document.createElement('canvas');
      crisp.width = Math.round(offW * dpr);
      crisp.height = Math.round(offH * dpr);
      const crispCtx = crisp.getContext('2d');
      crispCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      crispCtx.font = fontSpec;
      crispCtx.textAlign = 'center';
      crispCtx.textBaseline = 'middle';
      crispCtx.fillStyle = inkHex;
      crispCtx.fillText('K', offW / 2, offH / 2 + fontSize * 0.02);

      // Sample particles & assign each particle to one of the 5 queue dots
      const step = vw < 520 ? 3 : fontSize > 240 ? 4 : 3;
      const particles = [];

      for (let y = minY; y <= maxY; y += step) {
        for (let x = minX; x <= maxX; x += step) {
          const alpha = imgData[(y * offW + x) * 4 + 3];
          if (alpha > 130) {
            const nx = (x - minX) / glyphW; // 0 (left) -> 1 (right)
            const ny = (y - minY) / glyphH; // 0 (top) -> 1 (bottom)

            // Map left-to-right columns organically onto queue slots (4 back -> 0 emerald lead)
            const bucket = Math.min(
              dotCount - 1,
              Math.max(0, Math.round((1 - nx) * (dotCount - 1)))
            );
            const srcDot = finalDotCoords[bucket];

            // Curved launch control point for graceful swarm morph
            const tx = offsetX + x;
            const ty = offsetY + y;
            const spread = (Math.random() - 0.5) * 48;
            const ctrlX = (srcDot.x + tx) / 2 + spread;
            const ctrlY = (srcDot.y + ty) / 2 + (Math.random() - 0.5) * 140;

            const isEmerald = bucket === 0 ? Math.random() < 0.42 : Math.random() < 0.14;
            const speed = 1.15 + Math.random() * 2.85;
            const driftAngle = -0.35 - Math.random() * 0.95;

            particles.push({
              // Assemble origin (from queue dots)
              sx: srcDot.x + (Math.random() - 0.5) * dotRadius * 0.9,
              sy: srcDot.y + (Math.random() - 0.5) * dotRadius * 0.9,
              ctrlX,
              ctrlY,
              // Final "K" position
              tx,
              ty,
              // Assemble stagger (every particle reaches target before crisp lock)
              assembleDelay: Math.random() * 140 + (1 - nx) * 50,
              assembleDur: 430 + Math.random() * 120,
              // Dissolve physics
              x: tx,
              y: ty,
              vx: Math.cos(driftAngle) * speed * (0.7 + nx * 0.65),
              vy: Math.sin(driftAngle) * speed - Math.random() * 1.1,
              size: step * (0.62 + Math.random() * 0.52),
              dissolveDelay: Math.max(
                0,
                (nx * 0.48 + (1 - ny) * 0.22 + (Math.random() - 0.5) * 0.14) *
                  (DISSOLVE_DURATION_MS * 0.52)
              ),
              life: 360 + Math.random() * 460,
              phase: Math.random() * Math.PI * 2,
              curlAmp: 0.45 + Math.random() * 1.1,
              color: isEmerald ? emeraldRgb : inkRgb,
              baseAlpha: (alpha / 255) * (isEmerald ? 0.95 : 1),
              isLeadDot: bucket === 0,
            });
          }
        }
      }

      // Helper: draw sonar "served" ring at counter gate
      const drawSonar = (x, y, progress) => {
        if (progress <= 0 || progress >= 1) return;
        const r = dotRadius + progress * dotRadius * 3.8;
        const alpha = Math.pow(1 - progress, 1.8) * 0.85;
        ctx.save();
        ctx.strokeStyle = `rgba(${emeraldRgb}, ${alpha})`;
        ctx.lineWidth = 1.8 * (1 - progress * 0.5);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      };

      const startTime = performance.now();
      let lastFrame = startTime;

      const render = (now) => {
        if (cancelled) return;
        const dt = Math.min(32, now - lastFrame) / 16.667;
        lastFrame = now;
        const elapsed = now - startTime;

        ctx.clearRect(0, 0, vw, vh);

        // ============================================================
        // BEAT 1: STEPPING QUEUE LINE (2 crisp FIFO beats through gate)
        // ============================================================
        if (elapsed < T_ASSEMBLE_START) {
          const beatDur = QUEUE_DURATION_MS / 2; // 560ms per step
          const beatIndex = Math.min(1, Math.floor(elapsed / beatDur));
          const beatLocal = (elapsed - beatIndex * beatDur) / beatDur;

          // Intro fade in of entire queue line during first 200ms
          const lineFadeIn = easeOutQuint(Math.min(1, elapsed / 220));
          // Slight fade out of gate line right before morphing into "K"
          const gateFadeOut =
            elapsed > T_ASSEMBLE_START - 190
              ? 1 - (elapsed - (T_ASSEMBLE_START - 190)) / 190
              : 1;

          // Subtle horizontal waiting floor line + right vertical counter gate
          ctx.save();
          ctx.globalAlpha = lineFadeIn * gateFadeOut;

          ctx.strokeStyle = gateColor;
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(slotX(dotCount - 1) - 18, cy + dotRadius * 2.1);
          ctx.lineTo(gateX + 18, cy + dotRadius * 2.1);
          ctx.stroke();

          // Vertical counter / gate marker
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(gateX, cy - gateH / 2);
          ctx.lineTo(gateX, cy + gateH / 2);
          ctx.stroke();
          ctx.restore();

          // Movement curve inside each beat: quick hold (0-0.25) -> snappy step (0.25-0.82) -> settle
          const stepRaw = Math.max(0, Math.min(1, (beatLocal - 0.16) / 0.6));
          const stepEase = easeOutBack(stepRaw);

          // Draw departing emerald lead dot passing through gate & pulsing
          const exitX = slotX(0) + stepEase * (gateX + 24 - slotX(0));
          const exitScale = stepRaw < 0.55 ? 1 + stepRaw * 0.25 : 1 - (stepRaw - 0.55) * 2.2;
          const exitAlpha = stepRaw < 0.45 ? 1 : Math.max(0, 1 - (stepRaw - 0.45) / 0.42);
          if (exitAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = lineFadeIn * exitAlpha;
            ctx.fillStyle = `rgb(${emeraldRgb})`;
            ctx.beginPath();
            ctx.arc(exitX, cy, Math.max(1, dotRadius * exitScale), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Sonar pulse when served dot crosses the gate
          if (beatLocal > 0.48) {
            drawSonar(gateX + 10, cy, (beatLocal - 0.48) / 0.5);
          }

          // Draw previous beat's lingering sonar fading out right at beat 1 start
          if (beatIndex === 1 && beatLocal < 0.25) {
            drawSonar(gateX + 10, cy, 0.78 + beatLocal * 0.88);
          }

          // Draw waiting dots stepping forward one slot each
          for (let i = 1; i <= dotCount; i++) {
            const fromX = slotX(i);
            const toX = slotX(i - 1);
            const x = fromX + (toX - fromX) * stepEase;

            // Gentle hop arc while stepping forward
            const hop = Math.sin(Math.min(1, stepRaw) * Math.PI) * -5.5;
            const y = cy + hop;

            // Determine color transition: slot 1 becomes the new emerald lead!
            const isBecomingLead = i === 1;
            const leadMix = isBecomingLead ? Math.min(1, stepRaw * 1.35) : 0;

            // Slot 5 fades in smoothly at the back of the queue
            const baseOpacity =
              i === dotCount
                ? Math.min(1, stepRaw * 1.4) * 0.32
                : 1 - (i - 1) * 0.16;

            // Blend RGB between ink and emerald
            const [ir, ig, ib] = isDark ? [250, 250, 250] : [9, 9, 11];
            const r = Math.round(ir + (16 - ir) * leadMix);
            const g = Math.round(ig + (185 - ig) * leadMix);
            const b = Math.round(ib + (129 - ib) * leadMix);

            ctx.save();
            ctx.globalAlpha = lineFadeIn * Math.max(0, baseOpacity);
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            const rad = dotRadius * (isBecomingLead ? 0.94 + leadMix * 0.12 : 1 - (i - 1) * 0.045);
            ctx.beginPath();
            ctx.arc(x, y, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          rafId = window.requestAnimationFrame(render);
          return;
        }

        // ============================================================
        // BEAT 2: QUEUE DOTS SWARM-MORPH INTO MONUMENTAL "K"
        // ============================================================
        if (elapsed < T_HOLD_START) {
          const morphElapsed = elapsed - T_ASSEMBLE_START;
          const totalT = Math.min(1, morphElapsed / ASSEMBLE_DURATION_MS);

          // Crossfade into razor-sharp glyph layer over final 26% of morph
          const crispAlpha =
            totalT > 0.72 ? easeInOutCubic((totalT - 0.72) / 0.28) : 0;

          if (crispAlpha < 0.99) {
            const swarmFade = 1 - crispAlpha;
            for (let i = 0; i < particles.length; i++) {
              const p = particles[i];
              const localT = Math.max(
                0,
                Math.min(1, (morphElapsed - p.assembleDelay) / p.assembleDur)
              );
              const e = easeOutQuint(localT);
              const inv = 1 - e;

              // Quadratic bezier flight path from queue dot -> exact "K" pixel
              const x = inv * inv * p.sx + 2 * inv * e * p.ctrlX + e * e * p.tx;
              const y = inv * inv * p.sy + 2 * inv * e * p.ctrlY + e * e * p.ty;

              // Blend from dot tint into ink color as particle locks into "K"
              const sz =
                localT < 0.25
                  ? p.size * (1.5 - localT * 2)
                  : p.size * (1.02 + (1 - e) * 0.45);

              // Subtle emerald flash right as particles depart the lead dot
              const alpha = p.baseAlpha * (0.35 + 0.65 * Math.min(1, localT * 2.2)) * swarmFade;
              const col = p.isLeadDot && localT < 0.75 ? emeraldRgb : p.color;

              ctx.fillStyle = `rgba(${col}, ${alpha})`;
              ctx.beginPath();
              ctx.arc(x, y, Math.max(1, sz * 0.55), 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (crispAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = crispAlpha;
            ctx.drawImage(crisp, offsetX, offsetY, offW, offH);
            ctx.restore();
          }

          rafId = window.requestAnimationFrame(render);
          return;
        }

        // ============================================================
        // BEAT 3: BRIEF CRISP HOLD ON "K"
        // ============================================================
        if (elapsed < T_DISSOLVE_START) {
          ctx.drawImage(crisp, offsetX, offsetY, offW, offH);
          rafId = window.requestAnimationFrame(render);
          return;
        }

        // ============================================================
        // BEAT 4: SWEEPING DUST-DISSOLVE ERASE -> REVEAL LANDING PAGE
        // ============================================================
        const dissolveElapsed = elapsed - T_DISSOLVE_START;

        if (dissolveElapsed >= BG_FADE_START_MS) {
          unlockScroll();
          rootEl.style.pointerEvents = 'none';
          const bgT = Math.min(1, (dissolveElapsed - BG_FADE_START_MS) / BG_FADE_DURATION_MS);
          bgEl.style.opacity = String(1 - easeInOutCubic(bgT));
        }

        // Keep un-swept "K" razor sharp ahead of diagonal dust wave
        const sweepDur = DISSOLVE_DURATION_MS * 0.52;
        const sweepProgress = dissolveElapsed / sweepDur;
        if (sweepProgress < 1.15) {
          const pad = 24;
          const xBase = offsetX + minX - pad;
          const yTop = offsetY + minY - pad;
          const yBot = offsetY + maxY + pad;
          const totalW = glyphW + pad * 2;
          const frontBotX = xBase + (sweepProgress / 0.48) * totalW;
          const frontTopX = xBase + ((sweepProgress - 0.22) / 0.48) * totalW;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(Math.max(xBase, frontTopX), yTop);
          ctx.lineTo(offsetX + maxX + pad + 40, yTop);
          ctx.lineTo(offsetX + maxX + pad + 40, yBot);
          ctx.lineTo(Math.max(xBase, frontBotX), yBot);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(crisp, offsetX, offsetY, offW, offH);
          ctx.restore();
        }

        let aliveCount = 0;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const localAge = dissolveElapsed - p.dissolveDelay;

          if (localAge <= 0) {
            aliveCount++;
            continue;
          }

          const progress = localAge / p.life;
          if (progress >= 1) continue;

          aliveCount++;

          p.x += (p.vx + Math.sin(localAge * 0.012 + p.phase) * p.curlAmp) * dt;
          p.y += (p.vy + Math.cos(localAge * 0.01 + p.phase) * (p.curlAmp * 0.55)) * dt;
          p.vy -= 0.025 * dt;
          p.vx *= 0.992;

          const fade = Math.pow(1 - progress, 1.5);
          const sz = Math.max(0.7, p.size * (1 - progress * 0.45));

          ctx.fillStyle = `rgba(${p.color}, ${p.baseAlpha * fade})`;
          ctx.fillRect(p.x, p.y, sz, sz);
        }

        if (aliveCount > 0 || dissolveElapsed < BG_FADE_START_MS + BG_FADE_DURATION_MS) {
          rafId = window.requestAnimationFrame(render);
        } else {
          finish();
        }
      };

      rafId = window.requestAnimationFrame(render);
    };

    const fontReady =
      document.fonts && document.fonts.load
        ? Promise.race([
            document.fonts.load('800 220px Geist').catch(() => {}),
            new Promise((resolve) => window.setTimeout(resolve, 300)),
          ])
        : Promise.resolve();

    fontReady.then(startAnimation);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      unlockScroll();
    };
  }, [visible, runKey]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] select-none overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label="Loading Kuefy"
    >
      {/* Clear solid background matching Light/Dark mode */}
      <div
        ref={bgRef}
        className="absolute inset-0 bg-[#F8F9FA] dark:bg-[#09090B]"
        style={{ opacity: 1, willChange: 'opacity' }}
      />
      {/* 60fps canvas: stepping queue line -> morph into "K" -> dust dissolve */}
      <canvas ref={canvasRef} className="relative z-10 block h-full w-full" />
    </div>
  );
};

export default KuefyPreloader;
