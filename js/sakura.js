/* ═══════════════════════════════════════════════════
   sakura.js  –  Sakura System + ScenePainter
   All backgrounds drawn via Canvas 2D.
   Original artwork only. No copyrighted assets.
   ═══════════════════════════════════════════════════ */

/* ──────────────────────────────────────────────────
   SakuraSystem  –  CSS-animated petal divs
   ────────────────────────────────────────────────── */
class SakuraSystem {
  constructor(containerId, count = 22) {
    this.container = document.getElementById(containerId);
    this.count = count;
    this.petals = [];
    if (!this.container) return;
    this._injectKeyframes();
    this._spawn();
  }

  _rand(min, max) { return Math.random() * (max - min) + min; }

  _injectKeyframes() {
    if (document.getElementById('sakura-kf')) return;
    const s = document.createElement('style');
    s.id = 'sakura-kf';
    s.textContent = `
      @keyframes petalFall {
        0%   { opacity:0; transform:translateY(-28px) translateX(0) rotate(0deg) scale(1); }
        6%   { opacity:0.9; }
        80%  { opacity:0.55; }
        100% {
          opacity:0;
          transform:translateY(108vh) translateX(var(--petal-drift,55px)) rotate(620deg) scale(0.8);
        }
      }
    `;
    document.head.appendChild(s);
  }

