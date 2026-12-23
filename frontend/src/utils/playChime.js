/**
 * Plays a soft two-tone Web Audio turn chime (D5 -> A5).
 */
export function playChime({ volume = 0.24, duration = 0.8, delay = 0.14 } = {}) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.008, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }, Math.ceil((duration + 0.15) * 1000));
    return true;
  } catch (err) {
    console.warn('Audio chime failed to play:', err);
    return false;
  }
}
