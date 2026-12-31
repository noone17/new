/* =============================================
   fireworks.js – Canvas Fireworks Engine
   ============================================= */

class FireworksEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx    = this.canvas.getContext('2d');
    this.particles = [];
    this.rockets   = [];
    this.running   = false;
    this.autoLaunch = null;
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    if (!this.canvas) return;
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.w = this.canvas.width;
    this.h = this.canvas.height;
  }

  _rand(min, max) { return Math.random() * (max - min) + min; }

  _hsl(h, s, l, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; }

  launch(x, y) {
    if (!this.ctx) return;
    const hue        = this._rand(0, 360);
    const count      = Math.floor(this._rand(80, 140));
    const isStar     = Math.random() > 0.5;

    for (let i = 0; i < count; i++) {
      const angle  = (Math.PI * 2 / count) * i + this._rand(-0.1, 0.1);
      const speed  = isStar
        ? this._rand(1.5, 5) * (i % 3 === 0 ? 1.6 : 1)
        : this._rand(1.5, 6);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const life   = this._rand(0.6, 1.0);
      const size   = this._rand(1.5, isStar && i % 3 === 0 ? 4 : 2.5);

      this.particles.push({
        x, y, vx, vy,
        life, maxLife: life,
        size, hue,
        saturation: this._rand(80, 100),
        lightness:  this._rand(55, 75),
        trail: [],
        gravity: 0.055 + Math.random() * 0.02,
        fade: 0,
      });
    }

    // Centre flash
    this.particles.push({
      x, y, vx: 0, vy: 0,
      life: 0.4, maxLife: 0.4,
      size: 12, hue,
      saturation: 20, lightness: 95,
      trail: [], gravity: 0, fade: 0, flash: true,
    });
  }

  launchRocket(targetX, targetY) {
    if (!this.ctx) return;
    this.rockets.push({
      x: targetX + this._rand(-80, 80),
      y: this.h + 10,
      tx: targetX, ty: targetY,
      vx: (targetX - (targetX + this._rand(-80, 80))) * 0.04,
      vy: this._rand(-18, -14),
      trail: [],
    });
  }

  startSlow() {
    if (this.running) return;
    this.running = true;
    this._slowMode = true;
    this._loop();
    this.autoLaunch = setInterval(() => {
      const x = this._rand(this.w * 0.05, this.w * 0.95);
      const y = this._rand(this.h * 0.1, this.h * 0.5);
      this.launch(x, y);
    }, 2800);
  }

  startMedium() {
    // Upgrade from slow to medium — just speed up interval
    if (this.autoLaunch) { clearInterval(this.autoLaunch); this.autoLaunch = null; }
    this.autoLaunch = setInterval(() => {
      const x = this._rand(this.w * 0.08, this.w * 0.92);
      const y = this._rand(this.h * 0.1, this.h * 0.45);
      this.launch(x, y);
    }, 1400);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._loop();
    this.autoLaunch = setInterval(() => {
      const x = this._rand(this.w * 0.1, this.w * 0.9);
      const y = this._rand(this.h * 0.1, this.h * 0.5);
      this.launch(x, y);
    }, 1200);
  }

  startCountdownBurst() {
    // Single big burst at center
    this.launch(this.w * 0.5, this.h * 0.3);
    setTimeout(() => { this.launch(this.w * 0.3, this.h * 0.25); }, 300);
    setTimeout(() => { this.launch(this.w * 0.7, this.h * 0.28); }, 600);
    setTimeout(() => { this.launch(this.w * 0.5, this.h * 0.2); }, 900);
    // Then begin full show
    setTimeout(() => { this.start(); }, 1200);
  }

  stop() {
    this.running = false;
    if (this.autoLaunch) { clearInterval(this.autoLaunch); this.autoLaunch = null; }
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.particles = [];
    this.rockets   = [];
  }

  _loop() {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;

    ctx.fillStyle = 'rgba(5,8,20,0.22)';
    ctx.fillRect(0, 0, this.w, this.h);

    // Update & draw rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.vy += 0.3;
      r.x  += r.vx;
      r.y  += r.vy;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      // Trail
      r.trail.forEach((pt, idx) => {
        const a = idx / r.trail.length * 0.6;
        ctx.fillStyle = `rgba(255,220,100,${a})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2); ctx.fill();
      });

      ctx.fillStyle = '#FFF5CC';
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2); ctx.fill();

      if (r.vy >= 0 || r.y <= r.ty) {
        this.launch(r.x, r.y);
        this.rockets.splice(i, 1);
      }
    }

    // Update & draw particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= 0.016;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }

      const alpha = p.life / p.maxLife;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x  += p.vx;
      p.y  += p.vy;

      if (!p.flash) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();
        // Trail
        p.trail.forEach((pt, idx) => {
          const ta = (idx / p.trail.length) * alpha * 0.4;
          ctx.fillStyle = this._hsl(p.hue, p.saturation, p.lightness, ta);
          ctx.beginPath(); ctx.arc(pt.x, pt.y, p.size * 0.5, 0, Math.PI * 2); ctx.fill();
        });
      }

      ctx.globalAlpha = p.flash ? alpha * 0.9 : alpha;
      ctx.fillStyle = this._hsl(p.hue, p.saturation, p.lightness);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.flash ? p.size * alpha : p.size, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(() => this._loop());
  }
}

window.FireworksEngine = FireworksEngine;
