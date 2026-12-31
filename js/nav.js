/* ═══════════════════════════════════════════════════
   nav.js  –  Cinematic Lantern Navigation Controller
   Manages the floating nav panel, lantern states,
   scene-name tooltip, and sakura transition overlay.
   ═══════════════════════════════════════════════════ */

class NavController {
  constructor(manager, starFields) {
    this.manager    = manager;
    this.starFields = starFields || {};

    // Scene names for tooltip
    this.sceneNames = {
      1: 'Opening',
      2: 'The Festival',
      3: 'A Memory',
      4: 'Little Wishes',
      5: 'New Year Finale',
    };

    this.navEl       = document.getElementById('cinematic-nav');
    this.prevBtn     = document.getElementById('nav-prev');
    this.nextBtn     = document.getElementById('nav-next');
    this.lanternBtns = document.querySelectorAll('.nav-lantern');
    this.labelEl     = document.getElementById('nav-scene-label');
    this.fillEl      = document.getElementById('nav-progress-fill');
    this.currentEl   = document.getElementById('nav-current');
    this.transCanvas = document.getElementById('transition-canvas');
    this.transCtx    = this.transCanvas ? this.transCanvas.getContext('2d') : null;

    this._labelTimeout = null;
    this._transRaf     = null;
    this._transPetals  = [];
    this._transRunning = false;

    this._bind();
    this._resizeTransCanvas();
    window.addEventListener('resize', () => this._resizeTransCanvas());
  }

  /* ── Show nav ── */
  show() {
    if (this.navEl) this.navEl.classList.add('visible');
  }

  /* ── Update lantern states and counter ── */
  update(sceneNum) {
    const manager = this.manager;

    // Progress bar
    if (this.fillEl) {
      this.fillEl.style.width = `${(sceneNum / manager.totalScenes) * 100}%`;
    }

    // Counter
    if (this.currentEl) {
      this.currentEl.textContent = String(sceneNum).padStart(2, '0');
    }

    // Lantern states
    this.lanternBtns.forEach(btn => {
      const s = parseInt(btn.dataset.scene);
      btn.classList.remove('active', 'visited');
      btn.setAttribute('aria-selected', s === sceneNum ? 'true' : 'false');

      if (s === sceneNum) {
        btn.classList.add('active');
      } else if (manager.visitedScenes && manager.visitedScenes.has(s)) {
        btn.classList.add('visited');
      }
    });

    // Prev/next enable state
    if (this.prevBtn) this.prevBtn.disabled = sceneNum <= 1;
    if (this.nextBtn) this.nextBtn.disabled = sceneNum >= manager.totalScenes;

    // Scene 6 finale class — added when release button is clicked,
    // cleared here whenever we update nav state normally
    if (sceneNum !== 6 && this.navEl) {
      this.navEl.classList.remove('finale-mode');
    }
  }

