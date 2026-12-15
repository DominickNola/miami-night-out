// Modular stick-figure crew choreography, 2D IK solver, progressive looseness, and cameo slots

(function (global) {
  const MOVES = ['R-CLAP', 'L-CLAP', 'HOUSE', 'FIST', 'SHIMMY', 'JUMP', '2-STEP', 'ARMS', 'MOONWALK', 'SWAP'];
  const HOUSE_INDEX = MOVES.indexOf('HOUSE');
  const SWAP_INDEX = MOVES.indexOf('SWAP');

  const PATTERN_CYCLE_MOVES = ['ARMS', 'MOONWALK', '2-STEP', 'SHIMMY', 'FIST', 'R-CLAP', 'L-CLAP'];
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
      randomCursor: 0,
      flashPulse: 0
    };
  }

  function createDefaultDancers() {
    return [
      {
        id: 0, homeXFrac: 0.24, xFrac: 0.24, startXFrac: 0.24, targetXFrac: 0.24,
        swapStartBar: 0, swapEndBar: 0, swapBars: 4, swapRole: 0,
        scale: 0.86, col: COL_CYAN, barsPerMove: 4, barOffset: 0, moveIdx: 6,
        driftSeed: 0.0
      },
      {
        id: 1, homeXFrac: 0.50, xFrac: 0.50, startXFrac: 0.50, targetXFrac: 0.50,
        swapStartBar: 0, swapEndBar: 0, swapBars: 4, swapRole: 0,
        scale: 1.05, col: COL_GOLD, barsPerMove: 2, barOffset: 1, moveIdx: 7,
        driftSeed: 2.1
      },
      {
        id: 2, homeXFrac: 0.76, xFrac: 0.76, startXFrac: 0.76, targetXFrac: 0.76,
        swapStartBar: 0, swapEndBar: 0, swapBars: 4, swapRole: 0,
        scale: 0.86, col: COL_CYAN, barsPerMove: 3, barOffset: 2, moveIdx: 2,
        driftSeed: 4.2
      }
    ];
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
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
      }
      return;
    }

    const order = ENTRY_ORDERS[choreo.patternOrderCursor % ENTRY_ORDERS.length];
    const newMoveName = PATTERN_CYCLE_MOVES[choreo.patternMoveCursor % PATTERN_CYCLE_MOVES.length];
    const newMoveIdx = MOVES.indexOf(newMoveName);

    if (relBar === 4) {
      const idx = order[0];
      dancers[idx].moveIdx = newMoveIdx;
      dancers[idx].swapEndBar = 0;
    } else if (relBar === 5) {
      const idx = order[1];
      dancers[idx].moveIdx = newMoveIdx;
      dancers[idx].swapEndBar = 0;
    } else if (relBar === 6) {
      const idx = order[2];
      dancers[idx].moveIdx = newMoveIdx;
      dancers[idx].swapEndBar = 0;
    } else if (relBar === 7) {
      for (const d of dancers) {
        d.moveIdx = newMoveIdx;
        d.swapEndBar = 0;
      }
      choreo.patternMoveCursor = (choreo.patternMoveCursor + 1) % PATTERN_CYCLE_MOVES.length;
      choreo.patternOrderCursor = (choreo.patternOrderCursor + 1) % ENTRY_ORDERS.length;
    }
  }

  function updateChoreographyOnBar(choreo, dancers, totalBars, callbacks) {
    if (choreo.pendingUnisonHouse) {
      choreo.pendingUnisonHouse = false;
      for (const d of dancers) {
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
      }
      choreo.isLocked = true;
      if (callbacks && callbacks.onUnisonHouseTriggered) callbacks.onUnisonHouseTriggered();
      return;
    }

    if (choreo.pendingPattern) {
      choreo.pendingPattern = false;
      choreo.patternMode = true;
      choreo.patternOriginBar = totalBars;
      for (const d of dancers) {
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
      }
      if (callbacks && callbacks.onPatternStarted) callbacks.onPatternStarted();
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

      if ((totalBars + d.barOffset) % d.barsPerMove === 0) {
        const nextIdx = (d.moveIdx + 1) % MOVES.length;
        if (MOVES[nextIdx] === 'SWAP') {
          const hasIdlePartner = dancers.some(
            other => other.id !== d.id && !continuingSwappers.has(other.id)
          );
          if (hasIdlePartner) {
            const partner = startSwapWithPartner(dancers, d, totalBars);
            continuingSwappers.add(d.id);
            if (partner) continuingSwappers.add(partner.id);
          } else {
            d.moveIdx = (nextIdx + 1) % MOVES.length;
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
      } else {
        targetDancer.moveIdx = nextIdx;
        targetDancer.swapEndBar = 0;
        targetDancer.swapRole = 0;
      }
      return targetDancer;
    }
    return null;
  }

  // Deterministic fallback / manual showcase tour across moves and light flashes
  function triggerRandomDance(choreo, dancers, totalBars) {
    choreo.patternMode = false;
    choreo.pendingPattern = false;
    choreo.pendingUnisonHouse = false;
    choreo.isLocked = false;
    choreo.flashPulse = 1.0;

    const cursor = choreo.randomCursor++;
    const nonSwapMoves = MOVES.filter(m => m !== 'SWAP');
    if (cursor % 4 === 3) {
      startSwapWithPartner(dancers, dancers[cursor % dancers.length], totalBars);
      return 'SWAP';
    }

    const baseMoveIdx = MOVES.indexOf(nonSwapMoves[(cursor * 3) % nonSwapMoves.length]);
    for (let i = 0; i < dancers.length; i++) {
      const offsetMove = nonSwapMoves[(cursor + i * 2) % nonSwapMoves.length];
      dancers[i].swapEndBar = 0;
      dancers[i].moveIdx = (cursor % 2 === 0) ? baseMoveIdx : MOVES.indexOf(offsetMove);
    }
    return MOVES[baseMoveIdx];
  }

  function applyCueMode(choreo, dancers, mode) {
    if (typeof mode !== 'string') return;
    if (mode === 'UNISON_HOUSE') {
      choreo.patternMode = false;
      choreo.pendingPattern = false;
      choreo.pendingUnisonHouse = false;
      choreo.isLocked = true;
      for (const d of dancers) {
        d.moveIdx = HOUSE_INDEX;
        d.swapEndBar = 0;
      }
    } else if (mode === 'PATTERN') {
      choreo.isLocked = false;
      choreo.pendingUnisonHouse = false;
      choreo.patternMode = true;
    } else if (mode === 'FREE') {
      choreo.isLocked = false;
      choreo.patternMode = false;
      choreo.pendingPattern = false;
      choreo.pendingUnisonHouse = false;
    }
  }

  function drawStickDancer(d, move, totalBeats, beatPhase, beatInBar, floorY, stageScale, totalBars, scene, looseness, options) {
    const opts = options || {};
    const loose = constrain(typeof looseness === 'number' ? looseness : 0, 0, 1);

    let swapLiftY = 0;
    let swapScaleBoost = 1.0;

    if (!opts.isCameo) {
      if (move === 'SWAP' && totalBars < d.swapEndBar) {
        const beatsIntoSwap = Math.max(0, totalBeats - d.swapStartBar * 4.0);
        const swapSpanBeats = Math.max(1, d.swapBars * 4.0);
        const rawT = constrain(beatsIntoSwap / swapSpanBeats, 0, 1);
        const easedT = stepEase(rawT);
        d.xFrac = lerp(d.startXFrac, d.targetXFrac, easedT);

        const passArc = Math.sin(rawT * Math.PI);
        swapLiftY = passArc * (d.swapRole >= 0 ? 12 : 4) * stageScale;
        swapScaleBoost = 1.0 + passArc * (d.swapRole >= 0 ? 0.08 : -0.05);
      } else {
        d.xFrac = lerp(d.xFrac, d.homeXFrac, 0.04);
        if (Math.abs(d.xFrac - d.homeXFrac) < 0.001) {
          d.xFrac = d.homeXFrac;
        }
      }
    }

    // Progressive looseness: zero impact at 0.0, subtle organic drift/lean/lag up to 1.0
    const phaseDrift = loose * 0.16 * Math.sin(totalBeats * 0.35 + (d.driftSeed || 0));
    const b = totalBeats + phaseDrift;
    const s = d.scale * stageScale * swapScaleBoost;
    const baseCx = width * d.xFrac;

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
    const stanceSpread = (34 + hipDrop * 12) * s;

    if (move === '2-STEP') {
      const stepUnit = 36 * s;
      const e = stepEase(Math.min(1.0, beatPhase * 1.45));
      if (beatInBar === 0) travelX = lerp(0, stepUnit, e);
      else if (beatInBar === 1) travelX = lerp(stepUnit, stepUnit * 2, e);
      else if (beatInBar === 2) travelX = lerp(stepUnit * 2, stepUnit, e);
      else travelX = lerp(stepUnit, 0, e);
    } else if (move === 'JUMP') {
      if (beatPhase < 0.65) {
        const airT = beatPhase / 0.65;
        airLiftY = Math.sin(airT * Math.PI) * 14 * s;
      } else {
        const crouchT = (beatPhase - 0.65) / 0.35;
        airLiftY = -Math.sin(crouchT * Math.PI) * 6 * s;
      }
    } else if (move === 'MOONWALK') {
      const barFrac = (b % 4.0) / 4.0;
      travelX = Math.sin(barFrac * TWO_PI) * -42 * s;
    }

    const leanOffset = loose * 10 * s * Math.sin(b * Math.PI * 0.5 + (d.driftSeed || 0));
    const cx = baseCx + travelX;
    const activeFloorY = floorY - swapLiftY;

    let hipX = cx + sway * 18 * s + leanOffset * 0.4;
    const hipY = activeFloorY - 110 * s + hipDrop * 24 * s - airLiftY;

    const neckX = cx + chestSway * 24 * s + leanOffset * 0.85;
    const neckY = hipY - 76 * s + chestDrop * 12 * s;

    const headX = cx + headSway * 28 * s + leanOffset;
    const headY = neckY - 36 * s + headDrop * 10 * s;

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

    if (move === 'R-CLAP') {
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
    } else if (move === 'FIST') {
      const rightLead = beatInBar % 2 === 0;
      const drive = Math.pow(1.0 - beatPhase, 2.1);
      rFootX = cx + (40 + drive * 8) * s;
      lFootX = cx - (40 + drive * 8) * s;
      kneeFlare = 18 * s;

      if (rightLead) {
        rHandX = rShoulderX + 14 * s;
        rHandY = lerp(rShoulderY - 12 * s, headY - 46 * s, drive);
        lHandX = lShoulderX - 24 * s;
        lHandY = lShoulderY + (36 + drive * 14) * s;
      } else {
        lHandX = lShoulderX - 14 * s;
        lHandY = lerp(lShoulderY - 12 * s, headY - 46 * s, drive);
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
      const hopFrac = Math.max(0, airLiftY) / (14 * s);
      rHandX = rShoulderX + (26 + hopFrac * 8) * s;
      rHandY = lerp(rShoulderY + 24 * s, rShoulderY - 26 * s, hopFrac);
      lHandX = lShoulderX - (26 + hopFrac * 8) * s;
      lHandY = lerp(lShoulderY + 24 * s, lShoulderY - 26 * s, hopFrac);

      rFootX = cx + 38 * s;
      lFootX = cx - 38 * s;
      kneeFlare = 18 * s;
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
    if (loose > 0) {
      const armLag = loose * 8 * s * Math.sin(b * TWO_PI + 0.8 + (d.driftSeed || 0));
      rHandY += armLag;
      lHandY -= armLag * 0.8;
    }

    const rKnee = solveIK2D(rHipX, hipY, rFootX, rFootY, 54 * s, 56 * s, 1);
    const lKnee = solveIK2D(lHipX, hipY, lFootX, lFootY, 54 * s, 56 * s, -1);
    rKnee.x += kneeFlare;
    lKnee.x -= kneeFlare;

    const rElbow = solveIK2D(rShoulderX, rShoulderY, rHandX, rHandY, 42 * s, 42 * s, 1);
    const lElbow = solveIK2D(lShoulderX, lShoulderY, lHandX, lHandY, 42 * s, 42 * s, -1);

    const isInkStyle = scene && scene.palette && scene.palette.dancerStyle === 'ink';
    const bodyCol = isInkStyle ? (scene.palette.ink || COL_INK) : (d.col || COL_CYAN);
    const armCol = isInkStyle ? (scene.palette.ink || COL_INK) : COL_WHITE;
    const faceFill = COL_GOLD;
    const faceFeature = COL_INK;

    strokeCap(ROUND);
    stroke(bodyCol[0], bodyCol[1], bodyCol[2]);
    strokeWeight(5 * s);

    line(hipX, hipY, neckX, neckY);
    line(lShoulderX, lShoulderY, rShoulderX, rShoulderY);

    line(rHipX, hipY, rKnee.x, rKnee.y);
    line(rKnee.x, rKnee.y, rFootX, rFootY);
    line(lHipX, hipY, lKnee.x, lKnee.y);
    line(lKnee.x, lKnee.y, lFootX, lFootY);

    stroke(armCol[0], armCol[1], armCol[2]);
    strokeWeight(4.5 * s);
    line(rShoulderX, rShoulderY, rElbow.x, rElbow.y);
    line(rElbow.x, rElbow.y, rHandX, rHandY);
    line(lShoulderX, lShoulderY, lElbow.x, lElbow.y);
    line(lElbow.x, lElbow.y, lHandX, lHandY);

    // Flashing hand circles
    const kickPunch = Math.pow(1.0 - beatPhase, 3.0);
    const handFlash = Math.max(clapSnap, (beatInBar === 0 ? kickPunch : kickPunch * 0.45));
    const handR = (5.5 + handFlash * 3.5) * s;

    if (isInkStyle) {
      fill(handFlash > 0.35 ? COL_GOLD[0] : bodyCol[0],
           handFlash > 0.35 ? COL_GOLD[1] : bodyCol[1],
           handFlash > 0.35 ? COL_GOLD[2] : bodyCol[2]);
      stroke(bodyCol[0], bodyCol[1], bodyCol[2]);
      strokeWeight(2 * s);
    } else {
      const flashCol = (beatInBar === 0 || clapSnap > 0.25) ? COL_GOLD : bodyCol;
      fill(flashCol[0], flashCol[1], flashCol[2], 170 + handFlash * 85);
      stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 180 + handFlash * 75);
      strokeWeight((1.6 + handFlash * 1.2) * s);
    }
    circle(rHandX, rHandY, handR * 2);
    circle(lHandX, lHandY, handR * 2);

    // Smiling head
    const headR = 22 * s;
    fill(faceFill[0], faceFill[1], faceFill[2]);
    stroke(isInkStyle ? bodyCol[0] : bodyCol[0],
           isInkStyle ? bodyCol[1] : bodyCol[1],
           isInkStyle ? bodyCol[2] : bodyCol[2]);
    strokeWeight(3 * s);
    circle(headX, headY, headR * 2);

    if (opts.isCameo) {
      // Cool VIP shades for cameo walk-ons
      fill(faceFeature[0], faceFeature[1], faceFeature[2]);
      noStroke();
      rectMode(CENTER);
      rect(headX - 7.5 * s, headY - 4 * s, 11 * s, 6 * s, 2 * s);
      rect(headX + 7.5 * s, headY - 4 * s, 11 * s, 6 * s, 2 * s);
      stroke(faceFeature[0], faceFeature[1], faceFeature[2]);
      strokeWeight(2 * s);
      line(headX - 2 * s, headY - 4.5 * s, headX + 2 * s, headY - 4.5 * s);
    } else {
      fill(faceFeature[0], faceFeature[1], faceFeature[2]);
      noStroke();
      circle(headX - 7.5 * s, headY - 4 * s, 6.0 * s);
      circle(headX + 7.5 * s, headY - 4 * s, 6.0 * s);
    }

    noFill();
    stroke(faceFeature[0], faceFeature[1], faceFeature[2]);
    strokeWeight(3.8 * s);
    strokeCap(ROUND);
    arc(headX, headY + 1 * s, 22 * s, 18 * s, 0.12 * Math.PI, 0.88 * Math.PI);

    if (scene && scene.id === 'VIKING') {
      drawVikingHelmet(headX, headY, headR, s);
    }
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

  function renderCameoSlots(scene, totalBeats, beatPhase, beatInBar, floorY, stageScale, totalBars, looseness) {
    if (!scene || !Array.isArray(scene.cameoSlots) || scene.cameoSlots.length === 0) return;

    for (let i = 0; i < scene.cameoSlots.length; i++) {
      const slot = scene.cameoSlots[i];
      const cameoDancer = {
        id: 100 + i,
        homeXFrac: slot.xFrac,
        xFrac: slot.xFrac,
        startXFrac: slot.xFrac,
        targetXFrac: slot.xFrac,
        scale: slot.scale || 0.72,
        col: i % 2 === 0 ? COL_GOLD : COL_CYAN,
        driftSeed: 1.5 + i * 2.3
      };
      const slotFloorY = typeof slot.yFrac === 'number' ? height * slot.yFrac : floorY;
      const cameoMove = i % 2 === 0 ? 'HOUSE' : 'SHIMMY';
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
        { isCameo: true }
      );
    }
  }

  global.StageDancers = {
    MOVES,
    HOUSE_INDEX,
    SWAP_INDEX,
    createChoreoState,
    createDefaultDancers,
    resetSwapsOnBeatOne,
    updateChoreographyOnBar,
    cycleTappedDancer,
    triggerRandomDance,
    applyCueMode,
    drawStickDancer,
    drawVikingHelmet,
    renderCameoSlots
  };
})(window);
