// MELODY WORLD — Real-Time Canvas Spectrum & Studio Visualizer

export class MelodyVisualizer {
  constructor(audioEngine) {
    this.audioEngine = audioEngine;
    this.bins = new Uint8Array(64);
    this.smoothed = new Float32Array(48);
    this.rafId = null;
    this.phase = 0;
  }

  start() {
    if (this.rafId) return;
    const loop = () => {
      this.drawFrame();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  sampleSpectrum() {
    const hasLive = this.audioEngine.getFrequencyData(this.bins);
    const isPlaying = this.audioEngine.isPlaying;
    this.phase += isPlaying ? 0.085 : 0.02;

    for (let i = 0; i < this.smoothed.length; i++) {
      let target = 0.04;
      if (hasLive) {
        // Map 48 bars across active lower/mid spectrum for vivid visual movement
        const binIdx = Math.min(this.bins.length - 1, Math.floor((i / this.smoothed.length) * 42));
        target = Math.max(0.05, this.bins[binIdx] / 255);
      } else if (isPlaying) {
        // Fallback organic harmonic curve if analyser is unavailable
        const wave =
          Math.sin(this.phase * 1.8 + i * 0.36) * 0.25 +
          Math.cos(this.phase * 1.1 - i * 0.22) * 0.2 +
          0.45;
        target = Math.max(0.08, Math.min(0.95, wave));
      }
      this.smoothed[i] += (target - this.smoothed[i]) * (isPlaying ? 0.28 : 0.12);
    }
  }

  drawMiniCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 120;
    const h = canvas.clientHeight || 28;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const barCount = 24;
    const gap = 2;
    const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#8b5cf6');
    grad.addColorStop(0.5, '#ec4899');
    grad.addColorStop(1, '#3b82f6');
    ctx.fillStyle = grad;

    for (let i = 0; i < barCount; i++) {
      const val = this.smoothed[i * 2] || 0.05;
      const barH = Math.max(3, val * (h - 2));
      const x = i * (barW + gap);
      const y = h - barH;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 2);
      ctx.fill();
    }
  }

  drawFullCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 180;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const barCount = 48;
    const gap = 4;
    const barW = Math.max(3, (w - gap * (barCount - 1)) / barCount);
    const centerY = h * 0.62;

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#8b5cf6');
    grad.addColorStop(0.5, '#ec4899');
    grad.addColorStop(1, '#3b82f6');

    for (let i = 0; i < barCount; i++) {
      const val = this.smoothed[i] || 0.05;
      const upH = Math.max(4, val * (h * 0.56));
      const downH = upH * 0.38;
      const x = i * (barW + gap);

      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(x, centerY - upH, barW, upH, 3);
      ctx.fill();

      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.roundRect(x, centerY + 3, barW, downH, 3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawFrame() {
    this.sampleSpectrum();
    const mini = document.getElementById('mw-mini-visualizer');
    const full = document.getElementById('mw-full-visualizer');
    if (mini) this.drawMiniCanvas(mini);
    if (full) this.drawFullCanvas(full);
  }
}
