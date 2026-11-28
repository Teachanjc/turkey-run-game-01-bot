const MELODY = [0, 4, 7, 12, 7, 4, 0, -5, 0, 4, 7, 12, 14, 12, 7, 4];
const BASS = [0, 0, -5, -5, 0, 0, 5, 5, 0, 0, -5, -5, 7, 5, 0, 0];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicOn = false;
    this.step = 0;
    this.timer = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type, vol, when, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, when) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.value = vol || 0.25;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  jump() {
    this.tone(320, 0.16, "square", 0.12, 0, 640);
  }

  coin() {
    this.tone(988, 0.09, "sine", 0.2, 0);
    this.tone(1319, 0.16, "sine", 0.2, 0.08);
  }

  feather() {
    this.tone(659, 0.1, "triangle", 0.22, 0);
    this.tone(880, 0.1, "triangle", 0.22, 0.09);
    this.tone(1319, 0.22, "triangle", 0.22, 0.18);
  }

  thud() {
    this.noise(0.22, 0.4, 0);
    this.tone(120, 0.25, "sine", 0.3, 0, 55);
  }

  gobble() {
    const notes = [420, 380, 460, 340, 500];
    for (let i = 0; i < notes.length; i++) {
      this.tone(notes[i], 0.09, "square", 0.1, i * 0.085, notes[i] * 0.82);
    }
  }

  spotted() {
    this.tone(220, 0.12, "sawtooth", 0.16, 0, 440);
    this.tone(220, 0.12, "sawtooth", 0.16, 0.16, 440);
  }

  click() {
    this.tone(700, 0.06, "triangle", 0.15, 0);
  }

  fanfare() {
    const seq = [523, 659, 784, 1047, 784, 1047, 1319];
    for (let i = 0; i < seq.length; i++) {
      this.tone(seq[i], 0.22, "triangle", 0.22, i * 0.13);
    }
  }

  caughtSting() {
    const seq = [392, 370, 349, 311];
    for (let i = 0; i < seq.length; i++) {
      this.tone(seq[i], 0.3, "sawtooth", 0.14, i * 0.17);
    }
  }

  startMusic() {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true;
    this.step = 0;
    this.timer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const i = this.step % 16;
      const base = 262;
      const m = MELODY[i];
      const b = BASS[i];
      const mf = base * Math.pow(2, m / 12);
      const bf = (base / 2) * Math.pow(2, b / 12);
      this.tone(mf, 0.2, "triangle", 0.07, 0);
      if (i % 2 === 0) this.tone(bf, 0.24, "sine", 0.1, 0);
      this.step++;
    }, 210);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
