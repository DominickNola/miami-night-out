// Deterministic master clock with local GUI authority and Stage-2 CDJ sync hooks

(function (global) {
  function createClock(initialBpm = 124, cdjTimeoutMs = 2500) {
    const state = {
      bpm: clampBpm(initialBpm),
      beatOriginMs: 0,
      lastBar: -1,
      authority: 'GUI', // 'GUI' | 'CDJ'
      manualOverride: false,
      cdjTimeoutMs: cdjTimeoutMs,
      lastCdjPacketMs: -Infinity,
      cdjBeatBase: 0,
      cdjOriginMs: 0
    };

    function clampBpm(val) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
        return 124;
      }
      return Math.min(200, Math.max(60, val));
    }

    function init(nowMs) {
      state.beatOriginMs = nowMs;
      state.lastBar = -1;
    }

    function setManualOverride(enabled) {
      state.manualOverride = Boolean(enabled);
      if (state.manualOverride && state.authority === 'CDJ') {
        handoffCdjToGui(millis());
      }
    }

    function handoffCdjToGui(nowMs) {
      const beatDurMs = 60000.0 / state.bpm;
      const elapsedBeats = Math.max(0, (nowMs - state.cdjOriginMs) / beatDurMs);
      const totalBeats = state.cdjBeatBase + elapsedBeats;
      state.beatOriginMs = nowMs - totalBeats * beatDurMs;
      state.authority = 'GUI';
    }

    function changeBPM(delta, nowMs) {
      const beatDurMs = 60000.0 / state.bpm;
      const beats = Math.max(0, (nowMs - state.beatOriginMs) / beatDurMs);
      state.bpm = clampBpm(state.bpm + delta);
      state.beatOriginMs = nowMs - beats * (60000.0 / state.bpm);
      return state.bpm;
    }

    function setBPM(nextBpm, nowMs) {
      if (typeof nextBpm !== 'number' || !Number.isFinite(nextBpm) || nextBpm <= 0) {
        return state.bpm;
      }
      const beatDurMs = 60000.0 / state.bpm;
      const beats = Math.max(0, (nowMs - state.beatOriginMs) / beatDurMs);
      state.bpm = clampBpm(nextBpm);
      state.beatOriginMs = nowMs - beats * (60000.0 / state.bpm);
      return state.bpm;
    }

    function snapToBeatOne(nowMs) {
      state.beatOriginMs = nowMs;
      state.lastBar = -1;
    }

    // Stage-2 hook for incoming CDJ bridge payloads
    function ingestExternalClock(payload, nowMs) {
      if (state.manualOverride) return false;
      if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) return false;

      let updated = false;
      if (typeof payload.bpm === 'number' && Number.isFinite(payload.bpm) && payload.bpm > 0) {
        state.bpm = clampBpm(payload.bpm);
        updated = true;
      }

      const hasBar = typeof payload.bar === 'number' && Number.isFinite(payload.bar) && payload.bar >= 0;
      const hasBeat = typeof payload.beat === 'number' && Number.isFinite(payload.beat) && payload.beat >= 0;
      const hasPhase = typeof payload.beatPhase === 'number' && Number.isFinite(payload.beatPhase);

      if (hasBar || hasBeat || hasPhase) {
        const barVal = hasBar ? Math.floor(payload.bar) : Math.floor(state.cdjBeatBase / 4);
        const beatVal = hasBeat ? Math.floor(payload.beat) % 4 : 0;
        const phaseVal = hasPhase ? Math.min(1, Math.max(0, payload.beatPhase)) : 0;
        state.cdjBeatBase = barVal * 4 + beatVal + phaseVal;
        state.cdjOriginMs = nowMs;
        updated = true;
      }

      if (updated) {
        state.lastCdjPacketMs = nowMs;
        state.authority = 'CDJ';
      }
      return updated;
    }

    function tick(nowMs) {
      if (state.authority === 'CDJ') {
        if (state.manualOverride || (nowMs - state.lastCdjPacketMs) > state.cdjTimeoutMs) {
          handoffCdjToGui(nowMs);
        }
      }

      const beatDurMs = 60000.0 / state.bpm;
      let totalBeats = 0;

      if (state.authority === 'CDJ' && !state.manualOverride) {
        totalBeats = Math.max(0, state.cdjBeatBase + (nowMs - state.cdjOriginMs) / beatDurMs);
      } else {
        totalBeats = Math.max(0, (nowMs - state.beatOriginMs) / beatDurMs);
      }

      const beatPhase = totalBeats % 1.0;
      const beatInBar = Math.floor(totalBeats) % 4;
      const totalBars = Math.floor(totalBeats / 4.0);
      const barChanged = totalBars !== state.lastBar;
      if (barChanged) {
        state.lastBar = totalBars;
      }

      return {
        bpm: state.bpm,
        totalBeats,
        beatPhase,
        beatInBar,
        totalBars,
        barChanged,
        authority: state.authority,
        manualOverride: state.manualOverride
      };
    }

    return {
      state,
      init,
      tick,
      changeBPM,
      setBPM,
      snapToBeatOne,
      setManualOverride,
      ingestExternalClock
    };
  }

  global.StageClock = { createClock };
})(window);
