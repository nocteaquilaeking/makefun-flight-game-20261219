// SELAT API — WebAudio only, no assets: radial engine, strait wind, ring chime.
'use strict';
SA.audio = {
  ctx: null, engine: null, wind: null, gain: null,
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.gain = this.ctx.createGain(); this.gain.gain.value = 0.16;
      this.gain.connect(this.ctx.destination);
      const osc = this.ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 62;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      const eg = this.ctx.createGain(); eg.gain.value = 0.5;
      osc.connect(lp); lp.connect(eg); eg.connect(this.gain); osc.start();
      this.engine = { osc, lp, eg };
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700;
      const wg = this.ctx.createGain(); wg.gain.value = 0.05;
      noise.connect(bp); bp.connect(wg); wg.connect(this.gain); noise.start();
      this.wind = { bp, wg };
    } catch (e) { /* silent skies are acceptable */ }
  },
  update(plane) {
    if (!this.ctx || !plane) return;
    const t = this.ctx.currentTime;
    this.engine.osc.frequency.setTargetAtTime(48 + plane.throttle * 74, t, 0.1);
    this.engine.lp.frequency.setTargetAtTime(320 + plane.throttle * 700, t, 0.1);
    this.wind.wg.gain.setTargetAtTime(0.02 + plane.speed / 1600, t, 0.2);
    this.wind.bp.frequency.setTargetAtTime(500 + plane.speed * 4, t, 0.2);
  },
  blip(freq, dur, type, vol) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.25, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g); g.connect(this.gain); o.start(); o.stop(this.ctx.currentTime + dur);
  },
  chime() { this.blip(880, 0.35, 'sine', 0.3); this.blip(1318, 0.5, 'sine', 0.2); },
  thunk() { this.blip(74, 0.3, 'triangle', 0.5); },
  warn() { this.blip(440, 0.18, 'square', 0.12); }
};
