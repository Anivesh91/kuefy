import React, { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';
import { KuefyLogoMark } from './kuefy-primitives';

/* Open Peeps (CC0) crowd assets from the provided 21st.dev @floodesign template */
const ASSET = (id) =>
  `https://wbarljqnwyapytycfglm.supabase.co/storage/v1/object/public/canvas_assets/c5b084d7-d978-4942-8775-19c92226e9c1/${id}.svg`;

const PEEPS = [
  '381d6479-f5b5-49ca-82f3-474c87c62996',
  '9df39fca-20db-4273-bf7e-488d04a13321',
  '3c8ee64a-67b3-4a2c-84d5-c665c725e7c5',
  '3ccafa92-f479-4885-a6fb-0af92993b7f6',
  '735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0',
  '3f775475-8920-4f55-b7c1-16bf192a0b1f',
  'b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca',
  '4bd0452d-b321-4488-b57a-0c52dc73ceb1',
  '5d3553c5-a46f-4238-bcb5-02ff60b0f907',
  '6669baf9-e6d8-476b-abd4-e3d52517aee8',
  '2a2fffcb-9e4e-4610-a2ec-c2c334e29001',
  '742a5c0b-c77f-4ab3-96eb-dbca387f5ff8',
  'da0b3073-d6fd-46d2-a1f6-747fbfedf2b1',
  'd9738cd5-9685-47c4-9eab-e004c4d83776',
  '706557e0-8408-4b07-bcab-2968cf4c493e',
  '45a054f3-181d-4746-983d-12be5078e2f0',
  '38ab3806-883c-4868-9198-a1db96941d06',
  '6a165ed6-e6e5-4695-9aff-bd2cd51c4b1e',
  'c5d7e55b-3899-4297-8632-a5f6a186ac05',
  '25b3470e-e046-42f5-9b36-591d37e72d28',
].map(ASSET);

/* Queue-themed real-time events for Kuefy */
const DEFAULT_QUEUE_EVENTS = [
  {
    tag: 'Waiting',
    tc: 'caution',
    signal: 'Ticket A-42 · City Care Clinic',
    lab: 'Dispatch · Live',
    line: 'Calling A-42 → Counter 02',
    rtag: 'Your Turn',
    rc: 'route',
    reply: 'Chimed! Heading to Counter 02',
  },
  {
    tag: 'In Queue',
    tc: 'plain',
    signal: 'Ticket B-18 · Studio Glow Salon',
    lab: 'Sync · Alert',
    line: 'Chair 04 ready for B-18',
    rtag: 'Called',
    rc: 'orange',
    reply: 'Right there — thanks for the alert!',
  },
  {
    tag: 'Lab Test',
    tc: 'caution',
    signal: 'Ticket D-09 · Apex Diagnostics',
    lab: 'Dispatch · FIFO',
    line: 'Lab Room 1 calling D-09',
    rtag: 'Ready',
    rc: 'route',
    reply: 'Walked straight in, zero lobby wait',
  },
  {
    tag: 'Service',
    tc: 'plain',
    signal: 'Ticket C-27 · Metro Auto Desk',
    lab: 'Alert · Chime',
    line: 'Bay 03 open for pickup C-27',
    rtag: 'Served',
    rc: 'route',
    reply: '14 min saved while grabbing coffee',
  },
];

const CSS = `
.qcv, .qcv * { box-sizing: border-box; }
.qcv {
  --qcv-ac: 16, 185, 129;
  --qcv-col: #10B981;
  --qcv-route-dark: #059669;
  --qcv-panel: #FFFFFF;
  --qcv-panel-border: rgba(9, 9, 11, 0.1);
  --qcv-ink: #09090B;
  --qcv-tint: rgba(16, 185, 129, 0.12);
  --qcv-shadow: 0 18px 40px -16px rgba(9, 9, 11, 0.28), 0 2px 6px -2px rgba(9, 9, 11, 0.08);
  position: relative;
  width: 100%;
  height: 410px;
  overflow: hidden;
  user-select: none;
}
.dark .qcv {
  --qcv-panel: #18181B;
  --qcv-panel-border: rgba(255, 255, 255, 0.14);
  --qcv-ink: #FAFAFA;
  --qcv-tint: rgba(16, 185, 129, 0.18);
  --qcv-shadow: 0 20px 44px -14px rgba(0, 0, 0, 0.72), 0 2px 8px -2px rgba(0, 0, 0, 0.5);
}
@media (max-width: 639px) {
  .qcv { height: 350px; }
}
.qcv .qcv-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.qcv .qcv-glow i {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.2;
  will-change: transform;
}
.dark .qcv .qcv-glow i { opacity: 0.14; }
.qcv .qcv-b1 {
  left: -12%;
  top: 28%;
  width: 50%;
  height: 85%;
  background: #86EFAC;
  animation: qcv-d1 22s ease-in-out infinite alternate;
}
.qcv .qcv-b2 {
  left: 26%;
  top: 38%;
  width: 48%;
  height: 75%;
  background: #6EE7B7;
  animation: qcv-d2 26s ease-in-out infinite alternate;
}
.qcv .qcv-b3 {
  right: -14%;
  top: 22%;
  width: 48%;
  height: 86%;
  background: #BAE6FD;
  animation: qcv-d3 24s ease-in-out infinite alternate;
}
.dark .qcv .qcv-b1 { background: #10B981; }
.dark .qcv .qcv-b2 { background: #059669; }
.dark .qcv .qcv-b3 { background: #FF5A1F; opacity: 0.08; }
@keyframes qcv-d1 { to { transform: translate(8%, -6%) scale(1.06); } }
@keyframes qcv-d2 { to { transform: translate(-7%, -4%) scale(1.08); } }
@keyframes qcv-d3 { to { transform: translate(-6%, 5%) scale(1.05); } }

.qcv .qcv-fx {
  position: absolute;
  z-index: 3;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.qcv .qcv-beacon {
  position: absolute;
  z-index: 5;
  left: 50%;
  top: 16px;
  width: 56px;
  height: 56px;
  margin-left: -28px;
  pointer-events: none;
}
@media (max-width: 639px) {
  .qcv .qcv-beacon { top: 14px; width: 48px; height: 48px; margin-left: -24px; }
}
.qcv .qcv-btile {
  width: 100%;
  height: 100%;
  border-radius: 18px;
  background: #09090B;
  display: grid;
  place-items: center;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    0 0 0 6px rgba(255, 255, 255, 0.72),
    0 0 0 7px rgba(16, 185, 129, 0.25),
    0 18px 34px -12px rgba(16, 185, 129, 0.45);
}
.dark .qcv .qcv-btile {
  background: #FAFAFA;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.5),
    0 0 0 6px rgba(255, 255, 255, 0.08),
    0 0 0 7px rgba(16, 185, 129, 0.35),
    0 18px 38px -10px rgba(16, 185, 129, 0.45);
}
.qcv .qcv-compose {
  position: absolute;
  z-index: 5;
  left: 50%;
  top: 84px;
  pointer-events: none;
}
@media (max-width: 639px) {
  .qcv .qcv-compose { top: 72px; }
}
.qcv .qcv-cen {
  position: absolute;
  left: 0;
  top: 0;
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100vw - 24px);
}
.qcv .qcv-cbox {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 12px 0 5px;
  border-radius: 999px;
  background: var(--qcv-panel);
  border: 1px solid var(--qcv-panel-border);
  box-shadow: var(--qcv-shadow);
  color: var(--qcv-ink);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  transform: scale(0);
  transform-origin: 50% 0;
}
.qcv .qcv-cbox .qcv-lab {
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--qcv-tint);
  color: var(--qcv-route-dark);
  font: 600 10.5px/20px "Geist Mono", "JetBrains Mono", ui-monospace, monospace;
}
.dark .qcv .qcv-cbox .qcv-lab { color: #34D399; }
.qcv .qcv-caret {
  width: 1.5px;
  height: 13px;
  margin-left: -5px;
  background: var(--qcv-col);
  animation: qcv-blink 1s steps(1) infinite;
}
@keyframes qcv-blink { 50% { opacity: 0; } }

.qcv .qcv-crowd {
  position: absolute;
  z-index: 2;
  left: 0;
  right: 0;
  top: 118px;
  height: 292px;
  pointer-events: none;
}
@media (max-width: 639px) {
  .qcv .qcv-crowd { top: 102px; height: 248px; }
}
.qcv .qcv-pw { position: absolute; left: 0; }
.qcv .qcv-pe {
  width: 100%;
  height: 100%;
  will-change: transform;
  transform-origin: 50% 88%;
}
.qcv .qcv-hp { position: relative; width: 100%; height: 100%; }
.qcv .qcv-pw img {
  display: block;
  width: 100%;
  height: 100%;
  transition: filter 0.45s ease, opacity 0.45s ease, transform 0.5s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.qcv .qcv-ok {
  position: absolute;
  left: 63%;
  top: 8%;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--qcv-col);
  box-shadow: 0 0 0 2.5px #FFFFFF, 0 6px 14px -4px rgba(16, 185, 129, 0.7);
  display: grid;
  place-items: center;
  transform: scale(0);
  transition: transform 0.45s cubic-bezier(0.3, 1.7, 0.5, 1);
}
.dark .qcv .qcv-ok {
  box-shadow: 0 0 0 2.5px #09090B, 0 6px 16px -3px rgba(16, 185, 129, 0.8);
}
.qcv .qcv-ok svg { width: 13px; height: 13px; }
.qcv .qcv-pw.done .qcv-ok { transform: scale(1); }

.qcv .qcv-tip {
  position: absolute;
  z-index: 4;
  left: 0;
  top: 0;
  pointer-events: none;
  will-change: transform;
}
.qcv .qcv-tip .qcv-cen { top: auto; bottom: 0; }
.qcv .qcv-tbox {
  position: relative;
  display: flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 12px 0 7px;
  border-radius: 12px;
  background: var(--qcv-panel);
  border: 1px solid var(--qcv-panel-border);
  box-shadow: var(--qcv-shadow);
  color: var(--qcv-ink);
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  transform: scale(0);
  transform-origin: 50% 100%;
}
.qcv .qcv-tbox::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -5px;
  width: 9px;
  height: 9px;
  margin-left: -4.5px;
  background: var(--qcv-panel);
  border-right: 1px solid var(--qcv-panel-border);
  border-bottom: 1px solid var(--qcv-panel-border);
  transform: rotate(45deg);
}
.qcv .qcv-tbox.reply { font-weight: 500; }
.qcv .qcv-tg {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 7px;
  border-radius: 6px;
  font: 600 10.5px/1 "Geist Mono", "JetBrains Mono", ui-monospace, monospace;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.qcv .qcv-tg.caution { color: #92400E; background: #FEF3C7; }
.qcv .qcv-tg.route { color: #065F46; background: #D1FAE5; }
.qcv .qcv-tg.orange { color: #9A3412; background: #FFEDD5; }
.qcv .qcv-tg.plain { color: #3F3F46; background: #F4F4F5; }
.dark .qcv .qcv-tg.caution { color: #FCD34D; background: rgba(245, 158, 11, 0.16); }
.dark .qcv .qcv-tg.route { color: #34D399; background: rgba(16, 185, 129, 0.18); }
.dark .qcv .qcv-tg.orange { color: #FB923C; background: rgba(255, 90, 31, 0.18); }
.dark .qcv .qcv-tg.plain { color: #D4D4D8; background: rgba(255, 255, 255, 0.1); }

@media (max-width: 639px) {
  .qcv .qcv-tbox {
    height: 32px;
    padding: 0 10px 0 6px;
    font-size: 11px;
    gap: 5px;
    max-width: calc(100vw - 24px);
  }
  .qcv .qcv-tg {
    height: 19px;
    padding: 0 5px;
    font-size: 9.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .qcv * { animation: none !important; transition: none !important; }
}
`;

export const QueueCrowdView = ({ data = DEFAULT_QUEUE_EVENTS, className = '' }) => {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    const $ = (s) => root.querySelector(s);
    const frozen = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const A = frozen ? null : animate;

    let seed = frozen ? 11 : (Math.random() * 1e9) | 0;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

    const fx = $('.qcv-fx');
    const g = fx.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let W = root.clientWidth;
    let H = root.clientHeight;
    let isMobile = W < 640;
    let BY = isMobile ? 38 : 44;
    let TOP = isMobile ? 102 : 118;
    let BH = H - TOP;
    let isDark = document.documentElement.classList.contains('dark');

    const size = () => {
      W = root.clientWidth || 1200;
      H = root.clientHeight || 410;
      isMobile = W < 640;
      BY = isMobile ? 38 : 44;
      TOP = isMobile ? 102 : 118;
      BH = H - TOP;
      fx.width = W * dpr;
      fx.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root);

    const AC = '16, 185, 129';
    const COL = '#10B981';
    const al = (o) => `rgba(${AC},${o})`;

    const crowd = $('.qcv-crowd');
    const P = [];
    crowd.innerHTML = '';

    const fadeFilter = (p) => {
      const blur = Math.max(0, (72 - p.t) * 0.045).toFixed(2);
      if (isDark) {
        const c = (0.4 + 0.34 * p.depth).toFixed(2);
        const b = (0.68 + 0.34 * p.depth).toFixed(2);
        return `invert(0.95) blur(${blur}px) contrast(${c}) brightness(${b})`;
      }
      const c = (0.36 + 0.34 * p.depth).toFixed(2);
      const b = (1 / (0.68 + 0.15 * p.depth)).toFixed(2);
      return `blur(${blur}px) contrast(${c}) brightness(${b})`;
    };

    const activeFilter = (glowOpacity) =>
      isDark
        ? `invert(0.96) drop-shadow(0 0 14px ${al(glowOpacity)})`
        : `drop-shadow(0 0 14px ${al(glowOpacity)})`;

    const applyFilter = (p) => {
      if (p.state === 'locked') {
        p.img.style.filter = isDark ? 'invert(0.96)' : 'none';
        p.img.style.opacity = '1';
      } else if (p.state === 'read' || p.reached) {
        p.img.style.filter = activeFilter(p.state === 'read' ? 0.68 : 0.45);
        p.img.style.opacity = '1';
      } else {
        p.img.style.filter = fadeFilter(p);
        p.img.style.opacity = isDark ? (0.46 + 0.46 * p.depth).toFixed(2) : '1';
      }
    };

    const place = (p, anywhere) => {
      const scale = isMobile ? 0.68 : 1;
      p.t = 28 + rnd() * 58;
      p.depth = (p.t - 28) / 58;
      p.w = (122 + (p.t - 28) * 2.05) * scale;
      p.h = p.w * 1.35;
      p.dir = rnd() < 0.5 ? 1 : -1;
      p.speed = 104 / (13 + rnd() * 26);
      p.x = anywhere ? -4 + rnd() * 108 : p.dir > 0 ? -10 : 110;
      p.v = 1;
      p.state = 'walk';
      p.reached = false;
      p.ph = rnd() * 6.283;
      p.f = 1.45 + p.speed * 0.22;
      p.bob = 0;
      p.px = (p.x / 100) * W;
      p.el.className = 'qcv-pw';
      p.el.style.cssText = `top:${p.t.toFixed(2)}%;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;z-index:${p.t | 0}`;
      p.img.src = PEEPS[(rnd() * PEEPS.length) | 0];
      p.img.style.transform = `scaleX(${p.dir})`;
      applyFilter(p);
    };

    const peepCount = isMobile ? 22 : 40;
    for (let i = 0; i < peepCount; i++) {
      const el = document.createElement('div');
      const pe = document.createElement('div');
      pe.className = 'qcv-pe';
      const hp = document.createElement('div');
      hp.className = 'qcv-hp';
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      const ok = document.createElement('i');
      ok.className = 'qcv-ok';
      ok.innerHTML =
        '<svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      hp.appendChild(img);
      hp.appendChild(ok);
      pe.appendChild(hp);
      el.appendChild(pe);
      crowd.appendChild(el);
      const p = { el, pe, hp, img };
      place(p, true);
      P.push(p);
    }

    // Re-apply theme filters instantaneously when user toggles Dark/Light mode
    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
      for (const p of P) applyFilter(p);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const head = (p) => [p.px, TOP + (BH * p.t) / 100 - p.h / 2 + p.h * 0.29 + p.bob];

    // Safe DOM tooltip builder (zero HTML injection risk)
    const setBubbleContent = (box, isReply, tagClass, tagText, bodyText) => {
      box.className = isReply ? 'qcv-tbox reply' : 'qcv-tbox';
      box.textContent = '';
      const span = document.createElement('span');
      span.className = `qcv-tg ${tagClass}`;
      span.textContent = tagText;
      box.appendChild(span);
      box.appendChild(document.createTextNode(isReply ? `“${bodyText}”` : bodyText));
    };

    const maxConcurrent = isMobile ? 1 : 3;
    const S = Array.from({ length: maxConcurrent }, () => {
      const tip = document.createElement('div');
      tip.className = 'qcv-tip';
      const cen = document.createElement('div');
      cen.className = 'qcv-cen';
      const box = document.createElement('div');
      box.className = 'qcv-tbox';
      cen.appendChild(box);
      tip.appendChild(cen);
      root.appendChild(tip);
      return { tip, box, p: null, hx: 0, ty: 0, ly: 0 };
    });

    const btile = $('.qcv-btile');
    const cbox = $('.qcv-cbox');
    const clab = $('.qcv-cbox .qcv-lab');
    const ctxt = $('.qcv-cbox .txt');
    let comp = null;

    const pop = (el, on) => {
      if (A) {
        A(
          el,
          { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] },
          on ? { type: 'spring', stiffness: 420, damping: 22 } : { duration: 0.2 }
        );
      } else {
        el.style.transform = `scale(${on ? 1 : 0})`;
        el.style.opacity = on ? '1' : '0';
      }
    };

    const flip = (s) => {
      const d = s.d;
      if (A) {
        A(s.box, { rotateX: [0, 90] }, { duration: 0.14, ease: 'easeIn' }).then(() => {
          setBubbleContent(s.box, true, d.rc, d.rtag, d.reply);
          A(s.box, { rotateX: [-90, 0] }, { type: 'spring', stiffness: 480, damping: 20 });
        });
      } else {
        setBubbleContent(s.box, true, d.rc, d.rtag, d.reply);
      }
    };

    const hop = (p) => {
      if (A) {
        A(p.hp, { y: [0, -24, 0], scale: [1, 1.06, 1] }, { duration: 0.58, ease: [0.3, 0, 0.3, 1] });
      }
    };

    const bump = (k) => {
      if (A) {
        A(btile, { scale: [1, k, 1] }, { duration: 0.42, ease: [0.3, 0, 0.2, 1] });
      }
    };

    let side = 1;
    let di = 0;
    let nextAt = 0.5;

    const pick = () => {
      const act = S.filter((s) => s.p).map((s) => s.p.px);
      const cx = W / 2;
      const minEdge = isMobile ? 0.18 : 0.13;
      const ok = (p) => {
        if (p.state !== 'walk' || p.reached || p.t < 44) return false;
        const f = p.px + ((p.dir * p.speed) / 100) * W * 2.2;
        return (
          p.px > W * minEdge &&
          p.px < W * (1 - minEdge) &&
          f > W * 0.08 &&
          f < W * 0.92 &&
          (isMobile || Math.abs(p.px - cx) > 100) &&
          act.every((a) => Math.abs(a - p.px) > 360)
        );
      };
      let c = P.filter(ok);
      if (!isMobile) {
        const pref = c.filter((p) => (p.px - cx) * side > 0);
        if (pref.length) c = pref;
      }
      if (!c.length) return null;
      side = -side;
      return c[(rnd() * c.length) | 0];
    };

    const start = (now) => {
      const s = S.find((item) => !item.p);
      if (!s) {
        nextAt = now + 0.2;
        return;
      }
      const p = pick();
      if (!p) {
        nextAt = now + 0.3;
        return;
      }
      s.p = p;
      s.d = data[di++ % data.length];
      s.t0 = now;
      s.st = 0;
      s.ly = 0;
      nextAt = now + (isMobile ? 2.8 : 2.3);
      p.state = 'locked';
      p.el.style.zIndex = 200;
      p.img.style.transform = `scaleX(${p.dir}) scale(1.07)`;
      applyFilter(p);
    };

    const drawTicketIcon = (x, y, rot, sc) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(sc, sc);
      g.globalAlpha = 1;
      g.setLineDash([]);
      g.shadowColor = al(0.6);
      g.shadowBlur = 16;
      g.fillStyle = isDark ? '#111114' : '#FFFFFF';
      g.strokeStyle = COL;
      g.lineWidth = 2;
      g.lineJoin = 'round';
      g.beginPath();
      g.roundRect(-15, -10.5, 30, 21, 5);
      g.fill();
      g.shadowBlur = 0;
      g.stroke();
      // Ticket notch dots
      g.fillStyle = COL;
      g.beginPath();
      g.arc(-6, 0, 2.2, 0, 6.2832);
      g.fill();
      g.beginPath();
      g.moveTo(0, -3.5);
      g.lineTo(8, -3.5);
      g.moveTo(0, 0);
      g.lineTo(6, 0);
      g.moveTo(0, 3.5);
      g.lineTo(8, 3.5);
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    };

    const drawReach = (s, a, now, hx, hy) => {
      const p = s.p;
      const P0 = [W / 2, BY];
      const P1 = [(P0[0] + hx) / 2, Math.min(BY, hy) - (22 + Math.abs(hx - P0[0]) * 0.06)];
      const B = (u) => {
        const v = 1 - u;
        return [
          v * v * P0[0] + 2 * v * u * P1[0] + u * u * hx,
          v * v * P0[1] + 2 * v * u * P1[1] + u * u * hy,
        ];
      };
      const seg = (u0, u1, n) => {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const q = B(u0 + ((u1 - u0) * i) / n);
          if (i) g.lineTo(q[0], q[1]);
          else g.moveTo(q[0], q[1]);
        }
        g.stroke();
      };

      g.strokeStyle = COL;
      g.lineCap = 'round';

      if (a < 3.75) {
        const R = p.w * 0.27;
        const k = Math.min(1, a / 0.5);
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.translate(hx, hy);
        g.rotate(now * 1.2);
        g.globalAlpha = 0.9 * k;
        g.lineWidth = 2;
        g.setLineDash([R * 0.5, R * 0.285]);
        g.beginPath();
        g.arc(0, 0, R * (2.1 - 1.1 * e), 0, 6.2832);
        g.stroke();
        g.restore();
      }

      if (a < 6.2) {
        g.save();
        g.lineWidth = 1.3;
        if (a < 3.75) {
          g.globalAlpha = 0.55;
          g.setLineDash([3, 6]);
          g.lineDashOffset = -now * 24;
          seg(0, Math.min(1, a / 0.6), 28);
        } else {
          g.globalAlpha = 0.35 * Math.min(1, (6.2 - a) / 0.4);
          seg(0, 1, 28);
        }
        g.restore();
      }

      if (a >= 2.9 && a < 3.75) {
        const u = ease((a - 2.9) / 0.85);
        g.save();
        g.shadowColor = al(0.8);
        g.shadowBlur = 14;
        for (let i = 0; i < 14; i++) {
          const u1 = u - (0.46 * i) / 14;
          const u0 = u - (0.46 * (i + 1)) / 14;
          if (u1 <= 0) break;
          const f = 1 - i / 14;
          g.globalAlpha = f * 0.22;
          g.lineWidth = 15 * f;
          seg(Math.max(0, u0), u1, 3);
          g.globalAlpha = f * 0.95;
          g.lineWidth = 5 * f + 1;
          seg(Math.max(0, u0), u1, 3);
        }
        g.restore();
        const q = B(u);
        const q2 = B(Math.min(1, u + 0.02));
        const dx = q2[0] - q[0];
        drawTicketIcon(
          q[0],
          q[1],
          Math.atan2(q2[1] - q[1], Math.abs(dx) || 1e-6) * (dx >= 0 ? 1 : -1) * 0.55,
          Math.min(1, (a - 2.9) / 0.15)
        );
      }

      if (a >= 3.75 && a < 4.4) {
        const k = (a - 3.75) / 0.65;
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.globalAlpha = 1 - k;
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(hx, hy, p.w * 0.2 + e * p.w * 0.3, 0, 6.2832);
        g.stroke();
        g.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const an = (i / 10) * 6.2832 + s.t0;
          const r0 = p.w * 0.3 + e * p.w * 0.22;
          const r1 = r0 + 11 * (1 - k);
          g.beginPath();
          g.moveTo(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0);
          g.lineTo(hx + Math.cos(an) * r1, hy + Math.sin(an) * r1);
          g.stroke();
        }
        g.restore();
      }

      if (a >= 5.3 && a < 6) {
        const u = 1 - ease((a - 5.3) / 0.7);
        g.save();
        for (let i = 0; i < 8; i++) {
          const u0 = u + (0.22 * i) / 8;
          const u1 = u + (0.22 * (i + 1)) / 8;
          if (u0 >= 1) break;
          g.globalAlpha = (1 - i / 8) * 0.7;
          g.lineWidth = 3 * (1 - i / 10);
          seg(u0, Math.min(1, u1), 3);
        }
        const q = B(u);
        g.globalAlpha = 1;
        g.shadowColor = al(0.8);
        g.shadowBlur = 12;
        g.fillStyle = COL;
        g.beginPath();
        g.arc(q[0], q[1], 6, 0, 6.2832);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = '#FFFFFF';
        g.beginPath();
        g.arc(q[0], q[1], 2.4, 0, 6.2832);
        g.fill();
        g.restore();
      }
    };

    let mx = 0;
    let tmx = 0;
    const onMove = (e) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width) return;
      tmx = (e.clientX - rect.left) / rect.width - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const tick = (now, dt, draw) => {
      mx += (tmx - mx) * Math.min(1, dt * 4);
      for (const p of P) {
        const tv = p.state === 'walk' ? 1 : p.state === 'locked' ? 0.45 : 0;
        p.v += (tv - p.v) * Math.min(1, dt * 5);
        p.x += p.dir * p.speed * p.v * dt;
        if ((p.x > 111 || p.x < -11) && p.state === 'walk') place(p, false);
        const s = Math.sin(now * Math.PI * p.f + p.ph);
        p.bob = -Math.abs(s) * (1.4 + 2.3 * p.depth) * p.v;
        p.px = (p.x / 100) * W - mx * p.depth * W * 0.02;
        if (draw) {
          p.pe.style.transform = `translate3d(${(p.px - p.w / 2).toFixed(1)}px,${(
            -p.h / 2 +
            p.bob
          ).toFixed(1)}px,0) rotate(${(s * 0.7 * p.v).toFixed(2)}deg)`;
        }
      }

      if (now >= nextAt) start(now);
      if (draw) g.clearRect(0, 0, W, H);

      for (const s of S) {
        if (!s.p) continue;
        const a = now - s.t0;
        const p = s.p;
        const d = s.d;

        if (s.st < 1 && a >= 0.85) {
          s.st = 1;
          setBubbleContent(s.box, false, d.tc, d.tag, d.signal);
          pop(s.box, true);
        }
        if (s.st < 2 && a >= 1.75) {
          s.st = 2;
          comp = { d, t0: now, n: -1 };
          clab.textContent = d.lab;
          ctxt.textContent = '';
          pop(cbox, true);
        }
        if (s.st < 3 && a >= 2.9) {
          s.st = 3;
          if (comp && comp.d === d) {
            pop(cbox, false);
            comp = null;
          }
          bump(1.14);
        }
        if (s.st < 4 && a >= 3.75) {
          s.st = 4;
          p.state = 'read';
          p.reached = true;
          applyFilter(p);
          hop(p);
        }
        if (s.st < 5 && a >= 4.45) {
          s.st = 5;
          flip(s);
        }
        if (s.st < 6 && a >= 6) {
          s.st = 6;
          bump(1.08);
          p.el.classList.add('done');
        }
        if (s.st < 7 && a >= 6.7) {
          s.st = 7;
          pop(s.box, false);
          p.state = 'walk';
          p.el.style.zIndex = p.t | 0;
          p.img.style.transform = `scaleX(${p.dir})`;
          applyFilter(p);
        }
        if (a >= 7.1) {
          s.p = null;
          continue;
        }
        if (draw) {
          const [hx, hy] = head(p);
          s.hx = hx;
          s.ty = Math.max(46, hy - p.h * 0.2 - 14);
          let lift = 0;
          for (const o of S) {
            if (o !== s && o.p && o.t0 < s.t0 && Math.abs(o.hx - hx) < 320 && Math.abs(o.ty - s.ty) < 46) {
              lift = -44;
            }
          }
          s.ly += (lift - s.ly) * Math.min(1, dt * 8);
          const clampedX = Math.max(130, Math.min(W - 130, hx));
          s.tip.style.transform = `translate(${(isMobile ? clampedX : hx).toFixed(1)}px,${(
            s.ty + s.ly
          ).toFixed(1)}px)`;
          drawReach(s, a, now, hx, hy);
        }
      }

      if (comp) {
        const L = comp.d.line;
        const n = Math.ceil(Math.min(1, (now - comp.t0) / 0.8) * L.length);
        if (n !== comp.n) {
          comp.n = n;
          ctxt.textContent = L.slice(0, n);
        }
      }
    };

    let raf = 0;
    let inView = true;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(root);

    if (frozen) {
      let i = 0;
      for (; i < 1500; i++) {
        tick(i / 60, 1 / 60, false);
        if (
          i > 360 &&
          S.some((s) => s.p && i / 60 - s.t0 > 3.3 && i / 60 - s.t0 < 3.45)
        ) {
          break;
        }
      }
      tick(i / 60, 0, true);
    } else {
      animate(btile, { scale: [0, 1] }, { type: 'spring', stiffness: 300, damping: 16, delay: 0.25 });
      animate(crowd, { opacity: [0, 1] }, { duration: 0.8 });

      let last = performance.now();
      let now = 0;
      const loop = (ms) => {
        const dt = Math.min(0.15, Math.max(0, (ms - last) / 1000));
        last = ms;
        if (inView) {
          now += dt;
          tick(now, dt, true);
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      S.forEach((s) => s.tip.remove());
      crowd.innerHTML = '';
    };
  }, [data]);

  return (
    <div ref={ref} className={`qcv ${className}`} aria-hidden="true">
      <style>{CSS}</style>

      {/* Soft ambient pastel glow behind crowd */}
      <div className="qcv-glow">
        <i className="qcv-b1" />
        <i className="qcv-b2" />
        <i className="qcv-b3" />
      </div>

      {/* Gentle top/bottom/edge blend masks into Kuefy canvas */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 z-[1] bg-gradient-to-b from-[#F8F9FA] dark:from-[#09090B] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-[6] bg-gradient-to-t from-[#F8F9FA] dark:from-[#09090B] via-[#F8F9FA]/55 dark:via-[#09090B]/55 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-[6] bg-gradient-to-r from-[#F8F9FA] dark:from-[#09090B] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-[6] bg-gradient-to-l from-[#F8F9FA] dark:from-[#09090B] to-transparent" />

      {/* Crowd & live ticket dispatch canvas */}
      <div className="qcv-crowd" />
      <canvas className="qcv-fx" />

      {/* Centered Kuefy Beacon */}
      <div className="qcv-beacon">
        <div className="qcv-btile">
          <KuefyLogoMark size="md" className="!bg-transparent !shadow-none" />
        </div>
      </div>

      {/* Typing Dispatch Pill */}
      <div className="qcv-compose">
        <div className="qcv-cen">
          <div className="qcv-cbox">
            <span className="qcv-lab" />
            <span className="txt" />
            <i className="qcv-caret" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QueueCrowdView;
