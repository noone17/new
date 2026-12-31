/* ═══════════════════════════════════════════════════
   main.js  –  Entry Point & Audio Manager
   ═══════════════════════════════════════════════════ */

/* ── Audio Manager ── */
const AudioManager = (() => {
  let bgAudio        = null;
  let fireworksAudio = null;
  let lanternAudio   = null;
  let muted          = false;
  let started        = false;
  const bgVolume     = 0.35;

  function init() {
    bgAudio        = document.getElementById('audio-bg');
    fireworksAudio = document.getElementById('audio-fireworks');
    lanternAudio   = document.getElementById('audio-lantern');
    if (bgAudio) { bgAudio.volume = bgVolume; bgAudio.load(); }
  }

  function startBackground() {
    if (!bgAudio || started || muted) return;
    bgAudio.volume = 0;
    bgAudio.play().then(() => {
      started = true;
      _fadeAudio(bgAudio, 0, bgVolume, 3000);
    }).catch(() => {});
  }

  function playFireworks() {
    if (!fireworksAudio || muted) return;
    fireworksAudio.volume = 0.4; fireworksAudio.currentTime = 0;
    fireworksAudio.play().catch(() => {});
  }

  function playLanternRelease() {
    if (!lanternAudio || muted) return;
    lanternAudio.volume = 0.5; lanternAudio.currentTime = 0;
    lanternAudio.play().catch(() => {});
  }

  function playTick() {
    try {
      const ctx  = new (window.AudioContext || window.webkitAudioContext)();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(muted ? 0 : 0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  }

  function toggleMute() {
    muted = !muted;
    if (bgAudio)        bgAudio.muted        = muted;
    if (fireworksAudio) fireworksAudio.muted = muted;
    if (lanternAudio)   lanternAudio.muted   = muted;
    return muted;
  }

  function _fadeAudio(audio, from, to, duration) {
    const steps = 40, inc = (to - from) / steps;
    let current = from;
    const iv = setInterval(() => {
      current += inc;
      if ((inc > 0 && current >= to) || (inc < 0 && current <= to)) {
        audio.volume = to; clearInterval(iv);
      } else {
        try { audio.volume = Math.max(0, Math.min(1, current)); } catch (e) {}
      }
    }, duration / steps);
  }

  return { init, startBackground, playFireworks, playLanternRelease, playTick, toggleMute };
})();

window.AudioManager = AudioManager;

/* ══════════════════════════════════════════════════
   Main Boot
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  AudioManager.init();

  const loadingScreen = document.getElementById('loading-screen');
  setTimeout(() => {
    if (loadingScreen) loadingScreen.classList.add('fade-out');
    setTimeout(() => {
      if (loadingScreen) loadingScreen.style.display = 'none';
      _boot();
    }, 900);
  }, 2800);

  function _boot() {
    const manager = new SceneManager();
    window._sceneManager = manager;

    /* ── Star fields ── */
    const starFields = {};
    [1, 3, 5, 6].forEach(n => {
      starFields[n] = new StarField(`stars${n}-canvas`, n === 6 ? 320 : 220);
    });

    /* ── Navigation controller ── */
    const nav = new NavController(manager, starFields);
    window._nav = nav;

    /* ── Boot scene 1 ── */
    manager.activateScene(1);
    manager.currentScene = 1;
    manager._runScene1();
    starFields[1].start();

    /* ── Show nav after a short delay ── */
    setTimeout(() => nav.show(), 1400);

    /* ── Music button ── */
    const musicBtn = document.getElementById('music-btn');
    if (musicBtn) {
      setTimeout(() => musicBtn.classList.add('visible'), 1000);
      musicBtn.addEventListener('click', () => {
        const isMuted = AudioManager.toggleMute();
        musicBtn.classList.toggle('muted', isMuted);
      });
    }

    /* ── Scene 1 "Let's go" button ── */
    const btnStart = document.getElementById('btn-start');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        AudioManager.startBackground();
        nav._navigate(2);
      });
    }

    /* ── Replay button ── */
    const btnReplay = document.getElementById('btn-replay');
    if (btnReplay) {
      btnReplay.addEventListener('click', () => _replay(manager, starFields, nav));
    }

    /* ── Keyboard navigation ── */
    document.addEventListener('keydown', e => {
      if (manager.transitioning) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        const next = Math.min(manager.currentScene + 1, manager.totalScenes);
        if (next !== manager.currentScene) nav._navigate(next);
      } else if (e.key === 'ArrowLeft') {
        const prev = Math.max(manager.currentScene - 1, 1);
        if (prev !== manager.currentScene) nav._navigate(prev);
      }
    });

    /* ── Touch swipe navigation ── */
    let touchStartX = 0, touchStartY = 0;
    document.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });
    document.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      const dy = e.changedTouches[0].screenY - touchStartY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (manager.transitioning) return;
        if (dx < 0) {
          const next = Math.min(manager.currentScene + 1, manager.totalScenes);
          if (next !== manager.currentScene) nav._navigate(next);
        } else {
          const prev = Math.max(manager.currentScene - 1, 1);
          if (prev !== manager.currentScene) nav._navigate(prev);
        }
      }
    }, { passive: true });

    /* ── Resize: redraw current scene canvas ── */
    window.addEventListener('resize', () => {
      const p = manager.scenePainters[manager.currentScene];
      if (!p) return;
      switch (manager.currentScene) {
        case 1: p.drawScene1(); break;
        case 2: p.drawScene2(); break;
        case 3: p.drawScene3(); break;
        case 4: p.drawScene4(); break;
        case 6: p.drawScene6(); break;
      }
    });
  }

  /* ── Full replay ── */
  function _replay(manager, starFields, nav) {
    // Stop particle systems
    if (manager.lanternSys)  { manager.lanternSys.stop();  manager.lanternSys  = null; }
    if (manager.fireworksEng){ manager.fireworksEng.stop(); manager.fireworksEng = null; }

    // Stop all star fields
    Object.values(starFields).forEach(sf => { if (sf) sf.stop(); });

    // Reset coffee canvas state so it redraws cleanly on replay
    const coffeeCanvas = document.getElementById('scene3-coffee-canvas');
    if (coffeeCanvas) {
      coffeeCanvas.classList.remove('visible');
      coffeeCanvas._drawn = false;
    }

    // Reset scene 5
    const textsWrap = document.getElementById('scene5-texts');
    if (textsWrap) textsWrap.style.display = 'none';

    // Reset scene 4 wishes
    document.querySelectorAll('.wish-card').forEach(w => {
      w.classList.add('hidden'); w.classList.remove('show', 'visible');
    });
    const closingWish = document.querySelector('.closing-wish');
    if (closingWish) closingWish.classList.remove('visible');
    const headerText = document.querySelector('#scene4-texts .header-text');
    if (headerText) headerText.classList.remove('visible');

    // Reset scene 6
    const heroWrap    = document.getElementById('hero-lantern-wrap');
    const wishText    = document.getElementById('scene6-wish-text');
    const relBtn      = document.getElementById('btn-release');
    const finalMsgs   = document.getElementById('final-messages');
    const heroLantern = document.getElementById('hero-lantern');

    if (heroWrap) {
      heroWrap.style.transition = 'none';
      heroWrap.style.transform  = 'translateX(-50%) translateY(0)';
      heroWrap.style.opacity    = '0';
    }
    if (heroLantern) heroLantern.style.filter = '';
    if (wishText)   { wishText.style.opacity = '0'; }
    if (relBtn)     { relBtn.classList.add('hidden'); relBtn._bound = false; }
    if (finalMsgs)  { finalMsgs.classList.add('hidden'); }
    document.querySelectorAll('.final-text').forEach(t => t.classList.remove('visible'));
    const replayBtn = document.getElementById('btn-replay');
    if (replayBtn) replayBtn.classList.remove('visible');

    // Clear finale mode
    const navEl = document.getElementById('cinematic-nav');
    if (navEl) navEl.classList.remove('finale-mode');

    // Reset visited scenes
    manager.visitedScenes = new Set([1]);
    manager._clearTextTimers();

    // Deactivate current, go back to scene 1
    manager.deactivateScene(manager.currentScene);
    setTimeout(() => {
      manager.currentScene = 1;
      manager.activateScene(1);
      manager._runScene1();
      starFields[1].start();
      nav.update(1);
    }, 800);
  }
});
