// Miami Night Out — p5.js Stage Engine (Stage 1: Modular Base + Stage 2/3 Hooks)

let clock;
let manifestStore;
let choreo;
let dancers;
let stageAssets;
let hud;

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
      choreo.patternOriginBar = 0;
      choreo.mjOriginBar = 0;
      choreo.chaosOriginBar = 0;
      choreo.feelsOriginBar = 0;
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
        choreo.pendingMj = true;
      }
      syncUI();
    },
    onCycleTheme: () => {
      stageState.sceneId = manifestStore.getNextSceneId(stageState.sceneId);
      syncUI();
    },
    onRandomDance: () => {
      const snap = clock.tick(millis());
      StageDancers.triggerRandomDance(choreo, dancers, snap.totalBars);
      syncUI();
    },
    onToggleCameos: () => {
      stageState.showCameos = !stageState.showCameos;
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
      if (choreo.chaosMode || choreo.pendingChaos) {
        choreo.chaosMode = false;
        choreo.pendingChaos = false;
        lastChaosBar = null;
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
        choreo.pendingChaos = true;
      }
      syncUI();
    },
    onToggleFeels: () => {
      if (choreo.pendingFeels) {
        const cur = choreo.pendingFeelsLevel || 1;
        if (cur < 3) {
          choreo.pendingFeelsLevel = cur + 1;
        } else {
          choreo.pendingFeels = false;
          choreo.pendingFeelsLevel = 0;
        }
      } else if (choreo.feelsMode) {
        const cur = choreo.feelsLevel || 1;
        if (cur < 3) {
          choreo.feelsLevel = cur + 1;
          if (choreo.feelsLevel === 3) {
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
        lastChaosBar = null;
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
    }
  });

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
  resizeCanvas(windowWidth, windowHeight);
}

function touchStarted() {
  const hudBottom = hud ? hud.getHudBottomPx() + 6 : 60;
  if (mouseY < hudBottom) return;
  handleCanvasTap(mouseX);
}

function mousePressed() {
  const hudBottom = hud ? hud.getHudBottomPx() + 6 : 60;
  if (mouseY < hudBottom) return;
  handleCanvasTap(mouseX);
}

function handleCanvasTap(tapX) {
  const now = millis();
  if (now - lastCanvasTapMs < 160) return;
  lastCanvasTapMs = now;

  const snap = clock.tick(now);
  StageDancers.cycleTappedDancer(dancers, tapX, snap.totalBars);
}

function evaluateActiveTrackCues(clockSnap) {
  const activeTrackId = manifestStore.store.activeTrackId || stageState.trackId;
  if (!activeTrackId || clock.state.manualOverride) return;

  const cue = manifestStore.evaluateTrackCue(activeTrackId, clockSnap.totalBars, clockSnap.beatInBar);
  if (!cue) return;

  const cueKey = `${activeTrackId}:${cue.bar || 0}:${cue.beat || 0}`;
  if (cueKey === stageState.lastCueKey) return;
  stageState.lastCueKey = cueKey;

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
  const nowMs = millis();
  const snap = clock.tick(nowMs);

  const deltaBeats = snap.totalBeats - prevMasterBeats;
  if (deltaBeats < 0 || deltaBeats > 2.0) {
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
      }
    });
  }

  evaluateActiveTrackCues(snap);

  if (choreo.flashPulse > 0) {
    choreo.flashPulse = Math.max(0, choreo.flashPulse - 0.045);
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
  const chaosState = choreo.chaosMode ? { active: true, barIn16: chaosBar } : null;
  const feelsBeats = Math.max(0, danceBeats - feelsOriginDanceBeats);
  const feelsBar = choreo.feelsMode ? (Math.floor(feelsBeats / 4.0) % 16) : null;
  const atmosphereState = chaosState || (choreo.feelsMode
    ? { active: true, isFeels: true, feelsSolid: choreo.feelsLevel >= 2, barIn16: feelsBar }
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
  const dancerFloorY = frameInfo.floorY + floorDrop;

  const fxState = {
    lightsMode: stageState.lightsMode,
    laserMode: stageState.laserMode,
    smokeMode: stageState.smokeMode,
    cryoMode: stageState.cryoMode,
    cryoBlastMs: stageState.cryoBlastMs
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
            : StageDancers.MOVES[(dancers[1] && typeof dancers[1].moveIdx === 'number') ? dancers[1].moveIdx : 2]));

  if (stageState.showCameos) {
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
        feelsBar,
        feelsLevel: choreo.feelsLevel,
        masterTotalBeats: snap.totalBeats,
        floorDrop: scene.id === 'SALSA' ? 0 : floorDrop
      }
    );
  }

  const showJnco = stageState.jncoMode === 'ON' || (stageState.jncoMode === 'AUTO' && scene.id === 'TOKYO');
  const renderOrder = dancers.slice().sort((a, b) => (a.swapRole || 0) - (b.swapRole || 0));
  for (const d of renderOrder) {
    const activeMove = choreo.feelsMode
      ? 'FEELS'
      : (choreo.chaosMode
          ? (chaosBar < 8 ? 'FIST' : 'JUMP')
          : (choreo.mjMode ? 'MJ' : StageDancers.MOVES[d.moveIdx]));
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
      stageState.looseness,
      { masterTotalBeats: snap.totalBeats, mjBeats, chaosBar, chaosBeats, feelsBar, feelsBeats, feelsLevel: choreo.feelsLevel, showJnco }
    );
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