  /* ── Wire all click handlers ── */
  _bind() {
    // Prev button
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        const prev = Math.max(this.manager.currentScene - 1, 1);
        if (prev !== this.manager.currentScene) this._navigate(prev);
      });
    }

    // Next button
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        const next = Math.min(this.manager.currentScene + 1, this.manager.totalScenes);
        if (next !== this.manager.currentScene) this._navigate(next);
      });
    }

    // Lantern buttons
    this.lanternBtns.forEach(btn => {
      const scene = parseInt(btn.dataset.scene);

      btn.addEventListener('click', () => {
        if (scene !== this.manager.currentScene && !this.manager.transitioning) {
          this._navigate(scene);
        }
      });

      btn.addEventListener('mouseenter', () => this._showLabel(scene));
      btn.addEventListener('mouseleave', () => this._hideLabel());
      btn.addEventListener('focus',      () => this._showLabel(scene));
      btn.addEventListener('blur',       () => this._hideLabel());
    });
  }

  /* ── Navigate (unified — handles star fields) ── */
  _navigate(targetScene) {
    if (this.manager.transitioning) return;   // hard guard — no .then() crash

    const prevScene = this.manager.currentScene;
    if (targetScene === prevScene) return;

    // Stop fireworks if leaving scene 5 manually before it finished
    if (prevScene === 5 && this.manager.fireworksEng) {
      this.manager.fireworksEng.stop();
    }

    // Stop old star field, then start new one after transition
    if (this.starFields[prevScene]) this.starFields[prevScene].stop();
    this.manager.transitionTo(targetScene).then(() => {
      if (this.starFields[targetScene]) this.starFields[targetScene].start();
    });
  }

  /* ── Scene name tooltip ── */
  _showLabel(scene) {
    if (!this.labelEl) return;
    clearTimeout(this._labelTimeout);
    this.labelEl.textContent = this.sceneNames[scene] || '';
    this.labelEl.classList.add('visible');
  }
  _hideLabel() {
    if (!this.labelEl) return;
    this._labelTimeout = setTimeout(() => {
      if (this.labelEl) this.labelEl.classList.remove('visible');
    }, 300);
  }

  /* ═══════════════════════════════════════════
     Sakura transition overlay animation
     Briefly shows falling petals over the screen
     while the scene fades.
  ═══════════════════════════════════════════ */
  playTransition() {
    if (this._transRunning || !this.transCtx) return;
    this._transRunning = true;
    this._transPetals  = [];

    // Seed initial petals
    for (let i = 0; i < 40; i++) {
      this._spawnPetal(true);
    }

    // Run for 1.4 seconds (matches transition duration)
    const startTime = performance.now();
    const duration  = 1400;

    const loop = (now) => {
      if (!this._transRunning) return;
      const elapsed = now - startTime;
      const alpha   = elapsed < 200
        ? elapsed / 200
        : elapsed > 1100
          ? 1 - (elapsed - 1100) / 300
          : 1;

      this.transCtx.clearRect(0, 0, this.transCanvas.width, this.transCanvas.height);

      // Spawn new petals
      if (Math.random() < 0.5) this._spawnPetal();

      // Update & draw
      for (let i = this._transPetals.length - 1; i >= 0; i--) {
        const p = this._transPetals[i];
        p.y  += p.vy;
        p.x  += p.vx + Math.sin(p.phase) * 0.6;
        p.phase += 0.04;
        p.rot += p.rotV;
        p.a   = Math.min(p.a + 0.04, p.maxA) * alpha;

        if (p.y > this.transCanvas.height + 20) {
          this._transPetals.splice(i, 1); continue;
        }
        this._drawPetal(this.transCtx, p);
      }

      if (elapsed < duration) {
        this._transRaf = requestAnimationFrame(loop);
      } else {
        this._transRunning = false;
        this.transCtx.clearRect(0, 0, this.transCanvas.width, this.transCanvas.height);
      }
    };
    this._transRaf = requestAnimationFrame(loop);
  }

  _spawnPetal(seed = false) {
    const W = this.transCanvas.width, H = this.transCanvas.height;
    const hue = 335 + Math.random() * 20;
    this._transPetals.push({
      x:    Math.random() * W,
      y:    seed ? Math.random() * H * 0.5 : -15,
      vx:   (Math.random() - 0.5) * 1.2,
      vy:   1.2 + Math.random() * 2.0,
      rot:  Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.08,
      size: Math.random() * 9 + 4,
      hue,
      a:    0,
      maxA: 0.55 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    });
  }

  _drawPetal(ctx, p) {
    ctx.save();
    ctx.globalAlpha = p.a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const r = p.size;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 / 5) * i);
      ctx.fillStyle = `hsla(${p.hue},75%,80%,0.9)`;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.65, r * 0.36, r * 0.60, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = `hsla(${p.hue + 10},50%,92%,0.8)`;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _resizeTransCanvas() {
    if (!this.transCanvas) return;
    this.transCanvas.width  = window.innerWidth;
    this.transCanvas.height = window.innerHeight;
  }
}

window.NavController = NavController;
