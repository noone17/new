/* =============================================
   stars.js – Animated Star Twinkle Overlay
   Lightweight canvas drawn over all night scenes
   ============================================= */

class StarField {
  constructor(canvasId, starCount = 200) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx    = this.canvas.getContext('2d');
    this.stars  = [];
    this.raf    = null;
    this._resize();
    this._init(starCount);
    window.addEventListener('resize', () => { this._resize(); this._init(starCount); });
  }

  _resize() {
    if (!this.canvas) return;
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.w = this.canvas.width;
    this.h = this.canvas.height;
  }

  _init(count) {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x:    Math.random() * this.w,
        y:    Math.random() * this.h * 0.72,
        r:    Math.random() * 1.3 + 0.2,
        base: Math.random() * 0.5 + 0.1,
        phase: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.008,
      });
    }
  }

  start() {
    if (!this.canvas || this.raf) return;
    this._loop();
  }

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
  }

  _loop() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    for (const s of this.stars) {
      s.phase += s.speed;
      const alpha = s.base + Math.sin(s.phase) * s.base * 0.8;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = '#FFF8F0';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    this.raf = requestAnimationFrame(() => this._loop());
  }
}

window.StarField = StarField;
