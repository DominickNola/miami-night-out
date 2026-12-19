// Miami Night Out — p5.js Stage Engine (Stage 1: Modular Base + Stage 2/3 Hooks)

let clock;
let manifestStore;
let choreo;
let dancers;
let stageAssets;
let hud;
let cueLab;
let lastCueLabBar = -1;

const stageState = {
  sceneId: 'CLUB',
  looseness: 0.0,
  breakStep: 0,
  breakScale: 1.0,
  lightsMode: 'OFF',
  laserMode: 'OFF',
  smokeMode: 'OFF',
  cryoMode: 'OFF',
  cryoBlastMs: 0,
  jncoMode: 'AUTO',
  showCameos: false,
  dancersVisible: true,
  cueLabOpen: false,
  cueLabPlaying: false,
  trackId: null,
  lastCueKey: null
};

const LOOSENESS_STEPS = [0.0, 0.35, 0.7, 1.0];
const BREAK_SCALES = [1.0, 0.5, 0.25, 0.125];
const EFFECT_MODES = ['OFF', '1', '2', '3', 'AUTO'];
const SMOKE_MODES = ['OFF', 'ON', 'PULSE', 'AUTO'];
const CRYO_MODES = ['OFF', 'RIP', 'BLAST', 'AUTO'];
const JNCO_MODES = ['AUTO', 'ON', 'OFF'];
let lastCanvasTapMs = 0;
let prevMasterBeats = 0;
let danceBeats = 0;
let mjOriginDanceBeats = 0;
let chaosOriginDanceBeats = 0;
let lastChaosBar = null;
let feelsOriginDanceBeats = 0;
let salsaOriginDanceBeats = 0;
let cameoPresence = 0.0;
let cameoLastMs = 0;
let dancerPresence = 1.0;

