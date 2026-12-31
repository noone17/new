/* ═══════════════════════════════════════════════════
   photo.js  –  Photo frame reveal + petal particles
   Handles Scene 3 photo reveal logic.
   No external dependencies beyond Canvas 2D.
   ═══════════════════════════════════════════════════ */

class PhotoFrame {
  constructor() {
    this.wrap    = document.getElementById('photo-frame-wrap');
    this.canvas  = document.getElementById('photo-petal-canvas');
    this.ctx     = this.canvas ? this.canvas.getContext('2d') : null;
    this.petals  = [];
    this.running = false;
    this.raf     = null;
    this._sized  = false;
  }

  /* Show the frame with a fade + zoom reveal */
  reveal() {
    if (!this.wrap) return;
    this.wrap.classList.add('visible');
    this._startPetals();
  }

  /* Hide without destroying – used on scene exit */
  hide() {
    if (!this.wrap) return;
    this.wrap.classList.remove('visible');
    this._stopPetals();
  }

  /* ── Petal particle system ── */

  _startPetals() {
    if (this.running || !this.ctx) return;
    this._sizeCanvas();
    this.running = true;
    this.petals  = [];
    this._loop();
  }

  _stopPetals() {
    this.running = false;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.petals = [];
  }

  _sizeCanvas() {
    if (!this.canvas || !this.wrap) return;
    // Size to the wrap's bounding box + 40px padding on each side
    const rect = this.wrap.getBoundingClientRect();
    const pad  = 40;
    this.canvas.width  = rect.width  + pad * 2;
    this.canvas.height = rect.height + pad * 2;
    this.canvas.style.left   = `-${pad}px`;
    this.canvas.style.top    = `-${pad}px`;
    this.canvas.style.width  = `${rect.width  + pad * 2}px`;
    this.canvas.style.height = `${rect.height + pad * 2}px`;
    this._sized = true;
  }

  _spawnPetal() {
    if (!this.canvas) return;
    const W = this.canvas.width, H = this.canvas.height;
    const hue = 335 + Math.random() * 20;
    this.petals.push({
      x:    Math.random() * W,
      y:    -12,
      vx:   (Math.random() - 0.5) * 0.8,
      vy:   0.5 + Math.random() * 1.1,
      rot:  Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.06,
      size: Math.random() * 7 + 3,
      hue,
      alpha:  0,
      maxAlpha: 0.6 + Math.random() * 0.35,
      fadeIn:  true,
      drift:   (Math.random() - 0.5) * 0.4,
      driftPhase: Math.random() * Math.PI * 2,
    });
  }

  _loop() {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;
    const W = this.canvas.width, H = this.canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Spawn roughly 1 petal per 8 frames
    if (Math.random() < 0.125) this._spawnPetal();

    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      p.driftPhase += 0.03;
      p.vx += Math.sin(p.driftPhase) * p.drift * 0.04;
      p.vx = Math.max(-1.2, Math.min(1.2, p.vx));
      p.x  += p.vx;
      p.y  += p.vy;
      p.rot += p.rotV;

      if (p.fadeIn) {
        p.alpha += 0.04;
        if (p.alpha >= p.maxAlpha) { p.alpha = p.maxAlpha; p.fadeIn = false; }
      }
      if (p.y > H + 10) { this.petals.splice(i, 1); continue; }

      this._drawPetal(ctx, p);
    }

    this.raf = requestAnimationFrame(() => this._loop());
  }

  _drawPetal(ctx, p) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);

    const r = p.size;
    // Five-petal blossom
    for (let pIdx = 0; pIdx < 5; pIdx++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 / 5) * pIdx);
      ctx.fillStyle = `hsla(${p.hue},78%,80%,0.9)`;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.7, r * 0.42, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Centre
    ctx.fillStyle = `hsla(${p.hue + 10},50%,92%,0.8)`;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }
}

window.PhotoFrame = PhotoFrame;
