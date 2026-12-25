/**
 * Plays a soft two-tone Web Audio turn chime (D5 -> A5).
 * Closes the disposable AudioContext via oscillator ended handler and on setup failure.
 */
export function playChime({ volume = 0.24, duration = 0.8, delay = 0.14 } = {}) {
  let ctx = null;
  const closeCtx = () => {
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
  };

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.008, ctx.currentTime + duration);
    osc.onended = () => {
      osc.onended = null;
      closeCtx();
    };
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    return true;
  } catch (err) {
    closeCtx();
    console.warn('Audio chime failed to play:', err);
    return false;
  }
}