function syncUI() {
  if (!hud || !manifestStore || !clock || !choreo) return;
  const scene = manifestStore.getScene(stageState.sceneId);
  hud.syncStaticUI(stageState, choreo, clock.state, scene);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));

  manifestStore = StageManifest.createManifestStore();
  const defaults = manifestStore.store.config.defaults;
  stageState.sceneId = manifestStore.store.config.defaultSceneId;
  stageState.looseness = defaults.looseness;

  clock = StageClock.createClock(defaults.bpm, defaults.cdjTimeoutMs);
  clock.init(millis());

  choreo = StageDancers.createChoreoState();
  dancers = StageDancers.createDefaultDancers();
  stageAssets = StageRenderer.createStageAssets();

  hud = StageUI.createHUD({
    onBpmMinus: () => {
      clock.changeBPM(-1, millis());
      syncUI();
    },
    onBpmPlus: () => {
      clock.changeBPM(1, millis());
      syncUI();
    },
    onBeatOne: () => {
      clock.snapToBeatOne(millis());
      prevMasterBeats = 0;
      danceBeats = 0;
      mjOriginDanceBeats = 0;
      chaosOriginDanceBeats = 0;
      lastChaosBar = null;
      feelsOriginDanceBeats = 0;
      salsaOriginDanceBeats = 0;
      choreo.patternOriginBar = 0;
      choreo.mjOriginBar = 0;
      choreo.chaosOriginBar = 0;
      choreo.feelsOriginBar = 0;
      choreo.salsaLineOriginBar = 0;
      StageDancers.resetSwapsOnBeatOne(dancers);
      syncUI();
    },
    onToggleLock: () => {
      choreo.isLocked = !choreo.isLocked;
      syncUI();
    },
    onUnisonHouse: () => {
      choreo.patternMode = false;
      choreo.pendingPattern = false;
      choreo.mjMode = false;
      choreo.pendingMj = false;
      choreo.chaosMode = false;
      choreo.pendingChaos = false;
      choreo.feelsMode = false;
      choreo.pendingFeels = false;
      choreo.feelsLevel = 0;
      choreo.pendingFeelsLevel = 0;
      choreo.salsaLineMode = false;
      choreo.pendingSalsaLine = false;
      choreo.pendingUnisonHouse = true;
      syncUI();
    },
    onTogglePattern: () => {
      if (choreo.patternMode || choreo.pendingPattern) {
        choreo.patternMode = false;
        choreo.pendingPattern = false;
      } else {
        choreo.pendingUnisonHouse = false;
        choreo.mjMode = false;
        choreo.pendingMj = false;
        choreo.chaosMode = false;
        choreo.pendingChaos = false;
        choreo.feelsMode = false;
        choreo.pendingFeels = false;
        choreo.feelsLevel = 0;
        choreo.pendingFeelsLevel = 0;
        choreo.salsaLineMode = false;
        choreo.pendingSalsaLine = false;
        choreo.pendingPattern = true;
      }
      syncUI();
    },
    onToggleMj: () => {
      if (choreo.mjMode || choreo.pendingMj) {
        choreo.mjMode = false;
        choreo.pendingMj = false;
      } else {
        choreo.pendingUnisonHouse = false;
        choreo.pendingPattern = false;
        choreo.patternMode = false;
        choreo.chaosMode = false;
        choreo.pendingChaos = false;
        choreo.feelsMode = false;
        choreo.pendingFeels = false;
        choreo.feelsLevel = 0;
        choreo.pendingFeelsLevel = 0;
        choreo.salsaLineMode = false;
        choreo.pendingSalsaLine = false;
        choreo.pendingMj = true;
      }
      syncUI();
    },
    onToggleSalsaLine: () => {
      if (choreo.salsaLineMode || choreo.pendingSalsaLine) {
        choreo.salsaLineMode = false;
        choreo.pendingSalsaLine = false;
      } else {
        choreo.pendingUnisonHouse = false;
        choreo.pendingPattern = false;
        choreo.patternMode = false;
        choreo.mjMode = false;
        choreo.pendingMj = false;
        choreo.chaosMode = false;
        choreo.pendingChaos = false;
        choreo.feelsMode = false;
        choreo.pendingFeels = false;
        choreo.feelsLevel = 0;
        choreo.pendingFeelsLevel = 0;
        choreo.pendingSalsaLine = true;
      }
      syncUI();
    },
    onCycleTheme: () => {
      stageState.sceneId = manifestStore.getNextSceneId(stageState.sceneId);
      syncUI();
    },
    onRandomDance: () => {
      const snap = clock.tick(millis());
      const tid = manifestStore.store.activeTrackId || stageState.trackId;
      const entry = tid && manifestStore.store.config.trackCueMaps ? manifestStore.store.config.trackCueMaps[tid] : null;
      const rep = (cueLab && cueLab.state.isOpen && cueLab.decks && cueLab.decks[cueLab.state.onAirDeck])
        ? cueLab.decks[cueLab.state.onAirDeck].dances
        : (entry && entry.dances);
      StageDancers.triggerRandomDance(choreo, dancers, snap.totalBars, rep);
      syncUI();
    },
    onToggleCameos: () => {
      stageState.showCameos = !stageState.showCameos;
      syncUI();
    },
    onToggleDancers: () => {
      stageState.dancersVisible = !stageState.dancersVisible;
      syncUI();
    },
    onCycleLooseness: () => {
      const curIdx = LOOSENESS_STEPS.findIndex(v => Math.abs(v - stageState.looseness) < 0.05);
      const nextIdx = (curIdx + 1) % LOOSENESS_STEPS.length;
      stageState.looseness = LOOSENESS_STEPS[nextIdx];
      syncUI();
    },
    onCycleBreak: () => {
      stageState.breakStep = (stageState.breakStep + 1) % BREAK_SCALES.length;
      stageState.breakScale = BREAK_SCALES[stageState.breakStep];
      syncUI();
    },
    onToggleChaos: () => {
      if (choreo.pendingChaos) {
        const cur = choreo.pendingChaosLevel || 1;
        if (cur < 3) {
          choreo.pendingChaosLevel = cur + 1;
        } else {
          choreo.pendingChaos = false;
          choreo.pendingChaosLevel = 0;
        }
      } else if (choreo.chaosMode) {
        const cur = choreo.chaosLevel || 1;
        if (cur < 3) {
          choreo.chaosLevel = cur + 1;
          chaosOriginDanceBeats = danceBeats;
          lastChaosBar = 0;
        } else {
          choreo.chaosMode = false;
          choreo.chaosLevel = 0;
          lastChaosBar = null;
        }
      } else {
        choreo.pendingUnisonHouse = false;
        choreo.pendingPattern = false;
        choreo.patternMode = false;
        choreo.pendingMj = false;
        choreo.mjMode = false;
        choreo.pendingFeels = false;
        choreo.feelsMode = false;
        choreo.feelsLevel = 0;
        choreo.pendingFeelsLevel = 0;
        choreo.pendingSalsaLine = false;
        choreo.salsaLineMode = false;
        choreo.pendingChaos = true;
        choreo.pendingChaosLevel = 1;
      }
      syncUI();
    },
    onToggleFeels: () => {
      if (choreo.pendingFeels) {
        const cur = choreo.pendingFeelsLevel || 1;
        if (cur < 6) {
          choreo.pendingFeelsLevel = cur + 1;
        } else {
          choreo.pendingFeels = false;
          choreo.pendingFeelsLevel = 0;
        }
      } else if (choreo.feelsMode) {
        const cur = choreo.feelsLevel || 1;
        if (cur < 6) {
          choreo.feelsLevel = cur + 1;
          if (choreo.feelsLevel >= 3) {
            feelsOriginDanceBeats = danceBeats;
          }
        } else {
          choreo.feelsMode = false;
          choreo.feelsLevel = 0;
        }
      } else {
        choreo.pendingUnisonHouse = false;
        choreo.pendingPattern = false;
        choreo.patternMode = false;
        choreo.pendingMj = false;
        choreo.mjMode = false;
        choreo.pendingChaos = false;
        choreo.chaosMode = false;
        choreo.chaosLevel = 0;
        lastChaosBar = null;
        choreo.pendingSalsaLine = false;
        choreo.salsaLineMode = false;
        choreo.pendingFeels = true;
        choreo.pendingFeelsLevel = 1;
      }
      syncUI();
    },
    onCycleLights: () => {
      const idx = EFFECT_MODES.indexOf(stageState.lightsMode);
      stageState.lightsMode = EFFECT_MODES[(idx + 1) % EFFECT_MODES.length];
      syncUI();
    },
    onCycleLaser: () => {
      const idx = EFFECT_MODES.indexOf(stageState.laserMode);
      stageState.laserMode = EFFECT_MODES[(idx + 1) % EFFECT_MODES.length];
      syncUI();
    },
    onCycleSmoke: () => {
      const idx = SMOKE_MODES.indexOf(stageState.smokeMode);
      stageState.smokeMode = SMOKE_MODES[(idx + 1) % SMOKE_MODES.length];
      syncUI();
    },
    onCycleCryo: () => {
      const idx = CRYO_MODES.indexOf(stageState.cryoMode);
      const next = CRYO_MODES[(idx + 1) % CRYO_MODES.length];
      stageState.cryoMode = next;
      if (next === 'BLAST' || next === 'RIP') {
        stageState.cryoBlastMs = millis();
      }
      syncUI();
    },
    onCycleJnco: () => {
      const idx = JNCO_MODES.indexOf(stageState.jncoMode);
      stageState.jncoMode = JNCO_MODES[(idx + 1) % JNCO_MODES.length];
      syncUI();
    },
    onToggleOverride: () => {
      clock.setManualOverride(!clock.state.manualOverride);
      syncUI();
    },
    onToggleCueLab: () => {
      if (cueLab) {
        cueLab.toggleOpen();
      }
    }
  });

  if (globalThis.StageCueLab) {
    cueLab = StageCueLab.createCueLab({
      getSceneOrder: () => manifestStore.getSceneOrder(),
      getMasterBpm: () => clock.state.bpm,
      getMasterSnap: () => clock.tick(millis()),
      onOpenChanged: (isOpen) => {
        stageState.cueLabOpen = isOpen;
        syncUI();
      },
      onSkinChanged: () => {
        syncUI();
      },
      onBpmChanged: (nextBpm) => {
        clock.setBPM(nextBpm, millis());
        syncUI();
      },
      onCueMapChanged: (patch) => {
        manifestStore.mergeManifestPatch(patch);
        const tids = patch && patch.trackCueMaps ? Object.keys(patch.trackCueMaps) : [];
        if (tids.length > 0) {
          stageState.trackId = tids[0];
          manifestStore.store.activeTrackId = tids[0];
        }
      },
      onPreviewCue: (cue, deck) => {
        const snap = clock.tick(millis());
        applyCueLabCue(cue, snap.totalBars, deck && deck.dances);
      }
    });
  }

  syncUI();

  // Attempt live manifest.json load (falls back cleanly to embedded defaults under file://)
  manifestStore.loadFromUrl('./manifest.json', loadImage).then((loaded) => {
    if (loaded) {
      const d = manifestStore.store.config.defaults;
      if (!clock.state.manualOverride && clock.state.authority === 'GUI') {
        clock.setBPM(d.bpm, millis());
      }
      syncUI();
    }
  });
}

