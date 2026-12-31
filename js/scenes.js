/* ═══════════════════════════════════════════════════
   scenes.js  –  Scene Controller
   All auto-advance timers removed.
   User controls all progression via the nav panel.
   ═══════════════════════════════════════════════════ */

class SceneManager {
  constructor() {
    this.currentScene  = 1;
    this.totalScenes   = 5;
    this.transitioning = false;
    this.visitedScenes = new Set([1]);  // track visited for lantern states

    this.sakuraSystems  = {};
    this.scenePainters  = {};
    this.fireworksEng   = null;
    this.lanternSys     = null;
    this.textTimers     = [];
    this.lanternStarted = false;  // prevent restart on re-renders

    this._initPainters();
    // Dots wired externally via main.js / nav module
  }

  _initPainters() {
    const canvasIds = {
      1: 'scene1-canvas',
      2: 'scene2-canvas',
      3: 'scene3-canvas',
      4: 'scene4-canvas',
      5: 'fireworks-canvas',
    };
    for (let i = 1; i <= 5; i++) {
      this.scenePainters[i] = new ScenePainter(canvasIds[i]);
    }
  }

  /* ── Nav state update (called by nav module) ── */
  _updateNav(sceneNum) {
    if (window._nav) window._nav.update(sceneNum);
  }

  /* ── Scene activation ── */
  activateScene(num) {
    const el = document.getElementById(`scene-${num}`);
    if (!el) return;

    const painter = this.scenePainters[num];
    if (painter) {
      switch (num) {
        case 1: painter.drawScene1(); break;
        case 2: painter.drawScene2(); break;
        case 3: painter.drawScene3(); break;
        case 4: painter.drawScene4(); break;
        case 5: painter.drawScene5(); break;
      }
    }

    el.classList.add('active');
    this.visitedScenes.add(num);
    this._updateNav(num);

    if ([1,2,3,4].includes(num) && !this.sakuraSystems[num]) {
      this.sakuraSystems[num] = new SakuraSystem(`sakura-${num}`, num === 2 ? 25 : 18);
    }
  }

  deactivateScene(num) {
    const el = document.getElementById(`scene-${num}`);
    if (el) el.classList.remove('active');
    // Hide coffee canvas when leaving scene 3
    if (num === 3) {
      const coffeeCanvas = document.getElementById('scene3-coffee-canvas');
      if (coffeeCanvas) coffeeCanvas.classList.remove('visible');
    }
    // Stop lantern system when leaving scene 5
    if (num === 5 && this.lanternSys) {
      this.lanternSys.stop();
      this.lanternSys = null;
    }
  }

  async transitionTo(targetScene) {
    if (this.transitioning || targetScene === this.currentScene) {
      // Always return a resolved Promise so callers can safely .then() on it
      return Promise.resolve();
    }
    this.transitioning = true;

    this._clearTextTimers();
    const prev = this.currentScene;

    // Trigger sakura overlay transition animation
    if (window._nav) window._nav.playTransition();

    this.deactivateScene(prev);
    await this._delay(800);

    this.currentScene = targetScene;
    this.activateScene(targetScene);
    this._runSceneSequence(targetScene);

    // Release lock as soon as content starts — don't hold for another 800ms
    this.transitioning = false;
  }

  /* ── Scene sequences (text animation only, no auto-advance) ── */

  _runSceneSequence(num) {
    switch (num) {
      case 1: this._runScene1(); break;
      case 2: this._runScene2(); break;
      case 3: this._runScene3(); break;
      case 4: this._runScene4(); break;
      case 5: this._runScene5(); break;
    }
  }

  /* ── Scene 1 ── */
  _runScene1() {
    const texts = document.querySelectorAll('#scene1-texts .story-text');
    const btn   = document.getElementById('btn-start');
    texts.forEach(t => t.classList.remove('visible', 'exit'));
    btn.classList.add('hidden');

    let delay = 1000;
    texts.forEach(t => {
      this.textTimers.push(this._timer(() => t.classList.add('visible'), delay));
      delay += 2200;
    });
    this.textTimers.push(this._timer(() => btn.classList.remove('hidden'), delay + 400));
  }

  /* ── Scene 2 ── */
  _runScene2() {
    const texts = document.querySelectorAll('#scene2-texts .story-text');
    texts.forEach(t => t.classList.remove('visible', 'exit'));
    let delay = 800;
    texts.forEach(t => {
      this.textTimers.push(this._timer(() => t.classList.add('visible'), delay));
      delay += 2800;
    });
    // No auto-advance – user presses Continue
  }

  /* ── Scene 3 ── */
  _runScene3() {
    const texts = document.querySelectorAll('#scene3-texts .story-text');
    texts.forEach(t => t.classList.remove('visible', 'exit'));

    // Reset coffee canvas to hidden
    const coffeeCanvas = document.getElementById('scene3-coffee-canvas');
    if (coffeeCanvas) coffeeCanvas.classList.remove('visible');

    // Draw coffee scene now (lazy but cheap — canvas is hidden until needed)
    if (coffeeCanvas && !coffeeCanvas._drawn) {
      coffeeCanvas._drawn = true;
      const coffeePainter = new ScenePainter('scene3-coffee-canvas');
      coffeePainter.drawCoffeeScene();
      coffeeCanvas._painter = coffeePainter;
    }

    let delay = 800;
    texts.forEach((t, idx) => {
      this.textTimers.push(this._timer(() => {
        t.classList.add('visible');
        // Cross-fade to café background when the first coffee message appears (index 6)
        if (idx === 6 && coffeeCanvas) {
          coffeeCanvas.classList.add('visible');
        }
      }, delay));
      delay += 3000;
    });
  }

