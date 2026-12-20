// MELODY WORLD — Real HTML5 Audio + Web Audio Studio Synthesizer + Analyser Engine
import { getFullAudioUrl, getPreviewAudioUrl, getVerifiedAudioDuration } from './data.js';

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seed) {
  let s = seed || 1234567;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function encodeWavFromStereo(left, right, sampleRate) {
  const numFrames = left.length;
  const buffer = new ArrayBuffer(44 + numFrames * 4);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numFrames * 4, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 2, true); // Stereo
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true); // byte rate
  view.setUint16(32, 4, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, numFrames * 4, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    view.setInt16(offset + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 4;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

// Synthesizes a multi-layered polyphonic royalty-free studio track into a playable WAV Blob URL
export function synthesizeTrackWavUrl(song) {
  const sampleRate = 22050;
  const durationSec = Math.max(24, Math.min(72, song.duration || 54));
  const totalSamples = Math.floor(sampleRate * durationSec);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const rng = createPrng(hashString(song.id + song.title));
  const bpm = song.bpm || 96;
  const beatSec = 60 / bpm;
  const stepSec = beatSec / 2; // 8th-note grid
  const totalSteps = Math.floor(durationSec / stepSec);
  const scale = song.scale || [0, 2, 4, 7, 9];
  const root = song.rootMidi || 60;
  const style = song.synthStyle || 'raga';

  // Build musical 8-bar chord progression (offsets in scale degrees)
  const progTemplates = [
    [0, 3, 4, 2],
    [0, 4, 2, 3],
    [0, 2, 3, 4],
    [0, 1, 3, 2],
  ];
  const prog = progTemplates[Math.floor(rng() * progTemplates.length)];

  // Generate 2 memorable repeating motif phrases (A and B)
  const makeMotif = () => {
    const m = [];
    let deg = Math.floor(rng() * scale.length);
    for (let i = 0; i < 16; i++) {
      const rest = rng() < 0.24;
      if (rest) {
        m.push(null);
      } else {
        const jump = Math.floor(rng() * 5) - 2;
        deg = Math.max(-2, Math.min(scale.length + 3, deg + jump));
        const octShift = deg < 0 ? -12 : deg >= scale.length ? 12 : 0;
        const idx = ((deg % scale.length) + scale.length) % scale.length;
        m.push(root + 12 + octShift + scale[idx]);
      }
    }
    return m;
  };

  const motifA = makeMotif();
  const motifB = makeMotif();

  // Helper to add a soft-enveloped voice
  const addTone = (startTime, dur, freq, amp, pan, harmonicProfile) => {
    const startIdx = Math.floor(startTime * sampleRate);
    const len = Math.floor(dur * sampleRate);
    const endIdx = Math.min(totalSamples, startIdx + len);
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    const attack = Math.max(80, Math.floor(0.018 * sampleRate));

    for (let i = startIdx; i < endIdx; i++) {
      const local = i - startIdx;
      const t = local / sampleRate;
      const envA = local < attack ? local / attack : 1;
      const envD = Math.exp(-t * harmonicProfile.decay);
      const env = envA * envD;
      const vib = harmonicProfile.vibrato
        ? Math.sin(2 * Math.PI * 5.2 * t) * 0.004 * freq
        : 0;
      const phase = 2 * Math.PI * (freq + vib) * t;
      let sample = Math.sin(phase);
      if (harmonicProfile.h2) sample += harmonicProfile.h2 * Math.sin(phase * 2);
      if (harmonicProfile.h3) sample += harmonicProfile.h3 * Math.sin(phase * 3);
      if (harmonicProfile.warm) sample = Math.tanh(sample * 1.15);
      const v = sample * env * amp;
      left[i] += v * panL;
      right[i] += v * panR;
    }
  };

  // Percussion helpers
  const addKick = (startTime, amp) => {
    const startIdx = Math.floor(startTime * sampleRate);
    const len = Math.floor(0.22 * sampleRate);
    const endIdx = Math.min(totalSamples, startIdx + len);
    let phase = 0;
    for (let i = startIdx; i < endIdx; i++) {
      const t = (i - startIdx) / sampleRate;
      const f = 46 + 98 * Math.exp(-t * 28);
      phase += (2 * Math.PI * f) / sampleRate;
      const env = Math.exp(-t * 14);
      const val = Math.sin(phase) * env * amp;
      left[i] += val;
      right[i] += val;
    }
  };

  const addHat = (startTime, amp, pan) => {
    const startIdx = Math.floor(startTime * sampleRate);
    const len = Math.floor(0.055 * sampleRate);
    const endIdx = Math.min(totalSamples, startIdx + len);
    for (let i = startIdx; i < endIdx; i++) {
      const t = (i - startIdx) / sampleRate;
      const noise = (rng() * 2 - 1) * Math.exp(-t * 68) * amp;
      left[i] += noise * (pan <= 0 ? 1 : 0.7);
      right[i] += noise * (pan >= 0 ? 1 : 0.7);
    }
  };

  const addSnare = (startTime, amp) => {
    const startIdx = Math.floor(startTime * sampleRate);
    const len = Math.floor(0.14 * sampleRate);
    const endIdx = Math.min(totalSamples, startIdx + len);
    for (let i = startIdx; i < endIdx; i++) {
      const t = (i - startIdx) / sampleRate;
      const tone = Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 24) * 0.45;
      const snap = (rng() * 2 - 1) * Math.exp(-t * 28) * 0.55;
      const val = (tone + snap) * amp;
      left[i] += val;
      right[i] += val;
    }
  };

  const leadProfile =
    style === 'raga'
      ? { decay: 2.3, vibrato: true, h2: 0.22, h3: 0.08, warm: true }
      : style === 'synthpop'
      ? { decay: 3.1, vibrato: false, h2: 0.35, h3: 0.18, warm: true }
      : style === 'bhangra'
      ? { decay: 3.6, vibrato: true, h2: 0.4, h3: 0.14, warm: true }
      : { decay: 2.7, vibrato: false, h2: 0.18, h3: 0.05, warm: false };

  const padProfile = { decay: 0.85, vibrato: false, h2: 0.12, h3: 0.03, warm: false };
  const bassProfile = { decay: 2.8, vibrato: false, h2: 0.25, h3: 0.0, warm: true };

  // Render bar-by-bar musical arrangement
  for (let step = 0; step < totalSteps; step++) {
    const t = step * stepSec;
    const stepInBar = step % 8; // 8 eighth-notes per bar
    const barIdx = Math.floor(step / 8);
    const chordDeg = prog[barIdx % prog.length];
    const chordRootMidi = root - 12 + scale[chordDeg % scale.length];

    // Warm chord pad on beat 1 of every bar
    if (stepInBar === 0) {
      const tri1 = midiToFreq(chordRootMidi + 12);
      const tri2 = midiToFreq(chordRootMidi + 12 + scale[(chordDeg + 2) % scale.length]);
      const tri3 = midiToFreq(chordRootMidi + 19);
      addTone(t, beatSec * 3.9, tri1, 0.085, -0.35, padProfile);
      addTone(t, beatSec * 3.9, tri2, 0.075, 0.35, padProfile);
      addTone(t, beatSec * 3.9, tri3, 0.065, 0.0, padProfile);
    }

    // Bass groove
    if (stepInBar === 0 || stepInBar === 3 || (style === 'bhangra' && stepInBar === 6)) {
      addTone(t, stepSec * 1.8, midiToFreq(chordRootMidi - 12), 0.19, 0.0, bassProfile);
    }

    // Drums (intro bars 0-1 stay lighter, full groove from bar 2)
    if (barIdx >= 1) {
      if (stepInBar === 0 || (style === 'bhangra' && (stepInBar === 3 || stepInBar === 4))) {
        addKick(t, style === 'bhangra' ? 0.28 : 0.22);
      }
      if (stepInBar === 4 || (style === 'synthpop' && stepInBar === 2)) {
        if (stepInBar === 4) addSnare(t, 0.14);
        else addKick(t, 0.16);
      }
      if (step % 2 === 1 || style === 'synthpop') {
        addHat(t, 0.045, step % 2 === 0 ? -0.25 : 0.25);
      }
    }

    // Expressive melody motif (A for bars 0..3, B for bars 4..7)
    const section = Math.floor(barIdx / 2) % 2;
    const motif = section === 0 ? motifA : motifB;
    const noteMidi = motif[step % 16];
    if (noteMidi !== null && barIdx >= 0) {
      const pan = Math.sin(step * 0.4) * 0.28;
      addTone(t, stepSec * 1.9, midiToFreq(noteMidi), 0.16, pan, leadProfile);
    }
  }

  // Soft stereo delay & master fade-in/out for studio polish
  const delaySamples = Math.floor(stepSec * 1.5 * sampleRate);
  for (let i = delaySamples; i < totalSamples; i++) {
    left[i] += right[i - delaySamples] * 0.22;
    right[i] += left[i - delaySamples] * 0.22;
  }

  const fadeSamples = Math.floor(1.4 * sampleRate);
  for (let i = 0; i < totalSamples; i++) {
    let gain = 0.85;
    if (i < fadeSamples) gain *= i / fadeSamples;
    if (i > totalSamples - fadeSamples) gain *= (totalSamples - i) / fadeSamples;
    left[i] = Math.tanh(left[i] * gain);
    right[i] = Math.tanh(right[i] * gain);
  }

  const blob = encodeWavFromStereo(left, right, sampleRate);
  return URL.createObjectURL(blob);
}

export class MelodyAudioEngine {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.audio.crossOrigin = 'anonymous';
    this.audioCtx = null;
    this.analyser = null;
    this.sourceNode = null;
    this.wavCache = new Map();
    this.fallbackTried = new Set();
    this.currentSong = null;
    this.playbackKind = 'full';
    this.playRequestId = 0;
    this.isPlaying = false;
    this.volume = 0.8;
    this.muted = false;
    this.listeners = new Set();

    this.audio.volume = this.volume;

    this.audio.addEventListener('timeupdate', () => {
      this.emit('timeupdate', {
        currentTime: this.audio.currentTime || 0,
        duration: this.getDuration(),
      });
    });

    this.audio.addEventListener('loadedmetadata', () => {
      this.emit('timeupdate', {
        currentTime: this.audio.currentTime || 0,
        duration: this.getDuration(),
      });
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.emit('statechange', this.getState());
    });

    this.audio.addEventListener('ended', () => {
      this.isPlaying = false;
      this.emit('ended', this.currentSong);
    });

    this.audio.addEventListener('error', () => {
      const song = this.currentSong;
      const fullUrl = getFullAudioUrl(song);
      if (song && fullUrl && !song.isUpload && !song.isHeroMovieSong && !this.fallbackTried.has(song.id)) {
        this.fallbackTried.add(song.id);
        if (!this.wavCache.has(song.id)) {
          this.wavCache.set(song.id, synthesizeTrackWavUrl(song));
        }
        this.audio.src = this.wavCache.get(song.id);
        this.audio.currentTime = 0;
        this.audio.play().catch(() => {
          this.isPlaying = false;
          this.emit('statechange', this.getState());
        });
        return;
      }
      this.isPlaying = false;
      this.emit('error', 'Audio playback unavailable for this track. Use the official YouTube or Apple Music links.');
      this.emit('statechange', this.getState());
    });
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event, payload) {
    this.listeners.forEach((fn) => {
      try {
        fn(event, payload);
      } catch (err) {
        console.error('Audio listener error:', err);
      }
    });
  }

  ensureAudioGraph() {
    if (this.audioCtx) {
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      this.audioCtx = new Ctx();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.sourceNode = this.audioCtx.createMediaElementSource(this.audio);
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
    } catch {
      this.analyser = null;
    }
  }

  resolveTrackSrc(song, mode = 'auto') {
    if (!song) return '';
    const fullUrl = getFullAudioUrl(song);
    const previewUrl = getPreviewAudioUrl(song);

    if (mode === 'full') {
      if (fullUrl && !this.fallbackTried.has(song.id)) {
        return fullUrl;
      }
      if (!song.isHeroMovieSong && !song.isUpload && this.wavCache.has(song.id)) {
        return this.wavCache.get(song.id);
      }
      return '';
    }

    if (mode === 'preview') {
      return previewUrl || '';
    }

    if (fullUrl && !this.fallbackTried.has(song.id)) {
      return fullUrl;
    }
    if (previewUrl) {
      return previewUrl;
    }
    if (song.isHeroMovieSong || song.isUpload) {
      return '';
    }
    if (!this.wavCache.has(song.id)) {
      const url = synthesizeTrackWavUrl(song);
      this.wavCache.set(song.id, url);
    }
    return this.wavCache.get(song.id);
  }

  async playSong(song, options = {}) {
    if (!song) return false;
    const mode = options.mode || 'auto';
    const reqId = ++this.playRequestId;
    this.ensureAudioGraph();
    const src = this.resolveTrackSrc(song, mode);
    if (!src) {
      this.audio.pause();
      this.isPlaying = false;
      this.emit(
        'error',
        mode === 'full'
          ? 'Full-length audio not available for this track.'
          : 'Audio playback unavailable for this track.'
      );
      this.emit('statechange', this.getState());
      return false;
    }

    const fullUrl = getFullAudioUrl(song);
    this.playbackKind = fullUrl && mode !== 'preview' ? 'full' : 'preview';
    const isSame = this.currentSong && this.currentSong.id === song.id && this.audio.src === src;
    this.currentSong = song;

    if (!isSame || !this.audio.src) {
      this.audio.src = src;
      this.audio.currentTime = 0;
    }

    try {
      await this.audio.play();
      if (reqId !== this.playRequestId) return false;
      this.isPlaying = true;
    } catch (err) {
      if (err?.name === 'AbortError' || reqId !== this.playRequestId) return false;
      this.isPlaying = false;
    }
    this.emit('statechange', this.getState());
    return this.isPlaying;
  }

  async togglePlay() {
    if (!this.currentSong) return;
    const reqId = ++this.playRequestId;
    this.ensureAudioGraph();
    if (this.audio.paused) {
      try {
        await this.audio.play();
        if (reqId !== this.playRequestId) return;
        this.isPlaying = true;
      } catch (err) {
        if (err?.name === 'AbortError' || reqId !== this.playRequestId) return;
        this.isPlaying = false;
      }
    } else {
      this.audio.pause();
      this.isPlaying = false;
    }
    this.emit('statechange', this.getState());
  }

  pause() {
    this.playRequestId++;
    this.audio.pause();
    this.isPlaying = false;
    this.emit('statechange', this.getState());
  }

  seekTo(seconds) {
    const dur = this.getDuration();
    if (!dur) return;
    this.audio.currentTime = Math.max(0, Math.min(dur, seconds));
    this.emit('timeupdate', {
      currentTime: this.audio.currentTime,
      duration: dur,
    });
  }

  setVolume(val) {
    const clamped = Math.max(0, Math.min(1, val));
    this.volume = clamped;
    this.muted = clamped === 0;
    this.audio.volume = clamped;
    this.audio.muted = this.muted;
    this.emit('volumechange', { volume: this.volume, muted: this.muted });
  }

  toggleMute() {
    this.muted = !this.muted;
    this.audio.muted = this.muted;
    this.emit('volumechange', { volume: this.volume, muted: this.muted });
  }

  getDuration() {
    if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
      return this.audio.duration;
    }
    return getVerifiedAudioDuration(this.currentSong);
  }

  getState() {
    return {
      currentSong: this.currentSong,
      isPlaying: this.isPlaying,
      currentTime: this.audio.currentTime || 0,
      duration: this.getDuration(),
      volume: this.volume,
      muted: this.muted,
    };
  }

  getFrequencyData(targetArray) {
    if (this.analyser && this.isPlaying) {
      this.analyser.getByteFrequencyData(targetArray);
      return true;
    }
    return false;
  }
}
