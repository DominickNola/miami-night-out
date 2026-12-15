// Modular pill HUD controls with touch/mouse tap support and light/dark theme contrast

(function (global) {
  function bindTap(el, fn) {
    let lastTap = 0;
    const fire = () => {
      const now = millis();
      if (now - lastTap < 140) return;
      lastTap = now;
      fn();
    };
    el.mousePressed(fire);
    if (el.elt) {
      el.elt.addEventListener('touchstart', (e) => {
        e.preventDefault();
        fire();
      }, { passive: false });
    }
  }

  function createHUD(handlers) {
    const hudContainer = createDiv('');
    hudContainer.position(14, 14);
    hudContainer.style('display', 'flex');
    hudContainer.style('flex-wrap', 'wrap');
    hudContainer.style('align-items', 'center');
    hudContainer.style('gap', '6px');
    hudContainer.style('max-width', 'calc(100vw - 28px)');
    hudContainer.style('z-index', '10');
    hudContainer.style('user-select', 'none');
    hudContainer.style('-webkit-user-select', 'none');

    const styleBtn = (el, borderCol, textCol) => {
      el.style('background', 'rgba(10, 12, 18, 0.78)');
      el.style('color', textCol);
      el.style('border', `1px solid ${borderCol}`);
      el.style('border-radius', '18px');
      el.style('padding', '7px 11px');
      el.style('font-family', 'monospace');
      el.style('font-size', '12px');
      el.style('font-weight', 'bold');
      el.style('backdrop-filter', 'blur(4px)');
      el.style('cursor', 'pointer');
      el.parent(hudContainer);
    };

    const btnMinus = createButton('-');
    styleBtn(btnMinus, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnMinus, handlers.onBpmMinus);

    const lblBpm = createDiv('124 BPM');
    styleBtn(lblBpm, 'rgba(255, 255, 255, 0.25)', '#f5f8ff');
    lblBpm.style('pointer-events', 'none');

    const btnPlus = createButton('+');
    styleBtn(btnPlus, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnPlus, handlers.onBpmPlus);

    const btnBeat1 = createButton('BEAT 1');
    styleBtn(btnBeat1, 'rgba(255, 195, 35, 0.75)', '#ffc323');
    bindTap(btnBeat1, handlers.onBeatOne);

    const btnLock = createButton('UNLOCKED');
    styleBtn(btnLock, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnLock, handlers.onToggleLock);

    const btnUnisonHouse = createButton('UNISON HOUSE');
    styleBtn(btnUnisonHouse, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnUnisonHouse, handlers.onUnisonHouse);

    const btnPattern = createButton('PATTERN');
    styleBtn(btnPattern, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnPattern, handlers.onTogglePattern);

    const btnTheme = createButton('THEME: CLUB');
    styleBtn(btnTheme, 'rgba(255, 195, 35, 0.75)', '#ffc323');
    bindTap(btnTheme, handlers.onCycleTheme);

    const btnRandom = createButton('RANDOM');
    styleBtn(btnRandom, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnRandom, handlers.onRandomDance);

    const btnCameos = createButton('CAMEOS: OFF');
    styleBtn(btnCameos, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnCameos, handlers.onToggleCameos);

    const btnLoose = createButton('LOOSE: 0%');
    styleBtn(btnLoose, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnLoose, handlers.onCycleLooseness);

    const btnOverride = createButton('FEED: AUTO');
    styleBtn(btnOverride, 'rgba(255, 255, 255, 0.25)', '#f5f8ff');
    bindTap(btnOverride, handlers.onToggleOverride);

    let lastBeatFlash = null;

    function syncStaticUI(stageState, choreo, clockState, scene) {
      const isLightScene = scene && scene.palette && scene.palette.dancerStyle === 'ink';

      lblBpm.html(`${Math.round(clockState.bpm)} BPM`);
      btnTheme.html(`THEME: ${stageState.sceneId}`);

      if (choreo.isLocked) {
        btnLock.html('LOCKED');
        btnLock.style('border', '1px solid rgba(255, 195, 35, 0.85)');
        btnLock.style('color', isLightScene ? '#fff3b0' : '#ffc323');
        btnLock.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : 'rgba(255, 195, 35, 0.18)');
      } else {
        btnLock.html('UNLOCKED');
        btnLock.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnLock.style('color', '#00f0ff');
        btnLock.style('background', 'rgba(10, 12, 18, 0.78)');
      }

      if (choreo.pendingUnisonHouse) {
        btnUnisonHouse.html('ARMED: HOUSE');
        btnUnisonHouse.style('border', '1px solid rgba(255, 195, 35, 0.9)');
        btnUnisonHouse.style('color', isLightScene ? '#fff3b0' : '#ffc323');
        btnUnisonHouse.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : 'rgba(255, 195, 35, 0.22)');
      } else {
        btnUnisonHouse.html('UNISON HOUSE');
        btnUnisonHouse.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnUnisonHouse.style('color', '#00f0ff');
        btnUnisonHouse.style('background', 'rgba(10, 12, 18, 0.78)');
      }

      if (choreo.pendingPattern || choreo.patternMode) {
        btnPattern.html(choreo.pendingPattern ? 'ARMED: PATTERN' : 'PATTERN: ON');
        btnPattern.style('border', '1px solid rgba(255, 195, 35, 0.95)');
        btnPattern.style('color', isLightScene ? '#fff3b0' : '#ffc323');
        btnPattern.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : 'rgba(255, 195, 35, 0.22)');
      } else {
        btnPattern.html('PATTERN');
        btnPattern.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnPattern.style('color', '#00f0ff');
        btnPattern.style('background', 'rgba(10, 12, 18, 0.78)');
      }

      btnCameos.html(`CAMEOS: ${stageState.showCameos ? 'ON' : 'OFF'}`);
      btnCameos.style('border', stageState.showCameos
        ? '1px solid rgba(255, 195, 35, 0.9)'
        : '1px solid rgba(0, 240, 255, 0.5)');
      btnCameos.style('color', stageState.showCameos ? (isLightScene ? '#fff3b0' : '#ffc323') : '#00f0ff');

      const loosePct = Math.round(stageState.looseness * 100);
      btnLoose.html(`LOOSE: ${loosePct}%`);
      btnLoose.style('color', loosePct > 0 ? '#ffc323' : '#00f0ff');

      if (clockState.manualOverride) {
        btnOverride.html('MANUAL LOCK');
        btnOverride.style('border', '1px solid rgba(255, 195, 35, 0.9)');
        btnOverride.style('color', '#ffc323');
      } else {
        btnOverride.html(clockState.authority === 'CDJ' ? 'FEED: CDJ' : 'FEED: AUTO');
        btnOverride.style('border', clockState.authority === 'CDJ'
          ? '1px solid rgba(0, 240, 255, 0.9)'
          : '1px solid rgba(255, 255, 255, 0.25)');
        btnOverride.style('color', clockState.authority === 'CDJ' ? '#00f0ff' : '#f5f8ff');
      }
    }

    function syncBeatFlash(beatInBar, beatPhase) {
      const active = (beatInBar === 0 && beatPhase < 0.16);
      if (active !== lastBeatFlash) {
        lastBeatFlash = active;
        btnBeat1.style('background', active
          ? 'rgba(255, 195, 35, 0.35)'
          : 'rgba(10, 12, 18, 0.78)');
      }
    }

    function getHudBottomPx() {
      return hudContainer.elt ? hudContainer.elt.getBoundingClientRect().bottom : 60;
    }

    return {
      syncStaticUI,
      syncBeatFlash,
      getHudBottomPx
    };
  }

  global.StageUI = { createHUD };
})(window);