  /* ── Scene 4 ── */
  _runScene4() {
    const headerText  = document.querySelector('#scene4-texts .header-text');
    const wishCards   = document.querySelectorAll('.wish-card');
    const closingWish = document.querySelector('.closing-wish');

    if (headerText) headerText.classList.remove('visible', 'exit');
    wishCards.forEach(w => { w.classList.add('hidden'); w.classList.remove('show', 'visible'); });
    if (closingWish) closingWish.classList.remove('visible', 'exit');

    this.textTimers.push(this._timer(() => {
      if (headerText) headerText.classList.add('visible');
    }, 800));

    let delay = 2400;
    wishCards.forEach(w => {
      this.textTimers.push(this._timer(() => {
        w.classList.remove('hidden'); w.classList.add('show');
        requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('visible')));
      }, delay));
      delay += 3400;
    });
    this.textTimers.push(this._timer(() => {
      if (closingWish) closingWish.classList.add('visible');
    }, delay + 400));
    // No auto-advance
  }

  /* ── Scene 5 – Merged Fireworks & Lantern Finale ── */
  _runScene5() {
    const textsWrap    = document.getElementById('scene5-texts');
    const texts        = document.querySelectorAll('#scene5-texts .story-text');
    const wishText     = document.getElementById('scene5-wish-text');
    const finalMsgs    = document.getElementById('final-messages');

    if (textsWrap) textsWrap.style.display = 'none';
    texts.forEach(t => t.classList.remove('visible', 'exit'));
    if (wishText) wishText.style.opacity = '0';
    if (finalMsgs) finalMsgs.classList.add('hidden');

    // Reset lantern flag when entering scene
    this.lanternStarted = false;

    // Create fresh fireworks engine
    if (this.fireworksEng) {
      this.fireworksEng.stop();
      this.fireworksEng = null;
    }
    this.fireworksEng = new FireworksEngine('fireworks-canvas');

    this.textTimers.push(this._timer(() => this.fireworksEng.startSlow(), 400));
    this.textTimers.push(this._timer(() => this.fireworksEng.startMedium(), 3000));

    // Start final burst with HNY messages
    this.textTimers.push(this._timer(() => {
      this.fireworksEng.startCountdownBurst();
      if (window.AudioManager) window.AudioManager.playFireworks();
      if (textsWrap) textsWrap.style.display = 'flex';
      texts.forEach(t => t.classList.remove('visible'));
      let d = 300;
      texts.forEach(t => {
        this.textTimers.push(this._timer(() => t.classList.add('visible'), d));
        d += 2800;
      });
    }, 5000));

    // After HNY messages, fade out fireworks and start lantern finale
    this.textTimers.push(this._timer(() => {
      this._startLanternFinale();
    }, 16200));  // 5000 + 300 + 2800*4 ≈ after all messages show
  }

  _startLanternFinale() {
    if (this.lanternStarted) return;  // Prevent restart
    this.lanternStarted = true;

    const textsWrap = document.getElementById('scene5-texts');
    const wishText  = document.getElementById('scene5-wish-text');
    const finalMsgs = document.getElementById('final-messages');

    // Fade out fireworks gradually
    if (this.fireworksEng) {
      let fadeAlpha = 1;
      const fadInterval = setInterval(() => {
        fadeAlpha -= 0.05;
        if (fadeAlpha <= 0) {
          clearInterval(fadInterval);
          this.fireworksEng.stop();
          this.fireworksEng = null;
        }
      }, 100);
    }

    // Hide HNY messages
    if (textsWrap) {
      textsWrap.style.transition = 'opacity 1.2s ease';
      textsWrap.style.opacity = '0';
      this.textTimers.push(this._timer(() => {
        if (textsWrap) textsWrap.style.display = 'none';
      }, 1200));
    }

    // Show wish text
    this.textTimers.push(this._timer(() => {
      if (wishText) {
        wishText.style.transition = 'opacity 1.5s ease';
        wishText.style.opacity = '1';
        const wishP = wishText.querySelector('.story-text');
        if (wishP) wishP.classList.add('visible');
      }
    }, 1500));

    // Start lantern system
    this.textTimers.push(this._timer(() => {
      if (!this.lanternSys) {
        this.lanternSys = new LanternSystem('lantern-canvas');
      }
      this.lanternSys.start();
    }, 2000));

    // Start finale with many lanterns
    this.textTimers.push(this._timer(() => {
      if (this.lanternSys) {
        this.lanternSys.startFinale();
      }
    }, 4500));

    // Show final messages during lantern animation
    this.textTimers.push(this._timer(() => {
      if (finalMsgs) {
        finalMsgs.classList.remove('hidden');
        const ftexts = finalMsgs.querySelectorAll('.final-text');
        let d = 200;
        ftexts.forEach(t => {
          this.textTimers.push(this._timer(() => t.classList.add('visible'), d));
          d += 2500;
        });
        const replayBtn = document.getElementById('btn-replay');
        this.textTimers.push(this._timer(() => {
          if (replayBtn) replayBtn.classList.add('visible');
        }, d + 1000));
      }
    }, 7000));
  }

  /* ── Utilities ── */
  _timer(fn, ms) {
    const id = setTimeout(fn, ms);
    return id;
  }
  _clearTextTimers() {
    this.textTimers.forEach(id => clearTimeout(id));
    this.textTimers = [];
  }
  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

window.SceneManager = SceneManager;
