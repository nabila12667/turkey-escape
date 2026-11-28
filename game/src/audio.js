// Turkey Escape — sound: tiny WebAudio bleeps, no audio files, so the
// game stays silent on disk and works offline. Created lazily on the
// first user gesture (browsers block audio before one).
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain || 0.12, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(320, 0.16, 'sine', 0.1, 620);
    },
    doubleJump() {
      tone(420, 0.14, 'sine', 0.09, 760);
    },
    slide() {
      tone(220, 0.12, 'triangle', 0.07, 160);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.1);
      setTimeout(() => tone(1320, 0.12, 'sine', 0.08), 60);
    },
    feather() {
      [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'sine', 0.09), i * 70));
    },
    hit() {
      tone(140, 0.25, 'sawtooth', 0.14, 60);
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.11), i * 160));
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'sine', 0.1), i * 120));
    },
    click() {
      tone(660, 0.06, 'sine', 0.07);
    },
  };
}
