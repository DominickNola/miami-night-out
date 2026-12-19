// Modular stick-figure crew choreography, 2D IK solver, progressive looseness, and cameo slots

(function (global) {
  const MOVES = ['R-CLAP', 'L-CLAP', 'HOUSE', 'FIST', 'SHIMMY', 'JUMP', '2-STEP', 'ARMS', 'MOONWALK', 'SALSA-SHUFFLE', 'SWAP'];
  const HOUSE_INDEX = MOVES.indexOf('HOUSE');
  const SWAP_INDEX = MOVES.indexOf('SWAP');
  const SALSA_INDEX = MOVES.indexOf('SALSA-SHUFFLE');
  const CLAP_MOVES = new Set(['R-CLAP', 'L-CLAP']);
  const KICK_HEAVY_MOVES = new Set(['JUMP', 'FIST', '2-STEP', 'HOUSE', 'SALSA-SHUFFLE']);
  const DEFAULT_DANCE_REPERTOIRE = ['UNISON', 'PATTERN', 'RANDOM', 'MJ', 'SALSA', 'CHAOS', 'FEELS'];

  function normalizeDanceRepertoire(raw) {
    if (!Array.isArray(raw)) return DEFAULT_DANCE_REPERTOIRE.slice();
    const out = [];
    for (const item of raw) {
      if (typeof item !== 'string') continue;
      const k = item.toUpperCase();
      if (DEFAULT_DANCE_REPERTOIRE.includes(k) && !out.includes(k)) out.push(k);
    }
    return out.length > 0 ? out : DEFAULT_DANCE_REPERTOIRE.slice();
  }

  function isMoveAllowed(moveName, noClap, noKick) {
    if (noClap && CLAP_MOVES.has(moveName)) return false;
    if (noKick && KICK_HEAVY_MOVES.has(moveName)) return false;
    return true;
  }

  function nextAllowedMoveIndex(fromIdx, noClap, noKick) {
    let idx = (fromIdx + 1) % MOVES.length;
    for (let guard = 0; guard < MOVES.length; guard++) {
      if (isMoveAllowed(MOVES[idx], noClap, noKick)) return idx;
      idx = (idx + 1) % MOVES.length;
    }
    return MOVES.indexOf('SHIMMY');
  }

  const PATTERN_CYCLE_MOVES = ['ARMS', 'MOONWALK', 'SALSA-SHUFFLE', '2-STEP', 'SHIMMY', 'FIST', 'R-CLAP', 'L-CLAP'];
  const ENTRY_ORDERS = [
    [0, 1, 2], // L -> C -> R
    [1, 2, 0], // C -> R -> L
    [2, 0, 1], // R -> L -> C
    [0, 2, 1]  // L -> R -> C
  ];

  const COL_CYAN = [0, 240, 255];
  const COL_GOLD = [255, 195, 35];
  const COL_WHITE = [245, 248, 255];
  const COL_INK = [20, 24, 34];

  function createChoreoState() {
    return {
      isLocked: false,
      pendingUnisonHouse: false,
      patternMode: false,
      pendingPattern: false,
      patternOriginBar: 0,
      patternMoveCursor: 0,
      patternOrderCursor: 0,
      mjMode: false,
      pendingMj: false,
      mjOriginBar: 0,
      chaosMode: false,
      pendingChaos: false,
      chaosLevel: 0,
      pendingChaosLevel: 0,
      chaosOriginBar: 0,
      feelsMode: false,
      pendingFeels: false,
      feelsLevel: 0,
      pendingFeelsLevel: 0,
      feelsOriginBar: 0,
      salsaLineMode: false,
      pendingSalsaLine: false,
      salsaLineOriginBar: 0,
      noClap: false,
      noKick: false,
      phraseVariety: null,
      randomCursor: 0,
      flashPulse: 0
    };
  }

  function createDefaultDancers() {
    return [
      {
        id: 0, homeXFrac: 0.24, xFrac: 0.24, startXFrac: 0.24, targetXFrac: 0.24,
        swapStartBar: 0, swapEndBar: 0, swapBars: 4, swapRole: 0, salsaEndBar: 0, salsaOriginBeats: null,
        scale: 0.86, col: COL_CYAN, barsPerMove: 4, barOffset: 0, moveIdx: 6,
        driftSeed: 0.0
      },
      {
        id: 1, homeXFrac: 0.50, xFrac: 0.50, startXFrac: 0.50, targetXFrac: 0.50,
        swapStartBar: 0, swapEndBar: 0, swapBars: 4, swapRole: 0, salsaEndBar: 0, salsaOriginBeats: null,
        scale: 1.05, col: COL_GOLD, barsPerMove: 2, barOffset: 1, moveIdx: 7,
        driftSeed: 2.1
      },
      {
        id: 2, homeXFrac: 0.76, xFrac: 0.76, startXFrac: 0.76, targetXFrac: 0.76,
        swapStartBar: 0, swapEndBar: 0, swapBars: 4, swapRole: 0, salsaEndBar: 0, salsaOriginBeats: null,
        scale: 0.86, col: COL_CYAN, barsPerMove: 3, barOffset: 2, moveIdx: 2,
        driftSeed: 4.2
      }
    ];
  }

  function beginSalsaShuffle(d, currentBar) {
    d.moveIdx = SALSA_INDEX;
    d.swapEndBar = 0;
    d.swapRole = 0;
    d.salsaEndBar = currentBar + 4;
    d.salsaOriginBeats = null;
  }

  function clearSalsaShuffleState(d) {
    d.salsaEndBar = 0;
    d.salsaOriginBeats = null;
  }

  function resetSwapsOnBeatOne(dancers) {
    for (const d of dancers) {
      d.swapStartBar = 0;
      if (MOVES[d.moveIdx] === 'SWAP') {
        d.startXFrac = d.xFrac;
        d.swapEndBar = d.swapBars;
      } else {
        d.swapEndBar = 0;
        d.swapRole = 0;
      }
      if (MOVES[d.moveIdx] === 'SALSA-SHUFFLE') {
        d.salsaEndBar = 4;
        d.salsaOriginBeats = 0;
      } else {
        clearSalsaShuffleState(d);
      }
    }
  }

  function solveIK2D(rootX, rootY, targetX, targetY, len1, len2, bendSign) {
    const dx = targetX - rootX;
    const dy = targetY - rootY;
    const maxReach = len1 + len2 - 0.5;
    const minReach = Math.abs(len1 - len2) + 1.0;
    const boneDist = constrain(Math.sqrt(dx * dx + dy * dy), minReach, maxReach);

    const baseAngle = Math.atan2(dy, dx);
    const cosA = constrain((len1 * len1 + boneDist * boneDist - len2 * len2) / (2 * len1 * boneDist), -1, 1);
    const angleA = Math.acos(cosA);

    const jointAngle = baseAngle + bendSign * angleA;
    return {
      x: rootX + Math.cos(jointAngle) * len1,
      y: rootY + Math.sin(jointAngle) * len1
    };
  }

  function solveOutwardArmIK(rootX, rootY, targetX, targetY, len1, len2, side, s) {
    // Keep elbows bending outward away from the torso smoothly across hand heights
    const dy = targetY - rootY;
    const heightSign = 1.0 - 2.0 * stepEase(constrain((dy + 12 * s) / (24 * s), 0, 1));
    return solveIK2D(rootX, rootY, targetX, targetY, len1, len2, side * heightSign);
  }

  function grooveDrop(beatFloat) {
    const p = ((beatFloat % 1.0) + 1.0) % 1.0;
    return Math.sin(Math.pow(p, 0.65) * Math.PI);
  }

  function stepEase(t) {
    const c = constrain(t, 0, 1);
    return c * c * (3 - 2 * c);
  }

  function triggerPairSwap(a, b, currentBar) {
    // Swap each dancer's permanent stage slot so they remain in their new spots afterward
    const aSlot = a.homeXFrac;
    const bSlot = b.homeXFrac;
    const span = 4;

    a.moveIdx = SWAP_INDEX;
    a.startXFrac = a.xFrac;
    a.targetXFrac = bSlot;
    a.homeXFrac = bSlot;
    a.swapStartBar = currentBar;
    a.swapBars = span;
    a.swapEndBar = currentBar + span;
    a.swapRole = 1;

    b.moveIdx = SWAP_INDEX;
    b.startXFrac = b.xFrac;
    b.targetXFrac = aSlot;
    b.homeXFrac = aSlot;
    b.swapStartBar = currentBar;
    b.swapBars = span;
    b.swapEndBar = currentBar + span;
    b.swapRole = -1;
  }

  function isActivelySwapping(d, currentBar) {
    return MOVES[d.moveIdx] === 'SWAP' && currentBar < d.swapEndBar;
  }

  function startSwapWithPartner(dancers, d, currentBar) {
    const candidates = dancers.filter(other => other.id !== d.id);
    const tieFlip = ((Math.floor(currentBar / 4) + d.id) % 2 === 0) ? 1 : -1;
    candidates.sort((p, q) => {
      const pBusy = isActivelySwapping(p, currentBar) ? 1 : 0;
      const qBusy = isActivelySwapping(q, currentBar) ? 1 : 0;
      if (pBusy !== qBusy) return pBusy - qBusy;
      const distDiff = Math.abs(p.xFrac - d.xFrac) - Math.abs(q.xFrac - d.xFrac);
      if (Math.abs(distDiff) > 0.02) return distDiff;
      return (p.xFrac - q.xFrac) * tieFlip;
    });

    if (candidates.length > 0) {
      triggerPairSwap(d, candidates[0], currentBar);
      return candidates[0];
    }
    return null;
  }

  function applyPatternBarStep(choreo, dancers, currentBar) {
    const CYCLE_LEN = 8;
    const relBar = ((currentBar - choreo.patternOriginBar) % CYCLE_LEN + CYCLE_LEN) % CYCLE_LEN;

    if (relBar === 0) {
      for (const d of dancers) {
        if (MOVES[d.moveIdx] === 'SALSA-SHUFFLE' && currentBar < (d.salsaEndBar || 0)) continue;
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
        clearSalsaShuffleState(d);
      }
      return;
    }

    if (relBar < 4) {
      for (const d of dancers) {
        if (MOVES[d.moveIdx] === 'SALSA-SHUFFLE' && currentBar >= (d.salsaEndBar || 0)) {
          d.moveIdx = HOUSE_INDEX;
          clearSalsaShuffleState(d);
        }
      }
      return;
    }

    const order = ENTRY_ORDERS[choreo.patternOrderCursor % ENTRY_ORDERS.length];
    let patMoveIdx = choreo.patternMoveCursor % PATTERN_CYCLE_MOVES.length;
    if (choreo.noClap || choreo.noKick) {
      for (let guard = 0; guard < PATTERN_CYCLE_MOVES.length; guard++) {
        if (isMoveAllowed(PATTERN_CYCLE_MOVES[patMoveIdx], choreo.noClap, choreo.noKick)) break;
        patMoveIdx = (patMoveIdx + 1) % PATTERN_CYCLE_MOVES.length;
      }
      choreo.patternMoveCursor = patMoveIdx;
    }
    const newMoveName = PATTERN_CYCLE_MOVES[patMoveIdx];
    const newMoveIdx = MOVES.indexOf(newMoveName);

    const assignPatternMove = (d) => {
      if (newMoveIdx === SALSA_INDEX) {
        if (MOVES[d.moveIdx] !== 'SALSA-SHUFFLE') {
          beginSalsaShuffle(d, currentBar);
        }
      } else {
        d.moveIdx = newMoveIdx;
        d.swapEndBar = 0;
        clearSalsaShuffleState(d);
      }
    };

    if (relBar === 4) {
      assignPatternMove(dancers[order[0]]);
    } else if (relBar === 5) {
      assignPatternMove(dancers[order[1]]);
    } else if (relBar === 6) {
      assignPatternMove(dancers[order[2]]);
    } else if (relBar === 7) {
      for (const d of dancers) {
        assignPatternMove(d);
      }
      choreo.patternMoveCursor = (choreo.patternMoveCursor + 1) % PATTERN_CYCLE_MOVES.length;
      choreo.patternOrderCursor = (choreo.patternOrderCursor + 1) % ENTRY_ORDERS.length;
    }
  }

  function clearSpecialModes(choreo) {
    choreo.patternMode = false;
    choreo.pendingPattern = false;
    choreo.pendingUnisonHouse = false;
    choreo.mjMode = false;
    choreo.pendingMj = false;
    choreo.chaosMode = false;
    choreo.pendingChaos = false;
    choreo.chaosLevel = 0;
    choreo.pendingChaosLevel = 0;
    choreo.feelsMode = false;
    choreo.pendingFeels = false;
    choreo.feelsLevel = 0;
    choreo.pendingFeelsLevel = 0;
    choreo.salsaLineMode = false;
    choreo.pendingSalsaLine = false;
    choreo.phraseVariety = null;
  }

  function updateChoreographyOnBar(choreo, dancers, totalBars, callbacks) {
    if (choreo.pendingUnisonHouse) {
      clearSpecialModes(choreo);
      for (const d of dancers) {
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
        d.swapRole = 0;
      }
      choreo.isLocked = true;
      if (callbacks && callbacks.onUnisonHouseTriggered) callbacks.onUnisonHouseTriggered();
      return;
    }

    if (choreo.pendingPattern) {
      clearSpecialModes(choreo);
      choreo.patternMode = true;
      choreo.patternOriginBar = totalBars;
      for (const d of dancers) {
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
        d.swapRole = 0;
      }
      if (callbacks && callbacks.onPatternStarted) callbacks.onPatternStarted();
      return;
    }

    if (choreo.pendingMj) {
      clearSpecialModes(choreo);
      choreo.isLocked = false;
      choreo.mjMode = true;
      choreo.mjOriginBar = totalBars;
      for (const d of dancers) {
        d.swapEndBar = 0;
        d.swapRole = 0;
      }
      if (callbacks && callbacks.onMjStarted) callbacks.onMjStarted();
      return;
    }

    if (choreo.pendingChaos) {
      const targetChaos = choreo.pendingChaosLevel || 1;
      clearSpecialModes(choreo);
      choreo.isLocked = false;
      choreo.chaosMode = true;
      choreo.chaosLevel = targetChaos;
      choreo.chaosOriginBar = totalBars;
      for (const d of dancers) {
        d.swapEndBar = 0;
        d.swapRole = 0;
      }
      if (callbacks && callbacks.onChaosStarted) callbacks.onChaosStarted();
      return;
    }

    if (choreo.pendingFeels) {
      const targetLevel = choreo.pendingFeelsLevel || 1;
      clearSpecialModes(choreo);
      choreo.isLocked = false;
      choreo.feelsMode = true;
      choreo.feelsLevel = targetLevel;
      choreo.feelsOriginBar = totalBars;
      for (const d of dancers) {
        d.swapEndBar = 0;
        d.swapRole = 0;
      }
      if (callbacks && callbacks.onFeelsStarted) callbacks.onFeelsStarted();
      return;
    }

    if (choreo.pendingSalsaLine) {
      clearSpecialModes(choreo);
      choreo.isLocked = false;
      choreo.salsaLineMode = true;
      choreo.salsaLineOriginBar = totalBars;
      for (const d of dancers) {
        d.swapEndBar = 0;
        d.swapRole = 0;
      }
      if (callbacks && callbacks.onSalsaLineStarted) callbacks.onSalsaLineStarted();
      return;
    }

    if (choreo.phraseVariety && totalBars > choreo.phraseVariety.originBar) {
      const pv = choreo.phraseVariety;
      const relBars = totalBars - pv.originBar;
      if (relBars % 4 === 0) {
        if (pv.kind === 'FEELS' && choreo.feelsMode && Array.isArray(pv.pool) && pv.pool.length > 1) {
          pv.cursor = (pv.cursor + 1) % pv.pool.length;
          choreo.feelsLevel = pv.pool[pv.cursor];
          choreo.feelsOriginBar = totalBars;
          if (callbacks && callbacks.onFeelsStarted) callbacks.onFeelsStarted();
          return;
        }
        if (pv.kind === 'GROOVE' && !choreo.feelsMode && !choreo.chaosMode && !choreo.mjMode && Array.isArray(pv.pool) && pv.pool.length > 1) {
          pv.cursor = (pv.cursor + 1) % pv.pool.length;
          const nextMoveName = pv.pool[pv.cursor];
          if (nextMoveName === 'SALSA-SHUFFLE') {
            for (const d of dancers) beginSalsaShuffle(d, totalBars);
            if (callbacks && callbacks.onVarietyRotated) callbacks.onVarietyRotated();
          } else {
            const idx = Math.max(0, MOVES.indexOf(nextMoveName));
            for (const d of dancers) {
              clearSalsaShuffleState(d);
              d.moveIdx = idx;
            }
            if (callbacks && callbacks.onVarietyRotated) callbacks.onVarietyRotated();
          }
          return;
        }
      }
    }

    if (choreo.mjMode || choreo.chaosMode || choreo.feelsMode || choreo.salsaLineMode) {
      return;
    }

    if (choreo.patternMode) {
      applyPatternBarStep(choreo, dancers, totalBars);
      return;
    }

    if (choreo.isLocked) return;

    const continuingSwappers = new Set();
    for (const d of dancers) {
      if (isActivelySwapping(d, totalBars)) {
        continuingSwappers.add(d.id);
      }
    }

    for (const d of dancers) {
      if (continuingSwappers.has(d.id)) continue;

      if (MOVES[d.moveIdx] === 'SWAP' && totalBars >= d.swapEndBar) {
        d.swapEndBar = 0;
        d.swapRole = 0;
        d.moveIdx = (d.moveIdx + 1) % MOVES.length;
        continue;
      }

      if (MOVES[d.moveIdx] === 'SALSA-SHUFFLE') {
        if (totalBars < (d.salsaEndBar || 0)) continue;
        clearSalsaShuffleState(d);
        d.moveIdx = (d.moveIdx + 1) % MOVES.length;
        continue;
      }

      if ((totalBars + d.barOffset) % d.barsPerMove === 0) {
        const nextIdx = nextAllowedMoveIndex(d.moveIdx, choreo.noClap, choreo.noKick);
        if (MOVES[nextIdx] === 'SALSA-SHUFFLE') {
          beginSalsaShuffle(d, totalBars);
        } else if (MOVES[nextIdx] === 'SWAP') {
          const hasIdlePartner = dancers.some(
            other => other.id !== d.id && !continuingSwappers.has(other.id)
          );
          if (hasIdlePartner) {
            const partner = startSwapWithPartner(dancers, d, totalBars);
            continuingSwappers.add(d.id);
            if (partner) continuingSwappers.add(partner.id);
          } else {
            d.moveIdx = nextAllowedMoveIndex(nextIdx, choreo.noClap, choreo.noKick);
            if (MOVES[d.moveIdx] === 'SALSA-SHUFFLE') {
              beginSalsaShuffle(d, totalBars);
            }
          }
        } else {
          d.moveIdx = nextIdx;
        }
      }
    }
  }

  function cycleTappedDancer(dancers, tapX, totalBars) {
    let bestDist = Infinity;
    let targetDancer = null;
    for (const d of dancers) {
      const distX = Math.abs(tapX - width * d.xFrac);
      if (distX < bestDist) {
        bestDist = distX;
        targetDancer = d;
      }
    }
    if (targetDancer && bestDist < width * 0.22) {
      const nextIdx = (targetDancer.moveIdx + 1) % MOVES.length;
      if (MOVES[nextIdx] === 'SWAP') {
        startSwapWithPartner(dancers, targetDancer, totalBars);
      } else if (MOVES[nextIdx] === 'SALSA-SHUFFLE') {
        beginSalsaShuffle(targetDancer, totalBars);
      } else {
        targetDancer.moveIdx = nextIdx;
        targetDancer.swapEndBar = 0;
        targetDancer.swapRole = 0;
        clearSalsaShuffleState(targetDancer);
      }
      return targetDancer;
    }
    return null;
  }

  // Deterministic fallback / manual showcase tour across moves and light flashes
  function triggerRandomDance(choreo, dancers, totalBars, allowedDances) {
    clearSpecialModes(choreo);
    choreo.isLocked = false;
    choreo.flashPulse = 1.0;

    const rep = normalizeDanceRepertoire(allowedDances || choreo.allowedDances);
    const allowSalsa = rep.includes('SALSA');
    const allowUnison = rep.includes('UNISON');
    const cursor = choreo.randomCursor++;
    const nonSwapMoves = MOVES.filter(m => m !== 'SWAP' && (allowSalsa || m !== 'SALSA-SHUFFLE') && isMoveAllowed(m, choreo.noClap, choreo.noKick));
    const safeMoves = nonSwapMoves.length > 0 ? nonSwapMoves : ['SHIMMY'];
    if (cursor % 4 === 3 && dancers.length >= 2) {
      startSwapWithPartner(dancers, dancers[cursor % dancers.length], totalBars);
      return 'SWAP';
    }

    const baseMoveIdx = MOVES.indexOf(safeMoves[(cursor * 3) % safeMoves.length]);
    for (let i = 0; i < dancers.length; i++) {
      const offsetMove = safeMoves[(cursor + i * 2) % safeMoves.length];
      dancers[i].swapEndBar = 0;
      const useUnison = allowUnison && (cursor % 2 === 0);
      const targetIdx = useUnison ? baseMoveIdx : MOVES.indexOf(offsetMove);
      if (targetIdx === SALSA_INDEX && allowSalsa) {
        beginSalsaShuffle(dancers[i], totalBars);
      } else {
        dancers[i].moveIdx = targetIdx >= 0 ? targetIdx : HOUSE_INDEX;
        clearSalsaShuffleState(dancers[i]);
      }
    }
    return MOVES[baseMoveIdx >= 0 ? baseMoveIdx : HOUSE_INDEX];
  }

  function applyCueMode(choreo, dancers, mode) {
    if (typeof mode !== 'string') return;
    if (mode === 'UNISON_HOUSE') {
      clearSpecialModes(choreo);
      choreo.isLocked = true;
      for (const d of dancers) {
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
      }
    } else if (mode === 'PATTERN') {
      clearSpecialModes(choreo);
      choreo.isLocked = false;
      choreo.patternMode = true;
    } else if (mode === 'FREE') {
      clearSpecialModes(choreo);
      choreo.isLocked = false;
    }
  }

  function computeLatinCubanMotion(b) {
    // 8-count Salsa Cuban motion: quick-quick-slow (1-2-3, pause 4, 5-6-7, pause 8)
    const b8 = ((b % 8.0) + 8.0) % 8.0;
    const beatIdx = Math.floor(b8);
    const phase = b8 - beatIdx;
    const snap = stepEase(constrain(phase / 0.65, 0, 1));
    const slowSettle = stepEase(constrain((phase + (beatIdx === 3 || beatIdx === 7 ? 1 : 0)) / 1.4, 0, 1));

    let hipShiftX = 0;
    let rKneePop = 0;
    let lKneePop = 0;

    if (beatIdx === 0) {
      hipShiftX = lerp(-0.85, 1.0, snap);
      lKneePop = snap;
    } else if (beatIdx === 1) {
      hipShiftX = lerp(1.0, -1.0, snap);
      rKneePop = snap;
    } else if (beatIdx === 2 || beatIdx === 3) {
      hipShiftX = lerp(-1.0, 0.85, slowSettle);
      lKneePop = 0.7;
    } else if (beatIdx === 4) {
      hipShiftX = lerp(0.85, -1.0, snap);
      rKneePop = snap;
    } else if (beatIdx === 5) {
      hipShiftX = lerp(-1.0, 1.0, snap);
      lKneePop = snap;
    } else {
      hipShiftX = lerp(1.0, -0.85, slowSettle);
      rKneePop = 0.7;
    }

    // Subtle figure-8 vertical rise on center crossings
    const hipLiftY = (1.0 - Math.abs(hipShiftX)) * 0.8;
    return { hipShiftX, hipLiftY, rKneePop, lKneePop };
  }

  function drawGuayaberaShirt(d, hipX, hipY, neckX, neckY, rShoulderX, rShoulderY, lShoulderX, lShoulderY, s, showFront) {
    const schemes = [
      { fill: [152, 232, 214], trim: [74, 166, 148] },
      { fill: [252, 234, 168], trim: [204, 158, 62] },
      { fill: [255, 184, 178], trim: [208, 102, 96] }
    ];
    const scheme = schemes[(d.id || 0) % schemes.length];
    const waistY = hipY + 8 * s;
    const hw = Math.max(14 * s, Math.abs(rShoulderX - lShoulderX) * 0.42);

    push();
    fill(scheme.fill[0], scheme.fill[1], scheme.fill[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    strokeJoin(ROUND);
    beginShape();
    vertex(lShoulderX, lShoulderY - 2 * s);
    vertex(rShoulderX, rShoulderY - 2 * s);
    vertex(hipX + hw, waistY);
    vertex(hipX - hw, waistY);
    endShape(CLOSE);

    // Classic alforza pleat stripes & front collar/pockets (hidden when facing away in back turn)
    stroke(scheme.trim[0], scheme.trim[1], scheme.trim[2]);
    strokeWeight(1.8 * s);
    const lPleatX = lerp(neckX, lShoulderX, 0.46);
    const rPleatX = lerp(neckX, rShoulderX, 0.46);
    line(lPleatX, neckY + 8 * s, hipX - hw * 0.48, waistY - 2 * s);
    line(rPleatX, neckY + 8 * s, hipX + hw * 0.48, waistY - 2 * s);

    if (showFront !== false) {
      // Open V-collar
      fill(245, 244, 238);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.5 * s);
      triangle(neckX - 7 * s, neckY + 2 * s, neckX + 7 * s, neckY + 2 * s, neckX, neckY + 16 * s);

      // Four pocket accents
      fill(scheme.trim[0], scheme.trim[1], scheme.trim[2], 140);
      noStroke();
      rectMode(CENTER);
      for (const py of [lerp(neckY, waistY, 0.42), lerp(neckY, waistY, 0.78)]) {
        rect(hipX - hw * 0.48, py, 7 * s, 6 * s, 1.5 * s);
        rect(hipX + hw * 0.48, py, 7 * s, 6 * s, 1.5 * s);
      }
    } else {
      // Crisp back-shoulder yoke seam when turned away
      stroke(scheme.trim[0], scheme.trim[1], scheme.trim[2], 185);
      strokeWeight(1.4 * s);
      line(lerp(neckX, lShoulderX, 0.72), neckY + 11 * s, lerp(neckX, rShoulderX, 0.72), neckY + 11 * s);
    }
    pop();
  }

  function drawCubanHat(headX, headY, headR, s, dancerId) {
    const hats = [
      { straw: [242, 232, 206], band: [36, 148, 178] },
      { straw: [226, 198, 148], band: [196, 36, 48] },
      { straw: [210, 204, 192], band: [38, 56, 88] }
    ];
    const hat = hats[(dancerId || 0) % hats.length];

    push();
    translate(headX, headY - headR * 0.60);
    rotate((dancerId === 2 ? 0.08 : -0.08));

    fill(hat.straw[0], hat.straw[1], hat.straw[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    ellipse(0, 0, headR * 2.55, 7.2 * s);

    beginShape();
    vertex(-headR * 0.74, -1 * s);
    vertex(-headR * 0.50, -headR * 0.82);
    vertex(0, -headR * 0.68);
    vertex(headR * 0.50, -headR * 0.82);
    vertex(headR * 0.74, -1 * s);
    endShape(CLOSE);

    noStroke();
    fill(hat.band[0], hat.band[1], hat.band[2]);
    rectMode(CENTER);
    rect(0, -3.5 * s, headR * 1.42, 4.2 * s, 1 * s);
    pop();
  }

  function drawMjFedora(headX, headY, headR, s, isLead, profileFacing, spinScaleX, spinSin) {
    const bandCol = isLead ? COL_GOLD : COL_CYAN;
    const tilt = profileFacing !== 0
      ? profileFacing * 0.16
      : (Math.abs(spinSin || 0) > 0.05 ? (spinSin || 0) * 0.14 : -0.10);
    const widthScale = Math.max(0.62, Math.abs(spinScaleX));

    push();
    translate(headX, headY - headR * 0.62);
    rotate(tilt);

    // Wide brim
    fill(20, 22, 32);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    ellipse(0, 0, headR * 2.55 * (profileFacing !== 0 ? 0.92 : widthScale), 7.5 * s);

    // Crown + ribbon band
    beginShape();
    vertex(-headR * 0.78 * widthScale, -1 * s);
    vertex(-headR * 0.54 * widthScale, -headR * 0.86);
    vertex(0, -headR * 0.72);
    vertex(headR * 0.54 * widthScale, -headR * 0.86);
    vertex(headR * 0.78 * widthScale, -1 * s);
    endShape(CLOSE);

    noStroke();
    fill(bandCol[0], bandCol[1], bandCol[2]);
    rectMode(CENTER);
    rect(0, -3.5 * s, headR * 1.46 * widthScale, 4.2 * s, 1 * s);
    pop();
  }

  function drawBlingGlove(handX, handY, handR, totalBeats, beatPhase, s) {
    const gloveR = handR * 1.28;
    const glint = 0.55 + 0.45 * Math.sin(totalBeats * TWO_PI * 2.0);
    const beatPop = Math.pow(1.0 - beatPhase, 2.2);

    push();
    translate(handX, handY);

    // Soft white/gold bling aura
    noStroke();
    fill(255, 255, 255, 70 + beatPop * 85);
    circle(0, 0, gloveR * 3.1);

    // Crisp white glove cuff + hand
    fill(255, 255, 255);
    stroke(215, 232, 255);
    strokeWeight(1.8 * s);
    circle(0, 0, gloveR * 2);

    // Animated diamond sparkles on and around the glove
    const sparkles = [
      { ox: -gloveR * 1.15, oy: -gloveR * 0.95, ph: 0.0, col: COL_WHITE },
      { ox: gloveR * 1.25, oy: -gloveR * 0.55, ph: 1.7, col: COL_GOLD },
      { ox: gloveR * 0.65, oy: gloveR * 1.15, ph: 3.1, col: COL_WHITE },
      { ox: -gloveR * 0.35, oy: -gloveR * 0.2, ph: 4.5, col: COL_GOLD }
    ];
    for (const sp of sparkles) {
      const pulse = 0.45 + 0.55 * Math.sin(totalBeats * TWO_PI * 2.5 + sp.ph);
      const arm = (3.2 + pulse * 4.2 + beatPop * 2.5) * s;
      stroke(sp.col[0], sp.col[1], sp.col[2], 170 + glint * 85);
      strokeWeight((1.3 + pulse * 0.7) * s);
      line(sp.ox - arm, sp.oy, sp.ox + arm, sp.oy);
      line(sp.ox, sp.oy - arm, sp.ox, sp.oy + arm);
    }
    pop();
  }

  function drawMjSocksAndLoafers(rKx, rKy, rFx, rFy, lKx, lKy, lFx, lFy, mjPose, profileFacing, spinScaleX, activeFloorY, s) {
    const drawFoot = (kx, ky, fx, fy, footSide, heelUp) => {
      // Crisp white MJ ankle/tube sock covering lower ~28% of shin
      const sx0 = lerp(kx, fx, 0.72);
      const sy0 = lerp(ky, fy, 0.72);
      stroke(252, 254, 255);
      strokeWeight(5.8 * s);
      strokeCap(ROUND);
      line(sx0, sy0, fx, fy);

      // Shiny black penny loafer with subtle chrome edge & penny strap highlight
      const dir = profileFacing !== 0 ? profileFacing : (footSide * (spinScaleX >= 0 ? 1 : -1) >= 0 ? 1 : -1);
      let angle = 0;
      let cxShoe = fx + dir * 4.5 * s;
      let cyShoe = fy - 1.5 * s;
      if (mjPose && mjPose.showMoonwalkShoes && heelUp > 0.1) {
        angle = dir * Math.atan2(activeFloorY - fy, 10.0 * s);
        cxShoe = fx + dir * 4.5 * s;
        cyShoe = lerp(fy, activeFloorY, 0.45) - 1.0 * s;
      }

      push();
      translate(cxShoe, cyShoe);
      rotate(angle);
      fill(12, 14, 20);
      stroke(190, 200, 222, 215);
      strokeWeight(1.25 * s);
      rectMode(CENTER);
      rect(0, 0, 15.5 * s, 5.2 * s, 2.2 * s);
      // Signature copper/gold penny strap accent on top of loafer
      noStroke();
      fill(218, 178, 86, 230);
      ellipse(dir * 1.5 * s, -1.5 * s, 3.6 * s, 1.8 * s);
      pop();
      rectMode(CORNER);
    };

    drawFoot(rKx, rKy, rFx, rFy, 1, mjPose ? mjPose.rHeelUp : 0);
    drawFoot(lKx, lKy, lFx, lFy, -1, mjPose ? mjPose.lHeelUp : 0);
  }

  // Articulated 90s JNCO / Kikwear wide-leg raver jeans tracking hip -> knee -> ankle joints
  function drawTokyoRaverJeans(d, dHipX, dRHipX, dLHipX, hipY, dRKneeX, rKy, dLKneeX, lKy, dRFootX, rFy, dLFootX, lFy, totalBeats, spinScaleX, s) {
    const isJnco = (d.id === 0);
    const palette = isJnco
      ? {
          denim: [44, 74, 134],
          shade: [26, 46, 88],
          stitch: [0, 228, 255],
          accent: [255, 204, 64],
          shoe: [236, 240, 248],
          shoeTrim: [0, 210, 245],
          kneeMul: 1.0,
          cuffMul: 1.0
        }
      : {
          denim: [36, 42, 58],
          shade: [20, 24, 34],
          stitch: [255, 55, 165],
          accent: [62, 245, 185],
          shoe: [24, 28, 38],
          shoeTrim: [255, 55, 165],
          kneeMul: 1.04,
          cuffMul: 1.15
        };

    const wScale = lerp(0.68, 1.0, Math.abs(spinScaleX || 1));
    const wHip = 9.0 * s * wScale;
    const wKnee = 13.0 * s * wScale * palette.kneeMul;
    const wCuff = 19.6 * s * wScale * palette.cuffMul;

    const unitNormal = (x0, y0, x1, y1) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      return { nx: dy / len, ny: -dx / len };
    };

    // Draw chunky 90s skate/raver sneakers tucked cleanly beneath the wide bell cuffs
    for (const foot of [
      { fx: dRFootX, fy: rFy, side: 1 },
      { fx: dLFootX, fy: lFy, side: -1 }
    ]) {
      const dir = (spinScaleX >= 0 ? 1 : -1) * foot.side;
      fill(palette.shoe[0], palette.shoe[1], palette.shoe[2]);
      stroke(palette.shoeTrim[0], palette.shoeTrim[1], palette.shoeTrim[2]);
      strokeWeight(1.5 * s);
      rectMode(CENTER);
      rect(foot.fx + dir * 3.8 * s, foot.fy - 2.2 * s, 18.5 * s * wScale, 6.8 * s, 2.8 * s);
      // Thick white skate midsole stripe
      noStroke();
      fill(245, 248, 255, 230);
      rect(foot.fx + dir * 3.8 * s, foot.fy + 0.3 * s, 17.5 * s * wScale, 2.0 * s, 1.0 * s);
    }

    const drawLeg = (hx, hy, kx, ky, fx, fy, sideSign) => {
      // Subtle bell-cuff fabric inertia lag along the ankle swing
      const cuffLag = Math.sin(totalBeats * TWO_PI + sideSign * 1.15) * 2.2 * s + (fx - kx) * 0.10;
      const ax = lerp(kx, fx + cuffLag, 0.96);
      const ay = lerp(ky, fy, 0.96);

      const nT = unitNormal(hx, hy, kx, ky);
      const nS = unitNormal(kx, ky, ax, ay);
      let nxK = nT.nx + nS.nx;
      let nyK = nT.ny + nS.ny;
      const kLen = Math.hypot(nxK, nyK) || 1;
      nxK /= kLen;
      nyK /= kLen;

      // Upper thigh + lower wide-bell vertices around articulated joint spine
      const hOutX = hx + nT.nx * wHip;
      const hOutY = hy + nT.ny * wHip;
      const hInX = hx - nT.nx * wHip;
      const hInY = hy - nT.ny * wHip;

      const kOutX = kx + nxK * wKnee;
      const kOutY = ky + nyK * wKnee;
      const kInX = kx - nxK * wKnee;
      const kInY = ky - nyK * wKnee;

      const cOutX = ax + nS.nx * wCuff;
      const cOutY = ay + nS.ny * wCuff;
      const cInX = ax - nS.nx * wCuff;
      const cInY = ay - nS.ny * wCuff;

      fill(palette.denim[0], palette.denim[1], palette.denim[2]);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.8 * s);
      strokeJoin(ROUND);
      beginShape();
      vertex(hInX, hInY);
      vertex(kInX, kInY);
      vertex(cInX, cInY);
      vertex(cOutX, cOutY);
      vertex(kOutX, kOutY);
      vertex(hOutX, hOutY);
      endShape(CLOSE);

      // Wide denim center-crease shadow fold
      stroke(palette.shade[0], palette.shade[1], palette.shade[2], 145);
      strokeWeight(1.5 * s);
      line(lerp(hx, hInX, 0.25), hy + 4 * s, lerp(kx, kInX, 0.2), ky);
      line(lerp(kx, kInX, 0.2), ky, lerp(ax, cInX, 0.22), ay - 2 * s);

      // Iconic JNCO / Kikwear neon contrast outseam piping & wide hem cuff stitch
      const outSideSign = sideSign * (spinScaleX >= 0 ? 1 : -1);
      const oHx = hx + nT.nx * (wHip - 1.6 * s) * outSideSign;
      const oHy = hy + nT.ny * (wHip - 1.6 * s) * outSideSign;
      const oKx = kx + nxK * (wKnee - 1.8 * s) * outSideSign;
      const oKy = ky + nyK * (wKnee - 1.8 * s) * outSideSign;
      const oCx = ax + nS.nx * (wCuff - 2.0 * s) * outSideSign;
      const oCy = ay + nS.ny * (wCuff - 2.0 * s) * outSideSign;

      stroke(palette.stitch[0], palette.stitch[1], palette.stitch[2], 235);
      strokeWeight(1.7 * s);
      line(oHx, oHy, oKx, oKy);
      line(oKx, oKy, oCx, oCy);

      // Bottom wide-cuff double stitch line
      stroke(palette.stitch[0], palette.stitch[1], palette.stitch[2], 195);
      strokeWeight(1.3 * s);
      line(lerp(kInX, cInX, 0.88), lerp(kInY, cInY, 0.88), lerp(kOutX, cOutX, 0.88), lerp(kOutY, cOutY, 0.88));

      // Oversized side cargo / JNCO lower thigh pocket flap
      const pkX = lerp(oHx, oKx, 0.52) - outSideSign * 3.8 * s;
      const pkY = lerp(oHy, oKy, 0.52);
      fill(palette.shade[0], palette.shade[1], palette.shade[2], 215);
      stroke(palette.accent[0], palette.accent[1], palette.accent[2], 215);
      strokeWeight(1.1 * s);
      rectMode(CENTER);
      rect(pkX, pkY, 6.2 * s * wScale, 8.2 * s, 1.2 * s);
    };

    // Render left & right articulated pant legs cleanly
    drawLeg(dLHipX, hipY, dLKneeX, lKy, dLFootX, lFy, -1);
    drawLeg(dRHipX, hipY, dRKneeX, rKy, dRFootX, rFy, 1);

    // Joined baggy drop-seat crotch & raver waistband with belt highlight
    const beltW = (Math.abs(dRHipX - dLHipX) + wHip * 1.9);
    fill(palette.denim[0], palette.denim[1], palette.denim[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.7 * s);
    rectMode(CENTER);
    rect(dHipX, hipY + 4.5 * s, beltW, 13.5 * s, 3.5 * s);

    // Contrast raver belt & buckle / drawstring accent at top waistband
    fill(palette.shade[0], palette.shade[1], palette.shade[2]);
    rect(dHipX, hipY - 1.5 * s, beltW * 0.96, 5.0 * s, 1.5 * s);
    fill(palette.accent[0], palette.accent[1], palette.accent[2]);
    noStroke();
    rect(dHipX, hipY - 1.5 * s, 6.0 * s * wScale, 4.2 * s, 1.0 * s);
  }

  // 4-bar unison 4-wall Salsa line dance: Dad's Spanish shuffle + firm ballroom/Salsa lead hold
  // Bar 1: Front -> Bar 2: Right -> Bar 3: Back -> Bar 4: Left (repeats every 4 bars)
  function computeSalsaLinePose(d, salsaBeats, baseCx, activeFloorY, s) {
    const relBeats = ((salsaBeats % 16.0) + 16.0) % 16.0;
    const wall = Math.floor(relBeats / 4.0) % 4;
    const beatInBar = Math.floor(relBeats) % 4;
    const beatPhase = ((relBeats % 1.0) + 1.0) % 1.0;

    // Smooth quarter-turn snaps into each bar's 4-wall orientation (Bar 1 starts cleanly facing forward)
    const wallAngles = [0, 1.32, Math.PI, TWO_PI - 1.32];
    let yaw = wallAngles[wall];
    if (beatInBar === 0 && beatPhase < 0.42 && salsaBeats >= 1.0) {
      const turnT = stepEase(beatPhase / 0.42);
      const prevWall = (wall + 3) % 4;
      const targetA = wall === 0 ? TWO_PI : wallAngles[wall];
      yaw = lerp(wallAngles[prevWall], targetA, turnT);
    }
    const spinAngle = yaw % TWO_PI;
    const spinScaleX = Math.cos(yaw);
    const spinSin = Math.sin(yaw);
    const showFace = spinScaleX > -0.22;
    const profileFacing = Math.abs(spinScaleX) < 0.48 ? (spinSin >= 0 ? 1 : -1) : 0;

    // Dad's exact parallel "11" Spanish open/close shuffle (wide 65 side steps) + Cuban hip groove
    const foot = computeAlternateOpenCloseStep(beatInBar, beatPhase, 12, 65, s);
    const latin = computeLatinCubanMotion(relBeats);
    const bounce = Math.abs(Math.sin(beatPhase * Math.PI)) * 2.0 * s;

    const hipX = baseCx + (foot.hipShift * 2.5 + latin.hipShiftX * 9.0) * s;
    const hipY = activeFloorY - 101 * s + bounce + latin.hipLiftY * 4.0 * s;
    // Firm upper-body frame: steady head and upright spine over grooving hips
    const neckX = baseCx + foot.hipShift * 0.45 * s - latin.hipShiftX * 1.4 * s;
    const neckY = hipY - 75 * s;
    const headX = neckX;
    const headY = neckY - 35 * s;

    const shY = neckY + 6 * s;
    const shRoll = foot.hipShift * 0.12 * s + latin.hipShiftX * 0.9 * s;
    const rShoulderX = neckX + 24 * s;
    const lShoulderX = neckX - 24 * s;
    const rShoulderY = shY - shRoll;
    const lShoulderY = shY + shRoll;

    const rHipX = hipX + 13 * s;
    const lHipX = hipX - 13 * s;
    const rFootX = baseCx + foot.rOff * s;
    const lFootX = baseCx + foot.lOff * s;
    const rFootY = activeFloorY - foot.rLift;
    const lFootY = activeFloorY - foot.lLift;
    // Project wide side steps symmetrically on profile walls too (Bar 2 & Bar 4)
    const rFootZ = (foot.rOff - 12) * 0.34 * spinSin * s;
    const lFootZ = (foot.lOff + 12) * 0.34 * spinSin * s;

    // Firm closed-hold frame: elbows held out wide near shoulder level,
    // right hand curved in front (partner's back), left hand raised at eye level
    const leadPulse = Math.sin(relBeats * Math.PI) * 1.2 * s;
    const rElbowX = rShoulderX + 28 * s;
    const rElbowY = rShoulderY + 2 * s;
    const rElbowZ = 14 * s;
    const rHandX = neckX + 18 * s;
    const rHandY = rShoulderY + 8 * s + leadPulse;
    const rHandZ = 38 * s;

    const lElbowX = lShoulderX - 28 * s;
    const lElbowY = lShoulderY - 2 * s;
    const lElbowZ = 22 * s;
    const lHandX = neckX - 42 * s;
    const lHandY = headY - 2 * s - leadPulse * 0.6;
    const lHandZ = 44 * s;

    return {
      cx: baseCx,
      hipX, hipY, neckX, neckY, headX, headY,
      rShoulderX, lShoulderX, rShoulderY, lShoulderY,
      rHipX, lHipX,
      rFootX, rFootY, lFootX, lFootY, rFootZ, lFootZ,
      rElbowX, rElbowY, rElbowZ, lElbowX, lElbowY, lElbowZ,
      rHandX, rHandY, rHandZ, lHandX, lHandY, lHandZ,
      spinAngle, spinScaleX, spinSin,
      showFace, profileFacing,
      armsBehind: spinScaleX < -0.35,
      beatPhase, beatInBar
    };
  }

  function computeMjPose(d, mjBeats, baseCx, activeFloorY, s, effectiveLoose) {
    const isLead = d.id === 1;
    // Looser backups lag slightly behind the crisp lead on timing
    const lag = isLead ? 0 : effectiveLoose * 0.09 * Math.sin(mjBeats * 0.55 + (d.driftSeed || 0));
    const localBeats = Math.max(0, mjBeats - lag);
    const barInMj = Math.floor(localBeats / 4.0) % 4;
    const beatInBar = Math.floor(localBeats) % 4;
    const beatPhase = ((localBeats % 1.0) + 1.0) % 1.0;
    const barProg = ((localBeats % 4.0) + 4.0) % 4.0 / 4.0;

    let travelX = 0;
    let spinScaleX = 1.0;
    let spinSin = 0.0;
    let spinAngle = 0.0;
    let profileFacing = 0;
    let showFace = true;
    let spinRing = false;

    let hipX = baseCx;
    let hipY = activeFloorY - 110 * s;
    let neckX = baseCx;
    let neckY = hipY - 76 * s;
    let headX = baseCx;
    let headY = neckY - 36 * s;

    let rShoulderX = neckX + 26 * s;
    let lShoulderX = neckX - 26 * s;
    let rShoulderY = neckY + 6 * s;
    let lShoulderY = neckY + 6 * s;
    let rHipX = hipX + 18 * s;
    let lHipX = hipX - 18 * s;

    let rFootX = baseCx + 34 * s;
    let rFootY = activeFloorY;
    let lFootX = baseCx - 34 * s;
    let lFootY = activeFloorY;

    let rHandX = rShoulderX + 24 * s;
    let rHandY = rShoulderY + 42 * s;
    let lHandX = lShoulderX - 24 * s;
    let lHandY = lShoulderY + 42 * s;

    let kneeFlare = 14 * s;
    let rKneeDir = 1;
    let lKneeDir = -1;

    const mjCycleIdx = Math.floor(localBeats / 16.0);
    const dir = (mjCycleIdx % 2 === 0) ? 1 : -1; // +1 = Pattern A (R->L moonwalk, R hand, L-R-L-L, lean R), -1 = Mirrored Pattern B
    const cyclePos = ((localBeats % 16.0) + 16.0) % 16.0;
    const isThrillerWin = (cyclePos >= 7.45 && cyclePos < 11.76);
    const isKick1Win = (cyclePos >= 11.76 && cyclePos < 12.66);
    const isKick2Win = (cyclePos >= 12.76 && cyclePos < 13.68);
    const computeKickCurve = (pos, targetBeat) => {
      if (pos < targetBeat) {
        return stepEase(constrain((pos - (targetBeat - 0.24)) / 0.24, 0, 1));
      }
      if (pos < targetBeat + 0.08) return 1.0;
      return 1.0 - stepEase(constrain((pos - (targetBeat + 0.08)) / 0.50, 0, 1));
    };

    let rHeelUp = 0;
    let lHeelUp = 0;
    let rStraight = 0;
    let lStraight = 0;
    let showMoonwalkShoes = false;
    let thrillerElbows = null;
    let handsInFrontOfHead = false;

    if (barInMj === 0) {
      // Bar 1: Side-profile Moonwalk oscillating R->L (dir=+1) then L->R (dir=-1)
      profileFacing = dir;
      showMoonwalkShoes = true;
      travelX = lerp(54 * dir * s, -70 * dir * s, barProg);
      const cx = baseCx + travelX;
      const bob = Math.abs(Math.sin(beatPhase * Math.PI)) * 2.5 * s;

      hipX = cx;
      hipY = activeFloorY - 96 * s + bob;
      neckX = hipX + 10 * dir * s;
      neckY = hipY - 76 * s;
      headX = neckX + 5 * dir * s;
      headY = neckY - 35 * s;

      rShoulderX = neckX + 6 * dir * s;
      lShoulderX = neckX - 6 * dir * s;
      rShoulderY = neckY + 6 * s;
      lShoulderY = neckY + 6 * s;
      rHipX = hipX;
      lHipX = hipX;

      const rightPlant = dir === 1 ? (beatInBar % 2 === 0) : (beatInBar % 2 === 1);
      const stepT = beatPhase;
      const pullT = stepEase(constrain(stepT / 0.24, 0, 1));
      const slideT = constrain((stepT - 0.20) / 0.80, 0, 1);

      const plantX = cx + dir * lerp(-42, 16, pullT) * s;
      const plantHeel = stepEase(constrain((stepT - 0.22) / 0.14, 0, 1));
      const plantStraight = 1.0 - pullT;

      const slideX = cx + dir * lerp(16, -42, slideT) * s;
      const slideHeel = 1.0 - stepEase(constrain(stepT / 0.16, 0, 1));
      const slideStraight = stepEase(constrain((stepT - 0.08) / 0.18, 0, 1));

      if (rightPlant) {
        rFootX = plantX;
        rHeelUp = plantHeel;
        rFootY = activeFloorY - rHeelUp * 7 * s;
        rStraight = plantStraight;
        lFootX = slideX;
        lHeelUp = slideHeel;
        lFootY = activeFloorY - lHeelUp * 7 * s;
        lStraight = slideStraight;
      } else {
        lFootX = plantX;
        lHeelUp = plantHeel;
        lFootY = activeFloorY - lHeelUp * 7 * s;
        lStraight = plantStraight;
        rFootX = slideX;
        rHeelUp = slideHeel;
        rFootY = activeFloorY - rHeelUp * 7 * s;
        rStraight = slideStraight;
      }

      // Bent plant knee points cleanly forward toward the facing direction
      kneeFlare = 0;
      rKneeDir = -dir;
      lKneeDir = -dir;

      const armSwing = (beatInBar % 2 === 0 ? 1 : -1) * dir;
      rHandX = rShoulderX + (14 * dir + armSwing * 14) * s;
      rHandY = rShoulderY + (28 - armSwing * dir * 8) * s;
      lHandX = lShoulderX + (14 * dir - armSwing * 14) * s;
      lHandY = lShoulderY + (28 + armSwing * dir * 8) * s;
    } else if (barInMj === 1) {
      // Bar 2: Smooth 3-turn spin landing right before Beat 4 so right/left hand point snaps ON Beat 4
      const ptHipX = -12 * dir * s;
      const ptNeckX = 2 * dir * s;
      const ptHeadX = 4 * dir * s;
      if (beatInBar < 3) {
        const rawSpin = beatInBar + beatPhase;
        const spinWindow = 2.84;
        const spinProg = constrain(rawSpin / spinWindow, 0, 1);
        const easedSpin = 0.86 * spinProg + 0.14 * stepEase(spinProg);
        spinAngle = dir * easedSpin * 3 * TWO_PI;
        spinScaleX = Math.cos(spinAngle);
        spinSin = Math.sin(spinAngle);
        showFace = spinScaleX >= -0.05;
        spinRing = rawSpin < spinWindow;

        travelX = lerp(-44 * dir * s, 0, stepEase(spinProg));
        const cx = baseCx + travelX;
        const lift = Math.sin(spinProg * Math.PI) * 6 * s;

        const prepT = rawSpin >= spinWindow
          ? stepEase(constrain((rawSpin - spinWindow) / (3.0 - spinWindow), 0, 1))
          : 0;

        hipX = cx + ptHipX * prepT;
        hipY = activeFloorY - lerp(110, 108, prepT) * s - lift;
        neckX = cx + ptNeckX * prepT;
        neckY = hipY - 76 * s;
        headX = neckX + ptHeadX * prepT;
        headY = neckY - lerp(36, 38, prepT) * s;

        rShoulderX = neckX + lerp(24, 26, prepT) * s;
        lShoulderX = neckX - lerp(24, 26, prepT) * s;
        rShoulderY = neckY + lerp(6, dir === 1 ? 5 : 8, prepT) * s;
        lShoulderY = neckY + lerp(6, dir === 1 ? 8 : 5, prepT) * s;
        rHipX = hipX + 16 * s;
        lHipX = hipX - 16 * s;

        rFootX = cx + lerp(18, dir === 1 ? 24 : 26, prepT) * s;
        lFootX = cx - lerp(18, dir === 1 ? 26 : 24, prepT) * s;
        rFootY = activeFloorY - lift * 0.4 - (dir === 1 ? 10 * s * prepT : 0);
        lFootY = activeFloorY - lift * 0.4 - (dir === -1 ? 10 * s * prepT : 0);
        kneeFlare = lerp(10, 16, prepT) * s;

        // Spin with upper arms straight out horizontally and forearms perpendicular (90 deg UP, hands headish level)
        const spinRElX = rShoulderX + 32 * s;
        const spinLElX = lShoulderX - 32 * s;
        const targetRHandX = dir === 1 ? (rShoulderX + 16 * s) : (rHipX + 8 * s);
        const targetRHandY = dir === 1 ? (headY - 62 * s) : (hipY - 2 * s);
        const targetLHandX = dir === 1 ? (lHipX - 8 * s) : (lShoulderX - 16 * s);
        const targetLHandY = dir === 1 ? (hipY - 2 * s) : (headY - 62 * s);
        rHandX = lerp(spinRElX, targetRHandX, prepT);
        rHandY = lerp(headY, targetRHandY, prepT);
        lHandX = lerp(spinLElX, targetLHandX, prepT);
        lHandY = lerp(headY, targetLHandY, prepT);
        if (prepT < 0.99) {
          const blend = 1.0 - prepT;
          thrillerElbows = {
            rx: spinRElX,
            ry: rShoulderY,
            lx: spinLElX,
            ly: lShoulderY,
            blend
          };
        }
      } else {
        // Beat 4: Locked MJ point pose right ON Beat 4 — right arm up on dir=+1, left arm up on dir=-1
        const hitSnap = Math.exp(-beatPhase * 16.0);
        const cx = baseCx;
        hipX = cx + ptHipX;
        hipY = activeFloorY - 108 * s;
        neckX = cx + ptNeckX;
        neckY = hipY - 76 * s;
        headX = neckX + ptHeadX;
        headY = neckY - 38 * s - hitSnap * 2.5 * s;

        rShoulderX = neckX + 26 * s;
        lShoulderX = neckX - 26 * s;
        rShoulderY = neckY + (dir === 1 ? 5 : 8) * s;
        lShoulderY = neckY + (dir === 1 ? 8 : 5) * s;
        rHipX = hipX + 16 * s;
        lHipX = hipX - 16 * s;

        if (dir === 1) {
          lFootX = cx - 26 * s;
          lFootY = activeFloorY;
          rFootX = cx + 24 * s;
          rFootY = activeFloorY - 10 * s;
          rHandX = rShoulderX + 16 * s;
          rHandY = headY - (62 + hitSnap * 6) * s;
          lHandX = lHipX - 8 * s;
          lHandY = hipY - 2 * s;
        } else {
          rFootX = cx + 26 * s;
          rFootY = activeFloorY;
          lFootX = cx - 24 * s;
          lFootY = activeFloorY - 10 * s;
          lHandX = lShoulderX - 16 * s;
          lHandY = headY - (62 + hitSnap * 6) * s;
          rHandX = rHipX + 8 * s;
          rHandY = hipY - 2 * s;
        }
        kneeFlare = 16 * s;
      }
    } else if (isThrillerWin || barInMj === 2) {
      // Bar 3: Anticipation-swept Thriller pose — L->R->L->furtherL on dir=+1, reversed R->L->R->furtherR on dir=-1
      const lead = -dir;
      let tilt = 0;
      let arcDip = 0;
      let enterMix = 1.0;

      if (cyclePos < 8.0) {
        enterMix = stepEase(constrain((cyclePos - 7.45) / 0.55, 0, 1));
        tilt = lead * enterMix;
        arcDip = Math.sin(enterMix * Math.PI) * 0.65;
      } else if (cyclePos < 8.26) {
        tilt = lead;
      } else if (cyclePos < 9.0) {
        const f = stepEase(constrain((cyclePos - 8.26) / 0.74, 0, 1));
        tilt = lerp(lead, -lead, f);
        arcDip = Math.sin(f * Math.PI);
      } else if (cyclePos < 9.26) {
        tilt = -lead;
      } else if (cyclePos < 10.0) {
        const f = stepEase(constrain((cyclePos - 9.26) / 0.74, 0, 1));
        tilt = lerp(-lead, lead, f);
        arcDip = Math.sin(f * Math.PI);
      } else if (cyclePos < 10.30) {
        tilt = lead;
      } else if (cyclePos < 11.0) {
        const f = stepEase(constrain((cyclePos - 10.30) / 0.70, 0, 1));
        tilt = lerp(lead, lead * 1.42, f);
        arcDip = Math.sin(f * Math.PI) * 0.75;
      } else if (cyclePos < 11.30) {
        tilt = lead * 1.42;
      } else {
        const rF = stepEase(constrain((cyclePos - 11.30) / 0.46, 0, 1));
        tilt = lerp(lead * 1.42, 0, rF);
        arcDip = Math.sin(rF * Math.PI) * 0.35;
      }

      travelX = tilt * 16 * s;
      const cx = baseCx + travelX;
      // Lift foot right before each beat so the stomp lands cleanly ON Beats 1-4
      const nearestBeat = Math.round(cyclePos);
      const preBeat = nearestBeat - cyclePos; // >0 before beat, <=0 after beat
      const stompLift = (preBeat > 0 && preBeat < 0.38 && nearestBeat >= 8 && nearestBeat <= 11)
        ? Math.sin((preBeat / 0.38) * Math.PI) * 12 * s
        : 0;
      const beatDir = nearestBeat === 9 ? -lead : lead;
      const isLeftStomp = beatDir < 0;

      hipX = cx + tilt * 10 * s;
      hipY = activeFloorY - lerp(108, 98, enterMix) * s + arcDip * 5 * s;
      neckX = cx + tilt * 15 * s;
      neckY = hipY - lerp(76, 72, enterMix) * s;
      headX = neckX + tilt * 8 * s;
      headY = neckY - lerp(38, 35, enterMix) * s;

      rShoulderX = neckX + 26 * s;
      lShoulderX = neckX - 26 * s;
      rShoulderY = neckY + (6 + tilt * 8) * s;
      lShoulderY = neckY + (6 - tilt * 8) * s;
      rHipX = hipX + lerp(16, 18, enterMix) * s;
      lHipX = hipX - lerp(16, 18, enterMix) * s;

      rFootX = cx + lerp(24, 38, enterMix) * s;
      lFootX = cx - lerp(26, 38, enterMix) * s;
      rFootY = activeFloorY - (!isLeftStomp ? stompLift : 0);
      lFootY = activeFloorY - (isLeftStomp ? stompLift : 0);
      kneeFlare = lerp(16, 22, enterMix) * s;

      // Elbows tucked IN; monster claw hands open on BOTH sides of head at eye level, cleanly in front of head layer
      const eyeClawY = (headY - 3 * s) + arcDip * 13 * s;
      const targetRX = headX + 35 * s + tilt * 2 * s;
      const targetRY = eyeClawY + tilt * 3 * s;
      const targetLX = headX - 35 * s + tilt * 2 * s;
      const targetLY = eyeClawY - tilt * 3 * s;
      const startRX = dir === 1 ? (rShoulderX + 16 * s) : (rHipX + 8 * s);
      const startRY = dir === 1 ? (headY - 62 * s) : (hipY - 2 * s);
      const startLX = dir === 1 ? (lHipX - 8 * s) : (lShoulderX - 16 * s);
      const startLY = dir === 1 ? (hipY - 2 * s) : (headY - 62 * s);
      rHandX = lerp(startRX, targetRX, enterMix);
      rHandY = lerp(startRY, targetRY, enterMix);
      lHandX = lerp(startLX, targetLX, enterMix);
      lHandY = lerp(startLY, targetLY, enterMix);
      thrillerElbows = enterMix > 0.35 ? {
        rx: rShoulderX - 2 * s + tilt * 3 * s,
        ry: rShoulderY + 6 * s,
        lx: lShoulderX + 2 * s + tilt * 3 * s,
        ly: lShoulderY + 6 * s
      } : null;
      handsInFrontOfHead = enterMix > 0.35;
    } else if (isKick1Win || isKick2Win || (barInMj === 3 && beatInBar < 2)) {
      // Bar 4 Beats 1 & 2: Anticipation-launched kicks snapping ON Beat 1 & Beat 2 (R then L on dir=+1, reversed L then R on dir=-1)
      const isFirstKickBeat = isKick1Win || (!isKick2Win && beatInBar === 0);
      const kickRight = dir === 1 ? isFirstKickBeat : !isFirstKickBeat;
      const targetBeat = isFirstKickBeat ? 12.0 : 13.0;
      const kickCurve = (isKick1Win || isKick2Win) ? computeKickCurve(cyclePos, targetBeat) : 0;
      const cx = baseCx;

      hipX = cx + (kickRight ? -10 : 10) * kickCurve * s;
      hipY = activeFloorY - 108 * s;
      neckX = cx + (kickRight ? -14 : 14) * kickCurve * s;
      neckY = hipY - 76 * s;
      headX = neckX + (kickRight ? -4 : 4) * kickCurve * s;
      headY = neckY - 36 * s;

      rShoulderX = neckX + 26 * s;
      lShoulderX = neckX - 26 * s;
      rShoulderY = neckY + 6 * s;
      lShoulderY = neckY + 6 * s;
      rHipX = hipX + 18 * s;
      lHipX = hipX - 18 * s;

      if (kickRight) {
        rFootX = cx + (34 + kickCurve * 64) * s;
        rFootY = activeFloorY - kickCurve * 82 * s;
        lFootX = cx - 24 * s;
        lFootY = activeFloorY;
        rHandX = rShoulderX + lerp(28, 42, kickCurve) * s;
        rHandY = rShoulderY + lerp(24, 22, kickCurve) * s;
        lHandX = lShoulderX - lerp(22, 8, kickCurve) * s;
        lHandY = lerp(lShoulderY + 12 * s, headY - 8 * s, kickCurve);
      } else {
        lFootX = cx - (34 + kickCurve * 64) * s;
        lFootY = activeFloorY - kickCurve * 82 * s;
        rFootX = cx + 24 * s;
        rFootY = activeFloorY;
        lHandX = lShoulderX - lerp(28, 42, kickCurve) * s;
        lHandY = lShoulderY + lerp(24, 22, kickCurve) * s;
        rHandX = rShoulderX + lerp(22, 8, kickCurve) * s;
        rHandY = lerp(rShoulderY + 12 * s, headY - 8 * s, kickCurve);
      }
      kneeFlare = 14 * s;
    } else {
      // Bar 4 Beats 3 & 4: Side-profile Smooth Criminal Anti-Gravity (AG) Lean (right on dir=+1, left on dir=-1)
      profileFacing = dir;
      const leanProg = ((beatInBar - 2) + beatPhase) / 2.0;
      let leanAmt = 0;
      if (leanProg < 0.42) {
        leanAmt = stepEase(leanProg / 0.42);
      } else if (leanProg < 0.78) {
        leanAmt = 1.0;
      } else {
        leanAmt = 1.0 - stepEase((leanProg - 0.78) / 0.22);
      }
      const looseExtra = isLead ? 0 : effectiveLoose * 0.06;
      const leanAngle = leanAmt * (0.55 + looseExtra);

      const cx = baseCx;
      rFootX = cx + (dir === 1 ? 6 : 8) * s;
      lFootX = cx - (dir === 1 ? 8 : 6) * s;
      rFootY = activeFloorY;
      lFootY = activeFloorY;

      hipX = cx + dir * Math.sin(leanAngle) * 108 * s;
      hipY = activeFloorY - Math.cos(leanAngle) * 108 * s;
      neckX = hipX + dir * Math.sin(leanAngle) * 76 * s;
      neckY = hipY - Math.cos(leanAngle) * 76 * s;
      headX = neckX + dir * Math.sin(leanAngle) * 36 * s;
      headY = neckY - Math.cos(leanAngle) * 36 * s;

      rShoulderX = neckX + 6 * dir * s;
      lShoulderX = neckX - 6 * dir * s;
      rShoulderY = neckY + 6 * s;
      lShoulderY = neckY + 6 * s;
      rHipX = hipX + 5 * dir * s;
      lHipX = hipX - 5 * dir * s;

      kneeFlare = 3 * s;
      rKneeDir = -dir;
      lKneeDir = -dir;

      // Front hand poised near hat/chest in lean direction; back arm swept behind
      if (dir === 1) {
        rHandX = rShoulderX + (18 + leanAmt * 10) * s;
        rHandY = headY + 6 * s;
        lHandX = hipX - (24 + leanAmt * 18) * s;
        lHandY = hipY + 14 * s;
      } else {
        lHandX = lShoulderX - (18 + leanAmt * 10) * s;
        lHandY = headY + 6 * s;
        rHandX = hipX + (24 + leanAmt * 18) * s;
        rHandY = hipY + 14 * s;
      }
    }

    return {
      cx: baseCx + travelX,
      hipX, hipY, neckX, neckY, headX, headY,
      rShoulderX, lShoulderX, rShoulderY, lShoulderY,
      rHipX, lHipX,
      rFootX, rFootY, lFootX, lFootY,
      rHandX, rHandY, lHandX, lHandY,
      kneeFlare, rKneeDir, lKneeDir,
      spinScaleX, spinSin, spinAngle, profileFacing, showFace, spinRing,
      rHeelUp, lHeelUp, rStraight, lStraight, showMoonwalkShoes, thrillerElbows, handsInFrontOfHead,
      isLead, localBeats, beatPhase, beatInBar
    };
  }

  function applyFeelsHugArms(id, hugBlend, activeCx, rShoulderX, lShoulderX, shoulderY, hipY, s, curRHandX, curRHandY, curLHandX, curLHandY) {
    let rHandX = curRHandX;
    let rHandY = curRHandY;
    let lHandX = curLHandX;
    let lHandY = curLHandY;
    if (id === 0) {
      rHandX = lerp(rHandX, activeCx + 68 * s, hugBlend);
      rHandY = lerp(rHandY, shoulderY + 6 * s, hugBlend);
      lHandX = lerp(lHandX, lShoulderX - 18 * s, hugBlend);
      lHandY = lerp(lHandY, hipY - 12 * s, hugBlend);
    } else if (id === 1) {
      rHandX = lerp(rHandX, rShoulderX + 66 * s, hugBlend);
      rHandY = lerp(rHandY, shoulderY + 2 * s, hugBlend);
      lHandX = lerp(lHandX, lShoulderX - 66 * s, hugBlend);
      lHandY = lerp(lHandY, shoulderY + 2 * s, hugBlend);
    } else {
      lHandX = lerp(lHandX, activeCx - 68 * s, hugBlend);
      lHandY = lerp(lHandY, shoulderY + 6 * s, hugBlend);
      rHandX = lerp(rHandX, rShoulderX + 18 * s, hugBlend);
      rHandY = lerp(rHandY, hipY - 12 * s, hugBlend);
    }
    return { rHandX, rHandY, lHandX, lHandY };
  }

  function computeFeelsPose(d, feelsBeats, activeFloorY, stageScale, baseScale, loose, isCameo, feelsLevel) {
    // Breakdown & chill "Feels":
    // 1: Praise/Kneel/Pray Trance, 2: Solid Trance, 3: 32-bar Hug + Wave
    // 4: Pocket Head-Nod (chill groove), 5: Easy Two-Step Sway, 6: Riser Breathe (tension swell)
    const id = d.id || 0;
    const seed = d.driftSeed || 0;
    const phaseShift = loose * 0.35 * (seed - 1.5);
    const homeX = d.homeXFrac;

    if (feelsLevel === 4 || feelsLevel === 5 || feelsLevel === 6) {
      if (!isCameo) {
        d.xFrac = lerp(d.xFrac, homeX, 0.08);
        d.swapRole = 0;
      }
      const activeCx = width * d.xFrac;
      const s = baseScale * stageScale;
      const beatPhase = ((feelsBeats % 1.0) + 1.0) % 1.0;
      const breathWave = 0.5 + 0.5 * Math.sin((feelsBeats + phaseShift) * HALF_PI);

      if (feelsLevel === 4) {
        // FEELS 4 (NOD): Deep-pocket head nod groove — chill shoulder bounce & low arms
        const nodSnap = Math.pow(Math.max(0, 1.0 - beatPhase * 1.4), 1.6);
        const pocketSway = Math.sin((feelsBeats + phaseShift) * HALF_PI) * 7 * s;
        const hipY = activeFloorY - 107 * s + nodSnap * 5 * s;
        const hipX = activeCx + pocketSway * 0.55;
        const neckX = activeCx + pocketSway * 0.3;
        const neckY = hipY - 75 * s + nodSnap * 3 * s;
        const headX = neckX + pocketSway * 0.15;
        const headY = neckY - (36 - nodSnap * 6.5) * s;
        const shY = neckY + 6 * s;
        const rShX = neckX + 25 * s;
        const lShX = neckX - 25 * s;
        return {
          cx: activeCx,
          hipX, hipY, neckX, neckY, headX, headY,
          rShoulderX: rShX, lShoulderX: lShX,
          rShoulderY: shY + pocketSway * 0.15, lShoulderY: shY - pocketSway * 0.15,
          rHipX: hipX + 15 * s, lHipX: hipX - 15 * s,
          rFootX: activeCx + 24 * s, rFootY: activeFloorY,
          lFootX: activeCx - 24 * s, lFootY: activeFloorY,
          rHandX: rShX + 18 * s + Math.sin(feelsBeats * Math.PI) * 8 * s,
          rHandY: hipY - 6 * s + nodSnap * 5 * s,
          lHandX: lShX - 18 * s - Math.sin(feelsBeats * Math.PI) * 8 * s,
          lHandY: hipY - 6 * s + nodSnap * 5 * s,
          kneelAmt: 0,
          rKneeX: activeCx + 15 * s, rKneeY: activeFloorY - 5 * s,
          lKneeX: activeCx - 15 * s, lKneeY: activeFloorY - 5 * s,
          lookUpAmt: 0,
          prayAmt: 0.45, // soft relaxed blink / chill vibe
          highFiveAmt: 0, highFiveX: 0, highFiveY: 0,
          breathWave
        };
      }

      if (feelsLevel === 5) {
        // FEELS 5 (SWAY): Easy laid-back two-step slide + relaxed alternating low arm arc
        const glide = Math.sin((feelsBeats + phaseShift) * HALF_PI);
        const glideStep = glide * 24 * s;
        const armSwing = Math.sin((feelsBeats + phaseShift) * HALF_PI) * 14 * s;
        const stepBounce = Math.abs(Math.sin(feelsBeats * HALF_PI)) * 4 * s;
        const hipX = activeCx + glideStep * 0.72;
        const hipY = activeFloorY - 109 * s + stepBounce;
        const neckX = activeCx + glideStep * 0.52;
        const neckY = hipY - 76 * s;
        const headX = neckX + glide * 4 * s;
        const headY = neckY - 36 * s;
        const rShX = neckX + 25 * s;
        const lShX = neckX - 25 * s;
        const shY = neckY + 6 * s;
        return {
          cx: activeCx,
          hipX, hipY, neckX, neckY, headX, headY,
          rShoulderX: rShX, lShoulderX: lShX, rShoulderY: shY, lShoulderY: shY,
          rHipX: hipX + 15 * s, lHipX: hipX - 15 * s,
          rFootX: activeCx + 22 * s + glideStep * 0.55,
          rFootY: activeFloorY - Math.max(0, glide) * 5 * s,
          lFootX: activeCx - 22 * s + glideStep * 0.55,
          lFootY: activeFloorY - Math.max(0, -glide) * 5 * s,
          rHandX: rShX + 22 * s + armSwing,
          rHandY: shY + 34 * s - Math.abs(armSwing) * 0.35,
          lHandX: lShX - 22 * s + armSwing,
          lHandY: shY + 34 * s - Math.abs(armSwing) * 0.35,
          kneelAmt: 0,
          rKneeX: activeCx + 15 * s, rKneeY: activeFloorY - 5 * s,
          lKneeX: activeCx - 15 * s, lKneeY: activeFloorY - 5 * s,
          lookUpAmt: 0.25,
          prayAmt: 0,
          highFiveAmt: 0, highFiveX: 0, highFiveY: 0,
          breathWave
        };
      }

      // FEELS 6 (RISE): Grounded riser breathe — arms lift cleanly bar-by-bar toward open skyward frame
      const riseProg = stepEase(constrain(((feelsBeats % 32.0) + 32.0) % 32.0 / 28.0, 0, 1));
      const swayX = Math.sin((feelsBeats + phaseShift) * HALF_PI * 0.5) * 10 * s;
      const hipY = activeFloorY - 108 * s + breathWave * 4.5 * s;
      const hipX = activeCx + swayX * 0.45;
      const neckX = activeCx + swayX * 0.8;
      const neckY = hipY - 76 * s;
      const headX = neckX + swayX * 0.25;
      const headY = neckY - (36 - riseProg * 2) * s;
      const rShX = neckX + 25 * s;
      const lShX = neckX - 25 * s;
      const shY = neckY + 6 * s;
      return {
        cx: activeCx,
        hipX, hipY, neckX, neckY, headX, headY,
        rShoulderX: rShX, lShoulderX: lShX, rShoulderY: shY, lShoulderY: shY,
        rHipX: hipX + 16 * s, lHipX: hipX - 16 * s,
        rFootX: activeCx + 36 * s, rFootY: activeFloorY,
        lFootX: activeCx - 36 * s, lFootY: activeFloorY,
        rHandX: lerp(rShX + 16 * s, rShX + 38 * s, riseProg) + swayX * 0.35,
        rHandY: lerp(hipY - 4 * s, headY - 48 * s, riseProg),
        lHandX: lerp(lShX - 16 * s, lShX - 38 * s, riseProg) + swayX * 0.35,
        lHandY: lerp(hipY - 4 * s, headY - 48 * s, riseProg),
        kneelAmt: 0,
        rKneeX: activeCx + 15 * s, rKneeY: activeFloorY - 5 * s,
        lKneeX: activeCx - 15 * s, lKneeY: activeFloorY - 5 * s,
        lookUpAmt: 0.25 + riseProg * 0.65,
        prayAmt: 0,
        highFiveAmt: 0, highFiveX: 0, highFiveY: 0,
        breathWave
      };
    }

    if (feelsLevel >= 3) {
      // PRESS 3 (FEELS: HUG): 32 bars shoulder-to-shoulder hug, last 4 bars middle friend waves thankful to the crowd
      const hugBeats = ((feelsBeats % 128.0) + 128.0) % 128.0;
      const inEase = stepEase(constrain(Math.max(0, feelsBeats) / 1.8, 0, 1));
      const hugSwayFrac = Math.sin(hugBeats * HALF_PI * 0.5) * 0.016 * inEase;
      if (!isCameo) {
        const huddleSlot = id === 0 ? 0.425 : (id === 1 ? 0.50 : 0.575);
        d.xFrac = lerp(homeX, huddleSlot, inEase) + hugSwayFrac;
        d.swapRole = id === 1 ? -0.3 : 0.3;
      }
      const activeCx = width * d.xFrac;
      const s = baseScale * stageScale;
      const breathWave = 0.5 + 0.5 * Math.sin((hugBeats + phaseShift) * HALF_PI);
      const bodySwayX = Math.sin(hugBeats * HALF_PI * 0.5) * 8 * s;

      const hipY = activeFloorY - 110 * s + breathWave * 4 * s;
      const hipX = activeCx + bodySwayX * 0.45;
      const neckX = activeCx + bodySwayX * 0.85;
      const neckY = hipY - 76 * s;
      const tiltInward = (id === 0 ? 11 : (id === 2 ? -11 : 0)) * inEase * s;
      const headX = neckX + bodySwayX * 0.25 + tiltInward;
      const headY = neckY - 36 * s;
      const rShoulderX = neckX + 25 * s;
      const lShoulderX = neckX - 25 * s;
      const shoulderY = neckY + 6 * s;
      const rHipX = hipX + 16 * s;
      const lHipX = hipX - 16 * s;
      const rFootX = activeCx + 34 * s;
      const lFootX = activeCx - 34 * s;

      let rHandX = rShoulderX + 24 * s;
      let rHandY = shoulderY + 34 * s;
      let lHandX = lShoulderX - 24 * s;
      let lHandY = shoulderY + 34 * s;

      if (!isCameo) {
        const wrapped = applyFeelsHugArms(id, inEase, activeCx, rShoulderX, lShoulderX, shoulderY, hipY, s, rHandX, rHandY, lHandX, lHandY);
        rHandX = wrapped.rHandX;
        rHandY = wrapped.rHandY;
        lHandX = wrapped.lHandX;
        lHandY = wrapped.lHandY;
      }

      // Last 4 bars (Bars 28-31 = beats 112..128): middle person raises hand & waves thankfulness to the people
      let lookUpAmt = 0.15;
      if (!isCameo && id === 1 && hugBeats >= 112.0) {
        const waveBlend = stepEase(constrain((hugBeats - 112.0) / 1.4, 0, 1)) * stepEase(constrain((128.0 - hugBeats) / 1.2, 0, 1));
        const waveSwing = Math.sin(hugBeats * Math.PI) * 16 * s;
        const waveBob = Math.cos(hugBeats * Math.PI) * 5 * s;
        rHandX = lerp(rHandX, rShoulderX + 22 * s + waveSwing, waveBlend);
        rHandY = lerp(rHandY, headY - 50 * s + waveBob, waveBlend);
        lookUpAmt = 0.45 * waveBlend;
      }

      return {
        cx: activeCx,
        hipX, hipY, neckX, neckY, headX, headY,
        rShoulderX, lShoulderX, rShoulderY: shoulderY, lShoulderY: shoulderY,
        rHipX, lHipX,
        rFootX, rFootY: activeFloorY, lFootX, lFootY: activeFloorY,
        rHandX, rHandY, lHandX, lHandY,
        kneelAmt: 0,
        rKneeX: activeCx + 15 * s, rKneeY: activeFloorY - 5 * s,
        lKneeX: activeCx - 15 * s, lKneeY: activeFloorY - 5 * s,
        lookUpAmt,
        prayAmt: 0,
        highFiveAmt: 0,
        highFiveX: 0,
        highFiveY: 0,
        breathWave
      };
    }

    // Bars 0-3: Arms up praising, 4-5: High-Fives, 6-7: Group Hug, 8-11: Kneeling skyward, 12-15: Praying -> rise
    const cycleBeats = ((feelsBeats % 64.0) + 64.0) % 64.0;
    const feelsBar = Math.floor(cycleBeats / 4.0);
    const swayWave = Math.sin((cycleBeats + phaseShift) * HALF_PI * 0.5);
    const breathWave = 0.5 + 0.5 * Math.sin((cycleBeats + phaseShift) * HALF_PI);

    let targetXFrac = homeX;
    let roleOrder = 0;

    if (!isCameo) {
      if (cycleBeats >= 16 && cycleBeats < 20) {
        // Bar 4: Left & Center meet for high-five
        const in4 = stepEase(constrain((cycleBeats - 16) / 1.4, 0, 1));
        if (id === 0) targetXFrac = lerp(homeX, 0.37, in4);
        else if (id === 1) targetXFrac = lerp(homeX, 0.44, in4);
        else targetXFrac = lerp(homeX, 0.66, in4);
      } else if (cycleBeats >= 20 && cycleBeats < 24) {
        // Bar 5: Center slides right to high-five Right
        const in5 = stepEase(constrain((cycleBeats - 20) / 1.4, 0, 1));
        if (id === 0) targetXFrac = 0.37;
        else if (id === 1) targetXFrac = lerp(0.44, 0.56, in5);
        else targetXFrac = lerp(0.66, 0.63, in5);
      } else if (cycleBeats >= 24 && cycleBeats < 32) {
        // Bars 6-7: Huddle close for affectionate group hug & synchronized sway
        const in6 = stepEase(constrain((cycleBeats - 24) / 1.5, 0, 1));
        const hugSway = Math.sin((cycleBeats - 24) * HALF_PI * 0.5) * 0.016 * in6;
        if (id === 0) targetXFrac = lerp(0.37, 0.425, in6) + hugSway;
        else if (id === 1) targetXFrac = lerp(0.56, 0.50, in6) + hugSway;
        else targetXFrac = lerp(0.63, 0.575, in6) + hugSway;
        roleOrder = id === 1 ? -0.3 : 0.3;
      } else if (cycleBeats >= 32 && cycleBeats < 36) {
        // Bar 8: Release hug and float gracefully back to home spots
        const out8 = stepEase(constrain((cycleBeats - 32) / 2.4, 0, 1));
        const hugBase = id === 0 ? 0.425 : (id === 1 ? 0.50 : 0.575);
        targetXFrac = lerp(hugBase, homeX, out8);
      }
      d.xFrac = targetXFrac;
      d.swapRole = roleOrder;
    }

    const activeCx = width * d.xFrac;
    const s = baseScale * stageScale;

    // Kneeling envelope: smoothly drop onto knees across Bar 9, stay kneeling Bars 9-13, rise slowly in Bar 14
    let kneelAmt = 0;
    if (!isCameo) {
      if (cycleBeats >= 36 && cycleBeats < 56) {
        kneelAmt = stepEase(constrain((cycleBeats - 36) / 2.4, 0, 1));
      } else if (cycleBeats >= 56 && cycleBeats < 60) {
        kneelAmt = 1.0 - stepEase(constrain((cycleBeats - 56) / 2.8, 0, 1));
      }
    }

    // Prayer envelope: hands come smoothly together at heart/chin across Bars 12-14 while head sways
    let prayAmt = 0;
    if (cycleBeats >= 48 && cycleBeats < 58.5) {
      prayAmt = stepEase(constrain((cycleBeats - 48) / 1.3, 0, 1));
    } else if (cycleBeats >= 58.5 && cycleBeats < 61) {
      prayAmt = 1.0 - stepEase(constrain((cycleBeats - 58.5) / 1.8, 0, 1));
    }

    const hugBlend = (!isCameo && cycleBeats >= 24 && cycleBeats < 32)
      ? Math.sin(constrain((cycleBeats - 24) / 8.0, 0, 1) * Math.PI) > 0
        ? Math.min(1, stepEase(constrain((cycleBeats - 24) / 1.5, 0, 1)) * stepEase(constrain((32 - cycleBeats) / 1.0, 0, 1)))
        : 0
      : 0;

    // Body joints
    const bodySwayX = (hugBlend > 0.2 ? Math.sin((cycleBeats - 24) * HALF_PI * 0.5) * 8 : swayWave * 16) * s;
    const hipY = activeFloorY - lerp(110, 56, kneelAmt) * s + breathWave * 4 * s;
    const hipX = activeCx + bodySwayX * 0.45;
    const neckX = activeCx + bodySwayX * 0.85;
    const neckY = hipY - lerp(76, 70, kneelAmt) * s;

    const headSwayExtra = prayAmt > 0.2
      ? Math.sin((cycleBeats - 48 + phaseShift) * HALF_PI * 0.5) * 12 * s * prayAmt
      : (hugBlend * (id === 0 ? 11 : (id === 2 ? -11 : 0)) * s);
    const headX = neckX + bodySwayX * 0.25 + headSwayExtra;
    const lookUpAmt = constrain((1.0 - prayAmt) * (1.0 - hugBlend) * (kneelAmt > 0.2 ? 1.0 : 0.82), 0, 1);
    const headY = neckY - (36 - lookUpAmt * 2) * s;

    const rShoulderX = neckX + 25 * s;
    const lShoulderX = neckX - 25 * s;
    const shoulderY = neckY + 6 * s;
    const rHipX = hipX + 16 * s;
    const lHipX = hipX - 16 * s;

    const rFootX = activeCx + lerp(34, 30, kneelAmt) * s;
    const lFootX = activeCx - lerp(34, 30, kneelAmt) * s;
    const rFootY = activeFloorY - 2 * s * kneelAmt;
    const lFootY = activeFloorY - 2 * s * kneelAmt;

    // Default euphoric praise pose: BOTH arms up wide welcoming the Universe
    const waveSpread = Math.sin(cycleBeats * HALF_PI * 0.5 + id) * 7 * s;
    let rHandX = rShoulderX + (34 + breathWave * 10) * s + swayWave * 6 * s;
    let rHandY = headY - (52 + breathWave * 10) * s + waveSpread;
    let lHandX = lShoulderX - (34 + breathWave * 10) * s + swayWave * 6 * s;
    let lHandY = headY - (52 + breathWave * 10) * s - waveSpread;

    // Bar 4 & Bar 5 High-Fives (with golden starburst!)
    let highFiveAmt = 0;
    let highFiveX = 0;
    let highFiveY = 0;
    if (!isCameo && feelsBar === 4) {
      const clapPulse = Math.pow(constrain(1.0 - Math.abs(cycleBeats - 18.0) / 1.1, 0, 1), 1.4);
      if (id === 0) {
        rHandX = lerp(rHandX, width * 0.405, clapPulse);
        rHandY = lerp(rHandY, headY - 34 * s, clapPulse);
        highFiveAmt = Math.pow(constrain(1.0 - Math.abs(cycleBeats - 18.0) / 0.55, 0, 1), 1.6);
        highFiveX = width * 0.405;
        highFiveY = headY - 34 * s;
      } else if (id === 1) {
        lHandX = lerp(lHandX, width * 0.405, clapPulse);
        lHandY = lerp(lHandY, headY - 34 * s, clapPulse);
      }
    } else if (!isCameo && feelsBar === 5) {
      const clapPulse = Math.pow(constrain(1.0 - Math.abs(cycleBeats - 22.0) / 1.1, 0, 1), 1.4);
      if (id === 1) {
        rHandX = lerp(rHandX, width * 0.595, clapPulse);
        rHandY = lerp(rHandY, headY - 34 * s, clapPulse);
        highFiveAmt = Math.pow(constrain(1.0 - Math.abs(cycleBeats - 22.0) / 0.55, 0, 1), 1.6);
        highFiveX = width * 0.595;
        highFiveY = headY - 34 * s;
      } else if (id === 2) {
        lHandX = lerp(lHandX, width * 0.595, clapPulse);
        lHandY = lerp(lHandY, headY - 34 * s, clapPulse);
      }
    }

    // Bars 6-7 Group Hug arm wrapping
    if (hugBlend > 0.05) {
      const wrapped = applyFeelsHugArms(id, hugBlend, activeCx, rShoulderX, lShoulderX, shoulderY, hipY, s, rHandX, rHandY, lHandX, lHandY);
      rHandX = wrapped.rHandX;
      rHandY = wrapped.rHandY;
      lHandX = wrapped.lHandX;
      lHandY = wrapped.lHandY;
    }

    // Bars 12-14 Hands together praying cleanly in front of heart/chest
    if (prayAmt > 0.01) {
      const prayX = neckX + headSwayExtra * 0.35;
      const prayY = shoulderY + (6 + breathWave * 3) * s;
      // Sweep hands outward around the head/shoulders as they come down into prayer
      const arcFlare = Math.sin(prayAmt * Math.PI) * 24 * s;
      rHandX = lerp(rHandX, prayX + 3 * s, prayAmt) + arcFlare;
      rHandY = lerp(rHandY, prayY, prayAmt);
      lHandX = lerp(lHandX, prayX - 3 * s, prayAmt) - arcFlare;
      lHandY = lerp(lHandY, prayY, prayAmt);
    }

    return {
      cx: activeCx,
      hipX, hipY, neckX, neckY, headX, headY,
      rShoulderX, lShoulderX, rShoulderY: shoulderY, lShoulderY: shoulderY,
      rHipX, lHipX,
      rFootX, rFootY, lFootX, lFootY,
      rHandX, rHandY, lHandX, lHandY,
      kneelAmt,
      rKneeX: activeCx + 15 * s,
      rKneeY: activeFloorY - 5 * s,
      lKneeX: activeCx - 15 * s,
      lKneeY: activeFloorY - 5 * s,
      lookUpAmt,
      prayAmt,
      highFiveAmt,
      highFiveX,
      highFiveY,
      breathWave
    };
  }

  function drawStickDancer(d, move, totalBeats, beatPhase, beatInBar, floorY, stageScale, totalBars, scene, looseness, options) {
    const opts = options || {};
    const exitProg = constrain(typeof opts.exitProgress === 'number' ? opts.exitProgress : 0, 0, 1);
    const exitEase = exitProg > 0.001 ? stepEase(exitProg) : 0;
    let pushedExitCtx = false;
    if (exitEase > 0.001 && typeof drawingContext !== 'undefined' && drawingContext) {
      drawingContext.save();
      drawingContext.globalAlpha *= Math.max(0, 1.0 - exitEase * 0.92);
      pushedExitCtx = true;
    }
    try {
    const baseLoose = constrain(typeof looseness === 'number' ? looseness : 0, 0, 1);
    const isMj = move === 'MJ' && !opts.isCameo;
    const isFeels = move === 'FEELS';
    const isLead = d.id === 1;
    const loose = isMj
      ? (isLead ? Math.min(baseLoose, 0.08) : (d.id === 0 ? Math.max(baseLoose, 0.42) : Math.max(baseLoose, 0.72)))
      : baseLoose;

    const isChaos = typeof opts.chaosBar === 'number';
    const chaosBar = isChaos ? opts.chaosBar : 0;
    const chaosLevel = isChaos ? (opts.chaosLevel || 1) : 0;
    const isChaosFigure8 = isChaos && chaosLevel === 1 && chaosBar >= 12;

    let swapLiftY = 0;
    let swapScaleBoost = 1.0;

    if (!opts.isCameo && !isFeels) {
      const swapBeats = typeof opts.masterTotalBeats === 'number' ? opts.masterTotalBeats : totalBeats;
      if (isChaosFigure8 && typeof opts.chaosBeats === 'number') {
        // Figure-8 weave across all 3 stage spots throughout Bars 12-15
        const jumpBeat = constrain((opts.chaosBeats % 64.0) - 48.0, 0, 16);
        const startX = typeof d.chaosStartXFrac === 'number' ? d.chaosStartXFrac : d.homeXFrac;
        const figTheta = (d.id * (TWO_PI / 3)) + (jumpBeat / 16.0) * TWO_PI * 1.75;
        const figX = 0.50 + 0.27 * Math.sin(figTheta);
        const figZ = Math.sin(figTheta * 2.0);
        const inW = stepEase(constrain(jumpBeat / 1.4, 0, 1));
        const outW = stepEase(constrain((16.0 - jumpBeat) / 1.6, 0, 1));
        const figWeight = inW * outW;
        const linearX = lerp(startX, d.homeXFrac, stepEase(jumpBeat / 16.0));

        d.xFrac = lerp(linearX, figX, figWeight);
        d.swapRole = figZ * figWeight;
        swapLiftY = -figZ * 9 * stageScale * figWeight;
        swapScaleBoost = 1.0 + figZ * 0.08 * figWeight;
      } else if (move === 'SWAP' && totalBars < d.swapEndBar) {
        const beatsIntoSwap = Math.max(0, swapBeats - d.swapStartBar * 4.0);
        const swapSpanBeats = Math.max(1, d.swapBars * 4.0);
        const rawT = constrain(beatsIntoSwap / swapSpanBeats, 0, 1);
        const easedT = stepEase(rawT);
        d.xFrac = lerp(d.startXFrac, d.targetXFrac, easedT);

        const passArc = Math.sin(rawT * Math.PI);
        swapLiftY = passArc * (d.swapRole >= 0 ? 12 : 4) * stageScale;
        swapScaleBoost = 1.0 + passArc * (d.swapRole >= 0 ? 0.08 : -0.05);
      } else {
        d.swapRole = 0;
        d.xFrac = lerp(d.xFrac, d.homeXFrac, 0.04);
        if (Math.abs(d.xFrac - d.homeXFrac) < 0.001) {
          d.xFrac = d.homeXFrac;
        }
      }
    }

    // Progressive looseness: zero impact at 0.0, subtle organic drift/lean/lag up to 1.0
    const phaseDrift = loose * 0.16 * Math.sin(totalBeats * 0.35 + (d.driftSeed || 0));
    const b = totalBeats + phaseDrift;
    const isSalsaMain = Boolean(scene && scene.id === 'SALSA' && !opts.isCameo);
    const salsaFootprintMul = isSalsaMain ? 0.85 : 1.0;
    const s = d.scale * stageScale * swapScaleBoost * salsaFootprintMul;
    const renderXFrac = (isSalsaMain && !isFeels)
      ? (0.50 + (d.xFrac - 0.50) * 0.62)
      : d.xFrac;
    const exitDir = d.id === 0 ? -1 : 1;
    const exitShiftFrac = exitEase > 0.001 ? (exitDir * (d.id === 1 ? 0.68 : 0.44) * exitEase) : 0;
    const baseCx = width * (renderXFrac + exitShiftFrac);

    const grooveAmp = 1.0 + loose * 0.28;
    const hipDrop = grooveDrop(b) * grooveAmp;
    const chestDrop = grooveDrop(b - 0.12 - loose * 0.06) * grooveAmp;
    const headDrop = grooveDrop(b - 0.22 - loose * 0.10) * grooveAmp;

    const sway = Math.sin(b * Math.PI) * (1.0 + loose * 0.25);
    const chestSway = Math.sin((b - 0.12 - loose * 0.05) * Math.PI) * (1.0 + loose * 0.30);
    const headSway = Math.sin((b - 0.24 - loose * 0.10) * Math.PI) * (1.0 + loose * 0.35);

    const isSnare = (beatInBar === 1 || beatInBar === 3);
    const clapSnap = isSnare ? Math.pow(1.0 - beatPhase, 3.2) : 0.0;

    let travelX = 0;
    let airLiftY = 0;
    const jumpPeak = isChaos ? 28 : 14;
    const stanceSpread = (34 + hipDrop * 12) * s;

    if (move === '2-STEP') {
      const stepUnit = 36 * s;
      const e = stepEase(Math.min(1.0, beatPhase * 1.45));
      if (beatInBar === 0) travelX = lerp(0, stepUnit, e);
      else if (beatInBar === 1) travelX = lerp(stepUnit, stepUnit * 2, e);
      else if (beatInBar === 2) travelX = lerp(stepUnit * 2, stepUnit, e);
      else travelX = lerp(stepUnit, 0, e);
    } else if (move === 'JUMP') {
      // Peak RIGHT ON the downbeat (beatPhase = 0.0), crouch on offbeat, launch into next beat
      const crouchDepth = isChaos ? 10 : 6;
      if (beatPhase < 0.34) {
        airLiftY = Math.cos((beatPhase / 0.34) * HALF_PI) * jumpPeak * s;
      } else if (beatPhase < 0.76) {
        const crouchT = (beatPhase - 0.34) / 0.42;
        airLiftY = -Math.sin(crouchT * Math.PI) * crouchDepth * s;
      } else {
        const launchT = (beatPhase - 0.76) / 0.24;
        airLiftY = Math.sin(launchT * HALF_PI) * jumpPeak * s;
      }
    } else if (move === 'MOONWALK') {
      const barFrac = (b % 4.0) / 4.0;
      travelX = Math.sin(barFrac * TWO_PI) * -42 * s;
    }

    const leanOffset = loose * 10 * s * Math.sin(b * Math.PI * 0.5 + (d.driftSeed || 0));
    const cx = baseCx + travelX;
    const activeFloorY = floorY - swapLiftY;

    const isSalsaScene = scene && scene.id === 'SALSA';
    const isBeachScene = scene && scene.id === 'BEACH';
    const latin = (isSalsaScene && !isMj && move !== 'SWAP') ? computeLatinCubanMotion(b) : null;

    let hipX = latin
      ? cx + latin.hipShiftX * 26 * s + leanOffset * 0.3
      : cx + sway * 18 * s + leanOffset * 0.4;
    let hipY = activeFloorY - 110 * s + (latin ? latin.hipLiftY * 6 * s : hipDrop * 24 * s) - airLiftY;

    let neckX = latin
      ? cx - latin.hipShiftX * 4 * s + chestSway * 7 * s + leanOffset * 0.5
      : cx + chestSway * 24 * s + leanOffset * 0.85;
    let neckY = hipY - 76 * s + (latin ? grooveDrop(b) * 6 * s : chestDrop * 12 * s);

    let headX = latin
      ? cx + headSway * 8 * s + leanOffset * 0.6
      : cx + headSway * 28 * s + leanOffset;
    let headY = neckY - 36 * s + (latin ? grooveDrop(b) * 5 * s : headDrop * 10 * s);

    let rShoulderX = neckX + 26 * s;
    let lShoulderX = neckX - 26 * s;
    let rShoulderY = neckY + 6 * s;
    let lShoulderY = neckY + 6 * s;

    let rHipX = hipX + 18 * s;
    let lHipX = hipX - 18 * s;

    let rFootX = cx + stanceSpread;
    let rFootY = activeFloorY - Math.max(0, airLiftY);
    let lFootX = cx - stanceSpread;
    let lFootY = activeFloorY - Math.max(0, airLiftY);

    let rHandX = rShoulderX + 24 * s;
    let rHandY = rShoulderY + 46 * s;
    let lHandX = lShoulderX - 24 * s;
    let lHandY = lShoulderY + 46 * s;

    let kneeFlare = 14 * s;
    let rKneeDir = 1;
    let lKneeDir = -1;
    let spinScaleX = 1.0;
    let spinSin = 0.0;
    let spinAngle = 0.0;
    let profileFacing = 0;
    let showFace = true;
    let spinRing = false;
    let activeCx = cx;
    let activeBeatPhase = beatPhase;
    let activeBeatInBar = beatInBar;
    let feelsPose = null;
    let mjPose = null;
    let salsaLinePose = null;

    if (isFeels) {
      const feelsBeats = typeof opts.feelsBeats === 'number' ? opts.feelsBeats : totalBeats;
      feelsPose = computeFeelsPose(d, feelsBeats, activeFloorY, stageScale, d.scale * swapScaleBoost * salsaFootprintMul, loose, !!opts.isCameo, opts.feelsLevel || 1);
      activeCx = feelsPose.cx;
      hipX = feelsPose.hipX;
      hipY = feelsPose.hipY;
      neckX = feelsPose.neckX;
      neckY = feelsPose.neckY;
      headX = feelsPose.headX;
      headY = feelsPose.headY;
      rShoulderX = feelsPose.rShoulderX;
      lShoulderX = feelsPose.lShoulderX;
      rShoulderY = feelsPose.rShoulderY;
      lShoulderY = feelsPose.lShoulderY;
      rHipX = feelsPose.rHipX;
      lHipX = feelsPose.lHipX;
      rFootX = feelsPose.rFootX;
      rFootY = feelsPose.rFootY;
      lFootX = feelsPose.lFootX;
      lFootY = feelsPose.lFootY;
      rHandX = feelsPose.rHandX;
      rHandY = feelsPose.rHandY;
      lHandX = feelsPose.lHandX;
      lHandY = feelsPose.lHandY;
      kneeFlare = 8 * s * (1.0 - feelsPose.kneelAmt);
    } else if (isMj) {
      const mjBeats = typeof opts.mjBeats === 'number' ? opts.mjBeats : totalBeats;
      mjPose = computeMjPose(d, mjBeats, baseCx, activeFloorY, s, loose);
      activeCx = mjPose.cx;
      hipX = mjPose.hipX;
      hipY = mjPose.hipY;
      neckX = mjPose.neckX;
      neckY = mjPose.neckY;
      headX = mjPose.headX;
      headY = mjPose.headY;
      rShoulderX = mjPose.rShoulderX;
      lShoulderX = mjPose.lShoulderX;
      rShoulderY = mjPose.rShoulderY;
      lShoulderY = mjPose.lShoulderY;
      rHipX = mjPose.rHipX;
      lHipX = mjPose.lHipX;
      rFootX = mjPose.rFootX;
      rFootY = mjPose.rFootY;
      lFootX = mjPose.lFootX;
      lFootY = mjPose.lFootY;
      rHandX = mjPose.rHandX;
      rHandY = mjPose.rHandY;
      lHandX = mjPose.lHandX;
      lHandY = mjPose.lHandY;
      kneeFlare = mjPose.kneeFlare;
      rKneeDir = mjPose.rKneeDir;
      lKneeDir = mjPose.lKneeDir;
      spinScaleX = mjPose.spinScaleX;
      spinSin = mjPose.spinSin;
      spinAngle = mjPose.spinAngle;
      profileFacing = mjPose.profileFacing;
      showFace = mjPose.showFace;
      spinRing = mjPose.spinRing;
      activeBeatPhase = mjPose.beatPhase;
      activeBeatInBar = mjPose.beatInBar;
    } else if (move === 'SALSA-SHUFFLE') {
      let salsaBeats;
      if (opts.isSalsaLine && typeof opts.salsaBeats === 'number') {
        salsaBeats = opts.salsaBeats;
      } else {
        if (d.salsaOriginBeats === null || d.salsaOriginBeats === undefined) {
          d.salsaOriginBeats = Math.floor(totalBeats / 4.0) * 4.0;
        }
        salsaBeats = Math.max(0, totalBeats - d.salsaOriginBeats);
      }
      salsaLinePose = computeSalsaLinePose(d, salsaBeats, baseCx, activeFloorY, s);
      activeCx = salsaLinePose.cx;
      hipX = salsaLinePose.hipX;
      hipY = salsaLinePose.hipY;
      neckX = salsaLinePose.neckX;
      neckY = salsaLinePose.neckY;
      headX = salsaLinePose.headX;
      headY = salsaLinePose.headY;
      rShoulderX = salsaLinePose.rShoulderX;
      lShoulderX = salsaLinePose.lShoulderX;
      rShoulderY = salsaLinePose.rShoulderY;
      lShoulderY = salsaLinePose.lShoulderY;
      rHipX = salsaLinePose.rHipX;
      lHipX = salsaLinePose.lHipX;
      rFootX = salsaLinePose.rFootX;
      rFootY = salsaLinePose.rFootY;
      lFootX = salsaLinePose.lFootX;
      lFootY = salsaLinePose.lFootY;
      rHandX = salsaLinePose.rHandX;
      rHandY = salsaLinePose.rHandY;
      lHandX = salsaLinePose.lHandX;
      lHandY = salsaLinePose.lHandY;
      kneeFlare = salsaLinePose.profileFacing !== 0 ? 0 : 10 * s;
      if (salsaLinePose.profileFacing !== 0) {
        rKneeDir = -salsaLinePose.profileFacing;
        lKneeDir = -salsaLinePose.profileFacing;
      }
      spinScaleX = salsaLinePose.spinScaleX;
      spinSin = salsaLinePose.spinSin;
      spinAngle = salsaLinePose.spinAngle;
      profileFacing = salsaLinePose.profileFacing;
      showFace = salsaLinePose.showFace;
      activeBeatPhase = salsaLinePose.beatPhase;
      activeBeatInBar = salsaLinePose.beatInBar;
    } else if (move === 'R-CLAP') {
      const prep = !isSnare ? Math.sin(beatPhase * Math.PI) : 0;
      const clapX = cx + 38 * s;
      const clapY = rShoulderY - 8 * s;

      const rOpenX = rShoulderX + (45 + prep * 20) * s;
      const rOpenY = rShoulderY - (10 + prep * 16) * s;
      const lOpenX = lShoulderX - (35 + prep * 15) * s;
      const lOpenY = lShoulderY + 8 * s;

      rHandX = lerp(rOpenX, clapX, clapSnap);
      rHandY = lerp(rOpenY, clapY, clapSnap);
      lHandX = lerp(lOpenX, clapX, clapSnap);
      lHandY = lerp(lOpenY, clapY, clapSnap);

      rFootX = cx + stanceSpread + (10 + clapSnap * 14) * s;
      rFootY = activeFloorY - clapSnap * 12 * s;
    } else if (move === 'L-CLAP') {
      const prep = !isSnare ? Math.sin(beatPhase * Math.PI) : 0;
      const clapX = cx - 38 * s;
      const clapY = lShoulderY - 8 * s;

      const lOpenX = lShoulderX - (45 + prep * 20) * s;
      const lOpenY = lShoulderY - (10 + prep * 16) * s;
      const rOpenX = rShoulderX + (35 + prep * 15) * s;
      const rOpenY = rShoulderY + 8 * s;

      lHandX = lerp(lOpenX, clapX, clapSnap);
      lHandY = lerp(lOpenY, clapY, clapSnap);
      rHandX = lerp(rOpenX, clapX, clapSnap);
      rHandY = lerp(rOpenY, clapY, clapSnap);

      lFootX = cx - stanceSpread - (10 + clapSnap * 14) * s;
      lFootY = activeFloorY - clapSnap * 12 * s;
    } else if (move === 'HOUSE') {
      const hammerSlide = Math.sin(b * TWO_PI) * 26 * s;
      hipX = cx + hammerSlide;
      rHipX = hipX + 18 * s;
      lHipX = hipX - 18 * s;

      rFootX = cx + (46 + hipDrop * 8) * s;
      lFootX = cx - (46 + hipDrop * 8) * s;
      kneeFlare = 24 * s;

      rHandX = rShoulderX + (28 + sway * 16) * s;
      rHandY = rShoulderY + (34 - sway * 18 + chestDrop * 12) * s;
      lHandX = lShoulderX - (28 - sway * 16) * s;
      lHandY = lShoulderY + (34 + sway * 18 + chestDrop * 12) * s;
    } else if (isChaos && chaosLevel === 2 && !isFeels && !isMj) {
      // CHAOS 2 (WINDMILL OVERDRIVE): explosive double-time overhead windmill arms + wide jumps
      const jumpHop = Math.max(0, Math.sin(beatPhase * Math.PI)) * 22 * s;
      const windA = (b * TWO_PI) + (d.id || 0) * 0.55;
      const squat = Math.cos(b * TWO_PI) * 7 * s;
      hipY = activeFloorY - 105 * s + squat - jumpHop;
      neckY = hipY - 75 * s;
      headX = cx + Math.sin(b * TWO_PI) * 14 * s;
      headY = neckY - (34 - Math.abs(Math.sin(b * TWO_PI)) * 6) * s;
      rShoulderX = neckX + 26 * s;
      lShoulderX = neckX - 26 * s;
      rShoulderY = neckY + 6 * s;
      lShoulderY = neckY + 6 * s;
      rFootX = cx + (44 + Math.abs(Math.sin(b * Math.PI)) * 12) * s;
      lFootX = cx - (44 + Math.abs(Math.sin(b * Math.PI)) * 12) * s;
      rFootY = activeFloorY - jumpHop;
      lFootY = activeFloorY - jumpHop;
      kneeFlare = 24 * s;
      rHandX = rShoulderX + Math.cos(windA) * 52 * s;
      rHandY = rShoulderY - 18 * s + Math.sin(windA) * 54 * s;
      lHandX = lShoulderX - Math.cos(windA + Math.PI) * 52 * s;
      lHandY = lShoulderY - 18 * s + Math.sin(windA + Math.PI) * 54 * s;
    } else if (isChaos && chaosLevel >= 3 && !isFeels && !isMj) {
      // CHAOS 3 (CYBER-STOMP OVERDRIVE): alternating high-knee stomps, crossed double sky slams & fast shuffles
      const rightStomp = beatInBar % 2 === 0;
      const stompLift = Math.sin(Math.min(1.0, beatPhase * 1.4) * Math.PI) * 28 * s;
      const slamDrive = Math.pow(1.0 - beatPhase, 1.7);
      const powerShift = Math.sin(b * HALF_PI) * 24 * s;
      activeCx = cx + (opts.isCameo ? 0 : powerShift);
      hipX = activeCx + Math.sin(b * TWO_PI) * 12 * s;
      hipY = activeFloorY - 103 * s - slamDrive * 14 * s;
      neckX = activeCx;
      neckY = hipY - 74 * s;
      headX = neckX + Math.sin(b * TWO_PI) * 8 * s;
      headY = neckY - (34 - slamDrive * 5) * s;
      rShoulderX = neckX + 26 * s;
      lShoulderX = neckX - 26 * s;
      rShoulderY = neckY + 6 * s;
      lShoulderY = neckY + 6 * s;
      rHipX = hipX + 18 * s;
      lHipX = hipX - 18 * s;
      rFootX = activeCx + 42 * s;
      lFootX = activeCx - 42 * s;
      rFootY = activeFloorY - (rightStomp ? stompLift : 0);
      lFootY = activeFloorY - (!rightStomp ? stompLift : 0);
      kneeFlare = 26 * s;
      const crossSpread = rightStomp ? 12 : 34;
      rHandX = rShoulderX + crossSpread * s;
      rHandY = lerp(rShoulderY + 14 * s, headY - 56 * s, slamDrive);
      lHandX = lShoulderX - (rightStomp ? 34 : 12) * s;
      lHandY = lerp(lShoulderY + 14 * s, headY - 56 * s, slamDrive);
    } else if (move === 'FIST') {
      const rightLead = beatInBar % 2 === 0;
      const drive = Math.pow(1.0 - beatPhase, isChaos ? 1.85 : 2.1);
      const bothHands = isChaos && chaosBar >= 4;
      rFootX = cx + (40 + drive * (isChaos ? 12 : 8)) * s;
      lFootX = cx - (40 + drive * (isChaos ? 12 : 8)) * s;
      kneeFlare = (isChaos ? 22 : 18) * s;

      if (bothHands) {
        rHandX = rShoulderX + 16 * s;
        rHandY = lerp(rShoulderY - 10 * s, headY - 54 * s, drive);
        lHandX = lShoulderX - 16 * s;
        lHandY = lerp(lShoulderY - 10 * s, headY - 54 * s, drive);
      } else if (rightLead) {
        rHandX = rShoulderX + 14 * s;
        rHandY = lerp(rShoulderY - 12 * s, headY - (isChaos ? 52 : 46) * s, drive);
        lHandX = lShoulderX - 24 * s;
        lHandY = lShoulderY + (36 + drive * 14) * s;
      } else {
        lHandX = lShoulderX - 14 * s;
        lHandY = lerp(lShoulderY - 12 * s, headY - (isChaos ? 52 : 46) * s, drive);
        rHandX = rShoulderX + 24 * s;
        rHandY = rShoulderY + (36 + drive * 14) * s;
      }
    } else if (move === 'SHIMMY') {
      const shake = Math.sin(b * TWO_PI * 2.0);
      rShoulderY += shake * 11 * s;
      lShoulderY -= shake * 11 * s;
      rShoulderX += shake * 4 * s;
      lShoulderX += shake * 4 * s;

      rFootX = cx + 42 * s;
      lFootX = cx - 42 * s;
      kneeFlare = 20 * s;

      rHandX = rShoulderX + 34 * s;
      rHandY = rShoulderY + (22 + shake * 14) * s;
      lHandX = lShoulderX - 34 * s;
      lHandY = lShoulderY + (22 - shake * 14) * s;
    } else if (move === 'JUMP') {
      const hopFrac = constrain(Math.max(0, airLiftY) / (jumpPeak * s), 0, 1);
      if (isChaos) {
        // Precision fist pumps snapping right ON the downbeat jump peak
        const punchSnap = Math.pow(hopFrac, 0.72);
        const spreadX = isChaosFigure8 ? (22 + punchSnap * 14) : 16;
        rHandX = rShoulderX + spreadX * s;
        rHandY = lerp(rShoulderY + 2 * s, headY - 54 * s, punchSnap);
        lHandX = lShoulderX - spreadX * s;
        lHandY = lerp(lShoulderY + 2 * s, headY - 54 * s, punchSnap);
      } else {
        rHandX = rShoulderX + (26 + hopFrac * 8) * s;
        rHandY = lerp(rShoulderY + 24 * s, rShoulderY - 26 * s, hopFrac);
        lHandX = lShoulderX - (26 + hopFrac * 8) * s;
        lHandY = lerp(lShoulderY + 24 * s, rShoulderY - 26 * s, hopFrac);
      }

      rFootX = cx + 38 * s;
      lFootX = cx - 38 * s;
      kneeFlare = (isChaos ? 22 : 18) * s;

      if (isChaosFigure8 && !opts.isCameo && typeof opts.chaosBeats === 'number') {
        // Quarter-ish celebratory turn on each jump beat across Bars 12-15 (8 CW, 8 CCW)
        const jumpBeat = constrain((opts.chaosBeats % 64.0) - 48.0, 0, 16);
        const jbIdx = Math.min(15, Math.floor(jumpBeat));
        const jbPhase = jumpBeat - jbIdx;
        let turnFrac = 1.0;
        if (jbPhase < 0.34) {
          turnFrac = 0.5 + 0.5 * stepEase(jbPhase / 0.34);
        } else if (jbPhase >= 0.76) {
          turnFrac = 1.0 + 0.5 * stepEase((jbPhase - 0.76) / 0.24);
        }
        const rawUnits = jbIdx + turnFrac;
        const turnUnits = jbIdx < 8 ? rawUnits : (16.0 - rawUnits);
        const endFade = constrain(Math.min(jumpBeat, 16.0 - jumpBeat) / 1.0, 0, 1);
        const joySway = Math.sin(jumpBeat * Math.PI * 0.5 + (d.id || 0) * 1.1) * 0.22 * endFade;
        spinAngle = turnUnits * HALF_PI + joySway;
        spinScaleX = Math.cos(spinAngle);
        spinSin = Math.sin(spinAngle);
        showFace = spinScaleX >= -0.05;
      }
    } else if (move === '2-STEP') {
      const goingRight = beatInBar < 2;
      const stepLift = Math.sin(Math.min(1.0, beatPhase * 1.45) * Math.PI) * 16 * s;

      rFootX = cx + 40 * s;
      lFootX = cx - 40 * s;
      kneeFlare = 20 * s;

      if (goingRight) {
        rFootY = activeFloorY - stepLift * 0.45;
        lFootY = activeFloorY - stepLift;
      } else {
        lFootY = activeFloorY - stepLift * 0.45;
        rFootY = activeFloorY - stepLift;
      }

      const dirSign = goingRight ? 1 : -1;
      rHandX = rShoulderX + (24 + dirSign * 14 + sway * 10) * s;
      rHandY = rShoulderY + (34 - dirSign * 12 + chestDrop * 10) * s;
      lHandX = lShoulderX - (24 - dirSign * 14 - sway * 10) * s;
      lHandY = lShoulderY + (34 + dirSign * 12 + chestDrop * 10) * s;
    } else if (move === 'ARMS') {
      const posCoords = (idx) => {
        if (idx === 0) {
          return {
            rx: rShoulderX + 12 * s,
            ry: rShoulderY - 66 * s,
            lx: lShoulderX - 12 * s,
            ly: lShoulderY - 66 * s
          };
        } else if (idx === 1 || idx === 3) {
          return {
            rx: rShoulderX + 68 * s,
            ry: rShoulderY + 4 * s,
            lx: lShoulderX - 68 * s,
            ly: lShoulderY + 4 * s
          };
        }
        return {
          rx: rShoulderX + 18 * s,
          ry: rShoulderY + 62 * s,
          lx: lShoulderX - 18 * s,
          ly: lShoulderY + 62 * s
        };
      };

      const prevBeat = (beatInBar + 3) % 4;
      const snapT = stepEase(Math.min(1.0, beatPhase * 2.4));
      const pA = posCoords(prevBeat);
      const pB = posCoords(beatInBar);

      rHandX = lerp(pA.rx, pB.rx, snapT);
      rHandY = lerp(pA.ry, pB.ry, snapT);
      lHandX = lerp(pA.lx, pB.lx, snapT);
      lHandY = lerp(pA.ly, pB.ly, snapT);
    } else if (move === 'MOONWALK') {
      const rightFootUp = beatInBar % 2 === 0;
      const footPop = Math.sin(Math.min(1.0, beatPhase * 1.6) * Math.PI) * 14 * s;
      const slideShift = (0.5 - beatPhase) * 16 * s;

      rFootX = cx + 36 * s + (rightFootUp ? -slideShift : slideShift * 0.4);
      rFootY = activeFloorY - (rightFootUp ? footPop : 0);

      lFootX = cx - 36 * s + (!rightFootUp ? -slideShift : slideShift * 0.4);
      lFootY = activeFloorY - (!rightFootUp ? footPop : 0);

      kneeFlare = 16 * s;
      rHandX = rShoulderX + (26 + sway * 12) * s;
      rHandY = rShoulderY + (36 - sway * 10) * s;
      lHandX = lShoulderX - (26 - sway * 12) * s;
      lHandY = lShoulderY + (36 + sway * 10) * s;
    } else if (move === 'SWAP') {
      const dir = d.targetXFrac >= d.startXFrac ? 1 : -1;
      const stride = Math.sin(b * TWO_PI) * 18 * s;
      const stepLift = Math.abs(Math.cos(b * Math.PI)) * 14 * s;

      rFootX = cx + 36 * s + stride;
      rFootY = activeFloorY - (dir > 0 ? stepLift : stepLift * 0.5);
      lFootX = cx - 36 * s - stride;
      lFootY = activeFloorY - (dir < 0 ? stepLift : stepLift * 0.5);
      kneeFlare = 18 * s;

      rHandX = rShoulderX + (28 + dir * 16 + sway * 12) * s;
      rHandY = rShoulderY + (28 - sway * 14) * s;
      lHandX = lShoulderX - (28 - dir * 16 - sway * 12) * s;
      lHandY = lShoulderY + (28 + sway * 14) * s;
    }

    // Subtle arm/hand lag when looseness > 0, kept inside IK reach
    if (loose > 0 && !isMj && !isFeels) {
      const armLag = loose * 8 * s * Math.sin(b * TWO_PI + 0.8 + (d.driftSeed || 0));
      rHandY += armLag;
      lHandY -= armLag * 0.8;
    }

    const rKnee = solveIK2D(rHipX, hipY, rFootX, rFootY, 54 * s, 56 * s, rKneeDir);
    const lKnee = solveIK2D(lHipX, hipY, lFootX, lFootY, 54 * s, 56 * s, lKneeDir);
    if (salsaLinePose && profileFacing !== 0) {
      rKnee.x += profileFacing * (latin ? Math.abs(latin.rKneePop) * 4 * s : 0);
      lKnee.x += profileFacing * (latin ? Math.abs(latin.lKneePop) * 4 * s : 0);
    } else {
      rKnee.x += kneeFlare + (latin ? latin.rKneePop * 8 * s : 0);
      lKnee.x -= kneeFlare + (latin ? latin.lKneePop * 8 * s : 0);
    }
    if (feelsPose && feelsPose.kneelAmt > 0) {
      rKnee.x = lerp(rKnee.x, feelsPose.rKneeX, feelsPose.kneelAmt);
      rKnee.y = lerp(rKnee.y, feelsPose.rKneeY, feelsPose.kneelAmt);
      lKnee.x = lerp(lKnee.x, feelsPose.lKneeX, feelsPose.kneelAmt);
      lKnee.y = lerp(lKnee.y, feelsPose.lKneeY, feelsPose.kneelAmt);
    }
    if (mjPose) {
      if (mjPose.rStraight > 0) {
        rKnee.x = lerp(rKnee.x, lerp(rHipX, rFootX, 0.49), mjPose.rStraight);
        rKnee.y = lerp(rKnee.y, lerp(hipY, rFootY, 0.49), mjPose.rStraight);
      }
      if (mjPose.lStraight > 0) {
        lKnee.x = lerp(lKnee.x, lerp(lHipX, lFootX, 0.49), mjPose.lStraight);
        lKnee.y = lerp(lKnee.y, lerp(hipY, lFootY, 0.49), mjPose.lStraight);
      }
    }

    const rElbow = isFeels
      ? solveIK2D(rShoulderX, rShoulderY, rHandX, rHandY, 42 * s, 42 * s, 1)
      : ((isMj && profileFacing !== 0)
          ? solveIK2D(rShoulderX, rShoulderY, rHandX, rHandY, 42 * s, 42 * s, (mjPose && mjPose.showMoonwalkShoes) ? profileFacing : 1)
          : solveOutwardArmIK(rShoulderX, rShoulderY, rHandX, rHandY, isMj ? 42 * s : 36 * s, isMj ? 42 * s : 38 * s, 1, s));
    const lElbow = isFeels
      ? solveIK2D(lShoulderX, lShoulderY, lHandX, lHandY, 42 * s, 42 * s, -1)
      : ((isMj && profileFacing !== 0)
          ? solveIK2D(lShoulderX, lShoulderY, lHandX, lHandY, 42 * s, 42 * s, (mjPose && mjPose.showMoonwalkShoes) ? profileFacing : -1)
          : solveOutwardArmIK(lShoulderX, lShoulderY, lHandX, lHandY, isMj ? 42 * s : 36 * s, isMj ? 42 * s : 38 * s, -1, s));
    if (mjPose && mjPose.thrillerElbows) {
      const eb = typeof mjPose.thrillerElbows.blend === 'number' ? mjPose.thrillerElbows.blend : 1.0;
      rElbow.x = lerp(rElbow.x, mjPose.thrillerElbows.rx, eb);
      rElbow.y = lerp(rElbow.y, mjPose.thrillerElbows.ry, eb);
      lElbow.x = lerp(lElbow.x, mjPose.thrillerElbows.lx, eb);
      lElbow.y = lerp(lElbow.y, mjPose.thrillerElbows.ly, eb);
    } else if (salsaLinePose) {
      rElbow.x = salsaLinePose.rElbowX;
      rElbow.y = salsaLinePose.rElbowY;
      lElbow.x = salsaLinePose.lElbowX;
      lElbow.y = salsaLinePose.lElbowY;
    } else if (feelsPose && feelsPose.prayAmt > 0.01) {
      // Keep praying elbows comfortably down & outward below shoulders so forearms meet in front of chest
      const downR = { x: rShoulderX + 12 * s, y: rShoulderY + 28 * s };
      const downL = { x: lShoulderX - 12 * s, y: lShoulderY + 28 * s };
      rElbow.x = lerp(rElbow.x, downR.x, feelsPose.prayAmt);
      rElbow.y = lerp(rElbow.y, downR.y, feelsPose.prayAmt);
      lElbow.x = lerp(lElbow.x, downL.x, feelsPose.prayAmt);
      lElbow.y = lerp(lElbow.y, downL.y, feelsPose.prayAmt);
    }

    // 360-degree spin projection with subtle Z-depth so limbs sweep smoothly instead of flattening
    const px = (x, z = 0) => activeCx + (x - activeCx) * spinScaleX + z * spinSin;
    const dHipX = px(hipX, 0);
    const dNeckX = px(neckX, 0);
    const dHeadX = px(headX, 0);
    const dRShoulderX = px(rShoulderX, 4 * s);
    const dLShoulderX = px(lShoulderX, -4 * s);
    const dRHipX = px(rHipX, 3 * s);
    const dLHipX = px(lHipX, -3 * s);
    const dRKneeX = px(rKnee.x, salsaLinePose ? (salsaLinePose.rFootZ * 0.75 + (profileFacing !== 0 ? 7 * s : 0)) : 12 * s);
    const dLKneeX = px(lKnee.x, salsaLinePose ? (salsaLinePose.lFootZ * 0.75 + (profileFacing !== 0 ? 7 * s : 0)) : -10 * s);
    const dRFootX = px(rFootX, salsaLinePose ? salsaLinePose.rFootZ : 10 * s);
    const dLFootX = px(lFootX, salsaLinePose ? salsaLinePose.lFootZ : -10 * s);
    const dRElbowX = px(rElbow.x, salsaLinePose ? salsaLinePose.rElbowZ : 14 * s);
    const dLElbowX = px(lElbow.x, salsaLinePose ? salsaLinePose.lElbowZ : -12 * s);
    const dRHandX = px(rHandX, salsaLinePose ? salsaLinePose.rHandZ : 18 * s);
    const dLHandX = px(lHandX, salsaLinePose ? salsaLinePose.lHandZ : -14 * s);

    const isInkStyle = scene && scene.palette && scene.palette.dancerStyle === 'ink';
    const bodyCol = isInkStyle ? (scene.palette.ink || COL_INK) : (d.col || COL_CYAN);
    const armCol = isInkStyle ? (scene.palette.ink || COL_INK) : COL_WHITE;
    const faceFill = COL_GOLD;
    const faceFeature = COL_INK;

    if (spinRing) {
      noFill();
      stroke(bodyCol[0], bodyCol[1], bodyCol[2], 70);
      strokeWeight(1.6 * s);
      ellipse(activeCx, activeFloorY - 2 * s, 68 * s, 16 * s);
      stroke(bodyCol[0], bodyCol[1], bodyCol[2], 190);
      strokeWeight(2.4 * s);
      arc(activeCx, activeFloorY - 2 * s, 68 * s, 16 * s, spinAngle, spinAngle + Math.PI * 0.85);
    }

    const armsBehindBody = Boolean(salsaLinePose && salsaLinePose.armsBehind);
    const drawForearmsAndHands = () => {
      strokeCap(ROUND);
      stroke(armCol[0], armCol[1], armCol[2]);
      strokeWeight(4.5 * s);
      line(dRElbowX, rElbow.y, dRHandX, rHandY);
      line(dLElbowX, lElbow.y, dLHandX, lHandY);

      // Flashing hand circles (and bling white glove for rigid MJ lead)
      const kickPunch = Math.pow(1.0 - activeBeatPhase, 3.0);
      const handFlash = Math.max(clapSnap, (activeBeatInBar === 0 ? kickPunch : kickPunch * 0.45));
      const handR = (5.5 + handFlash * 3.5) * s;

      if (isInkStyle) {
        fill(handFlash > 0.35 ? COL_GOLD[0] : bodyCol[0],
             handFlash > 0.35 ? COL_GOLD[1] : bodyCol[1],
             handFlash > 0.35 ? COL_GOLD[2] : bodyCol[2]);
        stroke(bodyCol[0], bodyCol[1], bodyCol[2]);
        strokeWeight(2 * s);
      } else {
        const flashCol = (activeBeatInBar === 0 || clapSnap > 0.25) ? COL_GOLD : bodyCol;
        fill(flashCol[0], flashCol[1], flashCol[2], 170 + handFlash * 85);
        stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 180 + handFlash * 75);
        strokeWeight((1.6 + handFlash * 1.2) * s);
      }
      if (isMj && isLead) {
        circle(dLHandX, lHandY, handR * 2);
        drawBlingGlove(dRHandX, rHandY, handR, totalBeats, activeBeatPhase, s);
      } else {
        if (feelsPose && feelsPose.prayAmt > 0.3) {
          // Soft ethereal trance aura behind joined prayer hands
          noStroke();
          fill(198, 148, 255, 65 * feelsPose.prayAmt);
          circle((dRHandX + dLHandX) * 0.5, (rHandY + lHandY) * 0.5, (32 + feelsPose.breathWave * 10) * s);
          fill(255, 224, 130, 80 * feelsPose.prayAmt);
          circle((dRHandX + dLHandX) * 0.5, (rHandY + lHandY) * 0.5, 18 * s);
        }
        circle(dRHandX, rHandY, handR * 2);
        circle(dLHandX, lHandY, handR * 2);
      }
    };

    if (armsBehindBody) {
      stroke(armCol[0], armCol[1], armCol[2]);
      strokeWeight(4.5 * s);
      line(dRShoulderX, rShoulderY, dRElbowX, rElbow.y);
      line(dLShoulderX, lShoulderY, dLElbowX, lElbow.y);
      drawForearmsAndHands();
    }

    strokeCap(ROUND);
    stroke(bodyCol[0], bodyCol[1], bodyCol[2]);
    strokeWeight(5 * s);

    line(dHipX, hipY, dNeckX, neckY);
    line(dLShoulderX, lShoulderY, dRShoulderX, rShoulderY);

    if (isSalsaScene && !isMj && !opts.isCameo) {
      drawGuayaberaShirt(d, dHipX, hipY, dNeckX, neckY, dRShoulderX, rShoulderY, dLShoulderX, lShoulderY, s, showFace);
    }

    line(dRHipX, hipY, dRKneeX, rKnee.y);
    line(dRKneeX, rKnee.y, dRFootX, rFootY);
    line(dLHipX, hipY, dLKneeX, lKnee.y);
    line(dLKneeX, lKnee.y, dLFootX, lFootY);

    if (opts.showJnco && !isLead && !opts.isCameo) {
      drawTokyoRaverJeans(d, dHipX, dRHipX, dLHipX, hipY, dRKneeX, rKnee.y, dLKneeX, lKnee.y, dRFootX, rFootY, dLFootX, lFootY, totalBeats, spinScaleX, s);
    }

    if (isMj && isLead) {
      drawMjSocksAndLoafers(dRKneeX, rKnee.y, dRFootX, rFootY, dLKneeX, lKnee.y, dLFootX, lFootY, mjPose, profileFacing, spinScaleX, activeFloorY, s);
    } else if (mjPose && mjPose.showMoonwalkShoes) {
      // Crisp side-profile shoes: pitched up onto tiptoe when planted (heelUp), flat on floor when moving/sliding (heel down)
      stroke(bodyCol[0], bodyCol[1], bodyCol[2]);
      strokeWeight(4.5 * s);
      const shoeDir = profileFacing || 1;
      const drawMwShoe = (fx, fy, heelUp) => {
        if (heelUp > 0.1) {
          line(fx - 1.5 * shoeDir * s, fy, fx + 10.5 * shoeDir * s, activeFloorY);
        } else {
          line(fx - 3.0 * shoeDir * s, activeFloorY, fx + 12.5 * shoeDir * s, activeFloorY);
        }
      };
      drawMwShoe(dRFootX, rFootY, mjPose.rHeelUp);
      drawMwShoe(dLFootX, lFootY, mjPose.lHeelUp);
    }

    const handsInFront = Boolean(mjPose && mjPose.handsInFrontOfHead);
    if (!armsBehindBody) {
      stroke(armCol[0], armCol[1], armCol[2]);
      strokeWeight(4.5 * s);
      line(dRShoulderX, rShoulderY, dRElbowX, rElbow.y);
      line(dLShoulderX, lShoulderY, dLElbowX, lElbow.y);
      if (!handsInFront) {
        drawForearmsAndHands();
      }
    }

    if (feelsPose && feelsPose.highFiveAmt > 0.08) {
      // Uplifting high-five golden starburst between dancers on Bars 4-5
      const hx = feelsPose.highFiveX;
      const hy = feelsPose.highFiveY;
      const rad = (12 + feelsPose.highFiveAmt * 16) * s;
      noStroke();
      fill(255, 232, 118, 120 * feelsPose.highFiveAmt);
      circle(hx, hy, rad * 1.4);
      stroke(255, 248, 210, 220 * feelsPose.highFiveAmt);
      strokeWeight(2.2 * s);
      for (let ray = 0; ray < 8; ray++) {
        const ang = (ray / 8) * TWO_PI + 0.2;
        line(hx + Math.cos(ang) * rad * 0.35, hy + Math.sin(ang) * rad * 0.35, hx + Math.cos(ang) * rad, hy + Math.sin(ang) * rad);
      }
    }

    // Smiling head (supports side-profile moonwalk/lean, trance bliss/sky gaze, & 360-spin back-of-head)
    const headR = 22 * s;
    fill(faceFill[0], faceFill[1], faceFill[2]);
    stroke(bodyCol[0], bodyCol[1], bodyCol[2]);
    strokeWeight(3 * s);
    circle(dHeadX, headY, headR * 2);

    if (showFace) {
      const faceShiftX = profileFacing !== 0 ? profileFacing * 7 * s : spinSin * 13 * s;
      const faceLiftY = feelsPose ? -feelsPose.lookUpAmt * 4.5 * s : 0;
      const eyeSpread = (profileFacing !== 0 ? 4.2 : 7.5) * s * Math.max(0.25, Math.abs(spinScaleX));
      if (opts.isCameo || (isBeachScene && !(feelsPose && feelsPose.prayAmt > 0.35))) {
        // Cool Wayfarer beach sunglasses for the Beach crew (or VIP cameo shades)
        const lensW = (isBeachScene ? 12.2 : 11.0) * s * Math.max(0.32, Math.abs(spinScaleX));
        const lensH = (isBeachScene ? 6.8 : 6.0) * s;
        fill(14, 18, 26);
        stroke(isBeachScene && !opts.isCameo ? (d.id === 1 ? 255 : 22) : faceFeature[0],
               isBeachScene && !opts.isCameo ? (d.id === 1 ? 200 : 28) : faceFeature[1],
               isBeachScene && !opts.isCameo ? (d.id === 1 ? 44 : 38) : faceFeature[2]);
        strokeWeight(1.4 * s);
        rectMode(CENTER);
        rect(dHeadX + faceShiftX - eyeSpread, headY - 4 * s + faceLiftY, lensW, lensH, 2 * s);
        rect(dHeadX + faceShiftX + eyeSpread, headY - 4 * s + faceLiftY, lensW, lensH, 2 * s);
        stroke(faceFeature[0], faceFeature[1], faceFeature[2]);
        strokeWeight(2 * s);
        line(dHeadX + faceShiftX - 2 * s, headY - 4.5 * s + faceLiftY, dHeadX + faceShiftX + 2 * s, headY - 4.5 * s + faceLiftY);
        if (isBeachScene) {
          // Crisp sunny coastal lens reflection glint
          stroke(245, 250, 255, 200);
          strokeWeight(1.1 * s);
          line(dHeadX + faceShiftX - eyeSpread - lensW * 0.25, headY - 5.5 * s + faceLiftY, dHeadX + faceShiftX - eyeSpread + lensW * 0.15, headY - 2.5 * s + faceLiftY);
          line(dHeadX + faceShiftX + eyeSpread - lensW * 0.25, headY - 5.5 * s + faceLiftY, dHeadX + faceShiftX + eyeSpread + lensW * 0.15, headY - 2.5 * s + faceLiftY);
        }
      } else if (feelsPose && feelsPose.prayAmt > 0.35) {
        // Serene closed-bliss curved trance eyes while praying & swaying
        noFill();
        stroke(faceFeature[0], faceFeature[1], faceFeature[2]);
        strokeWeight(2.4 * s);
        arc(dHeadX + faceShiftX - eyeSpread, headY - 3 * s, 7 * s, 5 * s, 0.1 * Math.PI, 0.9 * Math.PI);
        arc(dHeadX + faceShiftX + eyeSpread, headY - 3 * s, 7 * s, 5 * s, 0.1 * Math.PI, 0.9 * Math.PI);
      } else {
        fill(faceFeature[0], faceFeature[1], faceFeature[2]);
        noStroke();
        if (profileFacing !== 0) {
          circle(dHeadX + faceShiftX + 2 * s * profileFacing, headY - 4 * s + faceLiftY, 5.8 * s);
        } else {
          circle(dHeadX + faceShiftX - eyeSpread, headY - 4 * s + faceLiftY, 6.0 * s);
          circle(dHeadX + faceShiftX + eyeSpread, headY - 4 * s + faceLiftY, 6.0 * s);
        }
      }

      noFill();
      stroke(faceFeature[0], faceFeature[1], faceFeature[2]);
      strokeWeight(3.8 * s);
      strokeCap(ROUND);
      if (profileFacing === 1) {
        arc(dHeadX + faceShiftX * 0.7, headY + 1 * s + faceLiftY * 0.7, 14 * s, 14 * s, 0.15 * Math.PI, 0.72 * Math.PI);
      } else if (profileFacing === -1) {
        arc(dHeadX + faceShiftX * 0.7, headY + 1 * s + faceLiftY * 0.7, 14 * s, 14 * s, 0.28 * Math.PI, 0.85 * Math.PI);
      } else {
        arc(dHeadX + faceShiftX, headY + 1 * s + faceLiftY * 0.7, 22 * s * Math.max(0.28, Math.abs(spinScaleX)), 18 * s, 0.12 * Math.PI, 0.88 * Math.PI);
      }
    }

    if (isMj) {
      drawMjFedora(dHeadX, headY, headR, s, isLead, profileFacing, spinScaleX, spinSin);
    } else if (isSalsaScene && !opts.isCameo) {
      drawCubanHat(dHeadX, headY, headR, s, d.id);
    } else if (scene && scene.id === 'VIKING') {
      drawVikingHelmet(dHeadX, headY, headR, s);
    } else if (scene && scene.id === 'TOKYO') {
      drawCyberVisor(dHeadX, headY, headR, s);
    }
    if (handsInFront) {
      drawForearmsAndHands();
    }
    } finally {
      if (pushedExitCtx) drawingContext.restore();
    }
  }

  function drawCyberVisor(headX, headY, headR, s) {
    push();
    translate(headX, headY - headR * 0.18);
    fill(0, 240, 255, 115);
    stroke(255, 55, 165, 225);
    strokeWeight(2.0 * s);
    rectMode(CENTER);
    rect(0, 0, headR * 1.72, headR * 0.48, 4 * s);
    stroke(245, 248, 255, 190);
    strokeWeight(1.4 * s);
    line(-headR * 0.62, -headR * 0.08, -headR * 0.18, -headR * 0.08);
    pop();
  }

  function drawVikingHelmet(headX, headY, headR, s) {
    push();
    translate(headX, headY);

    // Curved horns emerging from both sides of the helmet crown
    fill(238, 232, 214);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.2 * s);
    strokeJoin(ROUND);
    for (const side of [-1, 1]) {
      beginShape();
      vertex(side * headR * 0.72, -headR * 0.46);
      bezierVertex(
        side * headR * 1.48, -headR * 0.62,
        side * headR * 1.52, -headR * 1.28,
        side * headR * 1.12, -headR * 1.48
      );
      bezierVertex(
        side * headR * 1.16, -headR * 1.05,
        side * headR * 1.06, -headR * 0.80,
        side * headR * 0.58, -headR * 0.72
      );
      endShape(CLOSE);
    }

    // Bronze/wood helmet dome
    fill(134, 92, 56);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.4 * s);
    arc(0, -headR * 0.34, headR * 1.88, headR * 1.56, Math.PI, 0, CHORD);

    // Trim band & center ridge
    fill(215, 200, 175);
    rectMode(CENTER);
    rect(0, -headR * 0.34, headR * 1.92, 4.5 * s, 2 * s);
    rect(0, -headR * 0.76, 4.0 * s, headR * 0.82, 1.5 * s);
    pop();
  }

  function drawSalsaCameoFace(headX, headY, headR, skinCol, s, spinScaleX, spinSin, showFace) {
    fill(skinCol[0], skinCol[1], skinCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.4 * s);
    circle(headX, headY, headR * 2);

    if (!showFace) return;
    const shiftX = (spinSin || 0) * headR * 0.55;
    const eyeSpread = 6.2 * s * Math.max(0.28, Math.abs(spinScaleX));
    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    noStroke();
    circle(headX + shiftX - eyeSpread, headY - 3 * s, 4.6 * s);
    circle(headX + shiftX + eyeSpread, headY - 3 * s, 4.6 * s);

    noFill();
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(3.0 * s);
    strokeCap(ROUND);
    arc(headX + shiftX, headY + 1 * s, 16 * s * Math.max(0.3, Math.abs(spinScaleX)), 12 * s, 0.14 * Math.PI, 0.86 * Math.PI);
  }

  function computeMomSoloCrewStyling(crewMove, totalBeats, beatPhase, beatInBar, mRShX, mLShX, mShY, mHeadY, mCx, slotY, ms, latin) {
    // Let Mom jump onto the main crew's dance cycle while prowling the room
    const sway = Math.sin(totalBeats * Math.PI);
    const snap = Math.pow(1.0 - beatPhase, 2.5);
    let rHandX = mRShX + (26 + latin.hipShiftX * 12) * ms;
    let rHandY = mShY + (10 - sway * 16) * ms;
    let lHandX = mLShX - (26 - latin.hipShiftX * 12) * ms;
    let lHandY = mShY + (10 + sway * 16) * ms;
    let rFootX = mCx + 20 * ms;
    let lFootX = mCx - 20 * ms;
    let rFootY = slotY;
    let lFootY = slotY;
    let shoulderTiltY = 0;

    if (crewMove === 'SHIMMY') {
      const sh = Math.sin(totalBeats * TWO_PI * 2.0);
      shoulderTiltY = sh * 8 * ms;
      rHandX = mRShX + 28 * ms;
      rHandY = mShY + (14 + sh * 12) * ms;
      lHandX = mLShX - 28 * ms;
      lHandY = mShY + (14 - sh * 12) * ms;
    } else if (crewMove === 'FIST') {
      const rightLead = beatInBar % 2 === 0;
      if (rightLead) {
        rHandX = mRShX + 12 * ms;
        rHandY = lerp(mShY - 8 * ms, mHeadY - 38 * ms, snap);
        lHandX = mLShX - 20 * ms;
        lHandY = mShY + 26 * ms;
      } else {
        lHandX = mLShX - 12 * ms;
        lHandY = lerp(mShY - 8 * ms, mHeadY - 38 * ms, snap);
        rHandX = mRShX + 20 * ms;
        rHandY = mShY + 26 * ms;
      }
    } else if (crewMove === 'ARMS') {
      const armPos = beatInBar % 4;
      if (armPos === 0) {
        rHandX = mRShX + 12 * ms; rHandY = mShY - 48 * ms;
        lHandX = mLShX - 12 * ms; lHandY = mShY - 48 * ms;
      } else if (armPos === 1 || armPos === 3) {
        rHandX = mRShX + 52 * ms; rHandY = mShY + 2 * ms;
        lHandX = mLShX - 52 * ms; lHandY = mShY + 2 * ms;
      } else {
        rHandX = mRShX + 16 * ms; rHandY = mShY + 46 * ms;
        lHandX = mLShX - 16 * ms; lHandY = mShY + 46 * ms;
      }
    } else if (crewMove === 'R-CLAP' || crewMove === 'L-CLAP') {
      const isSnare = (beatInBar === 1 || beatInBar === 3);
      const clapT = isSnare ? Math.pow(1.0 - beatPhase, 3.0) : 0;
      const side = crewMove === 'R-CLAP' ? 1 : -1;
      const cxClap = mCx + side * 28 * ms;
      rHandX = lerp(mRShX + 32 * ms, cxClap, clapT);
      lHandX = lerp(mLShX - 32 * ms, cxClap, clapT);
      rHandY = lerp(mShY + 4 * ms, mShY - 8 * ms, clapT);
      lHandY = lerp(mShY + 4 * ms, mShY - 8 * ms, clapT);
    } else if (crewMove === 'JUMP') {
      const hop = beatPhase < 0.65 ? Math.sin((beatPhase / 0.65) * Math.PI) : 0;
      rFootY = slotY - hop * 12 * ms;
      lFootY = slotY - hop * 12 * ms;
      rHandY = lerp(mShY + 18 * ms, mShY - 26 * ms, hop);
      lHandY = lerp(mShY + 18 * ms, mShY - 26 * ms, hop);
    } else if (crewMove === '2-STEP' || crewMove === 'MOONWALK') {
      const stepLift = Math.sin(Math.min(1.0, beatPhase * 1.5) * Math.PI) * 11 * ms;
      if (beatInBar % 2 === 0) rFootY = slotY - stepLift;
      else lFootY = slotY - stepLift;
      rHandX = mRShX + (22 + sway * 12) * ms;
      lHandX = mLShX - (22 - sway * 12) * ms;
    } else if (crewMove === 'MJ') {
      // Studio 54 meets MJ: crisp sky-point & attitude
      rHandX = mRShX + 22 * ms;
      rHandY = mHeadY - 42 * ms;
      lHandX = mLShX - 18 * ms;
      lHandY = mShY + 26 * ms;
    } else if (crewMove === 'FEELS') {
      // Uplifting trance sway: both arms raised toward the universe
      rHandX = mRShX + (26 + sway * 6) * ms;
      rHandY = mHeadY - 44 * ms;
      lHandX = mLShX - (26 - sway * 6) * ms;
      lHandY = mHeadY - 44 * ms;
    }

    return { rHandX, rHandY, lHandX, lHandY, rFootX, lFootX, rFootY, lFootY, shoulderTiltY };
  }

  function computeMomBobbyDuet(totalBeats, parentsSlot, bobbySlot, stageScale) {
    const barIn64 = Math.floor(totalBeats / 4.0) % 64;
    const cycle64Idx = Math.floor(totalBeats / 256.0);
    const beatInBar = Math.floor(totalBeats) % 4;
    const beatPhase = ((totalBeats % 1.0) + 1.0) % 1.0;
    const barFrac = (beatInBar + beatPhase) / 4.0;

    const bobbyHomeX = width * bobbySlot.xFrac;
    const hX = width * 0.55;
    const bobbyPartnerX = bobbyHomeX - 28 * stageScale;
    const momPartnerX = bobbyPartnerX - 48 * stageScale;
    const isMeetWindow = barIn64 >= 46 && barIn64 < 56; // soloBar 14..23 (10 bars)
    // "The Nines" full NY showstopper (cross-body, double spins, tandem whirl, deep sweep dip) every 3rd meetup
    const isTheNines = (cycle64Idx % 3 === 0);

    if (!isMeetWindow) {
      return {
        isActive: false,
        isPartneredWithBobby: false,
        isTheNines,
        momX: hX,
        bobbyX: bobbyHomeX,
        momSpinAngle: 0,
        bobbySpinAngle: 0,
        dipAmt: 0,
        bobbyLunge: 0,
        bobbyLeadOverhead: 0,
        shimmyAmt: 0,
        buttShakeAmt: 0,
        armsOutSpin: false,
        crossBodySwapped: false,
        partnerHold: 0
      };
    }

    const meetBar = barIn64 - 46; // 0..9
    let momX = momPartnerX;
    let bobbyX = bobbyPartnerX;
    let momSpinAngle = 0;
    let bobbySpinAngle = 0;
    let dipAmt = 0;
    let bobbyLunge = 0;
    let bobbyLeadOverhead = 0;
    let shimmyAmt = 0;
    let buttShakeAmt = 0;
    let armsOutSpin = false;
    let crossBodySwapped = false;
    let partnerHold = 1.0;

    if (meetBar < 2) {
      // Approach & NY catch-up clasp
      const t = stepEase(constrain((meetBar + barFrac) / 1.85, 0, 1));
      momX = lerp(hX, momPartnerX, t);
      bobbyX = lerp(bobbyHomeX, bobbyPartnerX, t);
      partnerHold = stepEase(constrain((t - 0.55) / 0.45, 0, 1));
    } else if (meetBar < 4) {
      if (isTheNines) {
        // Classic NY On2 Cross-Body Lead swap & return
        const xb = meetBar === 2 ? stepEase(barFrac) : 1.0 - stepEase(barFrac);
        momX = lerp(momPartnerX, bobbyPartnerX + 42 * stageScale, xb);
        bobbyX = lerp(bobbyPartnerX, momPartnerX - 4 * stageScale, xb);
        crossBodySwapped = xb > 0.5;
        if (meetBar === 3) {
          momSpinAngle = stepEase(barFrac) * TWO_PI;
        }
      } else {
        const glide = Math.sin((meetBar + barFrac) * Math.PI) * 14 * stageScale;
        momX = momPartnerX + glide;
        bobbyX = bobbyPartnerX + glide;
      }
    } else if (meetBar === 4) {
      // Bobby leads Mom in an underarm NY spin (double turn on The Nines!)
      const turns = isTheNines ? 2 : 1;
      const sp = constrain((beatInBar + beatPhase) / 3.4, 0, 1);
      momSpinAngle = (0.84 * sp + 0.16 * stepEase(sp)) * turns * TWO_PI;
      bobbyLeadOverhead = Math.sin(sp * Math.PI);
    } else if (meetBar === 5) {
      if (isTheNines) {
        // Tandem NY double spot-spin side-by-side!
        const sp = barFrac;
        momSpinAngle = (0.84 * sp + 0.16 * stepEase(sp)) * 2 * TWO_PI;
        bobbySpinAngle = -(0.84 * sp + 0.16 * stepEase(sp)) * 2 * TWO_PI;
        armsOutSpin = true;
        partnerHold = 0;
      } else {
        shimmyAmt = 0.85;
        buttShakeAmt = 0.65;
      }
    } else if (meetBar === 6) {
      // Synced NY shoulder shimmys & cheeky Cuban hip groove together
      shimmyAmt = isTheNines ? 1.25 : 0.75;
      buttShakeAmt = isTheNines ? 1.0 : 0.45;
    } else if (meetBar === 7) {
      // Finale NY Sweep Dip! (Huge showstopper dip on Beat 2.2-4 when isTheNines)
      const beatPos = beatInBar + beatPhase;
      if (beatPos < 1.1) {
        if (isTheNines) {
          const sp = beatPos / 1.1;
          momSpinAngle = sp * TWO_PI;
          bobbyLeadOverhead = Math.sin(sp * Math.PI) * 0.75;
        }
      } else {
        const dp = constrain((beatPos - 1.1) / 2.7, 0, 1);
        const shape = dp < 0.42
          ? stepEase(dp / 0.42)
          : (dp < 0.76 ? 1.0 : 1.0 - stepEase((dp - 0.76) / 0.24));
        const mag = isTheNines ? 1.32 : 0.68;
        dipAmt = shape * mag;
        bobbyLunge = shape * (isTheNines ? 1.0 : 0.5);
        momX = momPartnerX - dipAmt * 14 * stageScale;
        bobbyX = bobbyPartnerX - bobbyLunge * 8 * stageScale;
      }
    } else {
      // Parting spin & smooth glide back toward center floor
      const retT = stepEase(constrain(((meetBar - 8) + barFrac) / 1.85, 0, 1));
      momX = lerp(momPartnerX, hX, retT);
      bobbyX = lerp(bobbyPartnerX, bobbyHomeX, retT);
      partnerHold = 0;
      if (meetBar === 8) {
        armsOutSpin = true;
        momSpinAngle = barFrac * TWO_PI;
      }
    }

    return {
      isActive: true,
      isPartneredWithBobby: meetBar >= 1 && meetBar < 8,
      isTheNines,
      momX,
      bobbyX,
      momSpinAngle,
      bobbySpinAngle,
      dipAmt,
      bobbyLunge,
      bobbyLeadOverhead,
      shimmyAmt,
      buttShakeAmt,
      armsOutSpin,
      crossBodySwapped,
      partnerHold
    };
  }

  function solveCameoArmIK(shX, shY, handX, handY, len1, len2, side, s) {
    const dy = handY - shY;
    const elbowDown = solveIK2D(shX, shY, handX, handY, len1, len2, side);
    if (dy <= 26 * s) {
      return elbowDown;
    }
    const elbowOut = solveIK2D(shX, shY, handX, handY, len1, len2, -side);
    const blend = stepEase(constrain((dy - 26 * s) / (18 * s), 0, 1));
    return {
      x: lerp(elbowDown.x, elbowOut.x, blend),
      y: lerp(elbowDown.y, elbowOut.y, blend)
    };
  }

  function computeAlternateOpenCloseStep(beatInBar, beatPhase, centerHalf, stepOut, scale) {
    // Feet start parallel like "11" under the hips; Right opens/closes (Beats 1-2), then Left opens/closes (Beats 3-4)
    const moveT = stepEase(constrain(beatPhase / 0.52, 0, 1));
    const stepLift = Math.sin(constrain(beatPhase / 0.52, 0, 1) * Math.PI) * 6.5 * scale;
    let rOff = centerHalf;
    let lOff = -centerHalf;
    let rLift = 0;
    let lLift = 0;
    let hipShift = 0;

    if (beatInBar === 0) {
      rOff = lerp(centerHalf, stepOut, moveT);
      rLift = stepLift;
      hipShift = lerp(0, 6.0, moveT);
    } else if (beatInBar === 1) {
      rOff = lerp(stepOut, centerHalf, moveT);
      rLift = stepLift;
      hipShift = lerp(6.0, 0, moveT);
    } else if (beatInBar === 2) {
      lOff = lerp(-centerHalf, -stepOut, moveT);
      lLift = stepLift;
      hipShift = lerp(0, -6.0, moveT);
    } else {
      lOff = lerp(-stepOut, -centerHalf, moveT);
      lLift = stepLift;
      hipShift = lerp(-6.0, 0, moveT);
    }
    return { rOff, lOff, rLift, lLift, hipShift };
  }

  function computeDadSpanishPose(dadBaseX, slotY, ds, barIn64, beatInBar, beatPhase, barFrac, momHomeX, s, opts) {
    const {
      isPartnered, underarmSpin, shimmyAmt, buttShakeAmt, ballroomAmt, dipAmt, spinLeadLift, totalBeats, latin
    } = opts;
    const barIn32 = barIn64 % 32;
    const isSpanishGroove = barIn32 < 16; // 16 bars Spanish step, 16 bars other stuff
    const shakeWave = Math.sin(totalBeats * TWO_PI * 2.0);
    const shimmyWave = Math.sin(totalBeats * TWO_PI * 3.0);

    let rFootX, lFootX, rFootY, lFootY, dHipX, dHipY, dNeckX, dNeckY;
    let dRShY, dLShY, dRHandX, dRHandY, dLHandX, dLHandY;

    if (isSpanishGroove) {
      // Parallel "11" under-body stance: Beat 1 R opens, Beat 2 R closes, Beat 3 L opens, Beat 4 L closes
      const foot = computeAlternateOpenCloseStep(beatInBar, beatPhase, 12, 28, ds);
      const bounce = Math.abs(Math.sin(beatPhase * Math.PI)) * 3.5 * ds;
      dHipX = dadBaseX + (foot.hipShift + latin.hipShiftX * 5) * ds;
      dHipY = slotY - 93 * ds + bounce;
      dNeckX = dadBaseX + foot.hipShift * 0.25 * ds;
      dNeckY = dHipY - 72 * ds;
      rFootX = dadBaseX + foot.rOff * ds;
      lFootX = dadBaseX + foot.lOff * ds;
      rFootY = slotY - foot.rLift;
      lFootY = slotY - foot.lLift;

      const dShY = dNeckY + 6 * ds;
      const shRoll = foot.hipShift * 0.35 * ds;
      dRShY = dShY - shRoll;
      dLShY = dShY + shRoll;

      const rShX = dNeckX + 22 * ds;
      const lShX = dNeckX - 22 * ds;
      const handPulse = Math.sin(totalBeats * TWO_PI) * 3.0 * ds;
      dRHandX = isPartnered ? (rShX + 22 * ds) : (rShX + (15 + foot.hipShift * 0.25) * ds);
      dRHandY = dShY + (isPartnered ? 24 : 38 + handPulse / ds) * ds;
      dLHandX = lShX - (isPartnered ? 16 : 15 - foot.hipShift * 0.25) * ds;
      dLHandY = dShY + (38 - handPulse / ds) * ds;
    } else {
      // 16 bars "other stuff": ballroom underarm turns/shimmys/dip when partnered,
      // cheering Cuban groove & salsa claps while watching Mom solo — still clean un-crossed "11" stance!
      const waltzRise = Math.sin(barFrac * TWO_PI) * 4.5 * ds * ballroomAmt;
      const foot = computeAlternateOpenCloseStep(beatInBar, beatPhase, 12, 21, ds);
      const dShimmyOpp = shimmyAmt > 0 && isPartnered ? shimmyWave * 4.5 * ds * shimmyAmt : 0;

      dHipX = dadBaseX + (foot.hipShift * 0.7 + latin.hipShiftX * (8 + buttShakeAmt * 6)) * ds + (buttShakeAmt > 0 && isPartnered ? shakeWave * 6 * ds * buttShakeAmt : 0);
      dHipY = slotY - 94 * ds + latin.hipLiftY * 4 * ds - waltzRise * 0.6;
      dNeckX = dadBaseX + dipAmt * 8 * ds - latin.hipShiftX * 3 * ds;
      dNeckY = dHipY - 72 * ds;

      rFootX = dadBaseX + (foot.rOff + dipAmt * 8) * ds;
      lFootX = dadBaseX + foot.lOff * ds;
      rFootY = slotY - foot.rLift * 0.7;
      lFootY = slotY - foot.lLift * 0.7;

      const dShY = dNeckY + 6 * ds;
      dRShY = dShY + dShimmyOpp;
      dLShY = dShY - dShimmyOpp;

      const rShX = dNeckX + 22 * ds;
      const lShX = dNeckX - 22 * ds;
      const dadSoloSway = Math.sin(totalBeats * Math.PI) * 8 * ds;
      dRHandX = isPartnered
        ? (underarmSpin
            ? lerp(rShX + 20 * ds, (dadBaseX + momHomeX) * 0.5 + 10 * s, spinLeadLift)
            : (rShX + 22 * ds + dipAmt * 12 * ds))
        : (rShX + 16 * ds + dadSoloSway);
      dRHandY = isPartnered
        ? (underarmSpin
            ? lerp(dShY + 26 * ds, (dNeckY - 30 * ds) - 48 * ds, spinLeadLift)
            : (dShY + (28 - ballroomAmt * 6) * ds + dipAmt * 10 * ds))
        : (dShY + 28 * ds - Math.abs(dadSoloSway) * 0.6);
      dLHandX = lShX - (isPartnered ? (16 + ballroomAmt * 4) * ds : (15 * ds - dadSoloSway * 0.5));
      dLHandY = dShY + (isPartnered ? (38 - ballroomAmt * 8) * ds : 38 * ds);
    }

    return {
      isSpanishGroove,
      dHipX, dHipY, dNeckX, dNeckY,
      dHeadX: dNeckX, dHeadY: dNeckY - 30 * ds,
      dRShX: dNeckX + 22 * ds, dLShX: dNeckX - 22 * ds,
      dRShY, dLShY,
      dRFootX: rFootX, dLFootX: lFootX, dRFootY: rFootY, dLFootY: lFootY,
      dRHandX, dRHandY, dLHandX, dLHandY
    };
  }

  function computeParentsChoreography(totalBeats, barIn64, beatInBar, beatPhase, barFrac, momHomeX, s, duetState) {
    // 64-bar Salsa Ballroom cycle:
    // - Bars 0-31  (32 bars): Mom & Dad dance together, opening every 8-bar phrase (Bars 0-1, 8-9, 16-17, 24-25)
    //   with their sweet 8-beat reunion hold/spin-out/bring-in move; Bars 0-15 Dad Spanish Groove, Bars 16-31 spins/shimmys/dips
    // - Bars 32-63 (32 bars): Mom ventures across the room; Bars 46-55 dances with NY pro Bobby!
    const partneredSession = barIn64 < 32;
    const isReunionMove = partneredSession && (barIn64 % 8 < 2);
    let momTargetX = momHomeX;
    let dadGlideX = 0;
    let momSpinAngle = 0;
    let dadFaceSin = 0;
    let momFaceSin = 0;
    let dipAmt = 0;
    let hustlePoint = 0;
    let buttShakeAmt = 0;
    let shimmyAmt = 0;
    let ballroomAmt = 0;
    let armsOutSpin = false;
    let underarmSpin = false;

    if (isReunionMove) {
      // Sweet 8-beat Mom & Dad reunion (b8 = 0..8 across Bars 0-1):
      // Beats 1-2 (0..2): facing each other, hands held, arms stretched out wide
      // Beats 3-4 (2..4): face to face closer, holding hands, arms out wide
      // Beats 5-6 (4..6): Dad spins Mom out to outstretched hand
      // Beats 7-8 (6..8): Dad brings Mom in holding hands, face to face at chest level
      const b8 = (barIn64 % 8) * 4 + beatInBar + beatPhase;
      ballroomAmt = 0.75;
      if (b8 < 2.0) {
        const t12 = stepEase(constrain(b8 / 0.55, 0, 1));
        dadGlideX = lerp(0, -13 * s, t12);
        momTargetX = momHomeX + lerp(0, 13 * s, t12);
        dadFaceSin = lerp(0, 0.58, t12);
        momFaceSin = lerp(0, -0.58, t12);
      } else if (b8 < 4.0) {
        const t34 = stepEase(constrain((b8 - 2.0) / 0.65, 0, 1));
        dadGlideX = lerp(-13 * s, -4 * s, t34);
        momTargetX = momHomeX + lerp(13 * s, 4 * s, t34);
        dadFaceSin = 0.62;
        momFaceSin = -0.62;
      } else if (b8 < 6.0) {
        const sp = constrain((b8 - 4.0) / 1.85, 0, 1);
        underarmSpin = true;
        dadGlideX = lerp(-4 * s, 4 * s, stepEase(sp));
        momTargetX = momHomeX + lerp(4 * s, 18 * s, stepEase(sp));
        momSpinAngle = (0.85 * sp + 0.15 * stepEase(sp)) * TWO_PI;
        dadFaceSin = 0.56;
        momFaceSin = 0;
      } else {
        const t78 = stepEase(constrain((b8 - 6.0) / 0.85, 0, 1));
        dadGlideX = lerp(4 * s, 12 * s, t78);
        momTargetX = momHomeX + lerp(18 * s, -12 * s, t78);
        dadFaceSin = 0.64;
        momFaceSin = lerp(0, -0.64, t78);
      }
    } else if (partneredSession) {
      const dadInSpanishGroove = (barIn64 % 32) < 16;
      const p8 = barIn64 % 8;
      const p4 = barIn64 % 4;
      ballroomAmt = dadInSpanishGroove ? 0.55 : 0.85;
      // Dad anchors smoothly during his 16-bar Spanish footwork, glides subtly during his other 16 bars
      dadGlideX = dadInSpanishGroove ? 0 : Math.sin((barIn64 + barFrac) * Math.PI * 0.5) * 14 * s;
      momTargetX = momHomeX + dadGlideX;

      if (!dadInSpanishGroove) {
        if (p4 === 3 && p8 !== 7) {
          // Underarm partnered spin on bar 4 of phrase
          underarmSpin = true;
          const sp = constrain((beatInBar + beatPhase) / 3.2, 0, 1);
          momSpinAngle = (0.85 * sp + 0.15 * stepEase(sp)) * TWO_PI;
        } else if (p8 === 4 || p8 === 5) {
          // Playful partnered shoulder shimmys + hip/butt shakes together
          shimmyAmt = p8 === 4 ? 1.0 : 0.65;
          buttShakeAmt = p8 === 5 ? 1.0 : 0.65;
          ballroomAmt = 0.45;
        } else if (p8 === 6 || p8 === 7) {
          // Grand ballroom sweep & dip finale
          ballroomAmt = 1.0;
          if (p8 === 7 && beatInBar >= 2) {
            const dp = ((beatInBar - 2) + beatPhase) / 2.0;
            dipAmt = dp < 0.5 ? stepEase(dp / 0.5) : 1.0 - stepEase((dp - 0.5) / 0.5);
          }
        }
      } else if (p8 === 7) {
        // Light accent turn for Mom at the end of phrase while Dad grooves seamlessly underneath
        underarmSpin = true;
        const sp = constrain((beatInBar + beatPhase) / 3.2, 0, 1);
        momSpinAngle = (0.85 * sp + 0.15 * stepEase(sp)) * TWO_PI;
      }
    } else if (duetState && duetState.isActive) {
      // Bars 46-55 (soloBar 14..23): Mom meets Bobby on NY side for partner turns, shimmys & showstopper dips!
      momTargetX = duetState.momX;
      momSpinAngle = duetState.momSpinAngle;
      dipAmt = duetState.dipAmt;
      shimmyAmt = duetState.shimmyAmt;
      buttShakeAmt = duetState.buttShakeAmt;
      armsOutSpin = duetState.armsOutSpin;
      ballroomAmt = duetState.partnerHold > 0.35 ? 0.85 : 0.35;
    } else {
      const soloBar = barIn64 - 32; // 0..31 (32 bars solo across the floor)
      const qX = width * 0.36;
      const hX = width * 0.55;

      if (soloBar < 2) {
        ballroomAmt = 0.9;
        momTargetX = lerp(momHomeX, qX, stepEase((soloBar + barFrac) / 2.0));
      } else if (soloBar < 4) {
        momTargetX = qX + Math.sin((soloBar + barFrac) * Math.PI) * 14 * s;
        buttShakeAmt = 1.15;
      } else if (soloBar < 6) {
        momTargetX = qX;
        shimmyAmt = 1.15;
        buttShakeAmt = 0.45;
      } else if (soloBar < 8) {
        momTargetX = lerp(qX, width * 0.42, barFrac);
        if (soloBar === 6) {
          armsOutSpin = true;
          const sp = constrain((beatInBar + beatPhase) / 3.4, 0, 1);
          momSpinAngle = sp * TWO_PI;
        } else {
          hustlePoint = stepEase(constrain((beatInBar + beatPhase) / 1.4, 0, 1));
        }
      } else if (soloBar < 10) {
        ballroomAmt = 1.0;
        momTargetX = lerp(width * 0.42, hX, stepEase(((soloBar - 8) + barFrac) / 2.0));
      } else if (soloBar < 12) {
        // Double continuous arms-out spin at center floor
        momTargetX = hX + Math.sin(((soloBar - 10) + barFrac) * Math.PI) * 18 * s;
        armsOutSpin = true;
        momSpinAngle = (((soloBar - 10) + barFrac) * 2.0) * TWO_PI;
      } else if (soloBar < 14) {
        // Sassy butt shakes & rapid shoulder shimmy combo before gliding to Bobby
        momTargetX = hX;
        buttShakeAmt = 1.25;
        shimmyAmt = 1.05;
      } else if (soloBar < 26) {
        // soloBar 24-25: Gliding arms-out spin back from Bobby side toward 1/4 floor
        momTargetX = lerp(hX, qX, stepEase(((soloBar - 24) + barFrac) / 2.0));
        armsOutSpin = true;
        momSpinAngle = (((soloBar - 24) + barFrac) * 1.5) * TWO_PI;
      } else if (soloBar < 28) {
        // Final solo butt shake & shoulder shimmy party
        momTargetX = qX;
        buttShakeAmt = 1.2;
        shimmyAmt = 1.15;
      } else if (soloBar < 30) {
        // Hustle point & ballroom sashay back toward Dad
        ballroomAmt = 0.8;
        momTargetX = lerp(qX, momHomeX, stepEase(((soloBar - 28) + barFrac) / 2.0));
        if (soloBar === 28 && beatInBar >= 2) {
          hustlePoint = stepEase(constrain(((beatInBar - 2) + beatPhase) / 0.8, 0, 1));
        }
      } else {
        // Final return spin into Dad's arms & celebratory dip!
        momTargetX = momHomeX;
        if (soloBar === 30) {
          armsOutSpin = true;
          momSpinAngle = barFrac * TWO_PI;
        } else if (beatInBar >= 2) {
          const dp = ((beatInBar - 2) + beatPhase) / 2.0;
          dipAmt = dp < 0.5 ? stepEase(dp / 0.5) : 1.0 - stepEase((dp - 0.5) / 0.5);
        }
      }
    }

    const momSpinScaleX = Math.cos(momSpinAngle);
    const momSpinSin = Math.sin(momSpinAngle);
    const momShowFace = momSpinScaleX >= -0.1;

    return {
      partneredSession, isReunionMove, momTargetX, dadGlideX,
      momSpinAngle, momSpinScaleX, momSpinSin, momShowFace, dadFaceSin, momFaceSin,
      dipAmt, hustlePoint, buttShakeAmt, shimmyAmt, ballroomAmt,
      armsOutSpin, underarmSpin
    };
  }

  function drawParentsSalsaCameo(slot, totalBeats, floorY, stageScale, options) {
    const opts = options || {};
    const s = (slot.scale || 0.78) * stageScale;
    const baseCx = width * slot.xFrac;
    const floorDrop = typeof opts.floorDrop === 'number' ? opts.floorDrop : 0;
    const slotY = typeof slot.yFrac === 'number' ? height * slot.yFrac + floorDrop : floorY;
    const barIn64 = Math.floor(totalBeats / 4.0) % 64;
    const beatInBar = Math.floor(totalBeats) % 4;
    const beatPhase = ((totalBeats % 1.0) + 1.0) % 1.0;
    const barFrac = (beatInBar + beatPhase) / 4.0;
    const latin = computeLatinCubanMotion(totalBeats);
    const duetState = opts.duetState || null;

    // Dad stays anchored in his area on the left; 32 bars together, then 32 bars Mom ventures out!
    const ds = s * 0.90;
    const ms = s * 0.96;
    const baseDadX = baseCx - 24 * s;
    const momHomeX = baseCx + 28 * s;

    const choreo = computeParentsChoreography(totalBeats, barIn64, beatInBar, beatPhase, barFrac, momHomeX, s, duetState);
    const dadBaseX = baseDadX + choreo.dadGlideX;
    const {
      partneredSession, isReunionMove, momTargetX, momSpinScaleX, momSpinSin, momShowFace, dadFaceSin, momFaceSin,
      dipAmt, hustlePoint, buttShakeAmt, shimmyAmt, ballroomAmt, armsOutSpin, underarmSpin
    } = choreo;

    const prowlDist = Math.abs(momTargetX - momHomeX);
    const isPartnered = partneredSession && (isReunionMove || prowlDist < 28 * s);
    const isBobbyPartnered = Boolean(duetState && duetState.isPartneredWithBobby);
    const isProwlingSolo = !partneredSession && !isBobbyPartnered;

    // Animated double-time butt shake & rapid alternating shoulder shimmy waveforms
    const shakeWave = Math.sin(totalBeats * TWO_PI * 2.0);
    const shimmyWave = Math.sin(totalBeats * TWO_PI * 3.0);
    const waltzRise = Math.sin(barFrac * TWO_PI) * 5 * ms * ballroomAmt;

    // --- DAD (16 bars crisp Spanish footwork + 16 bars ballroom turns/shimmys/solo groove) ---
    const spinLeadLift = underarmSpin ? Math.sin(constrain((beatInBar + beatPhase) / 3.2, 0, 1) * Math.PI) : 0;
    const dad = computeDadSpanishPose(dadBaseX, slotY, ds, barIn64, beatInBar, beatPhase, barFrac, momHomeX, s, {
      isPartnered, underarmSpin, shimmyAmt, buttShakeAmt, ballroomAmt, dipAmt, spinLeadLift, totalBeats, latin
    });
    let {
      dHipX, dHipY, dNeckX, dNeckY, dHeadX, dHeadY,
      dRShX, dLShX, dRShY, dLShY,
      dRFootX, dLFootX, dRFootY, dLFootY,
      dRHandX, dRHandY, dLHandX, dLHandY
    } = dad;
    const dShY = dNeckY + 6 * ds;

    // Mom base coordinates computed before drawing so reunion hands join cleanly between them
    const dipLeanDir = isBobbyPartnered ? -1 : 1; // Lean away toward Bobby's arm when dancing with Bobby on right
    const buttPopX = shakeWave * 22 * ms * buttShakeAmt;
    const buttPopY = Math.abs(shakeWave) * 5 * ms * buttShakeAmt;
    const mCx = momTargetX + dipAmt * 14 * ms * dipLeanDir;
    const mHipX = mCx - latin.hipShiftX * (isReunionMove ? 10 : 22) * ms + buttPopX + dipAmt * 10 * ms * dipLeanDir;
    const mHipY = slotY - 102 * ms + latin.hipLiftY * 5 * ms + buttPopY - waltzRise + dipAmt * 18 * ms;
    const mNeckX = mCx + dipAmt * 26 * ms * dipLeanDir + latin.hipShiftX * 4 * ms - buttPopX * 0.18;
    const mNeckY = mHipY - 70 * ms + dipAmt * 11 * ms;
    const mHeadX = mNeckX + dipAmt * 12 * ms * dipLeanDir + ballroomAmt * Math.sin(barFrac * Math.PI) * 3 * ms;
    const mHeadY = mNeckY - 30 * ms;

    const mpx = (x, z = 0) => mCx + (x - mCx) * momSpinScaleX + z * momSpinSin;
    const mRShX = mNeckX + 18 * ms;
    const mLShX = mNeckX - 18 * ms;
    let mShY = mNeckY + 6 * ms;
    const shoulderOppY = shimmyWave * 8.5 * ms * shimmyAmt;

    const mStep = Math.sin((totalBeats * 0.5) * Math.PI) * 8 * ms * ballroomAmt;
    const heelPopR = Math.max(0, shakeWave) * 8 * ms * buttShakeAmt;
    const heelPopL = Math.max(0, -shakeWave) * 8 * ms * buttShakeAmt;
    let mRFootX = mCx + (14 + mStep + (dipLeanDir > 0 ? dipAmt * 22 : dipAmt * 8)) * ms;
    let mLFootX = mCx - (14 - mStep + (dipLeanDir < 0 ? dipAmt * 24 : 0)) * ms;
    let mRFootY = slotY - heelPopR - (dipLeanDir > 0 ? dipAmt * 10 * ms : 0);
    let mLFootY = slotY - heelPopL - (dipLeanDir < 0 ? dipAmt * 14 * ms : 0);

    let mLHandX = isPartnered ? (dRHandX + (underarmSpin ? 0 : 2 * s)) : (mLShX - 28 * ms);
    let mLHandY = isPartnered ? (dRHandY + (underarmSpin ? 0 : 2 * s)) : (mShY + 8 * ms);
    let mRHandX = mRShX + (28 + latin.hipShiftX * 10) * ms;
    let mRHandY = mShY + 8 * ms;

    const reunionClaspPoints = [];
    if (isReunionMove) {
      const b8 = (barIn64 % 8) * 4 + beatInBar + beatPhase;
      const midHandsX = (dNeckX + mNeckX) * 0.5;
      if (b8 < 2.0) {
        // Beats 1-2: Facing each other, hands held together, arms stretched straight out across the gap
        const swayY = Math.sin(beatPhase * Math.PI) * 3 * ms;
        const hy = (dShY + mShY) * 0.5 + 10 * ms - swayY;
        dRHandX = midHandsX;
        dRHandY = hy;
        dLHandX = midHandsX - 3 * ms;
        dLHandY = hy + 3 * ms;
        mLHandX = midHandsX;
        mLHandY = hy;
        mRHandX = midHandsX + 3 * ms;
        mRHandY = hy + 3 * ms;
        reunionClaspPoints.push({ x: midHandsX, y: hy });
      } else if (b8 < 4.0) {
        // Beats 3-4: Closer face-to-face, holding hands with arms lifted out wide
        const t34 = stepEase(constrain((b8 - 2.0) / 0.55, 0, 1));
        const sway = Math.sin((b8 - 2.0) * Math.PI) * 4 * ms;
        const holdX = lerp(midHandsX, midHandsX - 2 * ms, t34);
        const holdY = mShY - 6 * ms + sway * 0.4;
        dRHandX = holdX;
        dRHandY = holdY;
        mLHandX = holdX;
        mLHandY = holdY;
        // Outer hands open wide ("arms out")
        dLHandX = dLShX - lerp(12, 34, t34) * ds;
        dLHandY = dShY + lerp(20, -4, t34) * ds;
        mRHandX = mRShX + lerp(12, 36, t34) * ms;
        mRHandY = mShY + lerp(16, -6, t34) * ms;
        reunionClaspPoints.push({ x: holdX, y: holdY });
      } else if (b8 < 6.0) {
        // Beats 5-6: Dad spins Mom out smoothly to his outstretched hand
        const sp = constrain((b8 - 4.0) / 1.85, 0, 1);
        const arc = Math.sin(sp * Math.PI);
        const leadHandX = mCx;
        const leadHandY = lerp(mShY - 6 * ms, mHeadY - 26 * ms, arc * 0.9);
        dRHandX = leadHandX;
        dRHandY = leadHandY;
        dLHandX = dLShX - 16 * ds;
        dLHandY = dShY + 26 * ds;
        mLHandX = leadHandX;
        mLHandY = leadHandY;
        mRHandX = mRShX + (26 + sp * 12) * ms;
        mRHandY = mShY + 6 * ms;
        reunionClaspPoints.push({ x: leadHandX, y: leadHandY });
      } else {
        // Beats 7-8: Dad brings Mom back in holding hands, face-to-face with hands held warmly at chest level
        const t78 = stepEase(constrain((b8 - 6.0) / 0.85, 0, 1));
        const chestY = lerp(dShY, dHipY, 0.36);
        const cxJoin = (dNeckX + mNeckX) * 0.5;
        dRHandX = lerp(mCx, cxJoin, t78);
        dRHandY = lerp(mShY - 6 * ms, chestY, t78);
        mLHandX = dRHandX;
        mLHandY = dRHandY;
        dLHandX = lerp(dLShX - 16 * ds, cxJoin - 3 * ms, t78);
        dLHandY = lerp(dShY + 24 * ds, chestY + 3 * ms, t78);
        mRHandX = lerp(mRShX + 34 * ms, cxJoin + 3 * ms, t78);
        mRHandY = lerp(mShY + 6 * ms, chestY + 3 * ms, t78);
        if (t78 > 0.35) {
          reunionClaspPoints.push({ x: cxJoin, y: lerp(dRHandY, chestY, t78) });
        }
      }
    }

    const dRKnee = solveIK2D(dHipX + 12 * ds, dHipY, dRFootX, dRFootY, 48 * ds, 49 * ds, -1);
    const dLKnee = solveIK2D(dHipX - 12 * ds, dHipY, dLFootX, dLFootY, 48 * ds, 49 * ds, 1);
    const dRElbow = solveCameoArmIK(dRShX, dRShY, dRHandX, dRHandY, 30 * ds, 30 * ds, 1, ds);
    const dLElbow = solveCameoArmIK(dLShX, dLShY, dLHandX, dLHandY, 30 * ds, 30 * ds, -1, ds);

    // Dad fuller black slacks & dress shoes
    strokeCap(ROUND);
    stroke(26, 28, 36);
    strokeWeight(12.5 * ds);
    line(dHipX + 12 * ds, dHipY, dRKnee.x, dRKnee.y);
    line(dRKnee.x, dRKnee.y, dRFootX, dRFootY - 3 * ds);
    line(dHipX - 12 * ds, dHipY, dLKnee.x, dLKnee.y);
    line(dLKnee.x, dLKnee.y, dLFootX, dLFootY - 3 * ds);
    fill(18, 20, 26);
    noStroke();
    ellipse(dRFootX + 4 * ds, dRFootY - 2 * ds, 14 * ds, 6 * ds);
    ellipse(dLFootX - 4 * ds, dLFootY - 2 * ds, 14 * ds, 6 * ds);

    // Dad fuller crimson-red button-down shirt torso & sleeves
    fill(172, 28, 38);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * ds);
    beginShape();
    vertex(dLShX, dLShY - 2 * ds);
    vertex(dRShX, dRShY - 2 * ds);
    vertex(dHipX + 16 * ds, dHipY + 6 * ds);
    vertex(dHipX - 16 * ds, dHipY + 6 * ds);
    endShape(CLOSE);
    stroke(172, 28, 38);
    strokeWeight(8 * ds);
    line(dRShX, dRShY, dRElbow.x, dRElbow.y);
    line(dLShX, dLShY, dLElbow.x, dLElbow.y);
    stroke(220, 176, 140);
    strokeWeight(6 * ds);
    line(dRElbow.x, dRElbow.y, dRHandX, dRHandY);
    line(dLElbow.x, dLElbow.y, dLHandX, dLHandY);
    // Open V-collar
    fill(220, 176, 140);
    noStroke();
    triangle(dNeckX - 6 * ds, dShY - 2 * ds, dNeckX + 6 * ds, dShY - 2 * ds, dNeckX, dShY + 13 * ds);

    // Dad head + neat dark brown Spanish hair
    const dHeadR = 18.5 * ds;
    drawSalsaCameoFace(dHeadX, dHeadY, dHeadR, [220, 176, 140], ds, dadFaceSin !== 0 ? 0.92 : 1.0, dadFaceSin, true);
    fill(64, 42, 30);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * ds);
    arc(dHeadX, dHeadY - 4 * ds, dHeadR * 1.95, dHeadR * 1.5, Math.PI * 1.05, Math.PI * 1.95, CHORD);

    if (isProwlingSolo && opts.crewMove && buttShakeAmt === 0 && shimmyAmt === 0 && !armsOutSpin && ballroomAmt < 0.7) {
      const solo = computeMomSoloCrewStyling(
        opts.crewMove, totalBeats, beatPhase, beatInBar,
        mRShX, mLShX, mShY, mHeadY, mCx, slotY, ms, latin
      );
      mRHandX = solo.rHandX;
      mRHandY = solo.rHandY;
      mLHandX = solo.lHandX;
      mLHandY = solo.lHandY;
      mRFootX = solo.rFootX;
      mLFootX = solo.lFootX;
      mRFootY = solo.rFootY;
      mLFootY = solo.lFootY;
      mShY += solo.shoulderTiltY;
    }

    // Ballroom & Bobby-partnered arms frame (skipped during explicit Reunion hold so reunion arms stay exact)
    if (!isReunionMove) {
      if (isBobbyPartnered && duetState && duetState.bobbyLeadOverhead > 0.08) {
        // Underarm spin raised lead hand meeting Bobby's high left lead
        mRHandX = mCx + 12 * ms;
        mRHandY = lerp(mShY - 12 * ms, mHeadY - 40 * ms, duetState.bobbyLeadOverhead);
        mLHandX = mLShX - 30 * ms;
        mLHandY = mShY + 4 * ms;
      } else if (isBobbyPartnered && duetState && duetState.partnerHold > 0.3 && !armsOutSpin && !duetState.crossBodySwapped) {
        const handLinkX = (mRShX + duetState.bobbyX - 22 * ms) * 0.5;
        mRHandX = lerp(mRShX + 34 * ms, handLinkX, duetState.partnerHold);
        mRHandY = mShY - 8 * ms;
        mLHandX = mLShX - 30 * ms;
        mLHandY = mShY - 4 * ms;
      } else if (ballroomAmt > 0.35 && !isPartnered && !armsOutSpin) {
        mRHandX = mRShX + 44 * ms * ballroomAmt;
        mRHandY = mShY - (10 + Math.sin(barFrac * Math.PI) * 6) * ms;
        mLHandX = mLShX - 42 * ms * ballroomAmt;
        mLHandY = mShY - (14 - Math.sin(barFrac * Math.PI) * 6) * ms;
      } else if (isPartnered && !underarmSpin && ballroomAmt > 0.7) {
        mRHandX = mRShX + 38 * ms;
        mRHandY = mShY - 12 * ms;
      }

      // Shimmy fluttering elbows/hands + cheeky hands-near-hips during butt shakes
      if (shimmyAmt > 0 && !armsOutSpin) {
        mRHandX = mRShX + 30 * ms;
        mRHandY = mShY + (10 + shoulderOppY * 1.4) * ms;
        if (!isPartnered) {
          mLHandX = mLShX - 30 * ms;
          mLHandY = mShY + (10 - shoulderOppY * 1.4) * ms;
        }
      } else if (buttShakeAmt > 0.7 && !isPartnered && !armsOutSpin) {
        mRHandX = mRShX + (26 + shakeWave * 8) * ms;
        mRHandY = mHipY - 16 * ms;
        mLHandX = mLShX - (26 - shakeWave * 8) * ms;
        mLHandY = mHipY - 16 * ms;
      }

      // Wide outstretched arms during arms-out spins!
      if (armsOutSpin) {
        mRHandX = mRShX + 54 * ms;
        mRHandY = mShY - 10 * ms;
        mLHandX = mLShX - 54 * ms;
        mLHandY = mShY - 10 * ms;
      }

      if (hustlePoint > 0) {
        mRHandX = lerp(mRHandX, mRShX + 36 * ms, hustlePoint);
        mRHandY = lerp(mRHandY, mHeadY - 46 * ms, hustlePoint);
      } else if (dipAmt > 0) {
        if (isBobbyPartnered) {
          // Inner hand draped gracefully onto Bobby's shoulder; outer left arm flung dramatically out!
          mRHandX = mRShX + 34 * ms;
          mRHandY = mShY - 10 * ms;
          mLHandX = mLShX - (36 + dipAmt * 14) * ms;
          mLHandY = mShY - 4 * ms;
        } else {
          mRHandX = mRShX + 36 * ms;
          mRHandY = mShY - 14 * ms;
        }
      }
    }

    const mRShY = mShY + shoulderOppY;
    const mLShY = mShY - shoulderOppY;
    const mRKnee = solveIK2D(mHipX + 10 * ms, mHipY, mRFootX, mRFootY, 50 * ms, 51 * ms, -1);
    const mLKnee = solveIK2D(mHipX - 10 * ms, mHipY, mLFootX, mLFootY, 50 * ms, 51 * ms, 1);
    const mRElbow = solveCameoArmIK(mRShX, mRShY, mRHandX, mRHandY, 30 * ms, 30 * ms, 1, ms);
    const mLElbow = solveCameoArmIK(mLShX, mLShY, mLHandX, mLHandY, 30 * ms, 30 * ms, -1, ms);

    const dmHipX = mpx(mHipX, 0);
    const dmNeckX = mpx(mNeckX, 0);
    const dmHeadX = mpx(mHeadX, 0);
    const dmRShX = mpx(mRShX, 4 * ms);
    const dmLShX = mpx(mLShX, -4 * ms);
    const dmRKneeX = mpx(mRKnee.x, 10 * ms);
    const dmLKneeX = mpx(mLKnee.x, -10 * ms);
    const dmRFootX = mpx(mRFootX, 8 * ms);
    const dmLFootX = mpx(mLFootX, -8 * ms);
    const dmRElbowX = mpx(mRElbow.x, 12 * ms);
    const dmLElbowX = mpx(mLElbow.x, -10 * ms);
    const dmRHandX = mpx(mRHandX, 16 * ms);
    const dmLHandX = mpx(mLHandX, -12 * ms);

    // Mom's lush flowing dark Puerto Rican hair behind head/shoulders
    const hairFlare = Math.abs(momSpinSin) * 12 * ms + Math.abs(latin.hipShiftX) * 4 * ms + shimmyAmt * 4 * ms;
    fill(30, 20, 18);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * ms);
    beginShape();
    vertex(dmHeadX - 19 * ms - hairFlare * 0.4, mHeadY - 4 * ms);
    vertex(dmHeadX + 19 * ms + hairFlare * 0.4, mHeadY - 4 * ms);
    vertex(dmNeckX + 24 * ms + hairFlare, mRShY + 28 * ms);
    vertex(dmNeckX - 24 * ms - hairFlare, mLShY + 28 * ms);
    endShape(CLOSE);

    // Mom's legs & gold Latin heels
    strokeCap(ROUND);
    stroke(208, 158, 120);
    strokeWeight(7.5 * ms);
    line(dmHipX + 8 * ms, mHipY, dmRKneeX, mRKnee.y);
    line(dmRKneeX, mRKnee.y, dmRFootX, mRFootY - 4 * ms);
    line(dmHipX - 8 * ms, mHipY, dmLKneeX, mLKnee.y);
    line(dmLKneeX, mLKnee.y, dmLFootX, mLFootY - 4 * ms);
    fill(232, 190, 68);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * ms);
    ellipse(dmRFootX + 3 * ms, mRFootY - 2 * ms, 11 * ms, 5 * ms);
    ellipse(dmLFootX - 3 * ms, mLFootY - 2 * ms, 11 * ms, 5 * ms);

    // Mom's vibrant crimson-red ruffled salsa dress (flares outward on spins & whips on butt shakes!)
    const skirtFlare = (10 + Math.abs(momSpinSin) * 24 + (armsOutSpin ? 8 : 0) + Math.abs(latin.hipShiftX) * 6 + buttShakeAmt * 10 + dipAmt * 12) * ms;
    const buttSkirtWhip = shakeWave * 16 * ms * buttShakeAmt;
    fill(206, 26, 46);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * ms);
    // Fitted bodice (tilts with shoulder shimmy!)
    beginShape();
    vertex(dmLShX * 0.45 + dmNeckX * 0.55 - 12 * ms, mLShY + 4 * ms);
    vertex(dmRShX * 0.45 + dmNeckX * 0.55 + 12 * ms, mRShY + 4 * ms);
    vertex(dmHipX + 13 * ms, mHipY);
    vertex(dmHipX - 13 * ms, mHipY);
    endShape(CLOSE);
    // Layered ruffled salsa skirt
    beginShape();
    vertex(dmHipX - 13 * ms, mHipY);
    vertex(dmHipX + 13 * ms, mHipY);
    vertex(dmHipX + 22 * ms + skirtFlare + buttSkirtWhip, mHipY + 46 * ms);
    vertex(dmHipX + 6 * ms + buttSkirtWhip * 0.5, mHipY + 38 * ms);
    vertex(dmHipX - 12 * ms - skirtFlare + buttSkirtWhip, mHipY + 52 * ms);
    endShape(CLOSE);

    // Mom's arms & sparkling Studio 54 bracelets
    stroke(208, 158, 120);
    strokeWeight(5.8 * ms);
    line(dmRShX, mRShY, dmRElbowX, mRElbow.y);
    line(dmRElbowX, mRElbow.y, dmRHandX, mRHandY);
    line(dmLShX, mLShY, dmLElbowX, mLElbow.y);
    line(dmLElbowX, mLElbow.y, dmLHandX, mLHandY);

    // Studio 54 disco glint during spin, solo prowl, & Hustle point
    if (momSpinSin !== 0 || isProwlingSolo || hustlePoint > 0.2 || armsOutSpin) {
      const glint = 0.55 + 0.45 * Math.sin(totalBeats * TWO_PI * 3.0);
      stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 180 + glint * 75);
      strokeWeight(2.2 * ms);
      line(dmRHandX - 6 * ms, mRHandY, dmRHandX + 6 * ms, mRHandY);
      line(dmRHandX, mRHandY - 6 * ms, dmRHandX, mRHandY + 6 * ms);
      if (armsOutSpin) {
        line(dmLHandX - 6 * ms, mLHandY, dmLHandX + 6 * ms, mLHandY);
        line(dmLHandX, mLHandY - 6 * ms, dmLHandX, mLHandY + 6 * ms);
      }
    }

    // Held-hands clasp highlight & Mom head + top wavy hair & gold hoop earrings
    for (const clasp of reunionClaspPoints) {
      fill(220, 176, 140);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.5 * ms);
      circle(clasp.x, clasp.y, 7.5 * ms);
    }
    const mHeadR = 18.5 * ms;
    const momEffectiveFaceSin = momFaceSin !== 0 ? momFaceSin : momSpinSin;
    const momEffectiveScaleX = momFaceSin !== 0 ? 0.92 : momSpinScaleX;
    drawSalsaCameoFace(dmHeadX, mHeadY, mHeadR, [208, 158, 120], ms, momEffectiveScaleX, momEffectiveFaceSin, momShowFace);
    fill(30, 20, 18);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * ms);
    arc(dmHeadX, mHeadY - 4 * ms, mHeadR * 2.05, mHeadR * 1.65, Math.PI * 1.0, Math.PI * 2.0, CHORD);
    noFill();
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    strokeWeight(1.8 * ms);
    for (const earSide of [-1, 1]) {
      // Hide whichever hoop rotates behind Mom's head during spins or facing Dad
      const earZ = -earSide * momEffectiveFaceSin;
      if (earZ >= -0.08) {
        circle(dmHeadX + earSide * mHeadR * 0.92 * momEffectiveScaleX, mHeadY + 5 * ms, 6 * ms);
      }
    }
  }

  function drawBobbyCameo(slot, totalBeats, floorY, stageScale, options) {
    const opts = options || {};
    // Bigger and a smidge plumper build for Bobby — polished New York Salsa dancer & Mom's NY friend!
    const s = (slot.scale || 0.80) * stageScale * 1.12;
    const baseCx = width * slot.xFrac;
    const floorDrop = typeof opts.floorDrop === 'number' ? opts.floorDrop : 0;
    const slotY = typeof slot.yFrac === 'number' ? height * slot.yFrac + floorDrop : floorY;
    const barInCycle = Math.floor(totalBeats / 4.0) % 8;
    const beatInBar = Math.floor(totalBeats) % 4;
    const beatPhase = ((totalBeats % 1.0) + 1.0) % 1.0;
    const latin = computeLatinCubanMotion(totalBeats);
    const duet = opts.duetState || null;
    const withMom = Boolean(duet && duet.isActive);

    const shimmyWave = Math.sin(totalBeats * TWO_PI * 3.0);
    const bounce = Math.abs(Math.sin(beatPhase * Math.PI)) * 3.5 * s;

    let spinAngle = 0;
    let cx = baseCx;
    let hipShiftX = latin.hipShiftX * 14 * s;
    let shimmyOppY = 0;
    let lungeAmt = 0;
    let leadLift = 0;
    let crossStep = 0;

    if (withMom) {
      cx = duet.bobbyX;
      spinAngle = duet.bobbySpinAngle || 0;
      lungeAmt = duet.bobbyLunge || 0;
      leadLift = duet.bobbyLeadOverhead || 0;
      shimmyOppY = (duet.shimmyAmt || 0) * shimmyWave * 7.5 * s;
      hipShiftX = latin.hipShiftX * (14 + (duet.buttShakeAmt || 0) * 10) * s;
    } else {
      // Polished NY "On2" solo salsa shine & tight Cuban footwork (clean under-body stance!)
      const groove = Math.sin(totalBeats * HALF_PI);
      cx = baseCx + groove * 8 * s;
      if (barInCycle === 2 || barInCycle === 6) {
        // Sharp NY double spot-turn over Beats 1-3, crisp prep on Beat 4
        if (beatInBar < 3) {
          const sp = (beatInBar + beatPhase) / 3.0;
          spinAngle = (0.85 * sp + 0.15 * stepEase(sp)) * 2 * TWO_PI;
        }
      } else if (barInCycle === 4) {
        // NY shoulder shimmy & footwork shine
        shimmyOppY = shimmyWave * 6.5 * s;
      } else if (barInCycle === 5) {
        // Suzie-Q cross-step flair
        crossStep = groove * 10 * s;
      }
    }

    const spinScaleX = Math.cos(spinAngle);
    const spinSin = Math.sin(spinAngle);
    const showFace = spinScaleX >= -0.1;

    // Under-body "11" NY salsa stance: R leg opens/closes (Beats 1-2), then L leg opens/closes (Beats 3-4);
    // knees bent outward like main characters so legs never look crossed!
    const bobbyFoot = computeAlternateOpenCloseStep(beatInBar, beatPhase, 12, 26, s);
    const hipX = cx + (lungeAmt > 0.1 ? hipShiftX - lungeAmt * 10 * s : bobbyFoot.hipShift * s + latin.hipShiftX * 5 * s);
    const hipY = slotY - (95 - lungeAmt * 16) * s + bounce;
    const neckX = cx + (lungeAmt > 0.1 ? -hipShiftX * 0.2 - lungeAmt * 16 * s : bobbyFoot.hipShift * 0.25 * s);
    const neckY = hipY - 72 * s;
    const headX = neckX - lungeAmt * 6 * s;
    const headY = neckY - 32 * s;

    const rShX = neckX + 28 * s;
    const lShX = neckX - 28 * s;
    const rShY = neckY + 6 * s + shimmyOppY;
    const lShY = neckY + 6 * s - shimmyOppY;

    const rFootX = lungeAmt > 0.1
      ? cx + (14 + lungeAmt * 12) * s
      : cx + bobbyFoot.rOff * s;
    const lFootX = lungeAmt > 0.1
      ? cx - (14 + lungeAmt * 22) * s
      : cx + (bobbyFoot.lOff + crossStep * 0.35 / s) * s;
    const rFootY = slotY - (lungeAmt > 0.1 ? 0 : bobbyFoot.rLift);
    const lFootY = slotY - (lungeAmt > 0.1 ? 0 : bobbyFoot.lLift);

    // Crisp NY salsa arm styling with relaxed elbows well below shoulders
    let rHandX = rShX + (15 + Math.cos(totalBeats * Math.PI) * 5) * s;
    let rHandY = rShY + (36 - Math.sin(totalBeats * Math.PI) * 5) * s;
    let lHandX = lShX - (15 - Math.cos(totalBeats * Math.PI) * 5) * s;
    let lHandY = lShY + (36 + Math.sin(totalBeats * Math.PI) * 5) * s;

    if (withMom) {
      if (lungeAmt > 0.1) {
        // Catching Mom's waist/back in a sweeping NY dip while throwing right arm high in celebration!
        lHandX = lShX - (24 + lungeAmt * 12) * s;
        lHandY = lerp(lShY + 32 * s, hipY - 6 * s, lungeAmt);
        rHandX = rShX + (20 + lungeAmt * 14) * s;
        rHandY = lerp(rShY + 26 * s, headY - (duet.isTheNines ? 52 : 34) * s, lungeAmt);
      } else if (leadLift > 0.08) {
        // Raising left lead arm high overhead while spinning Mom cleanly underneath
        lHandX = lerp(lShX - 18 * s, lShX - 34 * s, leadLift);
        lHandY = lerp(lShY + 28 * s, headY - 46 * s, leadLift);
        rHandX = rShX + 16 * s;
        rHandY = rShY + 34 * s;
      } else if (duet.armsOutSpin) {
        rHandX = rShX + 30 * s;
        rHandY = rShY + 8 * s;
        lHandX = lShX - 30 * s;
        lHandY = lShY + 8 * s;
      } else if (duet.isPartneredWithBobby && duet.partnerHold > 0.3 && !duet.crossBodySwapped) {
        lHandX = lShX - 20 * s;
        lHandY = lShY + 24 * s;
        rHandX = rShX + 16 * s;
        rHandY = rShY + 34 * s;
      }
    } else if (spinAngle !== 0) {
      // Clean NY spot-turn arm frame tucked neatly in front of ribcage
      rHandX = rShX + 8 * s;
      rHandY = rShY + 28 * s;
      lHandX = lShX - 8 * s;
      lHandY = lShY + 28 * s;
    }

    const rKnee = solveIK2D(hipX + 12 * s, hipY, rFootX, rFootY, 49 * s, 50 * s, -1);
    const lKnee = solveIK2D(hipX - 12 * s, hipY, lFootX, lFootY, 49 * s, 50 * s, 1);
    const rElbow = solveCameoArmIK(rShX, rShY, rHandX, rHandY, 31 * s, 31 * s, 1, s);
    const lElbow = solveCameoArmIK(lShX, lShY, lHandX, lHandY, 31 * s, 31 * s, -1, s);

    const bpx = (x, z = 0) => cx + (x - cx) * spinScaleX + z * spinSin;
    const dbHipX = bpx(hipX, 0);
    const dbNeckX = bpx(neckX, 0);
    const dbHeadX = bpx(headX, 0);
    const dbRShX = bpx(rShX, 5 * s);
    const dbLShX = bpx(lShX, -5 * s);
    const dbRKneeX = bpx(rKnee.x, 12 * s);
    const dbLKneeX = bpx(lKnee.x, -10 * s);
    const dbRFootX = bpx(rFootX, 10 * s);
    const dbLFootX = bpx(lFootX, -10 * s);
    const dbRElbowX = bpx(rElbow.x, 14 * s);
    const dbLElbowX = bpx(lElbow.x, -12 * s);
    const dbRHandX = bpx(rHandX, 18 * s);
    const dbLHandX = bpx(lHandX, -14 * s);

    // Bobby fuller/plumper dark dance trousers & shoes
    strokeCap(ROUND);
    stroke(28, 32, 46);
    strokeWeight(14.5 * s);
    line(dbHipX + 12 * s, hipY, dbRKneeX, rKnee.y);
    line(dbRKneeX, rKnee.y, dbRFootX, rFootY - 3 * s);
    line(dbHipX - 12 * s, hipY, dbLKneeX, lKnee.y);
    line(dbLKneeX, lKnee.y, dbLFootX, lFootY - 3 * s);
    fill(18, 20, 28);
    noStroke();
    ellipse(dbRFootX + 3 * s, rFootY - 2 * s, 13 * s, 5.5 * s);
    ellipse(dbLFootX - 3 * s, lFootY - 2 * s, 13 * s, 5.5 * s);

    // Flashy gold-crimson salsa party shirt with rounder, plumper midsection
    fill(242, 188, 52);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    beginShape();
    vertex(dbLShX, lShY - 2 * s);
    vertex(dbRShX, rShY - 2 * s);
    bezierVertex(
      dbRShX + 8 * s, lerp(rShY, hipY, 0.45),
      dbHipX + 26 * s, hipY - 4 * s,
      dbHipX + 22 * s, hipY + 8 * s
    );
    vertex(dbHipX - 22 * s, hipY + 8 * s);
    bezierVertex(
      dbHipX - 26 * s, hipY - 4 * s,
      dbLShX - 8 * s, lerp(lShY, hipY, 0.45),
      dbLShX, lShY - 2 * s
    );
    endShape(CLOSE);
    stroke(196, 36, 48);
    strokeWeight(2.4 * s);
    line(dbNeckX, neckY + 12 * s, dbHipX, hipY + 6 * s);

    // Bobby fuller arms
    stroke(214, 168, 130);
    strokeWeight(7.6 * s);
    line(dbRShX, rShY, dbRElbowX, rElbow.y);
    line(dbRElbowX, rElbow.y, dbRHandX, rHandY);
    line(dbLShX, lShY, dbLElbowX, lElbow.y);
    line(dbLElbowX, lElbow.y, dbLHandX, lHandY);

    // BIG crazy wild Spanish dark hair bouncing on every beat!
    const headR = 20.5 * s;
    const hairBounce = bounce * 0.45;
    fill(28, 20, 20);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    for (let h = -2; h <= 2; h++) {
      const ang = h * 0.45 - Math.PI * 0.5;
      const puffX = dbHeadX + Math.cos(ang) * (headR * 1.15);
      const puffY = headY + Math.sin(ang) * (headR * 1.15) - hairBounce;
      circle(puffX, puffY, (16 + (h % 2 === 0 ? 4 : 0)) * s);
    }
    circle(dbHeadX - headR * 1.05, headY - 4 * s - hairBounce * 0.6, 13 * s);
    circle(dbHeadX + headR * 1.05, headY - 4 * s - hairBounce * 0.6, 13 * s);

    drawSalsaCameoFace(dbHeadX, headY, headR, [214, 168, 130], s, spinScaleX, spinSin, showFace);
  }

  function renderCameoSlots(scene, totalBeats, beatPhase, beatInBar, floorY, stageScale, totalBars, looseness, options) {
    if (!scene || !Array.isArray(scene.cameoSlots) || scene.cameoSlots.length === 0) return;
    const opts = options || {};
    const floorDrop = typeof opts.floorDrop === 'number' ? opts.floorDrop : 0;
    const presence = typeof opts.cameoPresence === 'number' ? constrain(opts.cameoPresence, 0, 1) : 1.0;
    if (presence <= 0.001) return;
    const ease = stepEase(presence);

    if (scene.id === 'SALSA') {
      const parentsSlot = scene.cameoSlots.find(sl => sl.role === 'PARENTS');
      const bobbySlot = scene.cameoSlots.find(sl => sl.role === 'BOBBY');
      const duetState = (parentsSlot && bobbySlot)
        ? computeMomBobbyDuet(totalBeats, parentsSlot, bobbySlot, stageScale)
        : null;
      const salsaOpts = Object.assign({}, opts, { duetState });
      for (const slot of scene.cameoSlots) {
        if (slot.role === 'PARENTS') {
          push();
          translate(-(1.0 - ease) * width * 0.56, 0);
          drawParentsSalsaCameo(slot, totalBeats, floorY, stageScale, salsaOpts);
          pop();
        } else if (slot.role === 'BOBBY') {
          push();
          translate((1.0 - ease) * width * 0.42, 0);
          drawBobbyCameo(slot, totalBeats, floorY, stageScale, salsaOpts);
          pop();
        }
      }
      return;
    }

    for (let i = 0; i < scene.cameoSlots.length; i++) {
      const slot = scene.cameoSlots[i];
      const offXFrac = slot.xFrac < 0.5 ? -0.14 : 1.14;
      const animXFrac = lerp(offXFrac, slot.xFrac, ease);
      const cameoDancer = {
        id: 100 + i,
        homeXFrac: animXFrac,
        xFrac: animXFrac,
        startXFrac: animXFrac,
        targetXFrac: animXFrac,
        scale: slot.scale || 0.72,
        col: i % 2 === 0 ? COL_GOLD : COL_CYAN,
        driftSeed: 1.5 + i * 2.3
      };
      const slotFloorY = typeof slot.yFrac === 'number' ? height * slot.yFrac + floorDrop : floorY;
      const cameoMove = typeof opts.feelsBar === 'number'
        ? 'FEELS'
        : (typeof opts.chaosBar === 'number'
            ? (opts.chaosBar < 8 ? 'FIST' : 'JUMP')
            : (i % 2 === 0 ? 'HOUSE' : 'SHIMMY'));
      drawStickDancer(
        cameoDancer,
        cameoMove,
        totalBeats,
        beatPhase,
        beatInBar,
        slotFloorY,
        stageScale,
        totalBars,
        scene,
        looseness,
        { isCameo: true, chaosBar: opts.chaosBar, chaosLevel: opts.chaosLevel, feelsBar: opts.feelsBar, feelsLevel: opts.feelsLevel, feelsBeats: totalBeats }
      );
    }
  }

  // Unified 20-level Cue Lab Intensity Matrix (1..20 -> choreography, Feels 1-6, Chaos 1-3, & FX)
  function resolveIntensityPreset(intensity, rhythmOrOpts, phraseType) {
    const lv = Math.min(20, Math.max(1, Math.round(Number(intensity) || 10)));
    const opts = (typeof rhythmOrOpts === 'object' && rhythmOrOpts !== null)
      ? rhythmOrOpts
      : { noClap: Boolean(rhythmOrOpts), kickOff: false, phraseType };
    const noClap = Boolean(opts.clapOff || opts.noClap);
    const noKick = Boolean(opts.kickOff || opts.noKick);
    const resolvedPhrase = opts.phraseType || phraseType;
    const hasDance = (k) => !Array.isArray(opts.dances) || normalizeDanceRepertoire(opts.dances).includes(k);
    const wantFeels = hasDance('FEELS');

    if (lv <= 2) {
      return {
        level: lv,
        label: wantFeels ? (lv === 1 ? 'NOD CHILL' : 'SWAY CHILL') : (lv === 1 ? 'CHILL SWAY' : 'SHIMMY CHILL'),
        mode: wantFeels ? 'FEELS' : 'SINGLE',
        feelsLevel: wantFeels ? (lv === 1 ? 4 : 5) : 0,
        chaosLevel: 0,
        moveName: wantFeels ? 'FEELS' : 'SHIMMY',
        looseness: 0.0,
        lightsMode: 'OFF',
        laserMode: 'OFF',
        smokeMode: 'OFF',
        cryoMode: 'OFF',
        showCameos: false
      };
    }
    if (lv <= 4) {
      return {
        level: lv,
        label: wantFeels ? (lv === 3 ? 'TRANCE CHILL' : 'SOLID BREATHE') : (noKick ? 'SHIMMY GROOVE' : 'HOUSE CHILL'),
        mode: wantFeels ? 'FEELS' : 'SINGLE',
        feelsLevel: wantFeels ? (lv === 3 ? (noKick ? 5 : 1) : 2) : 0,
        chaosLevel: 0,
        moveName: wantFeels ? 'FEELS' : (noKick ? 'SHIMMY' : 'HOUSE'),
        looseness: 0.0,
        lightsMode: '1',
        laserMode: 'OFF',
        smokeMode: lv === 4 ? 'PULSE' : 'OFF',
        cryoMode: 'OFF',
        showCameos: false
      };
    }
    if (lv <= 6) {
      return {
        level: lv,
        label: wantFeels ? (lv === 5 ? 'HUG BREAK' : 'RISER BREATHE') : (lv === 5 ? 'SHIMMY BREAK' : 'ARMS RISE'),
        mode: wantFeels ? 'FEELS' : 'SINGLE',
        feelsLevel: wantFeels ? (lv === 5 ? 3 : 6) : 0,
        chaosLevel: 0,
        moveName: wantFeels ? 'FEELS' : (lv === 5 ? 'SHIMMY' : 'ARMS'),
        looseness: 0.0,
        lightsMode: '1',
        laserMode: 'OFF',
        smokeMode: 'PULSE',
        cryoMode: 'OFF',
        showCameos: lv === 6 && resolvedPhrase === 'BREAKDOWN'
      };
    }
    if (noKick && noClap && lv <= 14) {
      return {
        level: lv,
        label: wantFeels ? (lv >= 11 ? 'AMBIENT RISE' : 'NO DRUMS: FEELS') : (lv >= 11 ? 'AMBIENT ARMS' : 'NO DRUMS: SWAY'),
        mode: wantFeels ? 'FEELS' : 'SINGLE',
        feelsLevel: wantFeels ? (lv >= 11 ? 6 : 5) : 0,
        chaosLevel: 0,
        moveName: wantFeels ? 'FEELS' : (lv >= 11 ? 'ARMS' : 'SHIMMY'),
        looseness: 0.0,
        lightsMode: lv >= 11 ? '2' : '1',
        laserMode: 'OFF',
        smokeMode: lv >= 11 ? 'PULSE' : 'OFF',
        cryoMode: 'OFF',
        showCameos: lv >= 11
      };
    }
    if (lv <= 8) {
      const m = noKick ? 'SHIMMY' : (lv === 7 ? 'HOUSE' : '2-STEP');
      return {
        level: lv,
        label: noKick ? 'KICK OFF: SWAY' : (lv === 7 ? 'EASY HOUSE' : 'POCKET 2-STEP'),
        mode: 'SINGLE',
        feelsLevel: 0,
        chaosLevel: 0,
        moveName: m,
        looseness: lv === 7 ? 0.0 : 0.35,
        lightsMode: '1',
        laserMode: 'OFF',
        smokeMode: 'OFF',
        cryoMode: 'OFF',
        showCameos: false
      };
    }
    if (lv <= 10) {
      const m = noKick ? (noClap ? 'SHIMMY' : 'R-CLAP') : (lv === 9 ? 'SHIMMY' : (noClap ? '2-STEP' : 'R-CLAP'));
      const lbl = noKick ? (noClap ? 'KICK OFF: FLOW' : 'KICK OFF: CLAP') : (noClap && lv === 10 ? 'CLAP OFF: 2-STEP' : m);
      return {
        level: lv,
        label: lbl,
        mode: lv === 10 && !noKick && hasDance('PATTERN') ? 'PATTERN' : 'SINGLE',
        feelsLevel: 0,
        chaosLevel: 0,
        moveName: m,
        looseness: 0.35,
        lightsMode: '2',
        laserMode: 'OFF',
        smokeMode: 'OFF',
        cryoMode: 'OFF',
        showCameos: lv === 10
      };
    }
    if (lv <= 12) {
      const wantSalsa = !noKick && lv === 11 && hasDance('SALSA');
      const wantPattern = !noKick && hasDance('PATTERN') && (lv === 12 || !wantSalsa);
      const fallbackMove = noKick ? 'ARMS' : (wantSalsa ? 'SALSA-SHUFFLE' : '2-STEP');
      return {
        level: lv,
        label: noKick ? 'KICK OFF: ARMS' : (wantSalsa ? 'SALSA LINE' : (wantPattern ? 'CREW PATTERN' : '2-STEP DRIVE')),
        mode: noKick ? 'SINGLE' : (wantSalsa ? 'SALSA' : (wantPattern ? 'PATTERN' : 'SINGLE')),
        feelsLevel: 0,
        chaosLevel: 0,
        moveName: wantPattern ? 'ARMS' : fallbackMove,
        looseness: 0.35,
        lightsMode: '2',
        laserMode: lv === 12 ? '1' : 'OFF',
        smokeMode: 'PULSE',
        cryoMode: 'OFF',
        showCameos: true
      };
    }
    if (lv <= 14) {
      return {
        level: lv,
        label: lv === 13 ? 'ARMS BUILD' : 'MOONWALK BUILD',
        mode: 'SINGLE',
        feelsLevel: 0,
        chaosLevel: 0,
        moveName: lv === 13 ? 'ARMS' : 'MOONWALK',
        looseness: 0.35,
        lightsMode: '3',
        laserMode: '2',
        smokeMode: 'PULSE',
        cryoMode: 'OFF',
        showCameos: true
      };
    }
    if (lv <= 16) {
      const wantMj = lv === 16 && hasDance('MJ');
      const altPattern = lv === 16 && !wantMj && hasDance('PATTERN');
      return {
        level: lv,
        label: lv === 15 ? 'FIST DRIVE' : (wantMj ? 'MJ CLIMAX' : (altPattern ? 'PATTERN CLIMAX' : 'FIST CLIMAX')),
        mode: wantMj ? 'MJ' : (altPattern ? 'PATTERN' : 'SINGLE'),
        feelsLevel: 0,
        chaosLevel: 0,
        moveName: wantMj ? 'MJ' : 'FIST',
        looseness: 0.70,
        lightsMode: 'AUTO',
        laserMode: '2',
        smokeMode: 'ON',
        cryoMode: lv === 16 ? 'BLAST' : 'OFF',
        showCameos: true
      };
    }
    const wantChaos = hasDance('CHAOS');
    if (lv <= 18) {
      return {
        level: lv,
        label: wantChaos ? (lv === 17 ? 'CHAOS 1: JUMP' : 'CHAOS 1: FIG-8') : (lv === 18 ? 'PEAK JUMP' : 'HIGH JUMP'),
        mode: wantChaos ? 'CHAOS' : (hasDance('PATTERN') ? 'PATTERN' : 'SINGLE'),
        feelsLevel: 0,
        chaosLevel: wantChaos ? 1 : 0,
        moveName: 'JUMP',
        looseness: 0.70,
        lightsMode: 'AUTO',
        laserMode: '3',
        smokeMode: 'PULSE',
        cryoMode: lv === 18 ? 'BLAST' : 'OFF',
        showCameos: true
      };
    }
    if (lv === 19) {
      return {
        level: 19,
        label: wantChaos ? 'CHAOS 2: WINDMILL' : 'FIST RAVE',
        mode: wantChaos ? 'CHAOS' : (hasDance('PATTERN') ? 'PATTERN' : 'SINGLE'),
        feelsLevel: 0,
        chaosLevel: wantChaos ? 2 : 0,
        moveName: wantChaos ? 'JUMP' : 'FIST',
        looseness: 0.70,
        lightsMode: 'AUTO',
        laserMode: 'AUTO',
        smokeMode: 'ON',
        cryoMode: 'BLAST',
        showCameos: true
      };
    }
    return {
      level: 20,
      label: wantChaos ? 'CHAOS 3: CYBER STOMP' : 'CYBER JUMP',
      mode: wantChaos ? 'CHAOS' : (hasDance('PATTERN') ? 'PATTERN' : 'SINGLE'),
      feelsLevel: 0,
      chaosLevel: wantChaos ? 3 : 0,
      moveName: 'JUMP',
      looseness: 1.0,
      lightsMode: 'AUTO',
      laserMode: 'AUTO',
      smokeMode: 'PULSE',
      cryoMode: 'RIP',
      showCameos: true
    };
  }

  function applyIntensityPreset(choreo, dancers, intensity, options, totalBars) {
    const opts = options || {};
    const rep = normalizeDanceRepertoire(opts.dances);
    const hasDance = (k) => rep.includes(k);
    choreo.allowedDances = rep;
    const preset = resolveIntensityPreset(intensity, Object.assign({}, opts, { dances: rep }), opts.phraseType);
    const dm = typeof opts.danceMode === 'string' && opts.danceMode !== 'AUTO' ? opts.danceMode : null;
    if (dm) {
      if (dm === 'FEELS') {
        preset.mode = 'FEELS';
        preset.feelsLevel = Math.min(6, Math.max(1, Math.round((preset.level / 20) * 5) + 1));
      } else if (dm === 'CHAOS') {
        preset.mode = 'CHAOS';
        preset.chaosLevel = preset.level >= 19 ? 3 : (preset.level >= 16 ? 2 : 1);
      } else if (dm === 'MJ' || dm === 'SALSA' || dm === 'PATTERN') {
        preset.mode = dm;
      } else if (MOVES.includes(dm)) {
        preset.mode = 'SINGLE';
        preset.moveName = dm;
      }
    }
    choreo.noClap = Boolean(opts.clapOff || opts.noClap);
    choreo.noKick = Boolean(opts.kickOff || opts.noKick);
    clearSpecialModes(choreo);
    choreo.flashPulse = preset.level >= 15 ? 1.0 : 0.45;

    for (const d of dancers) {
      d.swapEndBar = 0;
      d.swapRole = 0;
      clearSalsaShuffleState(d);
    }

    if (preset.mode === 'FEELS' && hasDance('FEELS')) {
      choreo.isLocked = false;
      choreo.feelsMode = true;
      choreo.feelsLevel = preset.feelsLevel;
      choreo.feelsOriginBar = totalBars;
      if (hasDance('RANDOM')) {
        const feelsPool = choreo.noClap ? [4, 5, 6, 2] : [1, 2, 4, 5, 6, 3];
        const startIdx = Math.max(0, feelsPool.indexOf(preset.feelsLevel));
        choreo.phraseVariety = {
          kind: 'FEELS',
          pool: feelsPool,
          cursor: startIdx,
          originBar: totalBars
        };
      }
    } else if (preset.mode === 'CHAOS' && hasDance('CHAOS')) {
      choreo.isLocked = false;
      choreo.chaosMode = true;
      choreo.chaosLevel = preset.chaosLevel;
      choreo.chaosOriginBar = totalBars;
    } else if (preset.mode === 'MJ' && hasDance('MJ')) {
      choreo.isLocked = false;
      choreo.mjMode = true;
      choreo.mjOriginBar = totalBars;
    } else if (preset.mode === 'SALSA' && hasDance('SALSA')) {
      choreo.isLocked = false;
      choreo.salsaLineMode = true;
      choreo.salsaLineOriginBar = totalBars;
    } else if (preset.mode === 'PATTERN' && hasDance('PATTERN')) {
      choreo.isLocked = false;
      choreo.patternMode = true;
      choreo.patternOriginBar = totalBars;
      const startPatternMove = choreo.noKick ? MOVES.indexOf('SHIMMY') : HOUSE_INDEX;
      for (const d of dancers) {
        d.moveIdx = startPatternMove;
      }
    } else {
      choreo.isLocked = false;
      const masterPool = ['HOUSE', '2-STEP', 'SHIMMY', 'SALSA-SHUFFLE', 'MOONWALK', 'ARMS', 'R-CLAP', 'L-CLAP'];
      const groovePool = masterPool.filter(m => (hasDance('SALSA') || m !== 'SALSA-SHUFFLE') && isMoveAllowed(m, choreo.noClap, choreo.noKick));
      const moveIdx = Math.max(0, MOVES.indexOf(preset.moveName));
      for (let i = 0; i < dancers.length; i++) {
        if (!hasDance('UNISON') && groovePool.length > 1) {
          const altIdx = MOVES.indexOf(groovePool[(i + groovePool.indexOf(preset.moveName)) % groovePool.length]);
          dancers[i].moveIdx = altIdx >= 0 ? altIdx : moveIdx;
        } else {
          dancers[i].moveIdx = moveIdx;
        }
      }
      if (hasDance('RANDOM') && groovePool.length > 0 && (opts.phraseType === 'VERSE' || opts.phraseType === 'CHORUS' || opts.phraseType === 'INTRO' || opts.phraseType === 'BUILD' || opts.phraseType === 'BREAKDOWN')) {
        const startIdx = Math.max(0, groovePool.indexOf(preset.moveName));
        choreo.phraseVariety = {
          kind: 'GROOVE',
          pool: groovePool,
          cursor: startIdx,
          originBar: totalBars
        };
      }
    }

    return preset;
  }

  global.StageDancers = {
    MOVES,
    DEFAULT_DANCE_REPERTOIRE,
    normalizeDanceRepertoire,
    HOUSE_INDEX,
    SWAP_INDEX,
    createChoreoState,
    createDefaultDancers,
    resetSwapsOnBeatOne,
    updateChoreographyOnBar,
    cycleTappedDancer,
    triggerRandomDance,
    applyCueMode,
    resolveIntensityPreset,
    applyIntensityPreset,
    drawStickDancer,
    drawVikingHelmet,
    drawCyberVisor,
    renderCameoSlots
  };
})(window);
