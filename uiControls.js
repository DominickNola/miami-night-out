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

    const btnMj = createButton('MJ');
    styleBtn(btnMj, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnMj, handlers.onToggleMj);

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

    const btnBreak = createButton('BREAK');
    styleBtn(btnBreak, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnBreak, handlers.onCycleBreak);

    const btnChaos = createButton('CHAOS');
    styleBtn(btnChaos, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnChaos, handlers.onToggleChaos);

    const btnFeels = createButton('FEELS');
    styleBtn(btnFeels, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnFeels, handlers.onToggleFeels);

    const btnLights = createButton('LIGHTS: OFF');
    styleBtn(btnLights, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnLights, handlers.onCycleLights);

    const btnLaser = createButton('LASER: OFF');
    styleBtn(btnLaser, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnLaser, handlers.onCycleLaser);

    const btnSmoke = createButton('SMOKE: OFF');
    styleBtn(btnSmoke, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnSmoke, handlers.onCycleSmoke);

    const btnCryo = createButton('CRYO: OFF');
    styleBtn(btnCryo, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnCryo, handlers.onCycleCryo);

    const btnJnco = createButton('JNCO: AUTO');
    styleBtn(btnJnco, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnJnco, handlers.onCycleJnco);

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

      if (choreo.pendingMj || choreo.mjMode) {
        btnMj.html(choreo.pendingMj ? 'ARMED: MJ' : 'MJ: ON');
        btnMj.style('border', '1px solid rgba(255, 195, 35, 0.95)');
        btnMj.style('color', isLightScene ? '#fff3b0' : '#ffc323');
        btnMj.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : 'rgba(255, 195, 35, 0.22)');
      } else {
        btnMj.html('MJ');
        btnMj.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnMj.style('color', '#00f0ff');
        btnMj.style('background', 'rgba(10, 12, 18, 0.78)');
      }

      btnCameos.html(`CAMEOS: ${stageState.showCameos ? 'ON' : 'OFF'}`);
      btnCameos.style('border', stageState.showCameos
        ? '1px solid rgba(255, 195, 35, 0.9)'
        : '1px solid rgba(0, 240, 255, 0.5)');
      btnCameos.style('color', stageState.showCameos ? (isLightScene ? '#fff3b0' : '#ffc323') : '#00f0ff');

      const loosePct = Math.round(stageState.looseness * 100);
      btnLoose.html(`LOOSE: ${loosePct}%`);
      btnLoose.style('color', loosePct > 0 ? '#ffc323' : '#00f0ff');

      const breakLabels = ['BREAK', 'BREAK: 1/2', 'BREAK: 1/4', 'BREAK: 1/8'];
      const bIdx = typeof stageState.breakStep === 'number' ? stageState.breakStep : 0;
      btnBreak.html(breakLabels[bIdx] || 'BREAK');
      if (bIdx > 0) {
        btnBreak.style('border', '1px solid rgba(255, 195, 35, 0.95)');
        btnBreak.style('color', isLightScene ? '#fff3b0' : '#ffc323');
        btnBreak.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : 'rgba(255, 195, 35, 0.22)');
      } else {
        btnBreak.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnBreak.style('color', '#00f0ff');
        btnBreak.style('background', 'rgba(10, 12, 18, 0.78)');
      }

      if (choreo.pendingChaos || choreo.chaosMode) {
        btnChaos.html(choreo.pendingChaos ? 'ARMED: CHAOS' : 'CHAOS: ON');
        btnChaos.style('border', '1px solid rgba(255, 65, 190, 0.95)');
        btnChaos.style('color', isLightScene ? '#fff3b0' : '#ff70d8');
        btnChaos.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : 'rgba(255, 42, 185, 0.24)');
      } else {
        btnChaos.html('CHAOS');
        btnChaos.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnChaos.style('color', '#00f0ff');
        btnChaos.style('background', 'rgba(10, 12, 18, 0.78)');
      }

      if (choreo.pendingFeels || choreo.feelsMode) {
        const lvl = choreo.pendingFeels ? (choreo.pendingFeelsLevel || 1) : (choreo.feelsLevel || 1);
        const label = choreo.pendingFeels
          ? (lvl >= 3 ? 'ARMED: HUG' : (lvl === 2 ? 'ARMED: SOLID' : 'ARMED: FEELS'))
          : (lvl >= 3 ? 'FEELS: HUG' : (lvl === 2 ? 'FEELS: SOLID' : 'FEELS: ON'));
        btnFeels.html(label);
        btnFeels.style('border', lvl >= 3
          ? '1px solid rgba(255, 165, 225, 0.95)'
          : (lvl === 2 ? '1px solid rgba(255, 212, 128, 0.95)' : '1px solid rgba(196, 146, 255, 0.95)'));
        btnFeels.style('color', isLightScene ? '#fff3b0' : (lvl >= 3 ? '#ffd8f0' : (lvl === 2 ? '#ffe29a' : '#d6b0ff')));
        btnFeels.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : (lvl >= 3 ? 'rgba(255, 120, 210, 0.28)' : (lvl === 2 ? 'rgba(182, 118, 255, 0.34)' : 'rgba(166, 98, 255, 0.26)')));
      } else {
        btnFeels.html('FEELS');
        btnFeels.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnFeels.style('color', '#00f0ff');
        btnFeels.style('background', 'rgba(10, 12, 18, 0.78)');
      }

      const syncEffectPill = (btn, prefix, mode) => {
        const val = mode || 'OFF';
        const isActive = val !== 'OFF';
        btn.html(`${prefix}: ${val}`);
        if (isActive) {
          const isAuto = val === 'AUTO';
          btn.style('border', isAuto ? '1px solid rgba(255, 65, 190, 0.95)' : '1px solid rgba(255, 195, 35, 0.95)');
          btn.style('color', isLightScene ? '#fff3b0' : (isAuto ? '#ff70d8' : '#ffc323'));
          btn.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : (isAuto ? 'rgba(255, 42, 185, 0.20)' : 'rgba(255, 195, 35, 0.22)'));
        } else {
          btn.style('border', '1px solid rgba(0, 240, 255, 0.5)');
          btn.style('color', '#00f0ff');
          btn.style('background', 'rgba(10, 12, 18, 0.78)');
        }
      };
      syncEffectPill(btnLights, 'LIGHTS', stageState.lightsMode);
      syncEffectPill(btnLaser, 'LASER', stageState.laserMode);
      syncEffectPill(btnSmoke, 'SMOKE', stageState.smokeMode);
      syncEffectPill(btnCryo, 'CRYO', stageState.cryoMode);

      const jMode = stageState.jncoMode || 'AUTO';
      const jEngaged = (jMode === 'ON') || (jMode === 'AUTO' && stageState.sceneId === 'TOKYO');
      btnJnco.html(`JNCO: ${jMode}`);
      if (jMode === 'ON' || jEngaged) {
        btnJnco.style('border', jMode === 'ON' ? '1px solid rgba(255, 195, 35, 0.95)' : '1px solid rgba(255, 65, 190, 0.95)');
        btnJnco.style('color', isLightScene ? '#fff3b0' : (jMode === 'ON' ? '#ffc323' : '#ff70d8'));
        btnJnco.style('background', isLightScene ? 'rgba(15, 20, 30, 0.88)' : (jMode === 'ON' ? 'rgba(255, 195, 35, 0.22)' : 'rgba(255, 42, 185, 0.20)'));
      } else {
        btnJnco.style('border', '1px solid rgba(0, 240, 255, 0.5)');
        btnJnco.style('color', '#00f0ff');
        btnJnco.style('background', 'rgba(10, 12, 18, 0.78)');
      }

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