  _petalSVG(hue) {
    const h = hue || (340 + Math.random() * 20);
    const fill1 = `hsl(${h},85%,82%)`;
    const fill2 = `hsl(${h},75%,88%)`;
    const enc = (s) => s.replace(/#/g,'%23').replace(/\s+/g,' ');
    return enc(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'>
      <ellipse cx='10' cy='5' rx='4' ry='6.5' fill='${fill1}' opacity='0.88' transform='rotate(0 10 10)'/>
      <ellipse cx='10' cy='5' rx='4' ry='6.5' fill='${fill2}' opacity='0.88' transform='rotate(72 10 10)'/>
      <ellipse cx='10' cy='5' rx='4' ry='6.5' fill='${fill1}' opacity='0.85' transform='rotate(144 10 10)'/>
      <ellipse cx='10' cy='5' rx='4' ry='6.5' fill='${fill2}' opacity='0.88' transform='rotate(216 10 10)'/>
      <ellipse cx='10' cy='5' rx='4' ry='6.5' fill='${fill1}' opacity='0.85' transform='rotate(288 10 10)'/>
      <circle cx='10' cy='10' r='2.2' fill='hsl(${h+5},60%,94%)'/>
    </svg>`);
  }

  _spawn() {
    for (let i = 0; i < this.count; i++) {
      const el = document.createElement('div');
      const size  = this._rand(8, 20);
      const startX = this._rand(-5, 105);
      const dur   = this._rand(9, 24);
      const delay = this._rand(0, 18);
      const drift = this._rand(-80, 80);
      const hue   = 335 + Math.random() * 25;

      el.style.cssText = `
        position:absolute;
        left:${startX}%;
        top:-28px;
        width:${size}px;
        height:${size}px;
        background-image:url("data:image/svg+xml,${this._petalSVG(hue)}");
        background-size:contain;
        background-repeat:no-repeat;
        animation:petalFall ${dur}s ${delay}s linear infinite;
        opacity:0;
        pointer-events:none;
        --petal-drift:${drift}px;
        will-change:transform,opacity;
      `;
      this.container.appendChild(el);
      this.petals.push(el);
    }
  }

  destroy() {
    this.petals.forEach(p => p.remove());
    this.petals = [];
  }
}

/* ──────────────────────────────────────────────────
   ScenePainter  –  Canvas art for each scene
   ────────────────────────────────────────────────── */
class ScenePainter {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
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

  /* ══════════════════════════════════════════════
     SCENE 1  –  Opening night village
     Pagoda skyline, torii gate, lanterns, moon
  ══════════════════════════════════════════════ */
  drawScene1() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this._resize();
    ctx.clearRect(0, 0, this.w, this.h);

    this._drawSkyGradient(ctx, ['#030818','#07112E','#0D1A45','#140E28','#070410']);
    this._drawStars(ctx, 280);
    this._drawMilkyWay(ctx);

    // Large moon top-right
    this._drawMoon(ctx, this.w * 0.73, this.h * 0.17, Math.min(this.w,this.h) * 0.1);

    // Mountain layers (back to front, lighter→darker)
    this._drawMountainLayer(ctx, [
      {x:0.0, peak:0.46, w:0.42, col:'#0A0E20', col2:'#0C1228'},
      {x:0.25,peak:0.52, w:0.44, col:'#080C1C', col2:'#0A0E22'},
      {x:0.55,peak:0.44, w:0.40, col:'#0D1130', col2:'#0F1535'},
      {x:0.70,peak:0.49, w:0.38, col:'#07090E', col2:'#09101A'},
    ]);
    this._drawMountainLayer(ctx, [
      {x:-0.05,peak:0.60,w:0.38, col:'#060810', col2:'#080A14'},
      {x:0.60, peak:0.56,w:0.48, col:'#060712', col2:'#07091A'},
    ]);

    // Ground / path
    this._drawGround(ctx, this.h * 0.78);

    // Village elements
    const bY = this.h * 0.78;
    const cx = this.w * 0.5;

    // Cherry blossom trees flanking
    this._drawSakuraTree(ctx, this.w * 0.06, bY, this.h * 0.33);
    this._drawSakuraTree(ctx, this.w * 0.95, bY, this.h * 0.29);
    this._drawSakuraTree(ctx, this.w * 0.14, bY, this.h * 0.24);

    // Pagoda (prominent)
    this._drawPagoda(ctx, cx - this.w * 0.11, bY, this.w * 0.095);
    // Second smaller pagoda behind
    this._drawPagoda(ctx, cx + this.w * 0.28, bY * 0.97, this.w * 0.055, 0.6);

    // Torii gate
    this._drawTorii(ctx, cx + this.w * 0.19, bY, this.w * 0.08);

    // Traditional houses
    this._drawHouse(ctx, cx - this.w * 0.38, bY, this.w * 0.14);
    this._drawHouse(ctx, cx + this.w * 0.07, bY, this.w * 0.11);
    this._drawHouse(ctx, cx - this.w * 0.22, bY, this.w * 0.09);

    // Lantern strings across rooftops
    this._drawLanternStrings(ctx, bY - this.h * 0.06);
    // Ground lanterns
    this._drawGroundLanternRow(ctx, bY);

    // Stone path
    this._drawStonePath(ctx, bY);

    // Atmospheric mist at horizon
    this._drawMist(ctx, bY - this.h * 0.05);
  }

  /* ══════════════════════════════════════════════
     SCENE 2  –  Festival street (Matsuri)
     Dense lantern rows, stalls, shrine arch,
     crowds of silhouettes, distant fireworks
  ══════════════════════════════════════════════ */
  drawScene2() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this._resize();
    ctx.clearRect(0, 0, this.w, this.h);

    this._drawSkyGradient(ctx, ['#020408','#060A18','#0E0A1E','#1A0810','#0E0405']);
    this._drawStars(ctx, 100);

    // Distant fireworks glow in sky
    this._drawFestivalSkyGlow(ctx);

    // Background shrine gate / silhouette
    const bY = this.h * 0.70;
    this._drawMountainLayer(ctx, [
      {x:0.0, peak:0.62, w:0.50, col:'#06060E', col2:'#08081A'},
      {x:0.5, peak:0.60, w:0.55, col:'#050508', col2:'#07070F'},
    ]);

    this._drawGround(ctx, bY, '#120808','#070303');

    // Large torii gate center background
    this._drawToriiLarge(ctx, this.w * 0.5, bY, this.w * 0.28);

    // Festival stalls both sides (more than before)
    const stallPositions = [0.08, 0.20, 0.32, 0.68, 0.80, 0.92];
    stallPositions.forEach(px => this._drawFestivalStall(ctx, this.w * px, bY));

    // Crowd silhouettes
    this._drawCrowd(ctx, bY);

    // Multiple lantern string rows at different heights
    for (let row = 0; row < 4; row++) {
      const ly = this.h * (0.28 + row * 0.1);
      this._drawLanternStrings(ctx, ly, 10 + row * 2);
    }

    // Festival banners / nobori flags
    this._drawFestivalBanners(ctx, bY);

    // Cherry blossom trees at edges
    this._drawSakuraTree(ctx, this.w * 0.03, bY, this.h * 0.28);
    this._drawSakuraTree(ctx, this.w * 0.98, bY, this.h * 0.26);

    // Distant fireworks bursts
    this._drawDistantFireworkBursts(ctx);

    // Ground stone path with glow
    this._drawStonePath(ctx, bY);
    this._drawMist(ctx, bY - this.h * 0.04);
  }

  /* ══════════════════════════════════════════════
     SCENE 3  –  Wooden bridge & river
     Moon reflection, sakura trees, lanterns,
     distant pagoda, mountains
  ══════════════════════════════════════════════ */
  drawScene3() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this._resize();
    ctx.clearRect(0, 0, this.w, this.h);

    this._drawSkyGradient(ctx, ['#02040E','#060D28','#0C1038','#08091A','#030408']);
    this._drawStars(ctx, 220);
    this._drawMilkyWay(ctx, 0.3);

    // Moon left-centre
    const moonX = this.w * 0.62, moonY = this.h * 0.21;
    this._drawMoon(ctx, moonX, moonY, Math.min(this.w,this.h) * 0.085);

    // Mountains
    this._drawMountainLayer(ctx, [
      {x:0.0, peak:0.50, w:0.45, col:'#06080F', col2:'#080B18'},
      {x:0.55,peak:0.52, w:0.50, col:'#05070C', col2:'#07090F'},
    ]);
    this._drawMountainLayer(ctx, [
      {x:0.0, peak:0.60, w:0.35, col:'#040508', col2:'#060810'},
      {x:0.70,peak:0.58, w:0.40, col:'#040508', col2:'#060810'},
    ]);

    // Distant pagoda silhouette right side
    this._drawPagoda(ctx, this.w * 0.82, this.h * 0.60, this.w * 0.045, 0.5);

    // Cherry blossom trees
    this._drawSakuraTree(ctx, this.w * 0.08, this.h * 0.78, this.h * 0.36);
    this._drawSakuraTree(ctx, this.w * 0.18, this.h * 0.78, this.h * 0.28);
    this._drawSakuraTree(ctx, this.w * 0.92, this.h * 0.78, this.h * 0.34);
    this._drawSakuraTree(ctx, this.w * 0.80, this.h * 0.78, this.h * 0.26);

    // Traditional houses each side
    this._drawHouse(ctx, this.w * 0.00, this.h * 0.78, this.w * 0.12);
    this._drawHouse(ctx, this.w * 0.86, this.h * 0.78, this.w * 0.14);

    // River (draws ground + reflection)
    this._drawRiver(ctx, moonX, moonY);

    // Bridge over river
    this._drawWoodenBridge(ctx, this.h * 0.78);

    // Lanterns along river banks
    this._drawGroundLanternRow(ctx, this.h * 0.78, 10);

    this._drawMist(ctx, this.h * 0.73);
  }

  /* ══════════════════════════════════════════════
     SCENE 4  –  Garden wishes scene
     Japanese garden, bonsai, lanterns, warm dusk
  ══════════════════════════════════════════════ */
  drawScene4() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this._resize();
    ctx.clearRect(0, 0, this.w, this.h);

    this._drawSkyGradient(ctx, ['#0D060E','#160A20','#1E0C18','#140810','#080408']);

    // Warm lantern glow fills background
    this._drawWarmAtmosphere(ctx);

    // Moon (smaller, low)
    this._drawMoon(ctx, this.w * 0.78, this.h * 0.28, Math.min(this.w,this.h) * 0.065);

    this._drawStars(ctx, 80);

    // Mountains distant
    this._drawMountainLayer(ctx, [
      {x:0.0, peak:0.60, w:0.55, col:'#0C060E', col2:'#100810'},
      {x:0.5, peak:0.58, w:0.55, col:'#0A0510', col2:'#0E0812'},
    ]);

    const bY = this.h * 0.78;
    this._drawGround(ctx, bY, '#120A08','#060305');

    // Japanese garden elements
    this._drawJapaneseGarden(ctx, bY);

    // Lantern strings + ground lanterns
    this._drawLanternStrings(ctx, bY - this.h * 0.1, 7);
    this._drawGroundLanternRow(ctx, bY, 8);
    this._drawMist(ctx, bY - this.h * 0.03);
  }

  /* ══════════════════════════════════════════════
     SCENE 5  –  Countdown & mountain overlook
     Large moon, pagoda, village glowing bright
  ══════════════════════════════════════════════ */
  drawScene5() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this._resize();
    ctx.clearRect(0, 0, this.w, this.h);
    this._drawSkyGradient(ctx, ['#010205','#030818','#06101E','#040208','#020105']);
    this._drawStars(ctx, 320);
    this._drawMilkyWay(ctx, 0.4);

    // Giant moon centre-top
    const moonR = Math.min(this.w,this.h) * 0.13;
    this._drawMoon(ctx, this.w * 0.50, this.h * 0.14, moonR);

    // Multiple mountain layers
    this._drawMountainLayer(ctx, [
      {x:-0.1, peak:0.52, w:0.50, col:'#07080F', col2:'#09091A'},
      {x:0.40, peak:0.60, w:0.55, col:'#060708', col2:'#08090E'},
      {x:0.65, peak:0.49, w:0.45, col:'#09090F', col2:'#0C0D18'},
    ]);
    this._drawMountainLayer(ctx, [
      {x:0.1,  peak:0.68, w:0.40, col:'#050508', col2:'#070710'},
      {x:0.55, peak:0.65, w:0.45, col:'#040406', col2:'#060608'},
    ]);

    const bY = this.h * 0.70;
    this._drawGround(ctx, bY, '#0E0808','#040202');

    // Village – bigger, more glowing for celebration
    const cx = this.w * 0.5;
    this._drawPagoda(ctx, cx - this.w * 0.08, bY, this.w * 0.11);
    this._drawPagoda(ctx, cx + this.w * 0.30, bY, this.w * 0.058, 0.7);
    this._drawTorii(ctx, cx - this.w * 0.28, bY, this.w * 0.09);
    this._drawHouse(ctx, cx - this.w * 0.45, bY, this.w * 0.16);
    this._drawHouse(ctx, cx + this.w * 0.12, bY, this.w * 0.14);
    this._drawSakuraTree(ctx, this.w * 0.03, bY, this.h * 0.3);
    this._drawSakuraTree(ctx, this.w * 0.95, bY, this.h * 0.28);
    this._drawLanternStrings(ctx, bY - this.h * 0.06, 12);
    this._drawGroundLanternRow(ctx, bY, 10);
    this._drawMist(ctx, bY - this.h * 0.05);

    // Golden glow from below (celebration atmosphere)
    const gg = ctx.createLinearGradient(0, bY - this.h*0.08, 0, bY);
    gg.addColorStop(0,'transparent');
    gg.addColorStop(1,'rgba(255,120,20,0.12)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, bY - this.h*0.08, this.w, this.h*0.08);
  }

  /* ══════════════════════════════════════════════
     SCENE 6  –  Sky lantern night
     Village silhouette, large moon, atmospheric
  ══════════════════════════════════════════════ */
  drawScene6() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this._resize();
    ctx.clearRect(0, 0, this.w, this.h);

    this._drawSkyGradient(ctx, ['#010103','#020406','#030508','#020304','#010202']);
    this._drawStars(ctx, 350);
    this._drawMilkyWay(ctx, 0.25);

    // Moon
    const moonR = Math.min(this.w,this.h) * 0.09;
    this._drawMoon(ctx, this.w * 0.50, this.h * 0.11, moonR);

    // Mountains very dark – lanterns are the light source
    this._drawMountainLayer(ctx, [
      {x:0.0, peak:0.65, w:0.50, col:'#040406', col2:'#050507'},
      {x:0.5, peak:0.63, w:0.55, col:'#030305', col2:'#040406'},
    ]);
    this._drawMountainLayer(ctx, [
      {x:0.0, peak:0.72, w:0.45, col:'#030304', col2:'#040405'},
      {x:0.55,peak:0.70, w:0.50, col:'#030304', col2:'#040405'},
    ]);

    const bY = this.h * 0.72;
    this._drawGround(ctx, bY, '#0A0808','#030203');

    const cx = this.w * 0.5;
    this._drawPagoda(ctx, cx, bY, this.w * 0.12, 0.85);
    this._drawTorii(ctx, cx - this.w * 0.28, bY, this.w * 0.08, 0.7);
    this._drawHouse(ctx, cx - this.w * 0.44, bY, this.w * 0.16, 0.7);
    this._drawHouse(ctx, cx + this.w * 0.18, bY, this.w * 0.14, 0.7);
    this._drawSakuraTree(ctx, this.w * 0.04, bY, this.h * 0.28, 0.5);
    this._drawSakuraTree(ctx, this.w * 0.96, bY, this.h * 0.26, 0.5);
    this._drawGroundLanternRow(ctx, bY, 8, 0.6);

    // River with lantern reflections
    this._drawRiverScene6(ctx, bY);
    this._drawMist(ctx, bY - this.h * 0.04, 0.5);

    // Warm golden atmospheric glow from lanterns above
    const aura = ctx.createRadialGradient(this.w*0.5, this.h*0.4, 0, this.w*0.5, this.h*0.4, this.w*0.6);
    aura.addColorStop(0,'rgba(255,160,30,0.06)');
    aura.addColorStop(1,'transparent');
    ctx.fillStyle = aura;
    ctx.fillRect(0,0,this.w,this.h);
  }

  /* ══════════════════════════════════════════════
     SHARED DRAWING PRIMITIVES
  ══════════════════════════════════════════════ */

  _drawSkyGradient(ctx, colors) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.h);
    colors.forEach((c, i) => grad.addColorStop(i/(colors.length-1), c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  _drawStars(ctx, count) {
    for (let i = 0; i < count; i++) {
      const x     = Math.random() * this.w;
      const y     = Math.random() * this.h * 0.72;
      const r     = Math.random() * 1.5 + 0.2;
      const alpha = Math.random() * 0.65 + 0.1;
      // Slight colour variation
      const hue = 220 + Math.random() * 60;
      ctx.fillStyle = `hsla(${hue},30%,98%,${alpha})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
      // Occasional brighter star with glow
      if (Math.random() > 0.92) {
        const g = ctx.createRadialGradient(x,y,0,x,y,r*5);
        g.addColorStop(0, `rgba(255,250,240,0.25)`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x,y,r*5,0,Math.PI*2); ctx.fill();
      }
    }
  }

  _drawMilkyWay(ctx, alpha = 0.18) {
    const grad = ctx.createLinearGradient(this.w*0.1, this.h*0.1, this.w*0.9, this.h*0.65);
    grad.addColorStop(0, `rgba(160,160,220,0)`);
    grad.addColorStop(0.3, `rgba(160,160,220,${alpha})`);
    grad.addColorStop(0.5, `rgba(180,180,240,${alpha*1.4})`);
    grad.addColorStop(0.7, `rgba(160,160,220,${alpha})`);
    grad.addColorStop(1, `rgba(160,160,220,0)`);
    ctx.fillStyle = grad;
    // Diagonal band
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(this.w*0.1, 0);
    ctx.lineTo(this.w*1.1, this.h*0.6);
    ctx.lineTo(this.w*0.9, this.h*0.65);
    ctx.lineTo(-this.w*0.1, this.h*0.05);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  _drawMoon(ctx, x, y, r) {
    // Outer atmospheric glow
    for (let ring = 4; ring > 0; ring--) {
      const rg = ctx.createRadialGradient(x,y, r*0.5, x,y, r*ring*1.1);
      rg.addColorStop(0, `rgba(248,244,220,${0.07/ring})`);
      rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x,y, r*ring*1.1, 0, Math.PI*2); ctx.fill();
    }
    // Moon disc
    const disc = ctx.createRadialGradient(x - r*0.18, y - r*0.18, r*0.08, x, y, r);
    disc.addColorStop(0, '#FEFDF4');
    disc.addColorStop(0.55, '#F9F5E8');
    disc.addColorStop(0.85, '#EDE0C0');
    disc.addColorStop(1, '#D4C090');
    ctx.fillStyle = disc;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
    // Subtle crater texture
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = '#8B7040';
    [[0.25,0.3,r*0.12],[-0.15,0.1,r*0.08],[0.1,-0.2,r*0.07],[-0.3,-0.1,r*0.1]].forEach(([dx,dy,cr]) => {
      ctx.beginPath(); ctx.arc(x+dx*r, y+dy*r, cr, 0, Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  _drawMountainLayer(ctx, mountains) {
    mountains.forEach(m => {
      ctx.beginPath();
      const bx = this.w * m.x;
      const bw = this.w * m.w;
      const ph = this.h * m.peak;
      const base = this.h * 0.95;
      ctx.moveTo(bx, base);
      ctx.bezierCurveTo(bx + bw*0.18, base, bx + bw*0.28, ph*0.75, bx + bw*0.5, ph);
      ctx.bezierCurveTo(bx + bw*0.72, ph*0.75, bx + bw*0.82, base, bx + bw, base);
      ctx.closePath();
      const mg = ctx.createLinearGradient(0, ph, 0, base);
      mg.addColorStop(0, m.col);
      mg.addColorStop(1, m.col2 || m.col);
      ctx.fillStyle = mg; ctx.fill();
    });
  }

  _drawGround(ctx, y, col1 = '#0A0510', col2 = '#040208') {
    const gg = ctx.createLinearGradient(0, y, 0, this.h);
    gg.addColorStop(0, col1); gg.addColorStop(1, col2);
    ctx.fillStyle = gg;
    ctx.fillRect(0, y, this.w, this.h - y);
  }

  _drawSakuraTree(ctx, x, groundY, h, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    // Trunk
    const tw = Math.max(5, h * 0.025);
    ctx.fillStyle = '#1E0C0A';
    ctx.beginPath();
    ctx.moveTo(x - tw, groundY); ctx.lineTo(x + tw, groundY);
    ctx.quadraticCurveTo(x + tw*0.6, groundY - h*0.45, x + tw*0.4, groundY - h*0.55);
    ctx.quadraticCurveTo(x, groundY - h*0.58, x - tw*0.4, groundY - h*0.55);
    ctx.quadraticCurveTo(x - tw*0.6, groundY - h*0.45, x - tw, groundY);
    ctx.closePath(); ctx.fill();
    // Main branches
    const branchData = [
      [x, groundY - h*0.42, x - h*0.32, groundY - h*0.74, 4],
      [x, groundY - h*0.42, x + h*0.28, groundY - h*0.72, 4],
      [x, groundY - h*0.30, x - h*0.22, groundY - h*0.58, 3],
      [x, groundY - h*0.30, x + h*0.20, groundY - h*0.56, 3],
      [x, groundY - h*0.52, x - h*0.12, groundY - h*0.80, 2.5],
      [x, groundY - h*0.52, x + h*0.14, groundY - h*0.82, 2.5],
    ];
    ctx.strokeStyle = '#1E0C0A';
    branchData.forEach(([x1,y1,x2,y2,lw]) => {
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    });
    // Blossom clusters
    const blossomCount = Math.floor(80 + h * 0.15);
    for (let i = 0; i < blossomCount; i++) {
      const ang  = Math.random() * Math.PI * 2;
      const dist = Math.random() * h * 0.38;
      const bx   = x + Math.cos(ang) * dist;
      const by   = (groundY - h*0.5) + Math.sin(ang) * dist * 0.6;
      const br   = Math.random() * 14 + 4;
      const ba   = Math.random() * 0.55 + 0.15;
      const hue  = 340 + Math.random() * 20;
      ctx.fillStyle = `hsla(${hue},80%,80%,${ba})`;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI*2); ctx.fill();
    }
    // Blossom highlight overlay
    for (let i = 0; i < blossomCount * 0.3; i++) {
      const ang  = Math.random() * Math.PI * 2;
      const dist = Math.random() * h * 0.32;
      const bx   = x + Math.cos(ang) * dist;
      const by   = (groundY - h*0.5) + Math.sin(ang) * dist * 0.5;
      const br   = Math.random() * 7 + 2;
      ctx.fillStyle = `rgba(255,235,245,${Math.random()*0.25+0.05})`;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  _drawPagoda(ctx, x, groundY, size, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    const s = size;
    const tiers = 5;
    // Warm glow at base first
    const glow = ctx.createRadialGradient(x, groundY, 0, x, groundY, s*0.9);
    glow.addColorStop(0, 'rgba(255,160,40,0.18)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, groundY, s*0.9, 0, Math.PI*2); ctx.fill();

    for (let t = 0; t < tiers; t++) {
      const tierH = s * (0.32 - t * 0.03);
      const tierW = s * (1.1 - t * 0.16);
      const ty    = groundY - (t * s * 0.34) - tierH;
      const even  = t % 2 === 0;
      // Roof
      const rc = ctx.createLinearGradient(0, ty, 0, ty+tierH*0.65);
      rc.addColorStop(0, even ? '#1E1020' : '#28101E');
      rc.addColorStop(1, even ? '#160C18' : '#200C16');
      ctx.fillStyle = rc;
      ctx.beginPath();
      ctx.moveTo(x, ty - tierH*0.1);
      ctx.lineTo(x - tierW/2 - s*0.14, ty + tierH*0.65);
      ctx.lineTo(x + tierW/2 + s*0.14, ty + tierH*0.65);
      ctx.closePath(); ctx.fill();
      // Roof edge line
      ctx.strokeStyle = even ? '#3A1A28' : '#2A1020';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - tierW/2 - s*0.14, ty + tierH*0.65);
      ctx.lineTo(x + tierW/2 + s*0.14, ty + tierH*0.65);
      ctx.stroke();
      // Upswept roof tips
      ctx.fillStyle = '#4A2030';
      ctx.beginPath(); ctx.arc(x - tierW/2 - s*0.14, ty + tierH*0.65, 3.5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + tierW/2 + s*0.14, ty + tierH*0.65, 3.5, 0, Math.PI*2); ctx.fill();
      // Walls
      ctx.fillStyle = '#16090F';
      ctx.fillRect(x - tierW/2*0.72, ty + tierH*0.65, tierW*0.72, s*0.09);
      // Window glow
      ctx.fillStyle = 'rgba(255,180,80,0.45)';
      const ww = tierW*0.14, wh = s*0.06;
      ctx.fillRect(x - ww/2, ty + tierH*0.68, ww, wh);
    }
    // Spire
    ctx.fillStyle = '#2A1020';
    const spireBase = groundY - tiers*s*0.34 - s*0.32 - s*0.1;
    ctx.beginPath();
    ctx.moveTo(x, spireBase - s*0.55);
    ctx.lineTo(x - 3, spireBase);
    ctx.lineTo(x + 3, spireBase);
    ctx.closePath(); ctx.fill();
    // Rings on spire
    for (let r = 0; r < 4; r++) {
      ctx.strokeStyle = '#D4A020'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, spireBase - s*0.12 - r*s*0.1, 4-r, 0, Math.PI*2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawTorii(ctx, x, groundY, size, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    const s = size;
    // Glow
    const g = ctx.createRadialGradient(x, groundY - s*0.5, 0, x, groundY - s*0.5, s*1.2);
    g.addColorStop(0, 'rgba(180,30,30,0.12)'); g.addColorStop(1,'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, groundY-s*0.5, s*1.2, 0, Math.PI*2); ctx.fill();

    // Posts
    ctx.lineWidth = s * 0.09; ctx.strokeStyle = '#920A0A'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s*0.42, groundY); ctx.lineTo(x - s*0.42, groundY - s*1.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s*0.42, groundY); ctx.lineTo(x + s*0.42, groundY - s*1.05); ctx.stroke();
    // Kasagi (curved top beam)
    ctx.lineWidth = s * 0.13; ctx.strokeStyle = '#B01010';
    ctx.beginPath();
    ctx.moveTo(x - s*0.70, groundY - s*1.02);
    ctx.bezierCurveTo(x - s*0.70, groundY - s*1.20, x + s*0.70, groundY - s*1.20, x + s*0.70, groundY - s*1.02);
    ctx.stroke();
    // Shimagi (second top beam)
    ctx.lineWidth = s * 0.08; ctx.strokeStyle = '#980808';
    ctx.beginPath(); ctx.moveTo(x - s*0.50, groundY - s*0.98); ctx.lineTo(x + s*0.50, groundY - s*0.98); ctx.stroke();
    // Nuki (crossbar)
    ctx.lineWidth = s * 0.065;
    ctx.beginPath(); ctx.moveTo(x - s*0.46, groundY - s*0.72); ctx.lineTo(x + s*0.46, groundY - s*0.72); ctx.stroke();

    // Rope & shimenawa
    ctx.strokeStyle = 'rgba(220,200,120,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - s*0.42, groundY - s*0.9);
    ctx.bezierCurveTo(x - s*0.1, groundY - s*0.86, x + s*0.1, groundY - s*0.86, x + s*0.42, groundY - s*0.9);
    ctx.stroke();
    ctx.restore();
  }

  _drawToriiLarge(ctx, x, groundY, size) {
    ctx.save(); ctx.globalAlpha = 0.65;
    this._drawTorii(ctx, x, groundY + this.h*0.05, size, 1);
    ctx.restore();
  }

  _drawHouse(ctx, x, groundY, size, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    const s = size;
    // Walls
    const wg = ctx.createLinearGradient(x, groundY-s*0.65, x+s, groundY);
    wg.addColorStop(0, '#14080E'); wg.addColorStop(1, '#0A0408');
    ctx.fillStyle = wg;
    ctx.fillRect(x, groundY - s*0.65, s, s*0.65);
    // Wall wood texture
    for (let p = 0; p < 4; p++) {
      ctx.strokeStyle = 'rgba(60,20,10,0.4)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, groundY - s*0.65 + p*s*0.14);
      ctx.lineTo(x + s, groundY - s*0.65 + p*s*0.14); ctx.stroke();
    }
    // Roof
    const rg = ctx.createLinearGradient(x+s*0.5, groundY - s*1.05, x+s*0.5, groundY - s*0.65);
    rg.addColorStop(0, '#1E0C18'); rg.addColorStop(1, '#160A12');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x + s*0.5, groundY - s*1.05);
    ctx.lineTo(x - s*0.1, groundY - s*0.65);
    ctx.lineTo(x + s*1.10, groundY - s*0.65);
    ctx.closePath(); ctx.fill();
    // Roof edge
    ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - s*0.1, groundY - s*0.65);
    ctx.lineTo(x + s*1.10, groundY - s*0.65); ctx.stroke();
    // Eaves upswing
    ctx.fillStyle = '#3A1428';
    ctx.beginPath(); ctx.arc(x - s*0.1, groundY - s*0.65, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + s*1.10, groundY - s*0.65, 3, 0, Math.PI*2); ctx.fill();
    // Windows (warm glow)
    [[0.12, 0.14],[0.55, 0.14],[0.30, 0.42]].forEach(([wx,wy]) => {
      const wx2 = x + s*wx, wy2 = groundY - s*(wy + 0.28);
      const wg2 = ctx.createRadialGradient(wx2 + s*0.07, wy2 + s*0.07, 0, wx2 + s*0.07, wy2 + s*0.07, s*0.15);
      wg2.addColorStop(0, 'rgba(255,195,80,0.65)');
      wg2.addColorStop(1, 'rgba(255,160,40,0.1)');
      ctx.fillStyle = wg2;
      ctx.fillRect(wx2, wy2, s*0.22, s*0.22);
      ctx.strokeStyle = '#8B4A00'; ctx.lineWidth = 0.8;
      ctx.strokeRect(wx2, wy2, s*0.22, s*0.22);
      // Shoji grid
      ctx.beginPath();
      ctx.moveTo(wx2 + s*0.11, wy2); ctx.lineTo(wx2 + s*0.11, wy2 + s*0.22);
      ctx.moveTo(wx2, wy2 + s*0.11); ctx.lineTo(wx2 + s*0.22, wy2 + s*0.11);
      ctx.stroke();
    });
    ctx.restore();
  }

  _drawSingleLantern(ctx, x, y, r, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    // Glow halo
    const g = ctx.createRadialGradient(x,y,0,x,y,r*6);
    g.addColorStop(0,'rgba(255,160,30,0.5)');
    g.addColorStop(0.4,'rgba(255,120,20,0.18)');
    g.addColorStop(1,'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,r*6,0,Math.PI*2); ctx.fill();
    // Body
    const bg = ctx.createLinearGradient(x-r,y-r*1.6,x+r,y+r*1.6);
    bg.addColorStop(0,'#E03000'); bg.addColorStop(0.4,'#CC1800'); bg.addColorStop(1,'#8B0C00');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(x,y,r,r*1.65,0,0,Math.PI*2); ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,180,80,0.55)';
    ctx.beginPath(); ctx.ellipse(x - r*0.25, y - r*0.3, r*0.55, r*0.9, -0.3, 0, Math.PI*2); ctx.fill();
    // Inner glow
    ctx.fillStyle = 'rgba(255,220,100,0.5)';
    ctx.beginPath(); ctx.ellipse(x,y,r*0.55,r*1.1,0,0,Math.PI*2); ctx.fill();
    // Caps
    ctx.fillStyle = '#6B0E00';
    ctx.fillRect(x - r, y - r*1.65 - 3, r*2, 5.5);
    ctx.fillRect(x - r, y + r*1.65 - 2, r*2, 5.5);
    // Top cord
    ctx.strokeStyle = '#4A0800'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y - r*1.65 - 3); ctx.lineTo(x, y - r*2.5); ctx.stroke();
    ctx.restore();
  }

  _drawLanternStrings(ctx, y, count = 9) {
    const spacing = this.w / (count + 1);
    // Draw rope first
    ctx.strokeStyle = 'rgba(90,65,30,0.45)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < count - 1; i++) {
      const x1 = spacing * (i + 1), x2 = spacing * (i + 2);
      const sag = 8 + Math.sin(i * 0.9) * 5;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.quadraticCurveTo((x1+x2)/2, y + sag, x2, y);
      ctx.stroke();
    }
    // Draw lanterns
    for (let i = 0; i < count; i++) {
      const lx = spacing * (i + 1);
      const ly = y + 4 + Math.sin(i * 1.1) * 6;
      this._drawSingleLantern(ctx, lx, ly, this.w * 0.012);
    }
  }

  _drawGroundLanternRow(ctx, groundY, count = 7, alpha = 1) {
    const spacing = this.w / (count + 1);
    for (let i = 0; i < count; i++) {
      const lx = spacing * (i + 1);
      const ly = groundY - this.h * 0.055;
      this._drawSingleLantern(ctx, lx, ly, this.w * 0.016, alpha);
      // Post
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#2A1010'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, ly + this.w*0.016*1.65); ctx.lineTo(lx, groundY); ctx.stroke();
      ctx.restore();
    }
  }

  _drawStonePath(ctx, groundY) {
    // Central stone path
    const cx = this.w * 0.5;
    const pw = this.w * 0.18;
    const pg = ctx.createLinearGradient(cx, groundY, cx, this.h);
    pg.addColorStop(0,'rgba(60,45,35,0.4)'); pg.addColorStop(1,'rgba(30,20,15,0.2)');
    // Perspective trapezoid
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(cx - pw/2, groundY);
    ctx.lineTo(cx + pw/2, groundY);
    ctx.lineTo(cx + pw*1.2, this.h);
    ctx.lineTo(cx - pw*1.2, this.h);
    ctx.closePath(); ctx.fill();
    // Stone joints
    ctx.strokeStyle = 'rgba(40,30,20,0.3)'; ctx.lineWidth = 1;
    for (let row = 0; row < 5; row++) {
      const t  = row / 4;
      const ry = groundY + (this.h - groundY) * t;
      const rw = (pw/2 + pw*0.7*t);
      ctx.beginPath(); ctx.moveTo(cx - rw, ry); ctx.lineTo(cx + rw, ry); ctx.stroke();
    }
  }

  _drawMist(ctx, y, alpha = 1) {
    const mg = ctx.createLinearGradient(0, y - this.h*0.06, 0, y + this.h*0.04);
    mg.addColorStop(0, 'transparent');
    mg.addColorStop(0.5, `rgba(180,170,200,${0.06 * alpha})`);
    mg.addColorStop(1, 'transparent');
    ctx.fillStyle = mg;
    ctx.fillRect(0, y - this.h*0.06, this.w, this.h*0.1);
  }

  // ── Festival specific ────────────────────────────

  _drawFestivalSkyGlow(ctx) {
    const glows = [
      {x:0.15,y:0.22,r:0.14,hue:20},
      {x:0.80,y:0.18,r:0.12,hue:320},
      {x:0.55,y:0.28,r:0.10,hue:60},
      {x:0.35,y:0.14,r:0.08,hue:200},
    ];
    glows.forEach(g => {
      const x = this.w*g.x, y = this.h*g.y, r = this.w*g.r;
      const grad = ctx.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0, `hsla(${g.hue},100%,70%,0.25)`);
      grad.addColorStop(0.5, `hsla(${g.hue},100%,50%,0.08)`);
      grad.addColorStop(1,'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    });
  }

  _drawFestivalStall(ctx, x, groundY) {
    const w = this.w * 0.09;
    const h = w * 1.3;
    // Stall walls
    const wg = ctx.createLinearGradient(x-w/2, groundY-h, x+w/2, groundY);
    wg.addColorStop(0,'#1A0C0A'); wg.addColorStop(1,'#100608');
    ctx.fillStyle = wg;
    ctx.fillRect(x - w/2, groundY - h, w, h);
    // Awning
    const ag = ctx.createLinearGradient(0, groundY-h, 0, groundY-h*0.75);
    ag.addColorStop(0,'#9B1A00'); ag.addColorStop(1,'#7A1200');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(x - w*0.72, groundY - h);
    ctx.lineTo(x + w*0.72, groundY - h);
    ctx.lineTo(x + w*0.52, groundY - h*1.32);
    ctx.lineTo(x - w*0.52, groundY - h*1.32);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#C02000'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - w*0.72, groundY - h);
    ctx.lineTo(x + w*0.72, groundY - h); ctx.stroke();
    // Awning tassels
    for (let t = 0; t < 5; t++) {
      const tx = x - w*0.65 + t*w*0.32;
      ctx.strokeStyle = '#E04000'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(tx, groundY-h); ctx.lineTo(tx + 2, groundY-h+8); ctx.stroke();
    }
    // Inside warm glow
    const ig = ctx.createRadialGradient(x, groundY-h*0.5, 0, x, groundY-h*0.5, w*0.5);
    ig.addColorStop(0,'rgba(255,180,60,0.35)'); ig.addColorStop(1,'transparent');
    ctx.fillStyle = ig; ctx.fillRect(x-w/2, groundY-h, w, h);
    // Items hint
    ctx.fillStyle='rgba(255,200,100,0.15)';
    ctx.fillRect(x - w*0.35, groundY - h*0.4, w*0.7, h*0.3);

    // Stall sign board
    ctx.fillStyle = '#8B1A00';
    ctx.fillRect(x - w*0.3, groundY - h*1.25, w*0.6, h*0.18);
    ctx.strokeStyle = '#FF4000'; ctx.lineWidth = 0.8;
    ctx.strokeRect(x - w*0.3, groundY - h*1.25, w*0.6, h*0.18);
  }

  _drawCrowd(ctx, groundY) {
    const figCount = 16;
    for (let i = 0; i < figCount; i++) {
      const fx = (this.w / (figCount + 1)) * (i + 1) + (Math.random()-0.5)*40;
      const fh = this.h * (0.055 + Math.random()*0.025);
      const isYukata = Math.random() > 0.5;
      ctx.fillStyle = isYukata
        ? `hsl(${Math.random()*360},40%,22%)`
        : '#0A0808';
      // Body
      ctx.beginPath();
      ctx.ellipse(fx, groundY - fh*0.3, fh*0.14, fh*0.4, 0, 0, Math.PI*2);
      ctx.fill();
      // Head
      ctx.beginPath();
      ctx.arc(fx, groundY - fh*0.78, fh*0.14, 0, Math.PI*2);
      ctx.fill();
      // Kimono / yukata hint
      if (isYukata) {
        ctx.strokeStyle = `hsla(${Math.random()*360},60%,45%,0.5)`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(fx, groundY-fh*0.55); ctx.lineTo(fx-fh*0.1, groundY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx, groundY-fh*0.55); ctx.lineTo(fx+fh*0.1, groundY); ctx.stroke();
      }
    }
  }

  _drawFestivalBanners(ctx, groundY) {
    const positions = [0.1, 0.3, 0.7, 0.9];
    positions.forEach(px => {
      const bx = this.w * px;
      ctx.strokeStyle = '#6B0E00'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, groundY); ctx.lineTo(bx, groundY - this.h*0.5); ctx.stroke();
      // Banner cloth
      const hue = Math.random() > 0.5 ? 0 : 200;
      const bg = ctx.createLinearGradient(bx, groundY-this.h*0.45, bx+this.w*0.025, groundY-this.h*0.28);
      bg.addColorStop(0, `hsl(${hue},75%,25%)`);
      bg.addColorStop(1, `hsl(${hue},55%,15%)`);
      ctx.fillStyle = bg;
      ctx.fillRect(bx, groundY - this.h*0.45, this.w*0.025, this.h*0.17);
    });
  }

  _drawDistantFireworkBursts(ctx) {
    const bursts = [
      {x:0.14,y:0.18,r:38,h:30},{x:0.82,y:0.14,r:30,h:290},
      {x:0.52,y:0.22,r:24,h:160},{x:0.68,y:0.10,r:18,h:60},
      {x:0.28,y:0.16,r:22,h:200},{x:0.90,y:0.26,r:16,h:340},
    ];
    bursts.forEach(b => {
      const x = this.w*b.x, y = this.h*b.y, r = b.r;
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0, `hsla(${b.h},100%,80%,0.6)`);
      g.addColorStop(0.3, `hsla(${b.h},100%,60%,0.2)`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      // Streaks
      for (let s = 0; s < 10; s++) {
        const ang = (Math.PI*2/10)*s;
        ctx.strokeStyle = `hsla(${b.h},100%,75%,0.35)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang)*r*0.2, y + Math.sin(ang)*r*0.2);
        ctx.lineTo(x + Math.cos(ang)*r, y + Math.sin(ang)*r);
        ctx.stroke();
      }
    });
  }

  // ── River & bridge ──────────────────────────────

  _drawRiver(ctx, moonX, moonY) {
    const ry = this.h * 0.78;
    const rg = ctx.createLinearGradient(0, ry, 0, this.h);
    rg.addColorStop(0, '#080818'); rg.addColorStop(0.3, '#0A0820'); rg.addColorStop(1,'#030210');
    ctx.fillStyle = rg; ctx.fillRect(0, ry, this.w, this.h - ry);
    // Moon shimmer reflection
    const refW = 60, refH = 90;
    const refGrad = ctx.createLinearGradient(moonX - refW, ry, moonX + refW, ry + refH);
    refGrad.addColorStop(0,'transparent');
    refGrad.addColorStop(0.4,'rgba(248,244,220,0.14)');
    refGrad.addColorStop(0.6,'rgba(248,244,220,0.14)');
    refGrad.addColorStop(1,'transparent');
    ctx.fillStyle = refGrad;
    ctx.fillRect(moonX - refW, ry, refW*2, refH);
    // Ripples
    for (let i = 0; i < 8; i++) {
      const rx = Math.random() * this.w;
      const rry = ry + Math.random() * (this.h - ry) * 0.6;
      ctx.strokeStyle = 'rgba(120,140,220,0.07)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(rx, rry, 25+Math.random()*20, 4, 0, 0, Math.PI*2); ctx.stroke();
    }
    // Lantern reflections
    const lCount = 7;
    for (let i = 0; i < lCount; i++) {
      const lx = (this.w/(lCount+1)) * (i+1);
      const refG = ctx.createLinearGradient(lx, ry, lx, ry + 55);
      refG.addColorStop(0,'rgba(255,160,30,0.2)');
      refG.addColorStop(1,'transparent');
      ctx.fillStyle = refG;
      ctx.beginPath(); ctx.ellipse(lx, ry + 28, 6, 28, 0, 0, Math.PI*2); ctx.fill();
    }
  }

  _drawRiverScene6(ctx, groundY) {
    const ry = groundY;
    const rg = ctx.createLinearGradient(0, ry, 0, this.h);
    rg.addColorStop(0,'#060610'); rg.addColorStop(1,'#020206');
    ctx.fillStyle = rg; ctx.fillRect(0, ry, this.w, this.h - ry);
    // Lantern reflections (golden, many)
    for (let i = 0; i < 12; i++) {
      const lx = (this.w/13)*(i+1);
      const refG = ctx.createLinearGradient(lx, ry, lx, ry + 70);
      refG.addColorStop(0,'rgba(255,160,30,0.28)');
      refG.addColorStop(1,'transparent');
      ctx.fillStyle = refG;
      ctx.beginPath(); ctx.ellipse(lx, ry+35, 8+Math.random()*6, 35, 0, 0, Math.PI*2); ctx.fill();
    }
  }

  _drawWoodenBridge(ctx, groundY) {
    const cx = this.w * 0.5;
    const bw = this.w * 0.52;
    const arcH = this.h * 0.12;
    const y0 = groundY;
    const y1 = y0 - arcH;

    // Bridge underside shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(cx - bw/2, y0);
    ctx.bezierCurveTo(cx - bw/3, y1 + 8, cx + bw/3, y1 + 8, cx + bw/2, y0);
    ctx.lineTo(cx + bw/2 + 8, y0 + 8);
    ctx.bezierCurveTo(cx + bw/3, y1 + 16, cx - bw/3, y1 + 16, cx - bw/2 - 8, y0 + 8);
    ctx.closePath(); ctx.fill();

    // Bridge deck
    ctx.strokeStyle = '#5A2C18'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - bw/2, y0);
    ctx.bezierCurveTo(cx - bw/3, y1, cx + bw/3, y1, cx + bw/2, y0);
    ctx.stroke();

    // Planks
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const px = cx - bw/2 + bw*t;
      const py = y0 - Math.sin(t*Math.PI) * arcH;
      ctx.strokeStyle = `rgba(80,35,15,${0.6+Math.random()*0.3})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(px - 12, py); ctx.lineTo(px + 12, py); ctx.stroke();
    }

    // Top railing
    ctx.strokeStyle = '#6B3820'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - bw/2, y0 - 18);
    ctx.bezierCurveTo(cx - bw/3, y1 - 18, cx + bw/3, y1 - 18, cx + bw/2, y0 - 18);
    ctx.stroke();

    // Rail posts
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const px = cx - bw/2 + bw*t;
      const py = y0 - Math.sin(t*Math.PI) * arcH;
      ctx.strokeStyle = '#5A2C18'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 22); ctx.stroke();
    }
    // Lanterns on bridge posts
    [[0,0],[3,0],[6,0]].forEach(([idx]) => {
      const t = idx / 6;
      const px = cx - bw/2 + bw*t;
      const py = y0 - Math.sin(t*Math.PI) * arcH - 22;
      this._drawSingleLantern(ctx, px, py, this.w * 0.008);
    });
  }

  // ── Garden (Scene 4) ────────────────────────────

  _drawWarmAtmosphere(ctx) {
    // Warm golden radial glow filling scene
    const glowPositions = [
      {x:0.25,y:0.6,r:0.4,alpha:0.12},
      {x:0.75,y:0.5,r:0.35,alpha:0.10},
      {x:0.5,y:0.9,r:0.5,alpha:0.15},
    ];
    glowPositions.forEach(g => {
      const x = this.w*g.x, y = this.h*g.y, r = this.w*g.r;
      const grad = ctx.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,`rgba(255,150,30,${g.alpha})`);
      grad.addColorStop(1,'transparent');
      ctx.fillStyle = grad; ctx.fillRect(0,0,this.w,this.h);
    });
  }

  _drawJapaneseGarden(ctx, groundY) {
    // Stone lanterns left and right
    this._drawStoneKorodō(ctx, this.w*0.12, groundY);
    this._drawStoneKorodō(ctx, this.w*0.88, groundY);
    // Bonsai trees
    this._drawBonsai(ctx, this.w*0.22, groundY);
    this._drawBonsai(ctx, this.w*0.78, groundY);
    // Cherry trees flanking
    this._drawSakuraTree(ctx, this.w*0.04, groundY, this.h*0.32);
    this._drawSakuraTree(ctx, this.w*0.96, groundY, this.h*0.30);
    // Small wooden table with books (centre-left for character)
    this._drawTable(ctx, this.w*0.35, groundY);
    // Stepping stones
    for (let i = 0; i < 5; i++) {
      const sx = this.w*0.3 + i * this.w*0.08;
      const sy = groundY - 5;
      ctx.fillStyle = 'rgba(60,45,35,0.7)';
      ctx.beginPath(); ctx.ellipse(sx, sy, 16, 8, 0, 0, Math.PI*2); ctx.fill();
    }
  }

  _drawStoneKorodō(ctx, x, groundY) {
    // Stone garden lantern
    const h = this.h * 0.14;
    ctx.fillStyle = '#1A1210';
    // Post
    ctx.fillRect(x-5, groundY-h*0.6, 10, h*0.6);
    // Cap
    ctx.beginPath();
    ctx.moveTo(x, groundY-h);
    ctx.lineTo(x-h*0.3, groundY-h*0.75);
    ctx.lineTo(x+h*0.3, groundY-h*0.75);
    ctx.closePath(); ctx.fill();
    // House
    ctx.fillStyle = '#120E0C';
    ctx.fillRect(x-h*0.22, groundY-h*0.75, h*0.44, h*0.25);
    // Glow windows
    ctx.fillStyle = 'rgba(255,180,60,0.6)';
    ctx.fillRect(x-h*0.1, groundY-h*0.72, h*0.08, h*0.18);
    ctx.fillRect(x+h*0.02, groundY-h*0.72, h*0.08, h*0.18);
    // Ground glow
    const gg = ctx.createRadialGradient(x,groundY,0,x,groundY,h*0.5);
    gg.addColorStop(0,'rgba(255,160,30,0.25)'); gg.addColorStop(1,'transparent');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x,groundY,h*0.5,0,Math.PI*2); ctx.fill();
    // Base stone
    ctx.fillStyle = '#2A1A14';
    ctx.beginPath(); ctx.ellipse(x, groundY, h*0.28, h*0.08, 0, 0, Math.PI*2); ctx.fill();
  }

  _drawBonsai(ctx, x, groundY) {
    const h = this.h * 0.12;
    // Pot
    ctx.fillStyle = '#2A1210';
    ctx.beginPath();
    ctx.moveTo(x-h*0.5, groundY);
    ctx.lineTo(x+h*0.5, groundY);
    ctx.lineTo(x+h*0.3, groundY-h*0.2);
    ctx.lineTo(x-h*0.3, groundY-h*0.2);
    ctx.closePath(); ctx.fill();
    // Trunk
    ctx.fillStyle = '#1A0C0A';
    ctx.fillRect(x-5, groundY-h, 10, h*0.8);
    // Canopy
    for (let i = 0; i < 30; i++) {
      const ang = Math.random()*Math.PI*2;
      const dist = Math.random()*h*0.42;
      const bx = x + Math.cos(ang)*dist;
      const by = (groundY-h*0.9) + Math.sin(ang)*dist*0.5;
      ctx.fillStyle = `rgba(${10+Math.random()*20},${40+Math.random()*30},${10+Math.random()*20},${0.6+Math.random()*0.3})`;
      ctx.beginPath(); ctx.arc(bx, by, Math.random()*8+4, 0, Math.PI*2); ctx.fill();
    }
  }

  _drawTable(ctx, x, groundY) {
    const w = this.w * 0.08, h = this.h * 0.05;
    // Table surface
    ctx.fillStyle = '#2A1510';
    ctx.fillRect(x - w/2, groundY - h, w, 6);
    // Legs
    ctx.strokeStyle = '#1A0D08'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x-w*0.4, groundY-h); ctx.lineTo(x-w*0.4, groundY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+w*0.4, groundY-h); ctx.lineTo(x+w*0.4, groundY); ctx.stroke();
    // Books on table
    [[0,8,'#4A80C0'],[12,7,'#8B2020'],[22,9,'#2A6A30']].forEach(([dx,bh,col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(x - w*0.3 + dx, groundY - h - bh, 10, bh);
    });
  }

  /* ══════════════════════════════════════════════
     COFFEE SCENE  –  Scene 3 overlay
     Traditional Japanese café interior with two
     coffee cups, warm lighting, window with sakura.
     Drawn on the separate scene3-coffee-canvas.
  ══════════════════════════════════════════════ */
  drawCoffeeScene() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    this._resize();
    ctx.clearRect(0, 0, this.w, this.h);

    // ── Background: warm deep brown interior ──
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.h);
    bgGrad.addColorStop(0, '#120808');
    bgGrad.addColorStop(0.4, '#1A0C08');
    bgGrad.addColorStop(1, '#0A0505');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.w, this.h);

