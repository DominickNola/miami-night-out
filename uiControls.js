// Modular single-line branded SULU hardware rail HUD with color-coded pill families

(function (global) {
  function injectHudStyles() {
    if (document.getElementById('stage-hud-styles')) return;
    const style = document.createElement('style');
    style.id = 'stage-hud-styles';
    style.textContent = `
      .stage-hud-bar {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        height: 40px;
        padding: 0 10px;
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        gap: 4px;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        -ms-overflow-style: none;
        box-sizing: border-box;
        z-index: 20;
        user-select: none;
        -webkit-user-select: none;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        transition: background 180ms ease, border-color 180ms ease;
      }
      .stage-hud-bar::-webkit-scrollbar {
        display: none;
      }
      .stage-hud-bar .sulu-brand {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 0 4px 0 2px;
        margin-right: 2px;
        flex-shrink: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
        font-size: 14px;
        font-weight: 900;
        letter-spacing: 0.14em;
        line-height: 1;
        pointer-events: none;
      }
      .stage-hud-bar .sulu-bolt {
        width: 13px;
        height: 15px;
        flex-shrink: 0;
        display: block;
      }
      .stage-hud-bar .sulu-sep {
        width: 1px;
        height: 18px;
        margin: 0 3px;
        flex-shrink: 0;
        border-radius: 1px;
      }
      .stage-hud-bar .sulu-pill {
        flex-shrink: 0;
        white-space: nowrap;
        border-radius: 12px;
        padding: 4px 8px;
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.03em;
        line-height: 1.15;
        cursor: pointer;
        transition: filter 120ms ease, background 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
      }
      .stage-hud-bar .sulu-pill:hover {
        filter: brightness(1.18);
      }
      .stage-hud-bar .sulu-pill.sulu-compact {
        padding: 4px 7px;
      }
      .stage-hud-bar .sulu-pill.sulu-cuelab {
        padding: 4px 9px;
        border-radius: 11px;
        letter-spacing: 0.06em;
      }
    `;
    document.head.appendChild(style);
  }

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
    injectHudStyles();

    const hudContainer = createDiv('');
    if (hudContainer.elt) hudContainer.elt.classList.add('stage-hud-bar');

    // Left-aligned Brand Lockup: ⚡ SULU
    const brandEl = createDiv(
      '<svg class="sulu-bolt" viewBox="0 0 16 20" fill="none" aria-hidden="true">' +
      '<path d="M9.4 1L2 11.1h5.1L6.2 19 14 8.7H8.8L9.4 1z" fill="currentColor"/>' +
      '</svg><span class="sulu-word">SULU</span>'
    );
    if (brandEl.elt) brandEl.elt.classList.add('sulu-brand');
    brandEl.parent(hudContainer);

    const seps = [];
    const addSep = () => {
      const s = createDiv('');
      if (s.elt) s.elt.classList.add('sulu-sep');
      s.parent(hudContainer);
      seps.push(s);
    };

    const stylePill = (el, extraClass) => {
      if (el.elt) {
        el.elt.classList.add('sulu-pill');
        if (extraClass) el.elt.classList.add(extraClass);
      }
      el.style('font-family', 'monospace');
      el.parent(hudContainer);
      return el;
    };

    // Included Product: CUE LAB right next to ⚡ SULU
    const btnCueLab = stylePill(createButton('CUE LAB'), 'sulu-cuelab');
    bindTap(btnCueLab, handlers.onToggleCueLab);

    addSep();

    // ── GROUP 1: SILVER / ICE-WHITE (Timing & Sync) ──
    const btnMinus = stylePill(createButton('−'), 'sulu-compact');
    bindTap(btnMinus, handlers.onBpmMinus);

    const lblBpm = stylePill(createDiv('124 BPM'));
    lblBpm.style('pointer-events', 'none');

    const btnPlus = stylePill(createButton('+'), 'sulu-compact');
    bindTap(btnPlus, handlers.onBpmPlus);

    const btnBeat1 = stylePill(createButton('BEAT 1'));
    bindTap(btnBeat1, handlers.onBeatOne);

    const btnLock = stylePill(createButton('UNLOCKED'));
    bindTap(btnLock, handlers.onToggleLock);

    addSep();

    // ── GROUP 2: ELECTRIC CYAN (Choreography) ──
    const btnUnisonHouse = stylePill(createButton('UNISON'));
    bindTap(btnUnisonHouse, handlers.onUnisonHouse);

    const btnPattern = stylePill(createButton('PATTERN'));
    bindTap(btnPattern, handlers.onTogglePattern);

    const btnRandom = stylePill(createButton('RANDOM'));
    bindTap(btnRandom, handlers.onRandomDance);

    const btnSalsa = stylePill(createButton('SALSA'));
    bindTap(btnSalsa, handlers.onToggleSalsaLine);

    const btnMj = stylePill(createButton('MJ'));
    bindTap(btnMj, handlers.onToggleMj);

    const btnChaos = stylePill(createButton('CHAOS'));
    bindTap(btnChaos, handlers.onToggleChaos);

    const btnFeels = stylePill(createButton('FEELS'));
    bindTap(btnFeels, handlers.onToggleFeels);

    const btnBreak = stylePill(createButton('BREAK'));
    bindTap(btnBreak, handlers.onCycleBreak);

    addSep();

    // ── GROUP 3: WARM SUNRISE GOLD (Scene & Cast) ──
    const btnTheme = stylePill(createButton('THEME: CLUB'));
    bindTap(btnTheme, handlers.onCycleTheme);

    const btnCameos = stylePill(createButton('CAMEOS: OFF'));
    bindTap(btnCameos, handlers.onToggleCameos);

    const btnDancers = stylePill(createButton('DANCERS: ON'));
    bindTap(btnDancers, handlers.onToggleDancers);

    const btnLoose = stylePill(createButton('LOOSE: 0%'));
    bindTap(btnLoose, handlers.onCycleLooseness);

    addSep();

    // ── GROUP 4: NEON VIOLET / MAGENTA (Stage FX & Feed) ──
    const btnLights = stylePill(createButton('LIGHTS: OFF'));
    bindTap(btnLights, handlers.onCycleLights);

    const btnLaser = stylePill(createButton('LASER: OFF'));
    bindTap(btnLaser, handlers.onCycleLaser);

    const btnSmoke = stylePill(createButton('SMOKE: OFF'));
    bindTap(btnSmoke, handlers.onCycleSmoke);

    const btnCryo = stylePill(createButton('CRYO: OFF'));
    bindTap(btnCryo, handlers.onCycleCryo);

    const btnJnco = stylePill(createButton('JNCO: AUTO'));
    bindTap(btnJnco, handlers.onCycleJnco);

    const btnOverride = stylePill(createButton('FEED: AUTO'));
    bindTap(btnOverride, handlers.onToggleOverride);

    let lastBeatFlash = null;

    function getRailTheme() {
      const sk = global.StageSkinActive;
      const isLight = !!(sk && sk.isLight);
      const font = sk && sk.font ? sk.font : 'monospace';

      if (isLight) {
        return {
          isLight: true,
          font,
          railBg: 'rgba(236, 240, 246, 0.92)',
          railBorder: 'rgba(20, 30, 48, 0.14)',
          sepBg: 'rgba(20, 30, 48, 0.18)',
          brandText: '#141923',
          boltColor: '#d97706',
          pillBg: 'rgba(255, 255, 255, 0.78)',
          // Category palettes (light unibody)
          silver: { border: 'rgba(71, 85, 105, 0.42)', text: '#1e293b', activeBg: 'rgba(30, 41, 59, 0.14)', activeBorder: '#0f172a', activeText: '#0f172a', glow: 'none' },
          cyan:   { border: 'rgba(2, 132, 199, 0.48)', text: '#0369a1', activeBg: 'rgba(2, 132, 199, 0.18)', activeBorder: '#0284c7', activeText: '#0c4a6e', glow: '0 0 8px rgba(2, 132, 199, 0.22)' },
          gold:   { border: 'rgba(217, 119, 6, 0.50)', text: '#b45309', activeBg: 'rgba(245, 158, 11, 0.20)', activeBorder: '#d97706', activeText: '#78350f', glow: '0 0 8px rgba(217, 119, 6, 0.22)' },
          violet: { border: 'rgba(147, 51, 234, 0.46)', text: '#7e22ce', activeBg: 'rgba(168, 85, 247, 0.18)', activeBorder: '#9333ea', activeText: '#581c87', glow: '0 0 8px rgba(147, 51, 234, 0.22)' },
          pink:   { border: 'rgba(219, 39, 119, 0.55)', text: '#be185d', activeBg: 'rgba(236, 72, 153, 0.18)', activeBorder: '#db2777', activeText: '#831843', glow: '0 0 8px rgba(219, 39, 119, 0.22)' },
          coral:  { border: 'rgba(234, 88, 12, 0.60)', text: '#c2410c', activeBg: 'rgba(249, 115, 22, 0.18)', activeBorder: '#ea580c', activeText: '#7c2d12', glow: '0 0 8px rgba(234, 88, 12, 0.22)' }
        };
      }

      return {
        isLight: false,
        font,
        railBg: 'rgba(8, 11, 18, 0.88)',
        railBorder: 'rgba(255, 255, 255, 0.11)',
        sepBg: 'rgba(255, 255, 255, 0.16)',
        brandText: '#f8fafc',
        boltColor: '#facc15',
        pillBg: 'rgba(15, 20, 32, 0.72)',
        // Category palettes (dark obsidian hardware glass)
        silver: { border: 'rgba(186, 204, 226, 0.34)', text: '#dbe6f5', activeBg: 'rgba(226, 238, 255, 0.18)', activeBorder: '#f1f5f9', activeText: '#ffffff', glow: '0 0 9px rgba(226, 238, 255, 0.24)' },
        cyan:   { border: 'rgba(0, 229, 255, 0.42)', text: '#7ceeff', activeBg: 'rgba(0, 229, 255, 0.22)', activeBorder: '#00f0ff', activeText: '#e6fcff', glow: '0 0 10px rgba(0, 240, 255, 0.32)' },
        gold:   { border: 'rgba(255, 193, 54, 0.44)', text: '#ffd26a', activeBg: 'rgba(255, 184, 34, 0.24)', activeBorder: '#ffc83d', activeText: '#fff5d6', glow: '0 0 10px rgba(255, 195, 35, 0.32)' },
        violet: { border: 'rgba(196, 116, 255, 0.44)', text: '#dfb0ff', activeBg: 'rgba(192, 92, 255, 0.26)', activeBorder: '#d58cff', activeText: '#f8ebff', glow: '0 0 10px rgba(196, 116, 255, 0.34)' },
        pink:   { border: 'rgba(255, 86, 178, 0.52)', text: '#ff8ad0', activeBg: 'rgba(255, 56, 168, 0.26)', activeBorder: '#ff66c4', activeText: '#ffe6f5', glow: '0 0 10px rgba(255, 68, 178, 0.36)' },
        coral:  { border: 'rgba(255, 122, 82, 0.65)', text: '#ff9e7d', activeBg: 'rgba(235, 78, 42, 0.28)', activeBorder: '#ff7850', activeText: '#ffe8df', glow: '0 0 10px rgba(255, 112, 74, 0.35)' }
      };
    }

    function applyPillState(el, fam, isActive, t) {
      if (isActive) {
        el.style('border', `1px solid ${fam.activeBorder}`);
        el.style('color', fam.activeText);
        el.style('background', fam.activeBg);
        el.style('box-shadow', fam.glow);
      } else {
        el.style('border', `1px solid ${fam.border}`);
        el.style('color', fam.text);
        el.style('background', t.pillBg);
        el.style('box-shadow', 'none');
      }
    }

    function syncStaticUI(stageState, choreo, clockState, scene) {
      const t = getRailTheme();

      // Rail + brand + dividers
      hudContainer.style('background', t.railBg);
      hudContainer.style('border-bottom', `1px solid ${t.railBorder}`);
      brandEl.style('color', t.brandText);
      if (brandEl.elt) {
        const bolt = brandEl.elt.querySelector('.sulu-bolt');
        if (bolt) {
          bolt.style.color = t.boltColor;
          bolt.style.filter = t.isLight ? 'none' : 'drop-shadow(0 0 5px rgba(250, 204, 21, 0.65))';
        }
      }
      for (const s of seps) s.style('background', t.sepBg);

      const allBtns = [
        btnCueLab, btnMinus, lblBpm, btnPlus, btnBeat1, btnLock,
        btnUnisonHouse, btnPattern, btnRandom, btnSalsa, btnMj, btnChaos, btnFeels, btnBreak,
        btnTheme, btnCameos, btnDancers, btnLoose,
        btnLights, btnLaser, btnSmoke, btnCryo, btnJnco, btnOverride
      ];
      for (const b of allBtns) b.style('font-family', t.font);

      // ── Included Product: CUE LAB ──
      if (stageState.cueLabOpen || stageState.cueLabPlaying) {
        btnCueLab.html(stageState.cueLabOpen ? 'CUE LAB: ON' : 'CUE LAB: PLAY');
        btnCueLab.style('border', `1px solid ${t.cyan.activeBorder}`);
        btnCueLab.style('color', t.isLight ? '#ffffff' : '#04121a');
        btnCueLab.style('background', t.isLight
          ? 'linear-gradient(90deg, #0284c7, #2563eb)'
          : 'linear-gradient(90deg, #00e5ff, #38bdf8)');
        btnCueLab.style('box-shadow', t.isLight ? '0 1px 6px rgba(2,132,199,0.35)' : '0 0 12px rgba(0,229,255,0.45)');
      } else {
        btnCueLab.html('CUE LAB');
        applyPillState(btnCueLab, t.cyan, false, t);
      }

      // ── GROUP 1: SILVER (Timing & Sync) ──
      applyPillState(btnMinus, t.silver, false, t);
      applyPillState(btnPlus, t.silver, false, t);
      lblBpm.html(`${Math.round(clockState.bpm)} BPM`);
      applyPillState(lblBpm, t.silver, false, t);
      lblBpm.style('color', t.isLight ? '#0f172a' : '#ffffff');

      applyPillState(btnBeat1, t.silver, !!lastBeatFlash, t);

      btnLock.html(choreo.isLocked ? 'LOCKED' : 'UNLOCKED');
      applyPillState(btnLock, choreo.isLocked ? t.gold : t.silver, !!choreo.isLocked, t);

      // ── GROUP 2: ELECTRIC CYAN (Choreography) ──
      if (choreo.pendingUnisonHouse) {
        btnUnisonHouse.html('ARMED: UNISON');
        applyPillState(btnUnisonHouse, t.gold, true, t);
      } else {
        btnUnisonHouse.html('UNISON');
        applyPillState(btnUnisonHouse, t.cyan, false, t);
      }

      if (choreo.pendingPattern || choreo.patternMode) {
        btnPattern.html(choreo.pendingPattern ? 'ARMED: PATTERN' : 'PATTERN: ON');
        applyPillState(btnPattern, choreo.pendingPattern ? t.gold : t.cyan, true, t);
      } else {
        btnPattern.html('PATTERN');
        applyPillState(btnPattern, t.cyan, false, t);
      }

      applyPillState(btnRandom, t.cyan, false, t);

      if (choreo.pendingSalsaLine || choreo.salsaLineMode) {
        btnSalsa.html(choreo.pendingSalsaLine ? 'ARMED: SALSA' : 'SALSA: ON');
        applyPillState(btnSalsa, t.coral, true, t);
      } else {
        btnSalsa.html('SALSA');
        applyPillState(btnSalsa, t.cyan, false, t);
      }

      if (choreo.pendingMj || choreo.mjMode) {
        btnMj.html(choreo.pendingMj ? 'ARMED: MJ' : 'MJ: ON');
        applyPillState(btnMj, choreo.pendingMj ? t.gold : t.cyan, true, t);
      } else {
        btnMj.html('MJ');
        applyPillState(btnMj, t.cyan, false, t);
      }

      if (choreo.pendingChaos || choreo.chaosMode) {
        const cLv = choreo.pendingChaos ? (choreo.pendingChaosLevel || 1) : (choreo.chaosLevel || 1);
        const cLabel = choreo.pendingChaos
          ? (cLv === 3 ? 'ARMED: STOMP' : (cLv === 2 ? 'ARMED: WIND' : 'ARMED: CHAOS'))
          : (cLv === 3 ? 'CHAOS: STOMP' : (cLv === 2 ? 'CHAOS: WIND' : 'CHAOS: ON'));
        btnChaos.html(cLabel);
        applyPillState(btnChaos, t.pink, true, t);
      } else {
        btnChaos.html('CHAOS');
        applyPillState(btnChaos, t.cyan, false, t);
      }

      if (choreo.pendingFeels || choreo.feelsMode) {
        const lvl = choreo.pendingFeels ? (choreo.pendingFeelsLevel || 1) : (choreo.feelsLevel || 1);
        const feelsNames = { 1: 'ON', 2: 'SOLID', 3: 'HUG', 4: 'NOD', 5: 'SWAY', 6: 'RISE' };
        const fTag = feelsNames[lvl] || 'ON';
        btnFeels.html(choreo.pendingFeels ? (lvl === 1 ? 'ARMED: FEELS' : `ARMED: ${fTag}`) : `FEELS: ${fTag}`);
        applyPillState(btnFeels, lvl >= 3 ? t.pink : t.violet, true, t);
      } else {
        btnFeels.html('FEELS');
        applyPillState(btnFeels, t.cyan, false, t);
      }

      const breakLabels = ['BREAK', 'BREAK: 1/2', 'BREAK: 1/4', 'BREAK: 1/8'];
      const bIdx = typeof stageState.breakStep === 'number' ? stageState.breakStep : 0;
      btnBreak.html(breakLabels[bIdx] || 'BREAK');
      applyPillState(btnBreak, bIdx > 0 ? t.gold : t.cyan, bIdx > 0, t);

      // ── GROUP 3: WARM SUNRISE GOLD (Scene & Cast) ──
      btnTheme.html(`THEME: ${stageState.sceneId}`);
      applyPillState(btnTheme, t.gold, true, t);

      btnCameos.html(`CAMEOS: ${stageState.showCameos ? 'ON' : 'OFF'}`);
      applyPillState(btnCameos, t.gold, !!stageState.showCameos, t);

      const dOn = stageState.dancersVisible !== false;
      btnDancers.html(dOn ? 'DANCERS: ON' : 'DANCERS: EXIT');
      applyPillState(btnDancers, dOn ? t.gold : t.pink, !dOn, t);

      const loosePct = Math.round(stageState.looseness * 100);
      btnLoose.html(`LOOSE: ${loosePct}%`);
      applyPillState(btnLoose, t.gold, loosePct > 0, t);

      // ── GROUP 4: NEON VIOLET / MAGENTA (Stage FX & Feed) ──
      const syncEffectPill = (btn, prefix, mode) => {
        const val = mode || 'OFF';
        const isActive = val !== 'OFF';
        btn.html(`${prefix}: ${val}`);
        if (isActive) {
          applyPillState(btn, val === 'AUTO' ? t.pink : t.violet, true, t);
        } else {
          applyPillState(btn, t.violet, false, t);
        }
      };
      syncEffectPill(btnLights, 'LIGHTS', stageState.lightsMode);
      syncEffectPill(btnLaser, 'LASER', stageState.laserMode);
      syncEffectPill(btnSmoke, 'SMOKE', stageState.smokeMode);
      syncEffectPill(btnCryo, 'CRYO', stageState.cryoMode);

      const jMode = stageState.jncoMode || 'AUTO';
      const jEngaged = (jMode === 'ON') || (jMode === 'AUTO' && stageState.sceneId === 'TOKYO');
      btnJnco.html(`JNCO: ${jMode}`);
      applyPillState(btnJnco, jMode === 'ON' ? t.violet : (jEngaged ? t.pink : t.violet), jMode === 'ON' || jEngaged, t);

      if (clockState.manualOverride) {
        btnOverride.html('MANUAL LOCK');
        applyPillState(btnOverride, t.gold, true, t);
      } else {
        btnOverride.html(clockState.authority === 'CDJ' ? 'FEED: CDJ' : 'FEED: AUTO');
        applyPillState(btnOverride, t.violet, clockState.authority === 'CDJ', t);
      }
    }

    function syncBeatFlash(beatInBar, beatPhase) {
      const active = (beatInBar === 0 && beatPhase < 0.16);
      if (active !== lastBeatFlash) {
        lastBeatFlash = active;
        const t = getRailTheme();
        applyPillState(btnBeat1, t.silver, active, t);
      }
    }

    function getHudBottomPx() {
      return hudContainer.elt ? hudContainer.elt.getBoundingClientRect().bottom : 42;
    }

    return {
      syncStaticUI,
      syncBeatFlash,
      getHudBottomPx
    };
  }

  global.StageUI = { createHUD };
})(window);