function windowResized() {
  const targetH = (cueLab && cueLab.getStageHeightPx) ? cueLab.getStageHeightPx() : windowHeight;
  resizeCanvas(windowWidth, targetH);
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
}

function isPointerInOverlay(xPx, yPx) {
  const hudBottom = hud ? hud.getHudBottomPx() + 6 : 60;
  if (yPx < hudBottom) return true;
  if (cueLab && cueLab.isPointInOverlay(xPx, yPx)) return true;
  return false;
}

function touchStarted() {
  if (isPointerInOverlay(mouseX, mouseY)) return;
  handleCanvasTap(mouseX);
}

function mousePressed() {
  if (isPointerInOverlay(mouseX, mouseY)) return;
  handleCanvasTap(mouseX);
}

function applyCueLabCue(cue, totalBars, trackDances) {
  if (!cue) return;
  const preset = StageDancers.applyIntensityPreset(
    choreo,
    dancers,
    cue.intensity || 10,
    { kickOff: Boolean(cue.kickOff), clapOff: Boolean(cue.clapOff), phraseType: cue.phrase, danceMode: cue.danceMode, dances: cue.dances || trackDances },
    totalBars || 0
  );
  stageState.looseness = typeof cue.looseness === 'number'
    ? manifestStore.clamp01(cue.looseness, preset.looseness)
    : preset.looseness;
  if (preset.mode === 'FEELS') feelsOriginDanceBeats = danceBeats;
  else if (preset.mode === 'CHAOS') {
    chaosOriginDanceBeats = danceBeats;
    lastChaosBar = 0;
  } else if (preset.mode === 'MJ') mjOriginDanceBeats = danceBeats;
  else if (preset.mode === 'SALSA') salsaOriginDanceBeats = danceBeats;

  if (typeof cue.sceneId === 'string' && manifestStore.store.config.scenes[cue.sceneId]) {
    stageState.sceneId = cue.sceneId;
  }
  stageState.lightsMode = cue.lightsMode || preset.lightsMode;
  stageState.laserMode = cue.laserMode || preset.laserMode;
  stageState.smokeMode = cue.smokeMode || preset.smokeMode;
  const nextCryo = cue.cryoMode || preset.cryoMode;
  stageState.cryoMode = nextCryo;
  if (nextCryo === 'BLAST' || nextCryo === 'RIP') {
    stageState.cryoBlastMs = millis();
  }
  stageState.showCameos = typeof cue.cameos === 'boolean' ? cue.cameos : preset.showCameos;
  stageState.dancersVisible = typeof cue.dancers === 'boolean' ? cue.dancers : true;
  stageState.jncoMode = cue.jncoMode || 'AUTO';
  const nextBreakStep = (typeof cue.breakStep === 'number' && BREAK_SCALES[cue.breakStep] !== undefined) ? cue.breakStep : 0;
  stageState.breakStep = nextBreakStep;
  stageState.breakScale = BREAK_SCALES[nextBreakStep];
  syncUI();
}

