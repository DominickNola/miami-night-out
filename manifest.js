// Shallow JSON manifest validation, partial merge intake, image+JSON world swaps, and cue lookup

(function (global) {
  const DEFAULT_MANIFEST = {
    schemaVersion: '1.0.0',
    projectName: 'Miami Night Out',
    defaultSceneId: 'CLUB',
    sceneOrder: ['CLUB', 'BEACH', 'ROOFTOP', 'VIKING', 'TOKYO', 'SALSA', 'TERRACE'],
    defaults: {
      bpm: 124,
      floorYFrac: 0.80,
      critterBars: 4,
      looseness: 0.0,
      cdjTimeoutMs: 2500
    },
    scenes: {
      CLUB: {
        id: 'CLUB',
        label: 'CLUB',
        mode: 'procedural',
        imageRef: null,
        floorYFrac: 0.80,
        horizonYFrac: 0.42,
        palette: {
          bg: [5, 6, 10],
          primary: [0, 240, 255],
          accent: [255, 195, 35],
          white: [245, 248, 255],
          ink: [20, 24, 34],
          dancerStyle: 'neon'
        },
        zones: {
          stageBounds: { xMinFrac: 0.06, xMaxFrac: 0.94 },
          djBooth: { xFrac: 0.50, yFrac: 0.37, scale: 1.0 },
          skyFocus: { xFrac: 0.50, yFrac: 0.19 },
          critterBand: { yMinFrac: 0.10, yMaxFrac: 0.30 }
        },
        critters: ['NONE'],
        cameoSlots: [
          { id: 'cameo-left', xFrac: 0.11, yFrac: 0.80, scale: 0.72, label: 'VIP L' },
          { id: 'cameo-right', xFrac: 0.89, yFrac: 0.80, scale: 0.72, label: 'VIP R' }
        ]
      },
      BEACH: {
        id: 'BEACH',
        label: 'BEACH',
        mode: 'procedural',
        imageRef: null,
        floorYFrac: 0.80,
        horizonYFrac: 0.56,
        palette: {
          bg: [175, 224, 245],
          primary: [36, 148, 178],
          accent: [255, 200, 40],
          white: [245, 248, 255],
          ink: [20, 24, 34],
          sand: [236, 206, 142],
          dancerStyle: 'ink'
        },
        zones: {
          stageBounds: { xMinFrac: 0.05, xMaxFrac: 0.95 },
          djBooth: { xFrac: 0.50, yFrac: 0.52, scale: 0.78 },
          skyFocus: { xFrac: 0.80, yFrac: 0.17 },
          critterBand: { yMinFrac: 0.10, yMaxFrac: 0.30 }
        },
        critters: ['BIRD', 'FISH', 'CRAB', 'NONE'],
        cameoSlots: [
          { id: 'cameo-left', xFrac: 0.11, yFrac: 0.80, scale: 0.72, label: 'SURFER' },
          { id: 'cameo-right', xFrac: 0.89, yFrac: 0.80, scale: 0.72, label: 'LIFEGUARD' }
        ]
      },
      ROOFTOP: {
        id: 'ROOFTOP',
        label: 'ROOFTOP',
        mode: 'procedural',
        imageRef: null,
        floorYFrac: 0.80,
        horizonYFrac: 0.44,
        palette: {
          bg: [7, 10, 18],
          primary: [0, 240, 255],
          accent: [255, 195, 35],
          white: [245, 248, 255],
          ink: [20, 24, 34],
          building: [14, 22, 38],
          dancerStyle: 'neon'
        },
        zones: {
          stageBounds: { xMinFrac: 0.06, xMaxFrac: 0.94 },
          djBooth: { xFrac: 0.50, yFrac: 0.76, scale: 0.85 },
          skyFocus: { xFrac: 0.84, yFrac: 0.17 },
          critterBand: { yMinFrac: 0.12, yMaxFrac: 0.30 }
        },
        critters: ['DRONE', 'OWL', 'NONE'],
        cameoSlots: [
          { id: 'cameo-left', xFrac: 0.11, yFrac: 0.80, scale: 0.72, label: 'ROOF L' },
          { id: 'cameo-right', xFrac: 0.89, yFrac: 0.80, scale: 0.72, label: 'ROOF R' }
        ]
      },
      VIKING: {
        id: 'VIKING',
        label: 'VIKING',
        mode: 'procedural',
        imageRef: null,
        floorYFrac: 0.80,
        horizonYFrac: 0.45,
        palette: {
          bg: [8, 13, 22],
          primary: [0, 240, 255],
          accent: [255, 195, 35],
          white: [245, 248, 255],
          ink: [20, 24, 34],
          aurora: [65, 245, 175],
          water: [16, 48, 72],
          wood: [96, 62, 38],
          dancerStyle: 'neon'
        },
        zones: {
          stageBounds: { xMinFrac: 0.06, xMaxFrac: 0.94 },
          djBooth: { xFrac: 0.50, yFrac: 0.41, scale: 0.92 },
          skyFocus: { xFrac: 0.72, yFrac: 0.16 },
          critterBand: { yMinFrac: 0.12, yMaxFrac: 0.28 }
        },
        critters: ['RAVEN', 'NONE', 'FOX', 'NONE', 'SALMON', 'NONE'],
        cameoSlots: [
          { id: 'cameo-left', xFrac: 0.11, yFrac: 0.80, scale: 0.72, label: 'SKALD L' },
          { id: 'cameo-right', xFrac: 0.89, yFrac: 0.80, scale: 0.72, label: 'SKALD R' }
        ]
      },
      TOKYO: {
        id: 'TOKYO',
        label: 'TOKYO',
        mode: 'procedural',
        imageRef: null,
        floorYFrac: 0.80,
        horizonYFrac: 0.44,
        palette: {
          bg: [6, 8, 18],
          primary: [0, 240, 255],
          accent: [255, 195, 35],
          white: [245, 248, 255],
          ink: [20, 24, 34],
          neonPink: [255, 55, 165],
          building: [14, 18, 34],
          dancerStyle: 'neon'
        },
        zones: {
          stageBounds: { xMinFrac: 0.06, xMaxFrac: 0.94 },
          djBooth: { xFrac: 0.50, yFrac: 0.41, scale: 0.92 },
          skyFocus: { xFrac: 0.50, yFrac: 0.16 },
          critterBand: { yMinFrac: 0.12, yMaxFrac: 0.28 }
        },
        critters: ['ROBOT_CAT', 'NONE', 'MOUSE', 'NONE', 'BATS', 'NONE'],
        cameoSlots: [
          { id: 'cameo-left', xFrac: 0.11, yFrac: 0.80, scale: 0.72, label: 'CYBER L' },
          { id: 'cameo-right', xFrac: 0.89, yFrac: 0.80, scale: 0.72, label: 'CYBER R' }
        ]
      },
      SALSA: {
        id: 'SALSA',
        label: 'SALSA',
        mode: 'procedural',
        imageRef: null,
        floorYFrac: 0.80,
        horizonYFrac: 0.48,
        palette: {
          bg: [234, 228, 218],
          primary: [196, 36, 48],
          accent: [255, 195, 35],
          white: [250, 248, 242],
          ink: [24, 26, 36],
          wood: [198, 146, 86],
          teal: [36, 148, 178],
          dancerStyle: 'ink'
        },
        zones: {
          stageBounds: { xMinFrac: 0.05, xMaxFrac: 0.95 },
          djBooth: { xFrac: 0.50, yFrac: 0.43, scale: 0.90 },
          skyFocus: { xFrac: 0.50, yFrac: 0.24 },
          critterBand: { yMinFrac: 0.12, yMaxFrac: 0.30 }
        },
        critters: ['TROPICAL_BIRD', 'NONE', 'STUDIO_PUP', 'NONE'],
        cameoSlots: [
          { id: 'mom-dad', role: 'PARENTS', xFrac: 0.18, yFrac: 0.75, scale: 0.72, label: 'MOM & DAD' },
          { id: 'bobby', role: 'BOBBY', xFrac: 0.83, yFrac: 0.75, scale: 0.80, label: 'BOBBY' }
        ]
      },
      TERRACE: {
        id: 'TERRACE',
        label: 'TERRACE',
        mode: 'procedural',
        imageRef: null,
        floorYFrac: 0.80,
        horizonYFrac: 0.44,
        palette: {
          bg: [18, 22, 30],
          primary: [0, 240, 255],
          accent: [255, 195, 35],
          white: [248, 246, 238],
          ink: [14, 18, 26],
          foliage: [84, 148, 48],
          dancerStyle: 'neon'
        },
        zones: {
          stageBounds: { xMinFrac: 0.05, xMaxFrac: 0.95 },
          djBooth: { xFrac: 0.50, yFrac: 0.44, scale: 0.88 },
          skyFocus: { xFrac: 0.50, yFrac: 0.22 },
          critterBand: { yMinFrac: 0.12, yMaxFrac: 0.28 }
        },
        critters: ['NONE'],
        cameoSlots: [
          { id: 'terrace-left', xFrac: 0.11, yFrac: 0.80, scale: 0.72, label: 'TERRACE L' },
          { id: 'terrace-right', xFrac: 0.89, yFrac: 0.80, scale: 0.72, label: 'TERRACE R' }
        ]
      }
    },
    trackCueMaps: {}
  };

  function isPlainObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  function clamp01(value, fallback) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    return Math.min(1, Math.max(0, value));
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createManifestStore() {
    const store = {
      config: deepClone(DEFAULT_MANIFEST),
      loadedImages: {},
      activeTrackId: null,
      lastAppliedCueKey: null,
      randomDanceCursor: 0
    };

    function normalizeTrackEntry(entry) {
      if (!isPlainObject(entry) || !Array.isArray(entry.cues)) return entry;
      entry._sortedCues = entry.cues
        .filter(isPlainObject)
        .slice()
        .sort((a, b) => ((a.bar || 0) * 4 + (a.beat || 0)) - ((b.bar || 0) * 4 + (b.beat || 0)));
      return entry;
    }

    if (isPlainObject(store.config.trackCueMaps)) {
      for (const tk of Object.keys(store.config.trackCueMaps)) {
        normalizeTrackEntry(store.config.trackCueMaps[tk]);
      }
    }

    function mergeScenePatch(sceneId, patch) {
      if (typeof sceneId !== 'string' || !sceneId.trim() || !isPlainObject(patch)) return null;
      const existing = store.config.scenes[sceneId] || {
        id: sceneId,
        label: sceneId,
        mode: patch.imageRef ? 'image' : 'procedural',
        imageRef: null,
        floorYFrac: store.config.defaults.floorYFrac,
        horizonYFrac: 0.5,
        palette: deepClone(DEFAULT_MANIFEST.scenes.CLUB.palette),
        zones: deepClone(DEFAULT_MANIFEST.scenes.CLUB.zones),
        critters: ['NONE'],
        cameoSlots: []
      };

      const next = Object.assign({}, existing);
      if (typeof patch.label === 'string') next.label = patch.label;
      if (typeof patch.mode === 'string') next.mode = patch.mode;
      if (typeof patch.imageRef === 'string' || patch.imageRef === null) {
        next.imageRef = patch.imageRef;
        if (patch.imageRef && typeof patch.mode !== 'string') {
          next.mode = 'image';
        }
      }
      if (typeof patch.floorYFrac === 'number' && Number.isFinite(patch.floorYFrac)) {
        next.floorYFrac = clamp01(patch.floorYFrac, existing.floorYFrac);
      }
      if (typeof patch.horizonYFrac === 'number' && Number.isFinite(patch.horizonYFrac)) {
        next.horizonYFrac = clamp01(patch.horizonYFrac, existing.horizonYFrac);
      }
      if (isPlainObject(patch.palette)) {
        next.palette = Object.assign({}, existing.palette, patch.palette);
      }
      if (isPlainObject(patch.zones)) {
        next.zones = Object.assign({}, existing.zones, patch.zones);
      }
      if (Array.isArray(patch.critters)) {
        next.critters = patch.critters.filter(c => typeof c === 'string');
      }
      if (Array.isArray(patch.cameoSlots)) {
        next.cameoSlots = patch.cameoSlots.filter(isPlainObject);
      }

      store.config.scenes[sceneId] = next;
      if (!store.config.sceneOrder.includes(sceneId)) {
        store.config.sceneOrder.push(sceneId);
      }
      return next;
    }

    function mergeManifestPatch(raw) {
      if (!isPlainObject(raw)) return false;

      if (isPlainObject(raw.defaults)) {
        const d = raw.defaults;
        if (typeof d.bpm === 'number' && Number.isFinite(d.bpm) && d.bpm > 0) {
          store.config.defaults.bpm = Math.min(200, Math.max(60, d.bpm));
        }
        if (typeof d.floorYFrac === 'number') {
          store.config.defaults.floorYFrac = clamp01(d.floorYFrac, store.config.defaults.floorYFrac);
        }
        if (typeof d.critterBars === 'number' && Number.isFinite(d.critterBars) && d.critterBars >= 1) {
          store.config.defaults.critterBars = Math.floor(d.critterBars);
        }
        if (typeof d.looseness === 'number') {
          store.config.defaults.looseness = clamp01(d.looseness, store.config.defaults.looseness);
        }
        if (typeof d.cdjTimeoutMs === 'number' && Number.isFinite(d.cdjTimeoutMs) && d.cdjTimeoutMs >= 500) {
          store.config.defaults.cdjTimeoutMs = d.cdjTimeoutMs;
        }
      }

      if (isPlainObject(raw.scenes)) {
        for (const key of Object.keys(raw.scenes)) {
          mergeScenePatch(key, raw.scenes[key]);
        }
      }

      if (Array.isArray(raw.sceneOrder)) {
        const validOrder = raw.sceneOrder.filter(id => typeof id === 'string' && store.config.scenes[id]);
        if (validOrder.length > 0) {
          store.config.sceneOrder = validOrder;
        }
      }

      if (typeof raw.defaultSceneId === 'string' && store.config.scenes[raw.defaultSceneId]) {
        store.config.defaultSceneId = raw.defaultSceneId;
      }

      if (isPlainObject(raw.trackCueMaps)) {
        for (const trackKey of Object.keys(raw.trackCueMaps)) {
          if (isPlainObject(raw.trackCueMaps[trackKey])) {
            store.config.trackCueMaps[trackKey] = normalizeTrackEntry(raw.trackCueMaps[trackKey]);
          }
        }
      }

      // Single-world shorthand (Stage 3 image + JSON drop-in)
      const singleSceneId = raw.worldId || raw.sceneId;
      if (typeof singleSceneId === 'string' && (raw.imageRef || raw.floorYFrac !== undefined || raw.palette || raw.zones)) {
        mergeScenePatch(singleSceneId, raw);
      }

      return true;
    }

    async function loadFromUrl(url, loadImageFn) {
      try {
        const res = await fetch(url);
        if (!res.ok) return false;
        const parsed = await res.json();
        const ok = mergeManifestPatch(parsed);
        if (ok && typeof loadImageFn === 'function') {
          preloadSceneImages(loadImageFn);
        }
        return ok;
      } catch (_err) {
        // Expected when opened directly via file://; embedded DEFAULT_MANIFEST keeps stage running.
        return false;
      }
    }

    function preloadSceneImages(loadImageFn) {
      if (typeof loadImageFn !== 'function') return;
      for (const sceneId of Object.keys(store.config.scenes)) {
        const scene = store.config.scenes[sceneId];
        if (scene.imageRef && !store.loadedImages[scene.imageRef]) {
          loadImageFn(
            scene.imageRef,
            (img) => { store.loadedImages[scene.imageRef] = img; },
            () => { /* Keep procedural fallback if image fails to load */ }
          );
        }
      }
    }

    function getScene(sceneId) {
      return store.config.scenes[sceneId] || store.config.scenes[store.config.defaultSceneId];
    }

    function getSceneOrder() {
      return store.config.sceneOrder;
    }

    function getNextSceneId(currentSceneId) {
      const order = store.config.sceneOrder;
      const idx = order.indexOf(currentSceneId);
      if (idx === -1) return order[0] || 'CLUB';
      return order[(idx + 1) % order.length];
    }

    function evaluateTrackCue(trackId, totalBars, beatInBar) {
      if (typeof trackId !== 'string' || !trackId) return null;
      const entry = store.config.trackCueMaps[trackId];
      if (!isPlainObject(entry) || !Array.isArray(entry.cues) || entry.cues.length === 0) {
        return null;
      }

      const sorted = Array.isArray(entry._sortedCues) && entry._sortedCues.length === entry.cues.length
        ? entry._sortedCues
        : normalizeTrackEntry(entry)._sortedCues;

      if (!sorted || sorted.length === 0) return null;

      let effectiveBar = totalBars;
      const lastCueBar = sorted[sorted.length - 1].bar || 0;
      if (entry.onEnd === 'loop' && lastCueBar > 0) {
        effectiveBar = totalBars % (lastCueBar + 4);
      }

      let matched = null;
      for (const cue of sorted) {
        const cueBar = typeof cue.bar === 'number' ? cue.bar : 0;
        const cueBeat = typeof cue.beat === 'number' ? cue.beat : 0;
        if (cueBar < effectiveBar || (cueBar === effectiveBar && cueBeat <= beatInBar)) {
          matched = cue;
        }
      }
      return matched;
    }

    // Safe intake for incoming CDJ/JSON payloads (Stage 2 & Stage 3 ready)
    function applyStagePayload(payload, stageState, clock, loadImageFn, nowMs) {
      if (!isPlainObject(payload)) return { applied: false, reason: 'not-plain-object' };

      // World/manifest updates can always register new scenes or track maps safely
      mergeManifestPatch(payload);
      if (typeof loadImageFn === 'function') {
        preloadSceneImages(loadImageFn);
      }

      // Manual override blocks incoming live clock/cue/scene overrides until released
      if (clock.state.manualOverride) {
        return { applied: false, reason: 'manual-override-active' };
      }

      clock.ingestExternalClock(payload, nowMs);

      if (typeof payload.trackId === 'string' || payload.trackId === null) {
        store.activeTrackId = payload.trackId;
      }
      if (typeof payload.looseness === 'number') {
        stageState.looseness = clamp01(payload.looseness, stageState.looseness);
      }
      const nextSceneId = payload.sceneId || payload.worldId;
      if (typeof nextSceneId === 'string' && store.config.scenes[nextSceneId]) {
        stageState.sceneId = nextSceneId;
      }

      return { applied: true, reason: 'ok' };
    }

    return {
      store,
      isPlainObject,
      clamp01,
      loadFromUrl,
      mergeManifestPatch,
      preloadSceneImages,
      getScene,
      getSceneOrder,
      getNextSceneId,
      evaluateTrackCue,
      applyStagePayload
    };
  }

  global.StageManifest = { createManifestStore, isPlainObject };
})(window);
