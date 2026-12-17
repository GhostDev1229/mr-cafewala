/** Synthesised ambience: no audio files. Created only after the user switches sound on. */
export function createSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const nodes = [110, 164.81, 220.5].map((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f;
    g.gain.value = 0.05 / (i + 1);
    o.connect(g).connect(master);
    o.start();
    return o;
  });
  master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 1.5);
  return {
    chime(step = 0) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'triangle';
      o.frequency.value = [523, 587, 659, 698, 784, 880, 988][step % 7];
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 1.5);
    },
    close() { nodes.forEach((n) => n.stop()); ctx.close(); },
  };
}