function handleCanvasTap(tapX) {
  const now = millis();
  if (now - lastCanvasTapMs < 160) return;
  lastCanvasTapMs = now;

  const snap = clock.tick(now);
  StageDancers.cycleTappedDancer(dancers, tapX, snap.totalBars);
}

function evaluateActiveTrackCues(clockSnap) {
  if (cueLab && (cueLab.state.isOpen || stageState.cueLabPlaying)) return;
  const activeTrackId = manifestStore.store.activeTrackId || stageState.trackId;
  if (!activeTrackId || clock.state.manualOverride) return;

  const cue = manifestStore.evaluateTrackCue(activeTrackId, clockSnap.totalBars, clockSnap.beatInBar);
  if (!cue) return;

  const cueKey = `${activeTrackId}:${cue.bar || 0}:${cue.beat || 0}`;
  if (cueKey === stageState.lastCueKey) return;
  stageState.lastCueKey = cueKey;

  if (typeof cue.intensity === 'number') {
    const entry = manifestStore.store.config.trackCueMaps ? manifestStore.store.config.trackCueMaps[activeTrackId] : null;
    applyCueLabCue(cue, clockSnap.totalBars, entry && entry.dances);
    return;
  }
  if (typeof cue.sceneId === 'string' && manifestStore.store.config.scenes[cue.sceneId]) {
    stageState.sceneId = cue.sceneId;
  }
  if (typeof cue.looseness === 'number') {
    stageState.looseness = manifestStore.clamp01(cue.looseness, stageState.looseness);
  }
  if (typeof cue.mode === 'string') {
    StageDancers.applyCueMode(choreo, dancers, cue.mode);
  }
  syncUI();
}

