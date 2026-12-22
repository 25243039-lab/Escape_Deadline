/* ============================================================
   Escape the Deadline — Web Audio music + sound effects
   All sounds are synthesised procedurally (no audio files).
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  function mtof(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  // 8th-note step patterns. Numbers are semitone offsets from `root`; null = rest.
  const MOODS = {
    menu: {
      bpm: 104, root: 60, leadType: 'triangle',
      lead: [0, 4, 7, 12, 7, 4, 2, 4, 5, 9, 12, 17, 12, 9, 7, 9,
             0, 4, 7, 12, 7, 4, 2, 4, -3, 0, 4, 7, 4, 0, -1, 0],
      bass: [-12, -12, -17, -17, -19, -19, -17, -17]
    },
    play: {
      bpm: 116, root: 57, leadType: 'triangle',
      lead: [0, 3, 7, 10, 12, null, 10, 7, 0, 3, 7, 12, 15, 12, 10, 7,
             5, 8, 12, 15, 12, null, 8, 5, 3, 7, 10, 12, 10, 7, 3, 0],
      bass: [-12, -12, -17, -17, -19, -19, -17, -17]
    },
    rush: {
      bpm: 144, root: 57, leadType: 'sawtooth',
      lead: [12, null, 10, 7, 12, null, 15, 12, 17, 15, 12, 10, 12, null, 10, 7,
             12, null, 10, 7, 12, 15, 19, 17, 15, 12, 10, 12, 10, 7, 5, 3],
      bass: [-12, -12, -12, -12, -17, -17, -17, -17]
    }
  };

  const Audio = {
    ctx: null,
    master: null,
    musicBus: null,
    sfxBus: null,
    muted: false,
    musicOn: false,
    musicTimer: null,
    nextStepTime: 0,
    stepIndex: 0,
    mood: 'menu',
    musicVolume: 0.26,

    init() {
      if (this.ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        this.ctx = new AC();
      } catch (err) {
        this.ctx = null;
        return false;
      }
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicVolume;
      this.musicBus.connect(this.master);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.5;
      this.sfxBus.connect(this.master);
      return true;
    },

    resume() {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
    },

    setMuted(m) {
      this.muted = !!m;
      if (this.master) this.master.gain.value = this.muted ? 0 : 0.9;
    },

    isMuted() {
      return this.muted;
    },

    _tone(freq, dur, gain, type, when, bus) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const t0 = Math.max(when || 0, ctx.currentTime);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0003, gain), t0 + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(bus === 'music' ? this.musicBus : this.sfxBus);
      o.start(t0);
      o.stop(t0 + dur + 0.06);
    },

    _slide(freq, target, dur, gain, type, when) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const t0 = Math.max(when || 0, ctx.currentTime);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'sawtooth';
      o.frequency.setValueAtTime(freq, t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, target), t0 + dur);
      g.gain.setValueAtTime(Math.max(0.0003, gain), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(this.sfxBus);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    },

    _noise(dur, gain, filterFreq, when, q) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const t0 = Math.max(when || 0, ctx.currentTime);
      const sr = ctx.sampleRate;
      const len = Math.max(1, Math.floor(sr * dur));
      const buf = ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = filterFreq || 1200;
      f.Q.value = q || 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.sfxBus);
      src.start(t0);
    },

    /* ---------------- sound effects ---------------- */
    sfx(name) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      const T = this._tone.bind(this);
      switch (name) {
        case 'click':
          T(660, 0.07, 0.16, 'square', t);
          T(990, 0.05, 0.08, 'square', t + 0.03);
          break;
        case 'hover':
          T(520, 0.04, 0.07, 'triangle', t);
          break;
        case 'pickup':
          T(784, 0.12, 0.28, 'sine', t);
          T(988, 0.14, 0.26, 'sine', t + 0.08);
          T(1319, 0.22, 0.22, 'triangle', t + 0.16);
          break;
        case 'sparkle':
          T(1568, 0.09, 0.12, 'sine', t);
          T(2093, 0.1, 0.1, 'sine', t + 0.06);
          T(2637, 0.14, 0.08, 'sine', t + 0.12);
          break;
        case 'correct':
          [72, 76, 79, 84].forEach(function (m, i) {
            T(mtof(m), 0.24, 0.24, 'triangle', t + i * 0.085);
          });
          break;
        case 'wrong':
          this._slide(320, 110, 0.34, 0.22, 'sawtooth', t);
          T(150, 0.18, 0.1, 'square', t + 0.12);
          break;
        case 'distraction':
          this._noise(0.3, 0.2, 900, t);
          this._slide(420, 140, 0.36, 0.2, 'square', t);
          T(220, 0.12, 0.14, 'square', t + 0.18);
          break;
        case 'door':
          this._noise(0.28, 0.14, 420, t, 1.2);
          T(196, 0.18, 0.2, 'triangle', t + 0.05);
          T(294, 0.26, 0.18, 'triangle', t + 0.16);
          break;
        case 'unlock':
          T(659, 0.09, 0.2, 'square', t);
          T(880, 0.09, 0.2, 'square', t + 0.09);
          T(1175, 0.22, 0.22, 'triangle', t + 0.19);
          break;
        case 'keypad':
          T(880, 0.05, 0.14, 'square', t);
          break;
        case 'warn':
          T(880, 0.16, 0.26, 'square', t);
          T(880, 0.16, 0.26, 'square', t + 0.24);
          break;
        case 'tick':
          T(1200, 0.05, 0.12, 'square', t);
          break;
        case 'victory':
          [72, 76, 79, 84, 88, 91, 96].forEach(function (m, i) {
            T(mtof(m), 0.34, 0.26, 'triangle', t + i * 0.11);
            T(mtof(m - 12), 0.3, 0.12, 'sine', t + i * 0.11);
          });
          this._noise(0.5, 0.1, 3000, t + 0.5, 0.6);
          break;
        case 'gameover':
          [64, 62, 59, 55, 52, 47].forEach(function (m, i) {
            T(mtof(m), 0.4, 0.24, 'triangle', t + i * 0.16);
          });
          this._slide(220, 60, 0.9, 0.16, 'sawtooth', t + 0.3);
          break;
        case 'levelup':
          [67, 71, 74, 79].forEach(function (m, i) {
            T(mtof(m), 0.3, 0.24, 'triangle', t + i * 0.1);
          });
          break;
        default:
          break;
      }
    },

    /* ---------------- background music ---------------- */
    startMusic(mood) {
      if (!this.init()) return;
      this.resume();
      this.mood = MOODS[mood] ? mood : 'menu';
      this.musicOn = true;
      this.stepIndex = 0;
      this.nextStepTime = this.ctx.currentTime + 0.12;
      if (!this.musicTimer) {
        const self = this;
        this.musicTimer = setInterval(function () { self._schedule(); }, 55);
      }
    },

    setMood(mood) {
      if (!MOODS[mood]) return;
      if (this.mood === mood) return;
      this.mood = mood;
      this.stepIndex = 0;
      if (this.ctx) this.nextStepTime = this.ctx.currentTime + 0.08;
    },

    stopMusic() {
      this.musicOn = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    },

    _schedule() {
      if (!this.musicOn || !this.ctx) return;
      const track = MOODS[this.mood] || MOODS.menu;
      const stepDur = 60 / track.bpm / 2;
      const horizon = this.ctx.currentTime + 0.3;
      let guard = 0;
      while (this.nextStepTime < horizon && guard < 16) {
        this._playStep(track, this.stepIndex, this.nextStepTime, stepDur);
        this.stepIndex++;
        this.nextStepTime += stepDur;
        guard++;
      }
      if (this.nextStepTime < this.ctx.currentTime) {
        this.nextStepTime = this.ctx.currentTime + 0.05;
      }
    },

    _playStep(track, i, when, stepDur) {
      const lead = track.lead[i % track.lead.length];
      if (lead !== null && lead !== undefined) {
        const f = mtof(track.root + lead);
        this._tone(f, stepDur * 1.7, 0.15, track.leadType, when, 'music');
        this._tone(f * 2, stepDur * 1.1, 0.045, 'sine', when, 'music');
      }
      // bass every two steps
      if (i % 2 === 0) {
        const b = track.bass[Math.floor(i / 2) % track.bass.length];
        if (b !== null && b !== undefined) {
          this._tone(mtof(track.root + b), stepDur * 3.4, 0.2, 'sine', when, 'music');
        }
      }
      // soft percussive tick on off-beats
      if (i % 2 === 1) {
        this._tone(2400, 0.035, 0.035, 'square', when, 'music');
      }
      if (i % 4 === 0) {
        this._tone(120, 0.09, 0.06, 'sine', when, 'music');
      }
    }
  };

  ETD.Audio = Audio;
})(window.ETD);
