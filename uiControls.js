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
    if (hudContainer.elt) hudContainer.elt.classList.add('stage-hud-bar');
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
      el.style('padding', '7px 12px');
      el.style('font-family', 'monospace');
      el.style('font-size', '13.5px');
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

    const btnUnisonHouse = createButton('UNISON');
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

    const btnDancers = createButton('DANCERS: ON');
    styleBtn(btnDancers, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnDancers, handlers.onToggleDancers);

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

    const btnSalsa = createButton('SALSA');
    styleBtn(btnSalsa, 'rgba(0, 240, 255, 0.5)', '#00f0ff');
    bindTap(btnSalsa, handlers.onToggleSalsaLine);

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

    const btnCueLab = createButton('CUE LAB');
    styleBtn(btnCueLab, 'rgba(255, 46, 136, 0.72)', '#ff70d8');
    bindTap(btnCueLab, handlers.onToggleCueLab);

    let lastBeatFlash = null;

    function getHudPalette(isLightScene) {
      const sk = global.StageSkinActive;
      const bg = sk ? sk.hudBg : 'rgba(10, 12, 18, 0.78)';
      const border = sk ? sk.hudBorder : 'rgba(0, 240, 255, 0.5)';
      const text = sk ? sk.hudText : '#00f0ff';
      const gold = isLightScene && !(sk && sk.isLight) ? '#fff3b0' : (sk ? sk.hudAlt : '#ffc323');
      const pink = sk ? sk.hudPink : '#ff70d8';
      const activeBg = sk && sk.isLight
        ? 'rgba(0, 122, 255, 0.16)'
        : (isLightScene ? 'rgba(15, 20, 30, 0.88)' : (sk ? sk.goldBg : 'rgba(255, 195, 35, 0.22)'));
      const pinkBg = sk && sk.isLight ? 'rgba(217, 45, 84, 0.14)' : (sk ? sk.accentBBg : 'rgba(255, 42, 185, 0.24)');
      const font = sk ? sk.font : 'monospace';
      return { bg, border, text, gold, pink, activeBg, pinkBg, font, sk };
    }

    function syncStaticUI(stageState, choreo, clockState, scene) {
      const isLightScene = scene && scene.palette && scene.palette.dancerStyle === 'ink';
      const p = getHudPalette(isLightScene);

      const allBtns = [btnMinus, lblBpm, btnPlus, btnBeat1, btnLock, btnUnisonHouse, btnPattern, btnMj, btnTheme, btnRandom, btnCameos, btnDancers, btnLoose, btnBreak, btnChaos, btnFeels, btnSalsa, btnLights, btnLaser, btnSmoke, btnCryo, btnJnco, btnOverride, btnCueLab];
      for (const b of allBtns) b.style('font-family', p.font);

      const setIdle = (el, borderCol, textCol) => {
        el.style('border', `1px solid ${borderCol || p.border}`);
        el.style('color', textCol || p.text);
        el.style('background', p.bg);
      };

      setIdle(btnMinus);
      setIdle(btnPlus);
      setIdle(btnRandom);
      lblBpm.html(`${Math.round(clockState.bpm)} BPM`);
      setIdle(lblBpm, p.border, p.sk && p.sk.isLight ? '#161b24' : '#f5f8ff');
      btnBeat1.style('border', `1px solid ${p.gold}`);
      btnBeat1.style('color', p.gold);
      btnBeat1.style('background', p.bg);
      btnTheme.html(`THEME: ${stageState.sceneId}`);
      setIdle(btnTheme, p.gold, p.gold);

      if (choreo.isLocked) {
        btnLock.html('LOCKED');
        btnLock.style('border', `1px solid ${p.gold}`);
        btnLock.style('color', p.gold);
        btnLock.style('background', p.activeBg);
      } else {
        btnLock.html('UNLOCKED');
        setIdle(btnLock);
      }

      if (choreo.pendingUnisonHouse) {
        btnUnisonHouse.html('ARMED: UNISON');
        btnUnisonHouse.style('border', `1px solid ${p.gold}`);
        btnUnisonHouse.style('color', p.gold);
        btnUnisonHouse.style('background', p.activeBg);
      } else {
        btnUnisonHouse.html('UNISON');
        setIdle(btnUnisonHouse);
      }

      if (choreo.pendingPattern || choreo.patternMode) {
        btnPattern.html(choreo.pendingPattern ? 'ARMED: PATTERN' : 'PATTERN: ON');
        btnPattern.style('border', `1px solid ${p.gold}`);
        btnPattern.style('color', p.gold);
        btnPattern.style('background', p.activeBg);
      } else {
        btnPattern.html('PATTERN');
        setIdle(btnPattern);
      }

      if (choreo.pendingMj || choreo.mjMode) {
        btnMj.html(choreo.pendingMj ? 'ARMED: MJ' : 'MJ: ON');
        btnMj.style('border', `1px solid ${p.gold}`);
        btnMj.style('color', p.gold);
        btnMj.style('background', p.activeBg);
      } else {
        btnMj.html('MJ');
        setIdle(btnMj);
      }

      btnCameos.html(`CAMEOS: ${stageState.showCameos ? 'ON' : 'OFF'}`);
      if (stageState.showCameos) {
        btnCameos.style('border', `1px solid ${p.gold}`);
        btnCameos.style('color', p.gold);
        btnCameos.style('background', p.activeBg);
      } else {
        setIdle(btnCameos);
      }

      const dOn = stageState.dancersVisible !== false;
      btnDancers.html(dOn ? 'DANCERS: ON' : 'DANCERS: EXIT');
      if (!dOn) {
        btnDancers.style('border', `1px solid ${p.pink}`);
        btnDancers.style('color', p.pink);
        btnDancers.style('background', p.pinkBg);
      } else {
        setIdle(btnDancers);
      }

      const loosePct = Math.round(stageState.looseness * 100);
      btnLoose.html(`LOOSE: ${loosePct}%`);
      setIdle(btnLoose, loosePct > 0 ? p.gold : p.border, loosePct > 0 ? p.gold : p.text);

      const breakLabels = ['BREAK', 'BREAK: 1/2', 'BREAK: 1/4', 'BREAK: 1/8'];
      const bIdx = typeof stageState.breakStep === 'number' ? stageState.breakStep : 0;
      btnBreak.html(breakLabels[bIdx] || 'BREAK');
      if (bIdx > 0) {
        btnBreak.style('border', `1px solid ${p.gold}`);
        btnBreak.style('color', p.gold);
        btnBreak.style('background', p.activeBg);
      } else {
        setIdle(btnBreak);
      }

      if (choreo.pendingChaos || choreo.chaosMode) {
        const cLv = choreo.pendingChaos ? (choreo.pendingChaosLevel || 1) : (choreo.chaosLevel || 1);
        const cLabel = choreo.pendingChaos
          ? (cLv === 3 ? 'ARMED: STOMP' : (cLv === 2 ? 'ARMED: WIND' : 'ARMED: CHAOS'))
          : (cLv === 3 ? 'CHAOS: STOMP' : (cLv === 2 ? 'CHAOS: WIND' : 'CHAOS: ON'));
        btnChaos.html(cLabel);
        btnChaos.style('border', `1px solid ${p.pink}`);
        btnChaos.style('color', p.pink);
        btnChaos.style('background', p.pinkBg);
      } else {
        btnChaos.html('CHAOS');
        setIdle(btnChaos);
      }

      if (choreo.pendingFeels || choreo.feelsMode) {
        const lvl = choreo.pendingFeels ? (choreo.pendingFeelsLevel || 1) : (choreo.feelsLevel || 1);
        const feelsNames = { 1: 'ON', 2: 'SOLID', 3: 'HUG', 4: 'NOD', 5: 'SWAY', 6: 'RISE' };
        const fTag = feelsNames[lvl] || 'ON';
        const label = choreo.pendingFeels
          ? (lvl === 1 ? 'ARMED: FEELS' : `ARMED: ${fTag}`)
          : `FEELS: ${fTag}`;
        btnFeels.html(label);
        btnFeels.style('border', lvl >= 3
          ? '1px solid rgba(255, 165, 225, 0.95)'
          : (lvl === 2 ? '1px solid rgba(255, 212, 128, 0.95)' : '1px solid rgba(196, 146, 255, 0.95)'));
        btnFeels.style('color', p.sk && p.sk.isLight ? '#1a202c' : (isLightScene ? '#fff3b0' : (lvl >= 3 ? '#ffd8f0' : (lvl === 2 ? '#ffe29a' : '#d6b0ff'))));
        btnFeels.style('background', p.sk && p.sk.isLight ? 'rgba(130, 80, 220, 0.14)' : (isLightScene ? 'rgba(15, 20, 30, 0.88)' : (lvl >= 3 ? 'rgba(255, 120, 210, 0.28)' : (lvl === 2 ? 'rgba(182, 118, 255, 0.34)' : 'rgba(166, 98, 255, 0.26)'))));
      } else {
        btnFeels.html('FEELS');
        setIdle(btnFeels);
      }

      if (choreo.pendingSalsaLine || choreo.salsaLineMode) {
        btnSalsa.html(choreo.pendingSalsaLine ? 'ARMED: SALSA' : 'SALSA: ON');
        btnSalsa.style('border', '1px solid rgba(255, 112, 74, 0.95)');
        btnSalsa.style('color', p.sk && p.sk.isLight ? '#c23a1a' : (isLightScene ? '#fff3b0' : '#ff9878'));
        btnSalsa.style('background', p.sk && p.sk.isLight ? 'rgba(218, 56, 38, 0.14)' : (isLightScene ? 'rgba(15, 20, 30, 0.88)' : 'rgba(218, 56, 38, 0.26)'));
      } else {
        btnSalsa.html('SALSA');
        setIdle(btnSalsa);
      }

      const syncEffectPill = (btn, prefix, mode) => {
        const val = mode || 'OFF';
        const isActive = val !== 'OFF';
        btn.html(`${prefix}: ${val}`);
        if (isActive) {
          const isAuto = val === 'AUTO';
          btn.style('border', `1px solid ${isAuto ? p.pink : p.gold}`);
          btn.style('color', isAuto ? p.pink : p.gold);
          btn.style('background', isAuto ? p.pinkBg : p.activeBg);
        } else {
          setIdle(btn);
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
        btnJnco.style('border', `1px solid ${jMode === 'ON' ? p.gold : p.pink}`);
        btnJnco.style('color', jMode === 'ON' ? p.gold : p.pink);
        btnJnco.style('background', jMode === 'ON' ? p.activeBg : p.pinkBg);
      } else {
        setIdle(btnJnco);
      }

      if (stageState.cueLabOpen || stageState.cueLabPlaying) {
        btnCueLab.html(stageState.cueLabOpen ? 'CUE LAB: ON' : 'CUE LAB: PLAY');
        btnCueLab.style('border', `1px solid ${p.text}`);
        btnCueLab.style('color', p.sk && p.sk.isLight ? '#161b24' : '#ffffff');
        btnCueLab.style('background', p.sk && p.sk.isLight ? p.activeBg : `linear-gradient(90deg, ${p.activeBg}, ${p.pinkBg})`);
      } else {
        btnCueLab.html('CUE LAB');
        btnCueLab.style('border', `1px solid ${p.pink}`);
        btnCueLab.style('color', p.pink);
        btnCueLab.style('background', p.bg);
      }

      if (clockState.manualOverride) {
        btnOverride.html('MANUAL LOCK');
        btnOverride.style('border', `1px solid ${p.gold}`);
        btnOverride.style('color', p.gold);
        btnOverride.style('background', p.bg);
      } else {
        btnOverride.html(clockState.authority === 'CDJ' ? 'FEED: CDJ' : 'FEED: AUTO');
        btnOverride.style('border', `1px solid ${clockState.authority === 'CDJ' ? p.text : p.border}`);
        btnOverride.style('color', clockState.authority === 'CDJ' ? p.text : (p.sk && p.sk.isLight ? '#161b24' : '#f5f8ff'));
        btnOverride.style('background', p.bg);
      }
    }

    function syncBeatFlash(beatInBar, beatPhase) {
      const active = (beatInBar === 0 && beatPhase < 0.16);
      if (active !== lastBeatFlash) {
        lastBeatFlash = active;
        const p = getHudPalette(false);
        btnBeat1.style('background', active ? p.activeBg : p.bg);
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