function draw() {
  const targetStageH = (cueLab && cueLab.getStageHeightPx) ? cueLab.getStageHeightPx() : windowHeight;
  if (Math.abs(height - targetStageH) >= 1 || Math.abs(width - windowWidth) >= 1) {
    resizeCanvas(windowWidth, targetStageH);
    pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  }
  const nowMs = millis();
  const cueFrame = cueLab ? cueLab.tickPlayback() : null;
  const wasCuePlaying = stageState.cueLabPlaying;
  stageState.cueLabPlaying = Boolean(cueFrame && cueFrame.isPlaying);
  if (wasCuePlaying !== stageState.cueLabPlaying) syncUI();

  let snap = clock.tick(nowMs);
  if (cueFrame && cueFrame.isPlaying) {
    const barChanged = cueFrame.totalBars !== lastCueLabBar;
    lastCueLabBar = cueFrame.totalBars;
    snap = Object.assign({}, snap, {
      bpm: cueFrame.bpm,
      totalBeats: cueFrame.totalBeats,
      beatPhase: cueFrame.beatPhase,
      beatInBar: cueFrame.beatInBar,
      totalBars: cueFrame.totalBars,
      barChanged
    });
    if (cueFrame.triggeredCue) {
      applyCueLabCue(cueFrame.triggeredCue, snap.totalBars, cueFrame.trackDances);
    }
  } else {
    lastCueLabBar = -1;
  }

  const deltaBeats = snap.totalBeats - prevMasterBeats;
  if (cueFrame && cueFrame.isPlaying && cueFrame.loopLenBeats > 0 && deltaBeats < -0.5) {
    danceBeats += Math.max(0, deltaBeats + cueFrame.loopLenBeats) * stageState.breakScale;
  } else if (deltaBeats < 0 || deltaBeats > 2.0) {
    danceBeats = snap.totalBeats * stageState.breakScale;
  } else {
    danceBeats += deltaBeats * stageState.breakScale;
  }
  prevMasterBeats = snap.totalBeats;

  if (snap.barChanged) {
    StageDancers.updateChoreographyOnBar(choreo, dancers, snap.totalBars, {
      onUnisonHouseTriggered: syncUI,
      onPatternStarted: syncUI,
      onMjStarted: () => {
        mjOriginDanceBeats = danceBeats;
        syncUI();
      },
      onChaosStarted: () => {
        chaosOriginDanceBeats = danceBeats;
        lastChaosBar = 0;
        syncUI();
      },
      onFeelsStarted: () => {
        feelsOriginDanceBeats = danceBeats;
        syncUI();
      },
      onSalsaLineStarted: () => {
        salsaOriginDanceBeats = danceBeats;
        syncUI();
      },
      onVarietyRotated: syncUI
    });
  }

  evaluateActiveTrackCues(snap);

  if (choreo.flashPulse > 0) {
    choreo.flashPulse = Math.max(0, choreo.flashPulse - 0.045);
  }
  const synthFx = (cueFrame && cueFrame.synthFx && cueFrame.synthFx.active) ? cueFrame.synthFx : null;
  if (synthFx && (synthFx.isRoll || synthFx.acidAccent > 0.86)) {
    choreo.flashPulse = Math.max(choreo.flashPulse, synthFx.isRoll ? 0.48 : 0.26);
  }

  hud.syncBeatFlash(snap.beatInBar, snap.beatPhase);

  const scene = manifestStore.getScene(stageState.sceneId);
  const stageScale = Math.min(width / 760, height / 620);
  const critterBars = manifestStore.store.config.defaults.critterBars;

  const danceBeatPhase = danceBeats % 1.0;
  const danceBeatInBar = Math.floor(danceBeats) % 4;
  const mjBeats = Math.max(0, danceBeats - mjOriginDanceBeats);
  const chaosBeats = Math.max(0, danceBeats - chaosOriginDanceBeats);
  const chaosBar = choreo.chaosMode ? (Math.floor(chaosBeats / 4.0) % 16) : null;
  if (choreo.chaosMode) {
    if (chaosBar === 12 && lastChaosBar !== 12 && dancers.length >= 3) {
      // Snapshot starting slots and rotate permanent home slots for the final 4-bar figure-8 swap
      const prevHomes = dancers.map(d => d.homeXFrac);
      for (let i = 0; i < dancers.length; i++) {
        dancers[i].chaosStartXFrac = prevHomes[i];
        dancers[i].homeXFrac = prevHomes[(i + 1) % dancers.length];
      }
    }
    lastChaosBar = chaosBar;
  } else {
    lastChaosBar = null;
  }
  const chaosState = choreo.chaosMode
    ? { active: true, barIn16: chaosBar, chaosLevel: choreo.chaosLevel || 1 }
    : null;
  const feelsBeats = Math.max(0, danceBeats - feelsOriginDanceBeats);
  const feelsBar = choreo.feelsMode ? (Math.floor(feelsBeats / 4.0) % 16) : null;
  const salsaBeats = choreo.salsaLineMode ? Math.max(0, danceBeats - salsaOriginDanceBeats) : danceBeats;
  const feelsTints = { 4: [80, 228, 255], 5: [62, 232, 168], 6: [220, 145, 255] };
  const atmosphereState = chaosState || (choreo.feelsMode
    ? {
        active: true,
        isFeels: true,
        feelsSolid: choreo.feelsLevel === 2 || choreo.feelsLevel === 4 || choreo.feelsLevel === 5,
        feelsTint: feelsTints[choreo.feelsLevel] || null,
        barIn16: feelsBar
      }
    : null);

  const frameInfo = StageRenderer.renderStage(
    stageAssets,
    scene,
    manifestStore.store.loadedImages,
    snap,
    stageScale,
    critterBars,
    choreo.flashPulse,
    atmosphereState
  );

  const floorDrop = Math.min(62 * stageScale, Math.max(0, (height - frameInfo.floorY) * 0.46));
  let dancerFloorY = frameInfo.floorY + floorDrop;
  if (cueLab && cueLab.state.isOpen) {
    const deckTop = cueLab.getDeckTopPx();
    if (deckTop > 180 && deckTop < height) {
      dancerFloorY = Math.min(dancerFloorY, deckTop - 16 * stageScale);
    }
  }

  const fxState = {
    lightsMode: stageState.lightsMode,
    laserMode: stageState.laserMode,
    smokeMode: stageState.smokeMode,
    cryoMode: stageState.cryoMode,
    cryoBlastMs: stageState.cryoBlastMs,
    dancerPresence,
    synthFx
  };

  if (StageRenderer.renderClubSpaceAtmosphere) {
    StageRenderer.renderClubSpaceAtmosphere(
      scene,
      snap,
      dancerFloorY,
      stageScale,
      dancers,
      stageState.lightsMode,
      stageState.laserMode,
      atmosphereState,
      fxState
    );
  }

  const crewLeadMove = choreo.feelsMode
    ? 'FEELS'
    : (choreo.chaosMode
        ? (chaosBar < 8 ? 'FIST' : 'JUMP')
        : (choreo.mjMode
            ? 'MJ'
            : (choreo.salsaLineMode
                ? 'SALSA-SHUFFLE'
                : StageDancers.MOVES[(dancers[1] && typeof dancers[1].moveIdx === 'number') ? dancers[1].moveIdx : 2])));

  const cameoDtSec = cameoLastMs > 0 ? Math.min(0.08, Math.max(0, (nowMs - cameoLastMs) / 1000)) : 0.016;
  cameoLastMs = nowMs;
  const cameoTarget = stageState.showCameos ? 1.0 : 0.0;
  const cameoRate = cameoDtSec / 1.15;
  if (cameoPresence < cameoTarget) {
    cameoPresence = Math.min(cameoTarget, cameoPresence + cameoRate);
  } else if (cameoPresence > cameoTarget) {
    cameoPresence = Math.max(cameoTarget, cameoPresence - cameoRate);
  }

  const dancerTarget = stageState.dancersVisible ? 1.0 : 0.0;
  const dancerRate = cameoDtSec / 1.05;
  if (dancerPresence < dancerTarget) {
    dancerPresence = Math.min(dancerTarget, dancerPresence + dancerRate);
  } else if (dancerPresence > dancerTarget) {
    dancerPresence = Math.max(dancerTarget, dancerPresence - dancerRate);
  }

  if (dancerPresence > 0.001 && (stageState.showCameos || cameoPresence > 0.001)) {
    StageDancers.renderCameoSlots(
      scene,
      danceBeats,
      danceBeatPhase,
      danceBeatInBar,
      scene.id === 'SALSA' ? frameInfo.floorY - 34 * stageScale : dancerFloorY,
      stageScale,
      snap.totalBars,
      stageState.looseness,
      {
        crewMove: crewLeadMove,
        mjBeats,
        chaosBar,
        chaosLevel: choreo.chaosLevel || 1,
        feelsBar,
        feelsLevel: choreo.feelsLevel,
        masterTotalBeats: snap.totalBeats,
        floorDrop: scene.id === 'SALSA' ? 0 : floorDrop,
        cameoPresence: cameoPresence * dancerPresence
      }
    );
  }

  const showJnco = stageState.jncoMode === 'ON' || (stageState.jncoMode === 'AUTO' && scene.id === 'TOKYO');
  if (dancerPresence > 0.001) {
    const exitProgress = 1.0 - dancerPresence;
    const renderOrder = dancers.slice().sort((a, b) => (a.swapRole || 0) - (b.swapRole || 0));
    for (const d of renderOrder) {
      const activeMove = choreo.feelsMode
        ? 'FEELS'
        : (choreo.chaosMode
            ? (chaosBar < 8 ? 'FIST' : 'JUMP')
            : (choreo.mjMode ? 'MJ' : (choreo.salsaLineMode ? 'SALSA-SHUFFLE' : StageDancers.MOVES[d.moveIdx])));
      StageDancers.drawStickDancer(
        d,
        activeMove,
        danceBeats,
        danceBeatPhase,
        danceBeatInBar,
        dancerFloorY,
        stageScale,
        snap.totalBars,
        scene,
        Math.min(1.0, stageState.looseness + (synthFx ? (synthFx.acidAccent * 0.16 + synthFx.drumKick * 0.10 + synthFx.clipVu * 0.12) : 0)),
        { masterTotalBeats: snap.totalBeats, mjBeats, salsaBeats, isSalsaLine: choreo.salsaLineMode, chaosBar, chaosLevel: choreo.chaosLevel || 1, chaosBeats, feelsBar, feelsBeats, feelsLevel: choreo.feelsLevel, showJnco, exitProgress }
      );
    }
  }

  if (StageRenderer.renderClubSpaceForegroundLasers) {
    StageRenderer.renderClubSpaceForegroundLasers(
      scene,
      snap,
      dancerFloorY,
      stageScale,
      stageState.laserMode,
      atmosphereState,
      fxState
    );
  }
}

// Public Stage API for Stage 2 (CDJ comms) and Stage 3 (Image + JSON world swaps)
window.StageAPI = {
  ingestPayload(payload) {
    const res = manifestStore.applyStagePayload(payload, stageState, clock, loadImage, millis());
    if (res.applied) {
      if (payload && payload.cue === 'RANDOM_DANCE') {
        const snap = clock.tick(millis());
        StageDancers.triggerRandomDance(choreo, dancers, snap.totalBars);
      }
      syncUI();
    }
    return res;
  },
  setScene(sceneId) {
    if (manifestStore.store.config.scenes[sceneId]) {
      stageState.sceneId = sceneId;
      syncUI();
      return true;
    }
    return false;
  },
  triggerRandomDance() {
    const snap = clock.tick(millis());
    const move = StageDancers.triggerRandomDance(choreo, dancers, snap.totalBars);
    syncUI();
    return move;
  },
  getState() {
    return {
      stageState: Object.assign({}, stageState),
      clock: Object.assign({}, clock.state),
      scenes: manifestStore.getSceneOrder()
    };
  }
};
