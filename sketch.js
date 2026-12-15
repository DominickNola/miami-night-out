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
  showCameos: false,
  trackId: null,
  lastCueKey: null
};

const LOOSENESS_STEPS = [0.0, 0.35, 0.7, 1.0];
let lastCanvasTapMs = 0;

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
      choreo.patternOriginBar = 0;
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
      choreo.pendingUnisonHouse = true;
      syncUI();
    },
    onTogglePattern: () => {
      if (choreo.patternMode || choreo.pendingPattern) {
        choreo.patternMode = false;
        choreo.pendingPattern = false;
      } else {
        choreo.pendingUnisonHouse = false;
        choreo.pendingPattern = true;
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

  if (snap.barChanged) {
    StageDancers.updateChoreographyOnBar(choreo, dancers, snap.totalBars, {
      onUnisonHouseTriggered: syncUI,
      onPatternStarted: syncUI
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

  const frameInfo = StageRenderer.renderStage(
    stageAssets,
    scene,
    manifestStore.store.loadedImages,
    snap,
    stageScale,
    critterBars,
    choreo.flashPulse
  );

  if (stageState.showCameos) {
    StageDancers.renderCameoSlots(
      scene,
      snap.totalBeats,
      snap.beatPhase,
      snap.beatInBar,
      frameInfo.floorY,
      stageScale,
      snap.totalBars,
      stageState.looseness
    );
  }

  const renderOrder = dancers.slice().sort((a, b) => (a.swapRole || 0) - (b.swapRole || 0));
  for (const d of renderOrder) {
    const activeMove = StageDancers.MOVES[d.moveIdx];
    StageDancers.drawStickDancer(
      d,
      activeMove,
      snap.totalBeats,
      snap.beatPhase,
      snap.beatInBar,
      frameInfo.floorY,
      stageScale,
      snap.totalBars,
      scene,
      stageState.looseness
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
