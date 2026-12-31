/* ═══════════════════════════════════════════════════
   character.js  –  Cinematic Anime Film Character
   Canvas 2D, premium quality.

   Visual target: a high-end Japanese anime film
   (think: Makoto Shinkai / Studio Ghibli / KyoAni
   aesthetic) — not a cartoon or chibi.

   Same character appears in Scenes 3, 4 and 6
   with consistent design, face, hair and kimono.

   Coordinate system: origin at feet-centre.
   Character height ≈ 540 canvas units (natural
   human proportions, 7.5-head-heights tall).
   ═══════════════════════════════════════════════════ */

class AnimeCharacter {
  constructor(canvasId, opts = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.opts = Object.assign({
      scene: 3,
      x: 0.5,
      y: 1.0,
      scale: 1.0,
    }, opts);

    this.running = false;
    this.raf     = null;
    this.frame   = 0;

    // ── Animation state ──
    this.breathPhase = 0;
    this.hairPhase   = 0;
    this.kimPhase    = 0;
    this.headPhase   = 0;
    this.lightPhase  = 0;   // soft scene-light flicker

    // Blink
    this.blinkTimer  = 0;
    this.blinkPhase  = 0;   // 0 = fully open, 1 = fully closed
    this.blinkDir    = 0;   // 0 = idle, 1 = closing, -1 = opening
    this.nextBlink   = 160 + Math.random() * 240;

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

  start() {
    if (this.running) return;
    this.running = true;
    this._loop();
  }

  stop() {
    this.running = false;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
  }

  _loop() {
    if (!this.running || !this.ctx) return;
    this.frame++;

    // Phase advances
    this.breathPhase += 0.016;
    this.hairPhase   += 0.019;
    this.kimPhase    += 0.013;
    this.headPhase   += 0.010;
    this.lightPhase  += 0.008;

    // Blink state machine
    this.blinkTimer++;
    if (this.blinkDir === 0 && this.blinkTimer >= this.nextBlink) {
      this.blinkDir   = 1;
      this.blinkTimer = 0;
      this.nextBlink  = 180 + Math.random() * 260;
    }
    if (this.blinkDir === 1) {
      this.blinkPhase += 0.22;
      if (this.blinkPhase >= 1) { this.blinkPhase = 1; this.blinkDir = -1; }
    } else if (this.blinkDir === -1) {
      this.blinkPhase -= 0.16;
      if (this.blinkPhase <= 0) { this.blinkPhase = 0; this.blinkDir = 0; }
    }

    this.ctx.clearRect(0, 0, this.w, this.h);

    // Scale to viewport
    const baseScale  = Math.min(this.w, this.h) / 700;
    const finalScale = baseScale * this.opts.scale;
    const cx = this.w * this.opts.x;
    const cy = this.h * this.opts.y;

    // Breathing: chest/body lifts ≈3px, head follows less
    const breathY   = Math.sin(this.breathPhase) * 3;
    const headTilt  = Math.sin(this.headPhase) * 0.007;   // almost imperceptible
    const lightMod  = 0.92 + Math.sin(this.lightPhase) * 0.08; // ambient light pulse

    this.ctx.save();
    this.ctx.translate(cx, cy + breathY);
    this.ctx.scale(finalScale, finalScale);
    this._draw(headTilt, lightMod);
    this.ctx.restore();

    this.raf = requestAnimationFrame(() => this._loop());
  }

  /* ══════════════════════════════════════════════════════
     MASTER DRAW — render order (back to front):
       body-shadow → back-hair → body → arms/sleeves
       → neck → [head group: back-hair-flow, face,
         front-hair, kanzashi] → scene-prop
  ══════════════════════════════════════════════════════ */
  _draw(headTilt, lm) {
    const ctx   = this.ctx;
    const scene = this.opts.scene;

    // Cast shadow on ground
    this._shadow(ctx);

    // Kimono body (behind arms, behind neck)
    this._kimonobody(ctx, lm);

    // Arms/sleeves on top of body
    this._sleeves(ctx, scene, lm);

    // Neck
    this._neck(ctx, lm);

    // Head group (all translated together)
    ctx.save();
    ctx.translate(0, -400);
    ctx.rotate(headTilt);
    this._backHairBulk(ctx);
    this._face(ctx, lm);
    this._frontHair(ctx);
    this._kanzashi(ctx);
    ctx.restore();

    // Scene-specific prop (book, raised arm accent)
    if (scene === 4) this._bookProp(ctx, lm);
  }

  /* ── Ground shadow ── */
  _shadow(ctx) {
    ctx.save();
    const sg = ctx.createRadialGradient(0, -8, 2, 0, -8, 68);
    sg.addColorStop(0, 'rgba(0,0,0,0.30)');
    sg.addColorStop(1, 'transparent');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.ellipse(0, -8, 68, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ══════════════════════════════════════════════
     KIMONO BODY
     Multiple gradient layers for 3D fabric depth.
     Soft light from upper-right (moon/lantern).
  ══════════════════════════════════════════════ */
  _kimonobody(ctx, lm) {
    const ks  = Math.sin(this.kimPhase) * 1.8;      // subtle sway
    const ks2 = Math.sin(this.kimPhase * 1.4) * 1.2;

    ctx.save();
    ctx.translate(ks * 0.25, 0);

    // ── Base body form ──
    // Warm deep crimson — cinematic anime film costume colour
    ctx.beginPath();
    this._kimonoPath(ctx);
    const baseG = ctx.createLinearGradient(-68, -380, 68, -20);
    baseG.addColorStop(0,   `hsl(340,65%,${22*lm}%)`);
    baseG.addColorStop(0.35,`hsl(342,70%,${18*lm}%)`);
    baseG.addColorStop(0.72,`hsl(338,60%,${14*lm}%)`);
    baseG.addColorStop(1,   `hsl(335,55%,${10*lm}%)`);
    ctx.fillStyle = baseG; ctx.fill();

    // ── Light side (right shoulder highlight) ──
    ctx.beginPath(); this._kimonoPath(ctx);
    const lightG = ctx.createRadialGradient(42, -330, 0, 42, -330, 110);
    lightG.addColorStop(0,   `rgba(255,210,190,${0.18*lm})`);
    lightG.addColorStop(0.5, `rgba(255,160,140,${0.06*lm})`);
    lightG.addColorStop(1,   'transparent');
    ctx.fillStyle = lightG; ctx.fill();

    // ── Shadow side (left) ──
    ctx.beginPath(); this._kimonoPath(ctx);
    const shadowG = ctx.createLinearGradient(-68, 0, 0, 0);
    shadowG.addColorStop(0, 'rgba(10,0,20,0.35)');
    shadowG.addColorStop(1, 'transparent');
    ctx.fillStyle = shadowG; ctx.fill();

    // ── Detailed fabric folds (subtle mid-tone curves) ──
    ctx.strokeStyle = `rgba(80,10,30,${0.22*lm})`; ctx.lineWidth = 1.2;
    // Central front seam
    ctx.beginPath(); ctx.moveTo(0,-380); ctx.bezierCurveTo(2,-250,3,-120,1,-20); ctx.stroke();
    // Left fold
    ctx.beginPath(); ctx.moveTo(-28,-340); ctx.bezierCurveTo(-30,-260,-35,-160,-40,-80);
    ctx.bezierCurveTo(-44,-30,-50,-10,-52,-5); ctx.stroke();
    // Right fold
    ctx.beginPath(); ctx.moveTo(28,-340); ctx.bezierCurveTo(30,-260,35,-160,40,-80);
    ctx.bezierCurveTo(44,-30,50,-10,52,-5); ctx.stroke();
    // Hem horizontal motion lines
    for (let i = 0; i < 3; i++) {
      const hy = -60 - i * 22 + ks2 * 2;
      ctx.beginPath(); ctx.moveTo(-55 + i*4, hy); ctx.bezierCurveTo(-20,hy-4,20,hy-4,55-i*4,hy); ctx.stroke();
    }

    // ── White collar (han-eri) ──
    // Wider, more realistic V-neckline
    const collarGrad = ctx.createLinearGradient(-22,-380,22,-300);
    collarGrad.addColorStop(0, '#F4EDE0');
    collarGrad.addColorStop(1, '#E8DCCC');
    ctx.fillStyle = collarGrad;
    ctx.beginPath();
    ctx.moveTo(-22, -380);
    ctx.lineTo(-16, -360);
    ctx.lineTo(0, -330);
    ctx.lineTo(16, -360);
    ctx.lineTo(22, -380);
    ctx.lineTo(14, -400);
    ctx.lineTo(-14, -400);
    ctx.closePath(); ctx.fill();
    // Collar shadow
    ctx.strokeStyle = 'rgba(160,120,90,0.4)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-18,-378); ctx.lineTo(0,-332); ctx.lineTo(18,-378); ctx.stroke();
    // Collar underline
    ctx.strokeStyle = 'rgba(160,120,90,0.2)'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(-15,-372); ctx.lineTo(0,-338); ctx.lineTo(15,-372); ctx.stroke();

    // ── Cherry-blossom embroidery on fabric ──
    this._sakuraPattern(ctx, lm);

    // ── Gold woven-silk trim ──
    ctx.strokeStyle = `rgba(200,155,30,${0.5*lm})`; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-66,-350); ctx.bezierCurveTo(-70,-250,-74,-130,-76,-50);
    ctx.bezierCurveTo(-77,-10,-70,0,-55,2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(66,-350); ctx.bezierCurveTo(70,-250,74,-130,76,-50);
    ctx.bezierCurveTo(77,-10,70,0,55,2); ctx.stroke();

    // ── Obi (sash) ──
    this._obi(ctx, lm);

    // ── Hem darkening (ground reflection) ──
    ctx.beginPath(); this._kimonoHemPath(ctx);
    const hemG = ctx.createLinearGradient(0,-80,0,-4);
    hemG.addColorStop(0, 'transparent');
    hemG.addColorStop(1, 'rgba(10,0,8,0.55)');
    ctx.fillStyle = hemG; ctx.fill();

    ctx.restore();
  }

  _kimonoPath(ctx) {
    ctx.moveTo(-66, -380);
    ctx.bezierCurveTo(-70, -300, -76, -190, -78, -100);
    ctx.bezierCurveTo(-80, -40,  -68,  -8,   0,   -4);
    ctx.bezierCurveTo( 68,  -8,   80,  -40,  78, -100);
    ctx.bezierCurveTo( 76, -190,  70, -300,  66, -380);
    ctx.bezierCurveTo( 42, -394, -42, -394, -66, -380);
    ctx.closePath();
  }

  _kimonoHemPath(ctx) {
    ctx.moveTo(-78,-80);
    ctx.bezierCurveTo(-80,-40,-68,-8,0,-4);
    ctx.bezierCurveTo(68,-8,80,-40,78,-80);
    ctx.closePath();
  }

  _sakuraPattern(ctx, lm) {
    // Embroidered sakura blossoms across kimono surface
    const positions = [
      [-42,-310, 1.00], [-18,-285, 0.85], [32,-298, 0.90],
      [-52,-230, 0.80], [ 24,-218, 0.85], [50,-255, 0.70],
      [-36,-168, 0.75], [ 10,-180, 0.80], [44,-155, 0.70],
      [-46,-105, 0.70], [-12,-120, 0.75], [34,-110, 0.65],
      [-56, -65, 0.60], [ 20, -72, 0.65], [52,  -68, 0.55],
    ];
    positions.forEach(([bx, by, a]) => {
      const wobble = Math.sin(this.kimPhase + bx * 0.04) * 1.2;
      this._miniSakura(ctx, bx + wobble, by, 7, a * 0.38 * lm);
    });
  }

  _obi(ctx, lm) {
    // Deep purple-indigo sash
    const gy = -230;
    const oh = 50;

    // Base sash
    const obiG = ctx.createLinearGradient(-76, gy, 76, gy);
    obiG.addColorStop(0,   `hsl(276,55%,${12*lm}%)`);
    obiG.addColorStop(0.4, `hsl(278,60%,${18*lm}%)`);
    obiG.addColorStop(0.7, `hsl(276,58%,${22*lm}%)`);
    obiG.addColorStop(1,   `hsl(274,50%,${14*lm}%)`);
    ctx.fillStyle = obiG;
    ctx.beginPath();
    ctx.moveTo(-76, gy);
    ctx.lineTo( 76, gy);
    ctx.bezierCurveTo(78,gy,78,gy+oh,76,gy+oh);
    ctx.lineTo(-76, gy+oh);
    ctx.bezierCurveTo(-78,gy+oh,-78,gy,-76,gy);
    ctx.closePath(); ctx.fill();

    // Top/bottom gold border lines
    ctx.strokeStyle = `rgba(210,165,32,${0.65*lm})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-76,gy+2); ctx.lineTo(76,gy+2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-76,gy+oh-2); ctx.lineTo(76,gy+oh-2); ctx.stroke();

    // Woven gold diamond pattern
    ctx.strokeStyle = `rgba(210,165,32,${0.25*lm})`; ctx.lineWidth = 0.7;
    for (let i = -6; i <= 6; i++) {
      const dx = i * 11;
      ctx.beginPath();
      ctx.moveTo(dx, gy+4);
      ctx.lineTo(dx+5, gy+oh/2);
      ctx.lineTo(dx, gy+oh-4);
      ctx.lineTo(dx-5, gy+oh/2);
      ctx.closePath(); ctx.stroke();
    }

    // Obi-age (sash tucked scarf) – peeks above obi
    ctx.fillStyle = `rgba(255,200,210,${0.35*lm})`;
    ctx.beginPath(); ctx.moveTo(-60,gy-4); ctx.bezierCurveTo(-40,gy-9,40,gy-9,60,gy-4);
    ctx.lineTo(60,gy+1); ctx.bezierCurveTo(40,gy-4,-40,gy-4,-60,gy+1); ctx.closePath(); ctx.fill();

    // Musubi (bow on the right side — 3/4 view glimpse)
    this._obiMusubi(ctx, 86, gy + oh/2, lm);
  }

  _obiMusubi(ctx, x, y, lm) {
    // Realistic taiko-musubi drum bow shape
    const bowG = ctx.createRadialGradient(x-5,y-5,2,x,y,32);
    bowG.addColorStop(0, `hsl(278,55%,${28*lm}%)`);
    bowG.addColorStop(1, `hsl(276,50%,${16*lm}%)`);
    ctx.fillStyle = bowG;
    // Square taiko bow
    ctx.beginPath();
    ctx.moveTo(x-20, y-28);
    ctx.bezierCurveTo(x-24,y-30, x+22,y-30, x+20,y-28);
    ctx.bezierCurveTo(x+24,y-24, x+24,y+24, x+20,y+28);
    ctx.bezierCurveTo(x+22,y+30, x-24,y+30, x-20,y+28);
    ctx.bezierCurveTo(x-24,y+24, x-24,y-24, x-20,y-28);
    ctx.closePath(); ctx.fill();
    // Bow highlight
    ctx.fillStyle = `rgba(160,100,220,${0.18*lm})`;
    ctx.beginPath(); ctx.ellipse(x-6,y-10,10,14,-0.2,0,Math.PI*2); ctx.fill();
    // Bow border
    ctx.strokeStyle = `rgba(210,165,32,${0.5*lm})`; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x-20,y-28); ctx.bezierCurveTo(x-24,y-30,x+22,y-30,x+20,y-28);
    ctx.bezierCurveTo(x+24,y-24,x+24,y+24,x+20,y+28);
    ctx.bezierCurveTo(x+22,y+30,x-24,y+30,x-20,y+28);
    ctx.bezierCurveTo(x-24,y+24,x-24,y-24,x-20,y-28);
    ctx.closePath(); ctx.stroke();
    // Centre knot
    ctx.fillStyle = `rgba(210,165,32,${0.7*lm})`;
    ctx.beginPath(); ctx.ellipse(x, y, 6, 8, 0, 0, Math.PI*2); ctx.fill();
  }

  /* ══════════════════════════════════════════════
     SLEEVES
  ══════════════════════════════════════════════ */
  _sleeves(ctx, scene, lm) {
    const ks  = Math.sin(this.kimPhase * 0.9) * 2;
    const ks2 = Math.sin(this.kimPhase * 1.3 + 1) * 1.5;

    // ── LEFT SLEEVE ──
    ctx.save();
    ctx.translate(ks * 0.4, 0);
    const lsg = ctx.createLinearGradient(-110,-340,-55,-160);
    lsg.addColorStop(0,   `hsl(340,65%,${22*lm}%)`);
    lsg.addColorStop(0.5, `hsl(342,68%,${19*lm}%)`);
    lsg.addColorStop(1,   `hsl(338,60%,${14*lm}%)`);
    ctx.fillStyle = lsg;
    ctx.beginPath();
    ctx.moveTo(-66,-380);
    ctx.bezierCurveTo(-74,-340,-105,-300,-112,-250);
    ctx.bezierCurveTo(-118,-210,-112,-174,-98,-168);
    ctx.bezierCurveTo(-84,-162,-68,-180,-60,-210);
    ctx.bezierCurveTo(-54,-240,-58,-320,-66,-380);
    ctx.closePath(); ctx.fill();
    // Sleeve fabric shading (inner fold)
    ctx.strokeStyle = `rgba(80,10,30,${0.2*lm})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-80,-340); ctx.bezierCurveTo(-88,-300,-100,-250,-105,-210);
    ctx.bezierCurveTo(-108,-190,-106,-174,-100,-170); ctx.stroke();
    // Sleeve light edge
    ctx.strokeStyle = `rgba(255,180,160,${0.12*lm})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-66,-380); ctx.bezierCurveTo(-74,-340,-105,-300,-112,-250); ctx.stroke();
    // Gold trim at sleeve hem
    ctx.strokeStyle = `rgba(200,155,30,${0.55*lm})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-98,-168); ctx.bezierCurveTo(-112,-174,-118,-210,-112,-250); ctx.stroke();
    // Hand
    this._hand(ctx, -104, -166, lm, false);
    ctx.restore();

    // ── RIGHT SLEEVE ──
    ctx.save();
    ctx.translate(-ks2 * 0.3, 0);
    const rsg = ctx.createLinearGradient(110,-340,55,-160);
    rsg.addColorStop(0,   `hsl(340,65%,${22*lm}%)`);
    rsg.addColorStop(0.5, `hsl(342,68%,${19*lm}%)`);
    rsg.addColorStop(1,   `hsl(338,60%,${14*lm}%)`);
    ctx.fillStyle = rsg;

    if (scene === 6) {
      // Right arm slightly raised – looking up at lanterns
      ctx.beginPath();
      ctx.moveTo(66,-380);
      ctx.bezierCurveTo(74,-350,100,-320,112,-285);
      ctx.bezierCurveTo(122,-258,122,-230,110,-215);
      ctx.bezierCurveTo(98,-200,80,-210,70,-232);
      ctx.bezierCurveTo(60,-255,58,-320,66,-380);
      ctx.closePath(); ctx.fill();
      // Raised arm fold lines
      ctx.strokeStyle = `rgba(80,10,30,${0.18*lm})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(80,-350); ctx.bezierCurveTo(92,-320,110,-290,116,-258); ctx.stroke();
      ctx.strokeStyle = `rgba(200,155,30,${0.5*lm})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(110,-215); ctx.bezierCurveTo(122,-230,122,-258,112,-285); ctx.stroke();
      this._hand(ctx, 112, -212, lm, true);
    } else {
      ctx.beginPath();
      ctx.moveTo(66,-380);
      ctx.bezierCurveTo(74,-340,105,-300,112,-250);
      ctx.bezierCurveTo(118,-210,112,-174,98,-168);
      ctx.bezierCurveTo(84,-162,68,-180,60,-210);
      ctx.bezierCurveTo(54,-240,58,-320,66,-380);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(80,10,30,${0.2*lm})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(80,-340); ctx.bezierCurveTo(88,-300,100,-250,105,-210);
      ctx.bezierCurveTo(108,-190,106,-174,100,-170); ctx.stroke();
      ctx.strokeStyle = `rgba(255,180,160,${0.12*lm})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(66,-380); ctx.bezierCurveTo(74,-340,105,-300,112,-250); ctx.stroke();
      ctx.strokeStyle = `rgba(200,155,30,${0.55*lm})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(98,-168); ctx.bezierCurveTo(112,-174,118,-210,112,-250); ctx.stroke();
      this._hand(ctx, 104, -166, lm, false);
    }
    ctx.restore();
  }

  _hand(ctx, x, y, lm, raised) {
    // Soft warm hand — no flat ellipse, actual curved form
    const hg = ctx.createRadialGradient(x-3,y-4,1,x,y,16);
    hg.addColorStop(0, `hsl(28,70%,${80*lm}%)`);
    hg.addColorStop(0.6,`hsl(26,60%,${68*lm}%)`);
    hg.addColorStop(1,  `hsl(24,55%,${58*lm}%)`);
    ctx.fillStyle = hg;
    // Palm shape
    const ang = raised ? -0.6 : 0.2;
    ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-13,-4);
    ctx.bezierCurveTo(-15,-10,-12,-16,-6,-16);
    ctx.bezierCurveTo(0,-16,2,-12,2,-8);
    ctx.bezierCurveTo(6,-12,8,-16,13,-14);
    ctx.bezierCurveTo(17,-12,15,-6,12,0);
    ctx.bezierCurveTo(14,4,14,10,10,12);
    ctx.bezierCurveTo(6,14,-4,14,-8,12);
    ctx.bezierCurveTo(-12,10,-14,4,-13,-4);
    ctx.closePath(); ctx.fill();
    // Knuckle lines
    ctx.strokeStyle = `rgba(180,110,80,${0.25*lm})`; ctx.lineWidth = 0.6;
    [[-5,2],[-1,2],[4,2],[9,1]].forEach(([fx,fy]) => {
      ctx.beginPath(); ctx.arc(fx,fy,1.2,0,Math.PI*2); ctx.stroke();
    });
    // Thumb hint
    ctx.fillStyle = `hsl(28,65%,${72*lm}%)`;
    ctx.beginPath(); ctx.ellipse(-11,4,5,8,0.4,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  /* ══════════════════════════════════════════════
     NECK
  ══════════════════════════════════════════════ */
  _neck(ctx, lm) {
    const ng = ctx.createLinearGradient(-13,-408,-13,-382);
    ng.addColorStop(0, `hsl(28,65%,${76*lm}%)`);
    ng.addColorStop(1, `hsl(26,58%,${66*lm}%)`);
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.moveTo(-13,-408); ctx.lineTo(13,-408);
    ctx.bezierCurveTo(15,-402,15,-384,12,-382);
    ctx.lineTo(-12,-382);
    ctx.bezierCurveTo(-15,-384,-15,-402,-13,-408);
    ctx.closePath(); ctx.fill();
    // Neck shadow (collar overlaps slightly)
    ctx.fillStyle = 'rgba(10,0,8,0.12)';
    ctx.beginPath();
    ctx.moveTo(-13,-408); ctx.lineTo(-12,-390); ctx.lineTo(12,-390); ctx.lineTo(13,-408);
    ctx.bezierCurveTo(10,-400,-10,-400,-13,-408); ctx.closePath(); ctx.fill();
  }

  /* ══════════════════════════════════════════════
     BACK HAIR
     Long, dark, slightly wavy — multiple strand
     groups give individual-hair-strand depth.
  ══════════════════════════════════════════════ */
  _backHairBulk(ctx) {
    const hs  = Math.sin(this.hairPhase) * 2.8;
    const hs2 = Math.sin(this.hairPhase * 0.7 + 0.8) * 2.0;

    // ── Main hair mass (back of head + sides) ──
    // Dark chocolate-brown/near-black with warm undertone
    const hairBase = '#1A0D12';
    const hairMid  = '#261018';
    const hairSheen= '#3C1A24';

    // Head crown coverage
    ctx.fillStyle = hairBase;
    ctx.beginPath();
    ctx.ellipse(0, -18, 60, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // LEFT side hair curtain
    ctx.fillStyle = hairBase;
    ctx.beginPath();
    ctx.moveTo(-60,-22);
    ctx.bezierCurveTo(-64,-8,-68,20,-70+hs,65);
    ctx.bezierCurveTo(-72+hs,95,-70+hs,120,-63+hs,138);
    ctx.bezierCurveTo(-54+hs,154,-44+hs,152,-40+hs,138);
    ctx.bezierCurveTo(-36+hs,124,-38,86,-40,42);
    ctx.bezierCurveTo(-42,10,-44,-16,-60,-22);
    ctx.closePath(); ctx.fill();

    // RIGHT side hair curtain
    ctx.beginPath();
    ctx.moveTo(60,-22);
    ctx.bezierCurveTo(64,-8,68,20,70-hs,65);
    ctx.bezierCurveTo(72-hs,95,70-hs,120,63-hs,138);
    ctx.bezierCurveTo(54-hs,154,44-hs,152,40-hs,138);
    ctx.bezierCurveTo(36-hs,124,38,86,40,42);
    ctx.bezierCurveTo(42,10,44,-16,60,-22);
    ctx.closePath(); ctx.fill();

    // Long hair fall down the back (multiple layers for depth)
    // Rear-most layer (lighter tint — catches light)
    ctx.fillStyle = hairMid;
    ctx.beginPath();
    ctx.moveTo(-40, 90+hs*0.4);
    ctx.bezierCurveTo(-46,120+hs,-54+hs,165,-50+hs,215);
    ctx.bezierCurveTo(-47+hs,250,-42+hs*0.6,278,-35+hs*0.4,295);
    ctx.lineTo(-28+hs*0.3,295);
    ctx.bezierCurveTo(-34+hs*0.3,272,-40+hs*0.4,240,-38+hs*0.5,205);
    ctx.bezierCurveTo(-35+hs*0.5,170,-30,128,-26,90);
    ctx.closePath(); ctx.fill();

    // Mid-layer
    ctx.fillStyle = hairBase;
    ctx.beginPath();
    ctx.moveTo(40,90-hs*0.4);
    ctx.bezierCurveTo(46,120-hs,54-hs,165,50-hs,215);
    ctx.bezierCurveTo(47-hs,250,42-hs*0.6,278,35-hs*0.4,295);
    ctx.lineTo(28-hs*0.3,295);
    ctx.bezierCurveTo(34-hs*0.3,272,40-hs*0.4,240,38-hs*0.5,205);
    ctx.bezierCurveTo(35-hs*0.5,170,30,128,26,90);
    ctx.closePath(); ctx.fill();

    // ── Individual strand lines (fine-hair detail) ──
    this._hairStrands(ctx, hs, hs2, false);

    // ── Light sheen across top of head ──
    // Multiple highlight passes for realism
    ctx.save();
    ctx.globalAlpha = 0.18;
    const sheenG = ctx.createLinearGradient(-38,-56,30,-40);
    sheenG.addColorStop(0,'transparent');
    sheenG.addColorStop(0.3,hairSheen);
    sheenG.addColorStop(0.65,'rgba(80,40,55,0.8)');
    sheenG.addColorStop(1,'transparent');
    ctx.fillStyle = sheenG;
    ctx.beginPath(); ctx.ellipse(-2,-50,36,10,-0.08,0,Math.PI*2); ctx.fill();
    ctx.restore();

    // Softer second sheen
    ctx.save(); ctx.globalAlpha = 0.10;
    const sh2 = ctx.createLinearGradient(-28,-58,22,-44);
    sh2.addColorStop(0,'transparent'); sh2.addColorStop(0.5,'#5A2838'); sh2.addColorStop(1,'transparent');
    ctx.fillStyle = sh2;
    ctx.beginPath(); ctx.ellipse(2,-53,28,7,0.05,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  _hairStrands(ctx, hs, hs2, isFront) {
    // Fine individual hair strands over hair mass
    // These give the hand-painted anime film quality
    const col = isFront ? 'rgba(55,20,32,0.45)' : 'rgba(45,15,25,0.5)';
    ctx.strokeStyle = col; ctx.lineWidth = 0.8;

    if (!isFront) {
      // Back/side strands flowing downward
      const strands = [
        [-38,-14, -44,55+hs, -48,120+hs, -44,180+hs*0.6],
        [-28,-18, -34,52+hs, -38,115+hs, -34,175+hs*0.5],
        [-48,-10, -58,60+hs, -64,118+hs, -58,160+hs*0.7],
        [ 38,-14,  44,55-hs,  48,120-hs,  44,180-hs*0.6],
        [ 28,-18,  34,52-hs,  38,115-hs,  34,175-hs*0.5],
        [ 48,-10,  58,60-hs,  64,118-hs,  58,160-hs*0.7],
        [-18,-20, -20,60,    -22,130,     -18,195],
        [ 18,-20,  20,60,     22,130,      18,195],
        [  0,-20,   2,65,      2,135,       0,200],
      ];
      strands.forEach(([x1,y1,x2,y2,x3,y3,x4,y4]) => {
        ctx.beginPath();
        ctx.moveTo(x1,y1);
        ctx.bezierCurveTo(x2,y2,x3,y3,x4,y4);
        ctx.stroke();
      });
    } else {
      // Front/bang strands
      const fstrands = [
        [-48,-24, -55,-5+hs, -58,22+hs, -52,42+hs],
        [-38,-26, -44,-6+hs, -46,20+hs, -40,38+hs],
        [-26,-28, -30,-5+hs, -32,18+hs, -28,34+hs],
        [-14,-30, -16,-6+hs, -16,14+hs, -12,28+hs],
        [  0,-30,   0,-6+hs*0.5,   0,12+hs*0.5,   0,24+hs*0.4],
        [ 14,-30,  16,-6-hs,  16,14-hs,  12,28-hs],
        [ 26,-28,  30,-5-hs,  32,18-hs,  28,34-hs],
        [ 38,-26,  44,-6-hs,  46,20-hs,  40,38-hs],
        [ 48,-24,  55,-5-hs,  58,22-hs,  52,42-hs],
      ];
      fstrands.forEach(([x1,y1,x2,y2,x3,y3,x4,y4]) => {
        ctx.beginPath();
        ctx.moveTo(x1,y1);
        ctx.bezierCurveTo(x2,y2,x3,y3,x4,y4);
        ctx.stroke();
      });
    }
  }

  /* ══════════════════════════════════════════════
     FACE
     Cinematic anime proportions:
     - Longer, more natural face shape
     - Realistic nose bridge
     - Defined lips
     - Soft multi-layer skin shading
  ══════════════════════════════════════════════ */
  _face(ctx, lm) {
    // ── Ears (before face so jaw overlaps) ──
    this._ears(ctx, lm);

    // ── Face shape — slightly oval, natural jaw ──
    // Multi-pass skin shading
    const faceG = ctx.createRadialGradient(-10,-20,4,-6,-10,60);
    faceG.addColorStop(0,   `hsl(28,70%,${84*lm}%)`);
    faceG.addColorStop(0.45,`hsl(26,65%,${78*lm}%)`);
    faceG.addColorStop(0.80,`hsl(24,60%,${70*lm}%)`);
    faceG.addColorStop(1,   `hsl(22,55%,${62*lm}%)`);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    // Realistic face outline: wider forehead, natural cheekbones, defined jaw
    ctx.moveTo(0,-58);
    ctx.bezierCurveTo(28,-58, 50,-42, 52,-24);
    ctx.bezierCurveTo(54,-6,  52, 16, 46, 32);
    ctx.bezierCurveTo(40, 46, 28, 56, 14, 60);
    ctx.bezierCurveTo(6, 64, -6, 64, -14, 60);
    ctx.bezierCurveTo(-28, 56, -40, 46, -46, 32);
    ctx.bezierCurveTo(-52, 16, -54, -6, -52,-24);
    ctx.bezierCurveTo(-50,-42, -28,-58, 0,-58);
    ctx.closePath(); ctx.fill();

    // Side lighting — right face lit by ambient golden light
    ctx.beginPath();
    ctx.moveTo(0,-58);
    ctx.bezierCurveTo(28,-58,50,-42,52,-24);
    ctx.bezierCurveTo(54,-6,52,16,46,32);
    ctx.bezierCurveTo(40,46,28,56,14,60);
    ctx.bezierCurveTo(6,64,-6,64,0,64);
    ctx.closePath();
    const rLightG = ctx.createLinearGradient(50,0,0,0);
    rLightG.addColorStop(0,`rgba(255,220,180,${0.14*lm})`);
    rLightG.addColorStop(1,'transparent');
    ctx.fillStyle = rLightG; ctx.fill();

    // Left shadow
    ctx.beginPath();
    ctx.moveTo(0,-58);
    ctx.bezierCurveTo(-28,-58,-50,-42,-52,-24);
    ctx.bezierCurveTo(-54,-6,-52,16,-46,32);
    ctx.bezierCurveTo(-40,46,-28,56,0,64);
    ctx.closePath();
    const lShadowG = ctx.createLinearGradient(-50,0,0,0);
    lShadowG.addColorStop(0,`rgba(20,0,10,${0.22*lm})`);
    lShadowG.addColorStop(1,'transparent');
    ctx.fillStyle = lShadowG; ctx.fill();

    // ── Eyebrows — natural arch, fine hair strokes ──
    this._eyebrows(ctx, lm);

    // ── Eyes ──
    this._eyes(ctx, lm);

    // ── Nose — refined anime nose bridge ──
    this._nose(ctx, lm);

    // ── Philtrum shadow ──
    ctx.fillStyle = `rgba(180,110,80,${0.12*lm})`;
    ctx.beginPath(); ctx.ellipse(0,30,4,3,0,0,Math.PI*2); ctx.fill();

    // ── Lips ──
    this._lips(ctx, lm);

    // ── Blush (subtle — cinematic, not cartoon) ──
    ctx.fillStyle = `rgba(240,130,140,${0.14*lm})`;
    ctx.beginPath(); ctx.ellipse(-34,20,16,8,0.2,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse( 34,20,16,8,-0.2,0,Math.PI*2); ctx.fill();

    // ── Under-chin soft shadow ──
    ctx.fillStyle = `rgba(10,0,8,${0.14*lm})`;
    ctx.beginPath(); ctx.ellipse(0,64,38,8,0,0,Math.PI*2); ctx.fill();
  }

  _ears(ctx, lm) {
    const earG = ctx.createRadialGradient(0,0,2,0,0,13);
    earG.addColorStop(0,`hsl(26,65%,${76*lm}%)`);
    earG.addColorStop(1,`hsl(24,56%,${62*lm}%)`);
    // Left ear
    ctx.fillStyle = earG;
    ctx.beginPath(); ctx.ellipse(-52,-18,11,15,0.12,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = `rgba(200,120,100,${0.22*lm})`;
    ctx.beginPath(); ctx.ellipse(-53,-18,5,9,0.12,0,Math.PI*2); ctx.fill();
    // Right ear
    ctx.fillStyle = earG;
    ctx.beginPath(); ctx.ellipse(52,-18,11,15,-0.12,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = `rgba(200,120,100,${0.22*lm})`;
    ctx.beginPath(); ctx.ellipse(53,-18,5,9,-0.12,0,Math.PI*2); ctx.fill();
    // Earring — small teardrop pearl
    this._earring(ctx, 52, -4, lm);
    this._earring(ctx, -52, -4, lm);
  }

  _earring(ctx, x, y, lm) {
    // Pearl teardrop
    const eg = ctx.createRadialGradient(x-1,y-1,0,x,y,5);
    eg.addColorStop(0,'rgba(255,255,240,0.95)');
    eg.addColorStop(0.5,`hsl(55,60%,${82*lm}%)`);
    eg.addColorStop(1,`hsl(50,40%,${65*lm}%)`);
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.ellipse(x,y,4.5,5.5,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.ellipse(x-1.5,y-1.5,1.5,2,0.4,0,Math.PI*2); ctx.fill();
    // Tiny stud above
    ctx.fillStyle=`hsl(50,70%,${70*lm}%)`;
    ctx.beginPath(); ctx.arc(x,y-7,2.5,0,Math.PI*2); ctx.fill();
  }

  _eyebrows(ctx, lm) {
    // Fine-stroke eyebrows: multiple individual hair lines
    const browCol = `rgba(32,14,18,${0.9*lm})`;
    ctx.lineCap = 'round';

    // Left brow — natural gentle arch, slightly fuller toward nose
    [[-42,-42,-30,-48,-15,-46,-10,-42,2.2],
     [-41,-40,-29,-46,-14,-44,-9, -40,1.5],
     [-40,-41,-28,-47,-16,-45,-11,-41,1.0],
    ].forEach(([x1,y1,x2,y2,x3,y3,x4,y4,w]) => {
      ctx.strokeStyle = browCol; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1,y1);
      ctx.bezierCurveTo(x2,y2,x3,y3,x4,y4); ctx.stroke();
    });

    // Right brow
    [[10,-42,25,-48,36,-46,42,-41,2.2],
     [ 9,-40,24,-46,35,-44,41,-39,1.5],
     [11,-41,26,-47,37,-45,43,-40,1.0],
    ].forEach(([x1,y1,x2,y2,x3,y3,x4,y4,w]) => {
      ctx.strokeStyle = browCol; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1,y1);
      ctx.bezierCurveTo(x2,y2,x3,y3,x4,y4); ctx.stroke();
    });
  }

  _eyes(ctx, lm) {
    const bk   = this.blinkPhase;  // 0=open, 1=closed
    const open = 1 - bk * 0.96;

    // ── LEFT EYE ──
    this._singleEye(ctx, -24, -18, -1, lm, open, bk);

    // ── RIGHT EYE ──
    this._singleEye(ctx, 24, -18, 1, lm, open, bk);
  }

  _singleEye(ctx, cx, cy, side, lm, open, bk) {
    const W = 15, H = 14 * open;
    if (H < 0.3) return;

    // Eye socket shadow (subtle)
    ctx.fillStyle = `rgba(80,20,30,${0.14*lm})`;
    ctx.beginPath(); ctx.ellipse(cx, cy-2, W+3, H+3, 0, 0, Math.PI*2); ctx.fill();

    // White sclera with slight warm tint
    ctx.fillStyle = `hsl(30,15%,${96*lm}%)`;
    ctx.beginPath(); ctx.ellipse(cx, cy, W, H, 0, 0, Math.PI*2); ctx.fill();

    if (open > 0.15) {
      // Iris — rich warm brown/amber, radial gradient
      const irisG = ctx.createRadialGradient(cx-2,cy-3,1,cx,cy,W*0.78);
      irisG.addColorStop(0,   `hsl(28,55%,${48*lm}%)`);
      irisG.addColorStop(0.3, `hsl(22,65%,${36*lm}%)`);
      irisG.addColorStop(0.65,`hsl(18,70%,${22*lm}%)`);
      irisG.addColorStop(1,   `hsl(14,60%,${12*lm}%)`);
      ctx.fillStyle = irisG;
      ctx.beginPath(); ctx.ellipse(cx, cy, W*0.72, H*0.78, 0, 0, Math.PI*2); ctx.fill();

      // Iris detail ring (limbal ring)
      ctx.strokeStyle = `rgba(20,8,10,${0.6*lm})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, W*0.72, H*0.78, 0, 0, Math.PI*2); ctx.stroke();

      // Pupil — not a flat black circle, slightly textured
      ctx.fillStyle = `rgba(6,2,4,${0.95*lm})`;
      ctx.beginPath(); ctx.ellipse(cx, cy, W*0.38, H*0.44, 0, 0, Math.PI*2); ctx.fill();

      // ── Specular highlights (cinematic eye shine) ──
      // Large primary highlight (upper-right)
      const hl1G = ctx.createRadialGradient(cx+W*0.22,cy-H*0.3,0,cx+W*0.22,cy-H*0.3,W*0.28);
      hl1G.addColorStop(0,'rgba(255,255,255,0.95)');
      hl1G.addColorStop(0.4,'rgba(255,255,255,0.4)');
      hl1G.addColorStop(1,'transparent');
      ctx.fillStyle = hl1G;
      ctx.beginPath(); ctx.ellipse(cx+W*0.22,cy-H*0.3,W*0.28,H*0.22,0.4,0,Math.PI*2); ctx.fill();

      // Secondary smaller highlight (lower-left)
      ctx.fillStyle = `rgba(255,245,235,${0.45*lm})`;
      ctx.beginPath(); ctx.ellipse(cx-W*0.28,cy+H*0.18,W*0.14,H*0.10,-0.3,0,Math.PI*2); ctx.fill();

      // Warm reflection glint (lantern colour)
      ctx.fillStyle = `rgba(255,200,100,${0.20*lm})`;
      ctx.beginPath(); ctx.ellipse(cx+W*0.08,cy+H*0.08,W*0.18,H*0.14,0,0,Math.PI*2); ctx.fill();

      // Cornea depth (darkens upper iris — eye cinema trick)
      const cornG = ctx.createLinearGradient(cx-W*0.7,cy-H*0.8,cx-W*0.7,cy);
      cornG.addColorStop(0,`rgba(10,0,6,${0.4*lm})`);
      cornG.addColorStop(1,'transparent');
      ctx.fillStyle = cornG;
      ctx.beginPath(); ctx.ellipse(cx,cy-H*0.08,W*0.68,H*0.74,0,0,Math.PI*2); ctx.fill();
    }

    // ── Upper eyelid & lashes ──
    // Eyelid itself — subtle skin fold
    ctx.fillStyle = `hsl(26,60%,${68*lm}%)`;
    ctx.beginPath();
    ctx.moveTo(cx-W-2, cy - H*0.1*(1-bk));
    ctx.bezierCurveTo(
      cx-W*0.3, cy-H*(1.1-bk*0.8),
      cx+W*0.3, cy-H*(1.1-bk*0.8),
      cx+W+2, cy-H*0.1*(1-bk)
    );
    ctx.bezierCurveTo(cx+W+2,cy-H*0.4,cx-W-2,cy-H*0.4,cx-W-2,cy-H*0.1*(1-bk));
    ctx.closePath(); ctx.fill();

    // Upper lash line — painted, not uniform
    ctx.strokeStyle = `rgba(14,4,8,${0.95*lm})`;
    ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx-W-1, cy - H*0.1*(1-bk));
    ctx.bezierCurveTo(
      cx-W*0.2, cy-H*(1.05-bk*0.75),
      cx+W*0.2, cy-H*(1.05-bk*0.75),
      cx+W+1,   cy-H*0.05*(1-bk)
    );
    ctx.stroke();

    // Lash flicks (3–4 per eye)
    if (open > 0.4) {
      ctx.strokeStyle = `rgba(14,4,8,${0.75*lm})`; ctx.lineWidth = 1.2;
      const lashCount = 4;
      for (let i = 0; i < lashCount; i++) {
        const t  = (i + 0.5) / lashCount;
        const lx = cx - W + t * W * 2;
        const ly = cy - H * (0.95 + t*0.1-bk*0.6);
        const flick = (t < 0.5 ? -side * 0.3 : side * 0.3);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + flick*W*0.3, ly - H*0.3 - 2);
        ctx.stroke();
      }
    }

    // Lower lash line (thinner)
    if (open > 0.3) {
      ctx.strokeStyle = `rgba(14,4,8,${0.35*lm})`; ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx-W+2, cy+H*0.4);
      ctx.bezierCurveTo(cx-W*0.2,cy+H*0.55,cx+W*0.2,cy+H*0.55,cx+W-2,cy+H*0.4);
      ctx.stroke();
    }

    // Double eyelid crease (single faint line)
    if (open > 0.5) {
      ctx.strokeStyle = `rgba(180,100,80,${0.18*lm})`; ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(cx-W+3, cy-H*0.5);
      ctx.bezierCurveTo(cx-W*0.3,cy-H*0.65,cx+W*0.3,cy-H*0.65,cx+W-3,cy-H*0.5);
      ctx.stroke();
    }
  }

  _nose(ctx, lm) {
    // Refined anime nose: very subtle, mostly shadows and a small highlight
    // Nose bridge subtle shadow line
    ctx.fillStyle = `rgba(170,100,80,${0.07*lm})`;
    ctx.beginPath(); ctx.ellipse(0, 6, 2.5, 7, 0, 0, Math.PI*2); ctx.fill();

    // Nose tip — small rounded bump
    ctx.fillStyle = `rgba(190,130,100,${0.14*lm})`;
    ctx.beginPath(); ctx.arc(0, 15, 3.5, 0, Math.PI*2); ctx.fill();

    // Nostrils — tiny subtle flares
    ctx.strokeStyle = `rgba(150,85,65,${0.50*lm})`; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-3,16); ctx.bezierCurveTo(-5,17,-6,16,-5.5,15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( 3,16); ctx.bezierCurveTo( 5,17, 6,16, 5.5,15); ctx.stroke();

    // Nose tip highlight
    ctx.fillStyle = `rgba(255,235,215,${0.35*lm})`;
    ctx.beginPath(); ctx.ellipse(0, 13, 4, 2.5, 0, 0, Math.PI*2); ctx.fill();
  }

  _lips(ctx, lm) {
    // ── Upper lip ──
    const upperG = ctx.createLinearGradient(-18,24,18,24);
    upperG.addColorStop(0,   `hsl(0,55%,${46*lm}%)`);
    upperG.addColorStop(0.5, `hsl(355,60%,${50*lm}%)`);
    upperG.addColorStop(1,   `hsl(0,55%,${46*lm}%)`);
    ctx.fillStyle = upperG;
    ctx.beginPath();
    ctx.moveTo(-18,26);
    ctx.bezierCurveTo(-12,22,-5,20,0,22);
    ctx.bezierCurveTo(5,20,12,22,18,26);
    ctx.bezierCurveTo(12,28,5,29,0,29);
    ctx.bezierCurveTo(-5,29,-12,28,-18,26);
    ctx.closePath(); ctx.fill();

    // Cupid's bow detail
    ctx.fillStyle = `hsl(355,65%,${44*lm}%)`;
    ctx.beginPath();
    ctx.moveTo(-8,22);
    ctx.bezierCurveTo(-5,19,0,21,0,22);
    ctx.bezierCurveTo(0,21,5,19,8,22);
    ctx.bezierCurveTo(4,25,0,26,0,26);
    ctx.bezierCurveTo(0,26,-4,25,-8,22);
    ctx.closePath(); ctx.fill();

    // ── Lower lip ──
    const lowerG = ctx.createRadialGradient(2,34,0,0,33,14);
    lowerG.addColorStop(0,   `hsl(2,58%,${56*lm}%)`);
    lowerG.addColorStop(0.5, `hsl(0,55%,${50*lm}%)`);
    lowerG.addColorStop(1,   `hsl(358,52%,${44*lm}%)`);
    ctx.fillStyle = lowerG;
    ctx.beginPath();
    ctx.moveTo(-18,26);
    ctx.bezierCurveTo(-14,30,-6,36,0,37);
    ctx.bezierCurveTo(6,36,14,30,18,26);
    ctx.bezierCurveTo(10,29,0,30,0,30);
    ctx.bezierCurveTo(0,30,-10,29,-18,26);
    ctx.closePath(); ctx.fill();

    // Lower lip highlight
    ctx.fillStyle = `rgba(255,220,210,${0.35*lm})`;
    ctx.beginPath(); ctx.ellipse(2,32,8,3,0.1,0,Math.PI*2); ctx.fill();

    // Lip line (mouth separation)
    ctx.strokeStyle = `rgba(140,50,60,${0.5*lm})`; ctx.lineWidth = 0.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18,26); ctx.bezierCurveTo(-8,27,8,27,18,26); ctx.stroke();

    // Soft smile — corners lifted very slightly
    ctx.strokeStyle = `rgba(140,50,60,${0.35*lm})`; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-18,26); ctx.bezierCurveTo(-20,27,-20,28,-18,28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18,26); ctx.bezierCurveTo(20,27,20,28,18,28); ctx.stroke();
  }

  /* ══════════════════════════════════════════════
     FRONT HAIR
     Layered bangs with individual strand detail.
  ══════════════════════════════════════════════ */
  _frontHair(ctx) {
    const hs  = Math.sin(this.hairPhase) * 2.6;
    const hs2 = Math.sin(this.hairPhase * 1.3 + 1.2) * 1.8;
    const hairBase = '#1A0D12';
    const hairDark = '#120A0D';

    // Top hair crown (cover forehead)
    ctx.fillStyle = hairBase;
    ctx.beginPath();
    ctx.moveTo(-60,-24);
    ctx.bezierCurveTo(-62,-56,-50,-74,-28,-76);
    ctx.bezierCurveTo(-10,-78,10,-78,28,-76);
    ctx.bezierCurveTo(50,-74,62,-56,60,-24);
    ctx.bezierCurveTo(50,-38,25,-48,0,-48);
    ctx.bezierCurveTo(-25,-48,-50,-38,-60,-24);
    ctx.closePath(); ctx.fill();

    // Centre part line (creates natural parting)
    ctx.fillStyle = hairDark;
    ctx.beginPath();
    ctx.moveTo(-6,-48); ctx.bezierCurveTo(-3,-44,0,-42,3,-44);
    ctx.bezierCurveTo(6,-48,4,-56,0,-58);
    ctx.bezierCurveTo(-4,-56,-6,-48,-6,-48); ctx.closePath(); ctx.fill();

    // LEFT BANG — flowing, natural curve
    ctx.fillStyle = hairBase;
    ctx.beginPath();
    ctx.moveTo(-60,-24);
    ctx.bezierCurveTo(-64,-12,-68+hs,16,-64+hs,44);
    ctx.bezierCurveTo(-61+hs,60,-52+hs,66,-44+hs,60);
    ctx.bezierCurveTo(-36+hs,54,-38+hs,34,-40,8);
    ctx.bezierCurveTo(-42,-10,-46,-20,-60,-24);
    ctx.closePath(); ctx.fill();

    // LEFT BANG inner depth (slightly lighter shade)
    ctx.fillStyle = 'rgba(40,20,28,0.5)';
    ctx.beginPath();
    ctx.moveTo(-58,-22);
    ctx.bezierCurveTo(-61,-10,-64+hs,16,-60+hs,40);
    ctx.bezierCurveTo(-57+hs,54,-50+hs,60,-44+hs,58);
    ctx.bezierCurveTo(-40+hs,55,-42+hs,38,-43,12);
    ctx.bezierCurveTo(-44,-6,-48,-18,-58,-22);
    ctx.closePath(); ctx.fill();

    // RIGHT BANG
    ctx.fillStyle = hairBase;
    ctx.beginPath();
    ctx.moveTo(60,-24);
    ctx.bezierCurveTo(64,-12,68-hs2,16,64-hs2,44);
    ctx.bezierCurveTo(61-hs2,60,52-hs2,66,44-hs2,60);
    ctx.bezierCurveTo(36-hs2,54,38-hs2,34,40,8);
    ctx.bezierCurveTo(42,-10,46,-20,60,-24);
    ctx.closePath(); ctx.fill();

    // RIGHT BANG inner depth
    ctx.fillStyle = 'rgba(40,20,28,0.5)';
    ctx.beginPath();
    ctx.moveTo(58,-22);
    ctx.bezierCurveTo(61,-10,64-hs2,16,60-hs2,40);
    ctx.bezierCurveTo(57-hs2,54,50-hs2,60,44-hs2,58);
    ctx.bezierCurveTo(40-hs2,55,42-hs2,38,43,12);
    ctx.bezierCurveTo(44,-6,48,-18,58,-22);
    ctx.closePath(); ctx.fill();

    // Individual front strand lines
    this._hairStrands(ctx, hs, hs2, true);

    // Sheen over front hair
    ctx.save(); ctx.globalAlpha = 0.14;
    const fsh = ctx.createLinearGradient(-34,-72,22,-44);
    fsh.addColorStop(0,'transparent'); fsh.addColorStop(0.4,'rgba(100,50,70,0.9)'); fsh.addColorStop(1,'transparent');
    ctx.fillStyle = fsh;
    ctx.beginPath(); ctx.ellipse(-6,-56,30,8,0.06,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  /* ══════════════════════════════════════════════
     KANZASHI HAIR ORNAMENTS
  ══════════════════════════════════════════════ */
  _kanzashi(ctx) {
    const hs  = Math.sin(this.hairPhase * 0.75) * 1.8;
    const hs2 = Math.sin(this.hairPhase * 0.6 + 2) * 1.4;

    // ── Main kanzashi (right, gold lacquer pin) ──
    // Pin shaft
    const pinG = ctx.createLinearGradient(26,-54,52,-74);
    pinG.addColorStop(0,'#D4A020');
    pinG.addColorStop(0.5,'#F5E060');
    pinG.addColorStop(1,'#B88010');
    ctx.strokeStyle = '#D4A020'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(26,-52+hs); ctx.lineTo(52,-74+hs); ctx.stroke();
    // Metallic highlight on pin
    ctx.strokeStyle = 'rgba(255,245,180,0.6)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(28,-53+hs); ctx.lineTo(54,-75+hs); ctx.stroke();

    // Five-petal flower head (each petal individually shaded)
    for (let p = 0; p < 5; p++) {
      ctx.save();
      ctx.translate(52,-74+hs);
      ctx.rotate((Math.PI*2/5)*p + this.hairPhase*0.04);
      const pg = ctx.createRadialGradient(0,-9,0,0,-9,10);
      pg.addColorStop(0,'#FFE0EC');
      pg.addColorStop(0.4,'#FF9EB8');
      pg.addColorStop(1,'#E0607A');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(-4,-5,-5,-12,0,-18);
      ctx.bezierCurveTo(5,-12,4,-5,0,0);
      ctx.closePath(); ctx.fill();
      // Petal vein
      ctx.strokeStyle='rgba(200,80,100,0.3)'; ctx.lineWidth=0.5;
      ctx.beginPath(); ctx.moveTo(0,-2); ctx.lineTo(0,-16); ctx.stroke();
      ctx.restore();
    }
    // Centre jewel
    const cjG = ctx.createRadialGradient(51,-74+hs,0,52,-74+hs,5);
    cjG.addColorStop(0,'#FFEF80'); cjG.addColorStop(0.5,'#D4A020'); cjG.addColorStop(1,'#8B6000');
    ctx.fillStyle = cjG;
    ctx.beginPath(); ctx.arc(52,-74+hs,4.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(255,255,200,0.8)';
    ctx.beginPath(); ctx.arc(51,-75+hs,1.6,0,Math.PI*2); ctx.fill();

    // ── Second kanzashi (left, thinner, silver accent) ──
    ctx.strokeStyle='rgba(200,195,180,0.75)'; ctx.lineWidth=1.8; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(-24,-56+hs2); ctx.lineTo(-42,-72+hs2); ctx.stroke();
    for (let p = 0; p < 5; p++) {
      ctx.save();
      ctx.translate(-42,-72+hs2);
      ctx.rotate((Math.PI*2/5)*p);
      ctx.fillStyle='rgba(255,200,210,0.72)';
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.bezierCurveTo(-3,-4,-3,-9,0,-13); ctx.bezierCurveTo(3,-9,3,-4,0,0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle='rgba(220,215,200,0.9)';
    ctx.beginPath(); ctx.arc(-42,-72+hs2,3,0,Math.PI*2); ctx.fill();

    // ── Dangling kanzashi chain (right ornament) ──
    const chainY = -68 + hs;
    ctx.strokeStyle='rgba(210,165,30,0.55)'; ctx.lineWidth=0.8;
    ctx.beginPath(); ctx.moveTo(52,chainY);
    ctx.bezierCurveTo(56,chainY+14,58,chainY+26,54,chainY+38); ctx.stroke();
    // Three beads
    [[0.3,'#FF90B0'],[0.6,'#FFD700'],[0.9,'#FF70A0']].forEach(([t,col],bi) => {
      const bx = 52 + bi*0.8;
      const by = chainY + t*38;
      ctx.fillStyle=col;
      ctx.beginPath(); ctx.arc(bx,by,3,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(bx-1,by-1,1.2,0,Math.PI*2); ctx.fill();
    });
  }

  /* ══════════════════════════════════════════════
     SCENE PROPS
  ══════════════════════════════════════════════ */
  _bookProp(ctx, lm) {
    // Book held in hands — rendered at world coords (not head-offset)
    const bx = 80, by = -255;
    ctx.save();
    ctx.rotate(0.08);
    // Book cover
    const bookG = ctx.createLinearGradient(bx-26,by-10,bx+24,by+32);
    bookG.addColorStop(0,`hsl(220,55%,${28*lm}%)`);
    bookG.addColorStop(1,`hsl(218,50%,${20*lm}%)`);
    ctx.fillStyle=bookG;
    ctx.beginPath(); ctx.roundRect(bx-26,by-10,50,38,4); ctx.fill();
    // Spine
    ctx.fillStyle=`hsl(222,60%,${24*lm}%)`;
    ctx.fillRect(bx-26,by-10,7,38);
    // Page edges
    ctx.fillStyle=`hsl(40,20%,${82*lm}%)`;
    ctx.fillRect(bx+22,by-9,2,36);
    // Cover border
    ctx.strokeStyle=`rgba(130,170,230,${0.4*lm})`; ctx.lineWidth=0.8;
    ctx.beginPath(); ctx.roundRect(bx-24,by-8,46,34,3); ctx.stroke();
    // Page lines
    ctx.strokeStyle=`rgba(255,255,255,${0.3*lm})`; ctx.lineWidth=0.7;
    [-2,4,10,16].forEach(dy => {
      ctx.beginPath(); ctx.moveTo(bx-16,by+dy); ctx.lineTo(bx+18,by+dy); ctx.stroke();
    });
    ctx.restore();
  }

  /* ── Shared helper ── */
  _miniSakura(ctx, x, y, r, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    for (let p = 0; p < 5; p++) {
      ctx.save(); ctx.translate(x,y); ctx.rotate((Math.PI*2/5)*p);
      ctx.fillStyle = '#FFB7C5';
      ctx.beginPath(); ctx.ellipse(0,-r*0.68,r*0.36,r*0.60,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FFE0EA';
    ctx.beginPath(); ctx.arc(x,y,r*0.20,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
}

// Canvas roundRect polyfill (Safari < 15.4, older Android)
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    this.moveTo(x + rr, y);
    this.lineTo(x + w - rr, y);
    this.quadraticCurveTo(x + w, y, x + w, y + rr);
    this.lineTo(x + w, y + h - rr);
    this.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    this.lineTo(x + rr, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - rr);
    this.lineTo(x, y + rr);
    this.quadraticCurveTo(x, y, x + rr, y);
    this.closePath();
  };
}

window.AnimeCharacter = AnimeCharacter;
