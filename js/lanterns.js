/* ═══════════════════════════════════════════════════
   lanterns.js  –  Sky Lantern Particle System
   200+ simultaneously visible lanterns
   Three depth layers for parallax perspective
   Original artwork. No copyrighted content.
   ═══════════════════════════════════════════════════ */

class LanternParticle {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.w = canvas.width;
    this.h = canvas.height;
    this._init(opts);
  }

  _init(opts = {}) {
    const isSeed   = opts.isSeed   || false;
    const depthHint = opts.depth !== undefined ? opts.depth : null;

    // Three distinct depth layers: 0=far(small), 1=mid, 2=near(large)
    this.depthLayer = depthHint !== null
      ? depthHint
      : (Math.random() < 0.5 ? 0 : (Math.random() < 0.6 ? 1 : 2));

    // Scale and speed by layer
    const layerProps = [
      { sMin:0.18, sMax:0.42, vMin:0.20, vMax:0.60, alphaMax:0.55, driftAmp:0.3 }, // far
      { sMin:0.42, sMax:0.75, vMin:0.40, vMax:0.95, alphaMax:0.75, driftAmp:0.5 }, // mid
      { sMin:0.75, sMax:1.30, vMin:0.70, vMax:1.40, alphaMax:0.90, driftAmp:0.7 }, // near
    ];
    const lp = layerProps[this.depthLayer];

    this.scale = lp.sMin + Math.random() * (lp.sMax - lp.sMin);

    // Spawn position
    if (isSeed) {
      this.x = Math.random() * this.w;
      this.y = this.h * (0.2 + Math.random() * 0.75);
    } else {
      // Spawn from bottom 30%, occasionally from sides
      const fromSide = Math.random() < 0.08;
      this.x = fromSide
        ? (Math.random() < 0.5 ? -40 : this.w + 40)
        : Math.random() * this.w;
      this.y = this.h + Math.random() * 60;
    }

    this.vy = -(lp.vMin + Math.random() * (lp.vMax - lp.vMin));
    this.vx = (Math.random() - 0.5) * 0.5;

    // Natural wobble
    this.wobble      = Math.random() * Math.PI * 2;
    this.wobbleSpeed = 0.012 + Math.random() * 0.025;
    this.wobbleAmp   = 0.008 + Math.random() * 0.012;
    this.sway        = (Math.random() - 0.5) * 0.25;
    this.swayPhase   = Math.random() * Math.PI * 2;
    this.swaySpeed   = 0.008 + Math.random() * 0.012;

    // Slight rotation
    this.rot      = (Math.random() - 0.5) * 0.15;
    this.rotSpeed = (Math.random() - 0.5) * 0.003;

    // Warm golden palette variation
    const hues = [30, 36, 42, 26, 48, 22, 55];
    this.hue  = hues[Math.floor(Math.random() * hues.length)] + (Math.random()-0.5)*6;
    this.sat  = 85 + Math.random() * 15;
    this.lum  = 52 + Math.random() * 22;

    // Pulsing glow
    this.glowPhase = Math.random() * Math.PI * 2;
    this.glowSpeed = 0.02 + Math.random() * 0.025;

    // Lifecycle
    this.alpha    = 0;
    this.maxAlpha = lp.alphaMax * (0.75 + Math.random() * 0.25);
    this.fadeIn   = true;
    this.fadeOut  = false;
    this.dead     = false;
  }

  update() {
    // Wobble
    this.wobble    += this.wobbleSpeed;
    this.swayPhase += this.swaySpeed;
    this.vx += Math.sin(this.wobble) * this.wobbleAmp;
    this.vx += Math.sin(this.swayPhase) * this.sway * 0.015;
    this.vx = Math.max(-1.0, Math.min(1.0, this.vx));
    this.rot += this.rotSpeed;
    this.glowPhase += this.glowSpeed;

    this.x += this.vx;
    this.y += this.vy;

    // Fade in
    if (this.fadeIn) {
      this.alpha += 0.007;
      if (this.alpha >= this.maxAlpha) { this.alpha = this.maxAlpha; this.fadeIn = false; }
    }

    // Begin fade when near top 10%
    if (!this.fadeOut && this.y < this.h * 0.1) this.fadeOut = true;

    if (this.fadeOut) {
      this.alpha -= 0.005;
      if (this.alpha <= 0) { this.alpha = 0; this.dead = true; }
    }

    // Horizontal wrap
    if (this.x < -60) this.x = this.w + 55;
    if (this.x > this.w + 60) this.x = -55;
  }

  draw(ctx) {
    if (this.alpha <= 0.005) return;
    const glowBoost = 1 + Math.sin(this.glowPhase) * 0.18;

    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.scale(this.scale, this.scale);

    this._drawBody(ctx, glowBoost);
    ctx.restore();
  }

  _drawBody(ctx, glowBoost) {
    const W = 20, H = 32; // base dimensions

    // === Outer atmosphere glow ===
    const halo = ctx.createRadialGradient(0, 0, W*0.3, 0, 0, W * 3.2);
    halo.addColorStop(0, `hsla(${this.hue},${this.sat}%,${this.lum+22}%,${0.55 * glowBoost})`);
    halo.addColorStop(0.35, `hsla(${this.hue},${this.sat}%,${this.lum+10}%,${0.18})`);
    halo.addColorStop(0.65, `hsla(${this.hue-5},70%,55%,0.07)`);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 0, W * 3.2, H * 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // === Main body ===
    const body = ctx.createLinearGradient(-W * 0.9, -H * 0.5, W * 0.9, H * 0.5);
    body.addColorStop(0, `hsla(${this.hue+12},100%,${this.lum+28}%,1)`);
    body.addColorStop(0.3, `hsla(${this.hue+6},${this.sat}%,${this.lum+15}%,1)`);
    body.addColorStop(0.65, `hsla(${this.hue},${this.sat}%,${this.lum}%,1)`);
    body.addColorStop(1, `hsla(${this.hue-12},${this.sat-12}%,${this.lum-18}%,1)`);
    ctx.fillStyle = body;

    ctx.beginPath();
    ctx.moveTo(-W * 0.52, -H * 0.52);
    ctx.bezierCurveTo(-W * 0.95, -H * 0.12, -W * 0.95,  H * 0.12, -W * 0.52,  H * 0.52);
    ctx.bezierCurveTo(-W * 0.14,  H * 0.68,  W * 0.14,  H * 0.68,  W * 0.52,  H * 0.52);
    ctx.bezierCurveTo( W * 0.95,  H * 0.12,  W * 0.95, -H * 0.12,  W * 0.52, -H * 0.52);
    ctx.bezierCurveTo( W * 0.14, -H * 0.68, -W * 0.14, -H * 0.68, -W * 0.52, -H * 0.52);
    ctx.closePath();
    ctx.fill();

    // === Vertical ribs ===
    ctx.strokeStyle = `hsla(${this.hue-18},65%,32%,0.5)`;
    ctx.lineWidth = 0.6;
    for (let r = -1; r <= 1; r++) {
      const rx = r * W * 0.42;
      ctx.beginPath();
      ctx.moveTo(rx * 0.6, -H * 0.57);
      ctx.bezierCurveTo(rx, -H * 0.12, rx, H * 0.12, rx * 0.6, H * 0.57);
      ctx.stroke();
    }

    // === Horizontal middle band ===
    ctx.strokeStyle = `hsla(${this.hue-10},60%,38%,0.35)`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-W * 0.9, 0); ctx.lineTo(W * 0.9, 0); ctx.stroke();

    // === Top cap ===
    ctx.fillStyle = `hsla(${this.hue-22},55%,28%,1)`;
    ctx.beginPath(); ctx.ellipse(0, -H * 0.56, W * 0.55, H * 0.1, 0, 0, Math.PI*2); ctx.fill();

    // === Bottom cap ===
    ctx.fillStyle = `hsla(${this.hue-22},55%,28%,1)`;
    ctx.beginPath(); ctx.ellipse(0, H * 0.56, W * 0.55, H * 0.1, 0, 0, Math.PI*2); ctx.fill();

    // === Inner warm glow ===
    const inner = ctx.createRadialGradient(-W * 0.1, -H * 0.05, 0, 0, 0, W * 0.75);
    inner.addColorStop(0, `hsla(52,100%,97%,${0.88 * glowBoost})`);
    inner.addColorStop(0.4, `hsla(48,100%,82%,${0.5 * glowBoost})`);
    inner.addColorStop(1, 'transparent');
    ctx.fillStyle = inner;
    ctx.beginPath(); ctx.ellipse(0, 0, W * 0.72, H * 0.62, 0, 0, Math.PI*2); ctx.fill();

    // === Hanging strings ===
    ctx.strokeStyle = `hsla(${this.hue-22},48%,22%,0.9)`;
    ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-W*0.32, H*0.62); ctx.lineTo(-W*0.44, H*1.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,         H*0.66); ctx.lineTo(0,         H*1.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( W*0.32, H*0.62); ctx.lineTo( W*0.44, H*1.18); ctx.stroke();
  }
}

