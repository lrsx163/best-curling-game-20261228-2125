// Sound, synthesized live: granite rumble on the pebble, the crack of a
// take-out, brush hiss while sweeping, and a crowd that knows a steal.
export function createSound() {
  let ctx = null, enabled = true, rumble = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function noiseBurst(seconds, filterFreq, gainPeak, type = 'bandpass') {
    if (!enabled || !ensure()) return;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }
  return {
    toggle() { enabled = !enabled; return enabled; },
    unlock() { ensure(); },
    deliver() { noiseBurst(0.5, 220, 0.16, 'lowpass'); },
    hit(power) { noiseBurst(0.16, 1800 + power * 4, Math.min(0.5, 0.12 + power / 500)); },
    sweep() { noiseBurst(0.22, 3200, 0.05, 'highpass'); },
    score(good) {
      if (!enabled || !ensure()) return;
      [523, 659, 784].forEach((f, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.frequency.value = good ? f : f / 2; osc.type = 'triangle';
        const t = ctx.currentTime + i * 0.13;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.45);
      });
      noiseBurst(1.1, 900, good ? 0.12 : 0.05);
    },
  };
}
