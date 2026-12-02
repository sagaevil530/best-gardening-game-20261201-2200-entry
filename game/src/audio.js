// Sprout Hollow — all sound is synthesized with WebAudio. No audio files.
export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicOn = true;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, when = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const g = this.ctx.createGain();
    g.gain.value = vol || 0.12;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  playPlant() { this.tone(320, 0.12, 'triangle', 0.18, 0, 520); this.noise(0.08, 0.06, 0, 900); }
  playTill() { this.noise(0.16, 0.16, 0, 500); this.tone(140, 0.1, 'square', 0.06); }
  playWater() { this.noise(0.35, 0.14, 0, 2400); this.tone(660, 0.2, 'sine', 0.05, 0.05, 880); }
  playHarvest() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.16, i * 0.07));
  }
  playCoin() { this.tone(988, 0.09, 'square', 0.08); this.tone(1319, 0.16, 'square', 0.08, 0.08); }
  playError() { this.tone(160, 0.18, 'sawtooth', 0.1, 0, 110); }
  playWeed() { this.noise(0.12, 0.12, 0, 700); this.tone(220, 0.1, 'triangle', 0.1, 0, 330); }
  playPest() { this.tone(880, 0.08, 'square', 0.07); this.tone(740, 0.1, 'square', 0.07, 0.07); }
  playDayEnd() { [392, 494, 587, 784].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.12, i * 0.12)); }
  playGameOver() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.14, i * 0.2)); }
  playBuy() { this.tone(587, 0.1, 'triangle', 0.14); this.tone(880, 0.2, 'triangle', 0.14, 0.09); }

  // A slow pentatonic music-box loop, one soft note every 0.42 s.
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const melody = [0, 2, 4, 3, 2, 4, 5, 4, 3, 2, 1, 0, 2, 1, 0, -1];
    this.musicTimer = setInterval(() => {
      if (!this.musicOn || this.muted || !this.ctx) return;
      const idx = melody[this.step % melody.length];
      this.step++;
      if (idx < 0) return; // rest
      this.tone(scale[idx], 0.5, 'sine', 0.045);
      if (this.step % 8 === 0) this.tone(scale[idx] / 2, 0.9, 'sine', 0.03);
    }, 420);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