/* ──────────────────────────────────────────────────
   LanternSystem  –  manages the full field
   ────────────────────────────────────────────────── */
class LanternSystem {
  constructor(canvasId) {
    this.canvas   = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx      = this.canvas.getContext('2d');
    this.lanterns = [];
    this.running  = false;
    this.phase    = 'idle';

    // Spawn control
    this.frame       = 0;
    this.spawnRate   = 0;   // lanterns per second
    this.maxLanterns = this._calcMax();

    // Camera
    this.cameraY     = 0;
    this.cameraTarget = 0;

    // Firework particles
    this.fwParticles = [];
    this.fwTimer     = 0;

    // Atmospheric haze
    this.haze = 0;

    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _calcMax() {
    const mobile = window.innerWidth < 600;
    return mobile ? 120 : 240;
  }

  _resize() {
    if (!this.canvas) return;
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.w = this.canvas.width;
    this.h = this.canvas.height;
    this.maxLanterns = this._calcMax();
  }

  _rand(min, max) { return Math.random() * (max - min) + min; }

  /* ── Public API ── */

  start() {
    if (this.running) return;
    this.running   = true;
    this.phase     = 'intro';
    this.spawnRate = 3;

    // Seed lanterns already in various positions
    const seedCount = Math.floor(this.maxLanterns * 0.4);
    for (let i = 0; i < seedCount; i++) {
      this.lanterns.push(new LanternParticle(this.canvas, {
        isSeed: true,
        depth: i % 3,
      }));
    }

    requestAnimationFrame(() => this._loop());
  }

  stop() {
    this.running = false;
    if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
    this.lanterns    = [];
    this.fwParticles = [];
  }

  startFinale() {
    this.phase        = 'finale';
    this.spawnRate    = 8;
    this.cameraTarget = -this.h * 0.28;
    this.haze         = 1;
    // Increase max for finale
    this.maxLanterns = Math.floor(this._calcMax() * 1.0);
    // Start periodic fireworks
    this._scheduleFirework();
  }

  _scheduleFirework() {
    if (!this.running) return;
    this._launchFirework();
    setTimeout(() => this._scheduleFirework(), 1600 + Math.random()*1200);
  }

  _launchFirework() {
    const x   = this._rand(this.w * 0.08, this.w * 0.92);
    const y   = this._rand(this.h * 0.05, this.h * 0.42);
    const hue = this._rand(0, 360);
    const cnt = 70 + Math.floor(Math.random() * 50);
    for (let i = 0; i < cnt; i++) {
      const angle = (Math.PI*2/cnt)*i + this._rand(-0.05,0.05);
      const speed = this._rand(1.4, 4.5);
      this.fwParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: this._rand(0.5, 0.9),
        maxLife: 0.9,
        hue, hue2: hue + this._rand(-30,30),
        size: this._rand(1.2, 3),
        trail: [],
      });
    }
    // Centre flash
    this.fwParticles.push({
      x, y, vx:0, vy:0,
      life:0.3, maxLife:0.3,
      hue, size: 14, flash:true,
    });
  }

  /* ── Main loop ── */

  _loop() {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;
    this.frame++;

    // Smooth camera movement
    this.cameraY += (this.cameraTarget - this.cameraY) * 0.004;

    ctx.clearRect(0, 0, this.w, this.h);
    ctx.save();
    ctx.translate(0, this.cameraY);

    // ── Firework particles (behind lanterns) ──
    this._updateFireworks(ctx);

    // ── Ground glow (village below) ──
    if (this.phase === 'finale') {
      const groundGlow = ctx.createLinearGradient(0, this.h*0.65, 0, this.h*0.80);
      groundGlow.addColorStop(0, 'rgba(255,110,20,0.10)');
      groundGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = groundGlow;
      ctx.fillRect(0, this.h*0.65, this.w, this.h*0.15);
    }

    // ── Atmospheric haze between depth layers ──
    if (this.haze > 0) {
      const hazeG = ctx.createLinearGradient(0, this.h*0.3, 0, this.h*0.7);
      hazeG.addColorStop(0,'transparent');
      hazeG.addColorStop(0.5,`rgba(255,140,30,${0.04*this.haze})`);
      hazeG.addColorStop(1,'transparent');
      ctx.fillStyle = hazeG;
      ctx.fillRect(0, this.h*0.3, this.w, this.h*0.4);
    }

    // ── Spawn lanterns ──
    // spawnRate = per second at 60fps
    const spawnInterval = Math.max(1, Math.floor(60 / this.spawnRate));
    if (this.frame % spawnInterval === 0 && this.lanterns.length < this.maxLanterns) {
      const toSpawn = this.phase === 'finale' ? 3 : 1;
      for (let s = 0; s < toSpawn && this.lanterns.length < this.maxLanterns; s++) {
        const depth = Math.random() < 0.45 ? 0 : (Math.random() < 0.6 ? 1 : 2);
        this.lanterns.push(new LanternParticle(this.canvas, { depth }));
      }
    }

    // ── Draw lanterns back to front (depth 0 → 1 → 2) ──
    // Sort each frame is expensive; instead draw by layer order
    const layers = [[], [], []];
    for (const l of this.lanterns) layers[l.depthLayer].push(l);

    for (let layer = 0; layer < 3; layer++) {
      for (let i = layers[layer].length - 1; i >= 0; i--) {
        const l = layers[layer][i];
        l.w = this.w; l.h = this.h;
        l.update();
        if (l.dead) { layers[layer].splice(i, 1); continue; }
        l.draw(ctx);
      }
    }

    // Rebuild flat list from layers (remove dead)
    this.lanterns = [...layers[0], ...layers[1], ...layers[2]];

    ctx.restore();

    requestAnimationFrame(() => this._loop());
  }

  _updateFireworks(ctx) {
    for (let i = this.fwParticles.length - 1; i >= 0; i--) {
      const p = this.fwParticles[i];
      p.life -= 0.016;
      if (p.life <= 0) { this.fwParticles.splice(i, 1); continue; }
      const alpha = p.life / p.maxLife;

      if (!p.flash) {
        p.vy += 0.045;
        p.vx *= 0.986;
        p.vy *= 0.986;
        p.x  += p.vx;
        p.y  += p.vy;
        // Trail
        if (!p.trail) p.trail = [];
        p.trail.push({x:p.x, y:p.y});
        if (p.trail.length > 5) p.trail.shift();
        p.trail.forEach((pt, idx) => {
          const ta = (idx/p.trail.length)*alpha*0.3;
          ctx.fillStyle = `hsla(${p.hue},100%,70%,${ta})`;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, p.size*0.4, 0, Math.PI*2); ctx.fill();
        });
      }

      ctx.globalAlpha = p.flash ? alpha * 0.9 : alpha;
      const ch = p.flash ? p.hue : (p.hue + (1-alpha)*30);
      ctx.fillStyle = p.flash
        ? `hsla(${p.hue},20%,98%,1)`
        : `hsla(${ch},100%,72%,1)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.flash ? p.size * alpha : p.size, 0, Math.PI*2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

window.LanternSystem = LanternSystem;