    // ── Window (back-left): moonlight + cherry blossoms outside ──
    const winX = this.w * 0.08, winY = this.h * 0.12;
    const winW = this.w * 0.28, winH = this.h * 0.42;

    // Window glow — moonlit sky outside
    const winGlow = ctx.createRadialGradient(winX + winW*0.5, winY + winH*0.3, 0, winX + winW*0.5, winY + winH*0.3, winW * 0.8);
    winGlow.addColorStop(0, 'rgba(180,180,220,0.22)');
    winGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = winGlow;
    ctx.fillRect(winX - 20, winY - 20, winW + 40, winH + 40);

    // Window frame (wood)
    ctx.fillStyle = '#2A1408';
    ctx.fillRect(winX - 8, winY - 8, winW + 16, winH + 16);

    // Window glass (night sky)
    const skyGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    skyGrad.addColorStop(0, '#060D28');
    skyGrad.addColorStop(0.6, '#0A1035');
    skyGrad.addColorStop(1, '#050810');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(winX, winY, winW, winH);

    // Stars in window
    for (let i = 0; i < 30; i++) {
      const sx = winX + Math.random() * winW;
      const sy = winY + Math.random() * winH * 0.6;
      const sr = Math.random() * 1.1 + 0.2;
      ctx.fillStyle = `rgba(255,250,240,${0.3 + Math.random()*0.5})`;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI*2); ctx.fill();
    }

    // Small moon in window
    const mX = winX + winW * 0.72, mY = winY + winH * 0.22, mR = this.w * 0.025;
    const mGlow = ctx.createRadialGradient(mX, mY, mR*0.3, mX, mY, mR*3);
    mGlow.addColorStop(0, 'rgba(248,244,220,0.18)'); mGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = mGlow; ctx.beginPath(); ctx.arc(mX, mY, mR*3, 0, Math.PI*2); ctx.fill();
    const mDisc = ctx.createRadialGradient(mX, mY, 0, mX, mY, mR);
    mDisc.addColorStop(0, '#FEFDF4'); mDisc.addColorStop(1, '#E8D8A0');
    ctx.fillStyle = mDisc; ctx.beginPath(); ctx.arc(mX, mY, mR, 0, Math.PI*2); ctx.fill();

    // Cherry blossom branch visible through window
    ctx.strokeStyle = '#1A0C0A'; ctx.lineWidth = 3;
    const bx = winX + winW * 0.15, by = winY + winH;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + 15, by - winH*0.4, bx + 40, by - winH*0.65, bx + winW*0.6, by - winH*0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + winW*0.3, by - winH*0.5); ctx.bezierCurveTo(bx + winW*0.5, by - winH*0.4, bx + winW*0.65, by - winH*0.55, bx + winW*0.75, by - winH*0.45); ctx.stroke();
    // Blossoms
    for (let i = 0; i < 22; i++) {
      const bpx = winX + Math.random() * winW;
      const bpy = winY + winH * 0.2 + Math.random() * winH * 0.75;
      const bpr = Math.random() * 5 + 2;
      ctx.fillStyle = `rgba(255,183,197,${0.3 + Math.random()*0.4})`;
      ctx.beginPath(); ctx.arc(bpx, bpy, bpr, 0, Math.PI*2); ctx.fill();
    }

    // Window shoji grid
    ctx.strokeStyle = 'rgba(40,20,8,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(winX + winW*0.5, winY); ctx.lineTo(winX + winW*0.5, winY + winH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(winX, winY + winH*0.5); ctx.lineTo(winX + winW, winY + winH*0.5); ctx.stroke();

    // ── Wall and floor ──
    // Right wall (warm wood panels)
    const wallGrad = ctx.createLinearGradient(this.w*0.4, 0, this.w, 0);
    wallGrad.addColorStop(0, '#1A0A06');
    wallGrad.addColorStop(0.6, '#220D08');
    wallGrad.addColorStop(1, '#1A0A06');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(this.w * 0.4, 0, this.w * 0.6, this.h * 0.72);

    // Wood panel lines
    ctx.strokeStyle = 'rgba(60,25,10,0.4)'; ctx.lineWidth = 1;
    for (let p = 0; p < 5; p++) {
      const px = this.w * 0.4 + p * this.w * 0.12;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, this.h * 0.72); ctx.stroke();
    }

    // Floor (wooden planks)
    const floorGrad = ctx.createLinearGradient(0, this.h*0.72, 0, this.h);
    floorGrad.addColorStop(0, '#2A1208');
    floorGrad.addColorStop(1, '#180A04');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, this.h * 0.72, this.w, this.h * 0.28);

    // Floor plank lines (perspective)
    ctx.strokeStyle = 'rgba(50,20,8,0.5)'; ctx.lineWidth = 1;
    for (let pl = 1; pl < 6; pl++) {
      const fy = this.h * 0.72 + pl * this.h * 0.047;
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(this.w, fy); ctx.stroke();
    }

    // ── Warm hanging lantern (right side) ──
    const lhX = this.w * 0.82, lhY = this.h * 0.18;
    this._drawSingleLantern(ctx, lhX, lhY, this.w * 0.025);

    // ── The wooden table ──
    const tableX = this.w * 0.3, tableY = this.h * 0.58;
    const tableW = this.w * 0.4, tableH = this.h * 0.04;

    // Table surface sheen
    const tableTopGrad = ctx.createLinearGradient(tableX, tableY - 4, tableX, tableY + tableH + 4);
    tableTopGrad.addColorStop(0, '#4A2010');
    tableTopGrad.addColorStop(0.5, '#3A1808');
    tableTopGrad.addColorStop(1, '#2A1206');
    ctx.fillStyle = tableTopGrad;
    ctx.beginPath();
    ctx.moveTo(tableX - 10, tableY);
    ctx.lineTo(tableX + tableW + 10, tableY);
    ctx.lineTo(tableX + tableW, tableY + tableH);
    ctx.lineTo(tableX, tableY + tableH);
    ctx.closePath(); ctx.fill();

    // Table edge highlight
    ctx.strokeStyle = 'rgba(100,50,20,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(tableX - 10, tableY); ctx.lineTo(tableX + tableW + 10, tableY); ctx.stroke();

    // Table legs
    ctx.fillStyle = '#2A1208';
    ctx.fillRect(tableX + tableW * 0.08, tableY + tableH, 8, this.h * 0.14);
    ctx.fillRect(tableX + tableW * 0.88, tableY + tableH, 8, this.h * 0.14);

    // ── Coffee cups ──
    // Left cup (viewer's left side of table)
    this._drawCoffeeCup(ctx, tableX + tableW * 0.28, tableY - 2, this.w * 0.032, true);
    // Right cup
    this._drawCoffeeCup(ctx, tableX + tableW * 0.72, tableY - 2, this.w * 0.028, false);

    // ── Warm ambient glow ──
    const ambGlow = ctx.createRadialGradient(this.w*0.5, this.h*0.5, 0, this.w*0.5, this.h*0.5, this.w*0.6);
    ambGlow.addColorStop(0, 'rgba(255,140,40,0.06)');
    ambGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = ambGlow;
    ctx.fillRect(0, 0, this.w, this.h);

    // ── Small decorative sakura branch on right wall ──
    ctx.strokeStyle = '#2A1408'; ctx.lineWidth = 2;
    const rwX = this.w * 0.75, rwY = this.h * 0.1;
    ctx.beginPath(); ctx.moveTo(rwX, this.h * 0.5); ctx.bezierCurveTo(rwX+10, rwY + 80, rwX+30, rwY + 50, rwX + 60, rwY + 20); ctx.stroke();
    for (let bi = 0; bi < 12; bi++) {
      const bpx = rwX + Math.random() * 60;
      const bpy = rwY + 20 + Math.random() * 100;
      ctx.fillStyle = `rgba(255,183,197,${0.25 + Math.random()*0.35})`;
      ctx.beginPath(); ctx.arc(bpx, bpy, Math.random()*5+2, 0, Math.PI*2); ctx.fill();
    }
  }

  _drawCoffeeCup(ctx, x, baseY, r, isLeft) {
    const cw = r * 2.2, ch = r * 2.4;

    // Saucer
    const saucerGrad = ctx.createLinearGradient(x - cw*0.7, baseY, x + cw*0.7, baseY + 4);
    saucerGrad.addColorStop(0, '#5A3010');
    saucerGrad.addColorStop(0.5, '#7A4418');
    saucerGrad.addColorStop(1, '#4A2808');
    ctx.fillStyle = saucerGrad;
    ctx.beginPath(); ctx.ellipse(x, baseY, cw * 0.7, cw * 0.14, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,20,0.5)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(x, baseY, cw * 0.7, cw * 0.14, 0, 0, Math.PI*2); ctx.stroke();

    // Cup body
    const cupGrad = ctx.createLinearGradient(x - cw*0.5, baseY - ch, x + cw*0.5, baseY);
    cupGrad.addColorStop(0, '#6A3A18');
    cupGrad.addColorStop(0.4, '#8A4E20');
    cupGrad.addColorStop(1, '#4A2810');
    ctx.fillStyle = cupGrad;
    ctx.beginPath();
    ctx.moveTo(x - cw * 0.42, baseY - 3);
    ctx.bezierCurveTo(x - cw*0.5, baseY - ch*0.6, x - cw*0.46, baseY - ch, x - cw*0.3, baseY - ch);
    ctx.lineTo(x + cw * 0.3, baseY - ch);
    ctx.bezierCurveTo(x + cw*0.46, baseY - ch, x + cw*0.5, baseY - ch*0.6, x + cw*0.42, baseY - 3);
    ctx.closePath(); ctx.fill();

    // Cup rim ellipse (top opening)
    ctx.fillStyle = '#3A1808';
    ctx.beginPath(); ctx.ellipse(x, baseY - ch, cw * 0.3, cw * 0.06, 0, 0, Math.PI*2); ctx.fill();

    // Coffee surface (dark warm brown)
    const coffeeGrad = ctx.createRadialGradient(x - cw*0.06, baseY - ch + 2, 0, x, baseY - ch, cw * 0.28);
    coffeeGrad.addColorStop(0, '#6B3010');
    coffeeGrad.addColorStop(0.6, '#3D1A08');
    coffeeGrad.addColorStop(1, '#2A1006');
    ctx.fillStyle = coffeeGrad;
    ctx.beginPath(); ctx.ellipse(x, baseY - ch + 2, cw * 0.27, cw * 0.054, 0, 0, Math.PI*2); ctx.fill();

    // Coffee crema ring
    ctx.strokeStyle = 'rgba(180,100,30,0.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(x, baseY - ch + 2, cw * 0.18, cw * 0.036, 0, 0, Math.PI*2); ctx.stroke();

    // Handle
    const hx = isLeft ? x + cw * 0.42 : x - cw * 0.42;
    const hSign = isLeft ? 1 : -1;
    ctx.strokeStyle = '#7A4018'; ctx.lineWidth = cw * 0.12; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx, baseY - ch * 0.72);
    ctx.bezierCurveTo(hx + hSign * cw * 0.32, baseY - ch * 0.72, hx + hSign * cw * 0.32, baseY - ch * 0.28, hx, baseY - ch * 0.28);
    ctx.stroke();

    // Steam wisps (3 strands)
    this._drawSteam(ctx, x - cw*0.08, baseY - ch);
    this._drawSteam(ctx, x, baseY - ch - 2);
    this._drawSteam(ctx, x + cw*0.08, baseY - ch);
  }

  _drawSteam(ctx, x, startY) {
    const amplitude = this.w * 0.008;
    const height    = this.h * 0.07;
    ctx.strokeStyle = 'rgba(255,245,230,0.22)';
    ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, startY);
    ctx.bezierCurveTo(x + amplitude, startY - height*0.33, x - amplitude, startY - height*0.66, x, startY - height);
    ctx.stroke();
  }
}

window.SakuraSystem = SakuraSystem;
window.ScenePainter = ScenePainter;
