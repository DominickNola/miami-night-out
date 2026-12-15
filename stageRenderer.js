// Modular stage renderer for CLUB, BEACH, ROOFTOP, VIKING, critters, and Stage-3 image backdrops

(function (global) {
  const COL_BG = [5, 6, 10];
  const COL_CYAN = [0, 240, 255];
  const COL_GOLD = [255, 195, 35];
  const COL_WHITE = [245, 248, 255];
  const COL_INK = [20, 24, 34];

  const ROOFTOP_BUILDINGS = [
    { xFrac: 0.01, wFrac: 0.14, topFrac: 0.48, antenna: true },
    { xFrac: 0.14, wFrac: 0.12, topFrac: 0.56, antenna: false },
    { xFrac: 0.26, wFrac: 0.15, topFrac: 0.43, antenna: true },
    { xFrac: 0.59, wFrac: 0.14, topFrac: 0.45, antenna: true },
    { xFrac: 0.73, wFrac: 0.12, topFrac: 0.54, antenna: false },
    { xFrac: 0.85, wFrac: 0.14, topFrac: 0.40, antenna: true }
  ];

  function createStageAssets() {
    const beamDirs = [];
    const count = 34;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = i * 2.3999632;
      const spreadY = lerp(0.18, 0.96, t);
      const rHoriz = Math.sqrt(Math.max(0, 1 - spreadY * spreadY));
      beamDirs.push({
        dx: Math.cos(angle) * rHoriz,
        dy: spreadY,
        dz: Math.sin(angle) * rHoriz,
        isGold: i % 3 === 0
      });
    }

    const clouds = [
      { xFrac: 0.15, yFrac: 0.14, scale: 1.05, speed: 0.00045, pulseBeat: true },
      { xFrac: 0.48, yFrac: 0.21, scale: 0.85, speed: 0.00032, pulseBeat: false },
      { xFrac: 0.82, yFrac: 0.12, scale: 1.15, speed: 0.00052, pulseBeat: true },
      { xFrac: 1.05, yFrac: 0.25, scale: 0.78, speed: 0.00028, pulseBeat: false }
    ];

    return { beamDirs, clouds };
  }

  function getActiveCritter(totalBeats, critterList, critterBars) {
    const list = Array.isArray(critterList) && critterList.length > 0 ? critterList : ['NONE'];
    const barsPerSlot = Math.max(1, critterBars || 4);
    const currentBarFloat = totalBeats / 4.0;
    const slot = Math.max(0, Math.floor(currentBarFloat / barsPerSlot));
    const slotFrac = (((currentBarFloat % barsPerSlot) + barsPerSlot) % barsPerSlot) / barsPerSlot;

    const idx = slot % list.length;
    return {
      name: list[idx],
      t: slotFrac,
      slot,
      dir: (slot % 2 === 0) ? 1 : -1
    };
  }

  function drawSoaringBird(critter, totalBeats, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.1;
    const startX = (dir > 0) ? -24 * s : width + 24 * s;
    const endX = (dir > 0) ? width + 24 * s : -24 * s;
    const birdX = lerp(startX, endX, t);
    const skyCeiling = Math.max(70 * s, height * 0.10);
    const skyFloor = Math.max(skyCeiling + 36 * s, height * 0.30);
    const baseY = lerp(skyCeiling, skyFloor, 0.5 + 0.35 * Math.sin(t * TWO_PI));
    const birdY = baseY + Math.sin(totalBeats * Math.PI * 0.5) * 5 * s;

    const bank = Math.cos(t * TWO_PI) * 0.16 * dir;
    const wingLift = Math.sin(totalBeats * TWO_PI * 2.0) * 7 * s;

    push();
    translate(birdX, birdY);
    rotate(bank);
    scale(dir, 1);

    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.4 * s);
    strokeCap(ROUND);
    noFill();

    line(-14 * s, -2 * s + wingLift, -3 * s, -4 * s);
    line(-3 * s, -4 * s, 0, 0);
    line(0, 0, 4 * s, -4 * s);
    line(4 * s, -4 * s, 15 * s, -2 * s + wingLift);

    fill(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2]);
    strokeWeight(1.8 * s);
    ellipse(0, 1 * s, 13 * s, 6 * s);

    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    noStroke();
    triangle(6 * s, 0.5 * s, 10 * s, 1.5 * s, 6 * s, 2.5 * s);
    pop();
  }

  function drawJumpingFish(critter, totalBeats, waterTopY, stageScale) {
    const { t } = critter;
    const jumpIdx = Math.floor(t * 3.0);
    const jumpProg = (t * 3.0) % 1.0;
    const arcLift = Math.sin(jumpProg * Math.PI) * 44 * stageScale - 12 * stageScale;
    if (arcLift <= 0) return;

    const fs = stageScale * 1.05;
    const dir = (jumpIdx % 2 === 0) ? 1 : -1;
    const anchorFrac = [0.24, 0.55, 0.78][jumpIdx % 3];
    const spanX = 95 * fs * dir;
    const fishX = width * anchorFrac - spanX * 0.5 + spanX * jumpProg;
    const fishY = waterTopY - arcLift;

    const pitch = (0.5 - jumpProg) * 1.1 * dir;
    const tailWag = Math.sin(totalBeats * TWO_PI * 3.0) * 3.5 * fs;

    push();
    translate(fishX, fishY);
    rotate(pitch);
    scale(dir, 1);

    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * fs);
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    triangle(-9 * fs, 0, -17 * fs, -6.5 * fs + tailWag, -17 * fs, 6.5 * fs + tailWag);

    fill(255, 165, 55);
    ellipse(0, 0, 22 * fs, 10.5 * fs);

    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    triangle(-2 * fs, -4.5 * fs, 3 * fs, -9.5 * fs, 5 * fs, -4 * fs);

    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    circle(6.2 * fs, -1.2 * fs, 2.6 * fs);
    pop();
  }

  function drawBeachCrab(critter, totalBeats, floorY, stageScale) {
    const { t, dir } = critter;
    const cs = stageScale * 1.05;
    const crabY = floorY + Math.min(26 * cs, (height - floorY) * 0.32);
    const startX = (dir < 0) ? width + 26 * cs : -26 * cs;
    const endX = (dir < 0) ? -26 * cs : width + 26 * cs;
    const crabX = lerp(startX, endX, t);
    const shimmyX = Math.sin(totalBeats * TWO_PI * 2.0) * 5 * cs;
    const shimmyTilt = Math.sin(totalBeats * TWO_PI * 2.0) * 0.14;
    const legSwing = Math.sin(totalBeats * TWO_PI * 2.0) * 3.5 * cs;
    const clawSnap = Math.sin(totalBeats * Math.PI) * 2.5 * cs;

    push();
    translate(crabX + shimmyX, crabY);
    rotate(shimmyTilt);

    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2 * cs);
    strokeCap(ROUND);

    for (const side of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const legDir = (k % 2 === 0 ? 1 : -1) * legSwing;
        line(side * 6 * cs, 1 * cs, side * (11 + k * 1.5) * cs, 4 * cs + legDir);
      }
    }

    noFill();
    line(-8 * cs, -2 * cs, -14 * cs, -7 * cs - clawSnap * 0.4);
    line(8 * cs, -2 * cs, 14 * cs, -7 * cs + clawSnap * 0.4);

    fill(225, 72, 48);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2 * cs);
    ellipse(0, 0, 20 * cs, 12 * cs);

    circle(-15 * cs, -8 * cs - clawSnap * 0.4, 6.5 * cs);
    circle(15 * cs, -8 * cs + clawSnap * 0.4, 6.5 * cs);

    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    noStroke();
    circle(-3.8 * cs, -4.5 * cs, 2.4 * cs);
    circle(3.8 * cs, -4.5 * cs, 2.4 * cs);
    pop();
  }

  function drawNordicRaven(critter, totalBeats, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.08;
    const startX = (dir > 0) ? -28 * s : width + 28 * s;
    const endX = (dir > 0) ? width + 28 * s : -28 * s;
    const x = lerp(startX, endX, t);
    const baseY = lerp(height * 0.13, height * 0.27, 0.5 + 0.30 * Math.sin(t * TWO_PI));
    const grooveBob = Math.sin(totalBeats * TWO_PI) * 3.5 * s;
    const y = baseY + grooveBob;
    const bank = Math.cos(t * TWO_PI) * 0.12 * dir;
    const wingLift = Math.sin(totalBeats * TWO_PI * 1.75) * 6.5 * s;

    push();
    translate(x, y);
    rotate(bank);
    scale(dir, 1);

    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 195);
    strokeWeight(2.2 * s);
    strokeCap(ROUND);
    noFill();
    line(-15 * s, -2 * s + wingLift, -4 * s, -4 * s);
    line(-4 * s, -4 * s, 0, 0);
    line(0, 0, 4 * s, -4 * s);
    line(4 * s, -4 * s, 15 * s, -2 * s + wingLift);

    fill(18, 26, 44);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 210);
    strokeWeight(1.8 * s);
    ellipse(0, 1 * s, 14 * s, 6.5 * s);

    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    noStroke();
    triangle(6 * s, 0.2 * s, 11 * s, 1.4 * s, 6 * s, 2.8 * s);
    circle(3.5 * s, 0.2 * s, 2.0 * s);
    pop();
  }

  function scurryWithGroove(t) {
    // Alternating brisk scurry bursts and brief mid-stage groove pauses
    const ease = (u) => {
      const c = constrain(u, 0, 1);
      return c * c * (3 - 2 * c);
    };
    if (t < 0.28) {
      return { frac: lerp(0, 0.34, ease(t / 0.28)), scurrying: true };
    }
    if (t < 0.46) {
      return { frac: 0.34, scurrying: false };
    }
    if (t < 0.64) {
      return { frac: lerp(0.34, 0.68, ease((t - 0.46) / 0.18)), scurrying: true };
    }
    if (t < 0.80) {
      return { frac: 0.68, scurrying: false };
    }
    return { frac: lerp(0.68, 1.0, ease((t - 0.80) / 0.20)), scurrying: true };
  }

  function drawArcticFox(critter, totalBeats, floorY, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.05;
    const motion = scurryWithGroove(t);
    const foxY = floorY + Math.min(24 * s, (height - floorY) * 0.30);
    const startX = (dir > 0) ? -32 * s : width + 32 * s;
    const endX = (dir > 0) ? width + 32 * s : -32 * s;
    const foxX = lerp(startX, endX, motion.frac);

    const shakePhase = totalBeats * TWO_PI * (motion.scurrying ? 3.0 : 2.0);
    const grooveShakeX = motion.scurrying ? 0 : Math.sin(shakePhase) * 3.5 * s;
    const grooveBounceY = motion.scurrying
      ? Math.abs(Math.sin(shakePhase)) * 2.5 * s
      : Math.abs(Math.sin(totalBeats * TWO_PI)) * 4.0 * s;
    const grooveTilt = motion.scurrying
      ? Math.sin(shakePhase) * 0.04
      : Math.sin(shakePhase) * 0.14;
    const legSwing = motion.scurrying
      ? Math.sin(shakePhase) * 5.0 * s
      : Math.sin(totalBeats * TWO_PI) * 1.5 * s;
    const tailWag = Math.sin(totalBeats * TWO_PI * 1.5) * 4.5 * s;

    push();
    translate(foxX + grooveShakeX, foxY - grooveBounceY);
    rotate(grooveTilt);
    scale(dir, 1);

    // Scurrying legs
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.2 * s);
    strokeCap(ROUND);
    line(-6 * s, 3 * s, -8 * s + legSwing, 9 * s);
    line(-2 * s, 3 * s, -1 * s - legSwing, 9 * s);
    line(4 * s, 3 * s, 3 * s + legSwing, 9 * s);
    line(8 * s, 3 * s, 9 * s - legSwing, 9 * s);

    // Fluffy tail
    fill(228, 244, 255);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 210);
    strokeWeight(1.8 * s);
    ellipse(-14 * s, -1 * s + tailWag * 0.35, 13 * s, 6.5 * s);

    // Body + pointed head & ears
    fill(242, 248, 255);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    ellipse(0, 0, 20 * s, 10.5 * s);
    triangle(5 * s, -4 * s, 8 * s, -11 * s, 11 * s, -4 * s);
    triangle(8 * s, -4 * s, 12 * s, -10.5 * s, 14 * s, -3 * s);
    ellipse(10 * s, -2 * s, 11 * s, 8 * s);

    // Gold collar accent & dark nose/eye
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    strokeWeight(2.0 * s);
    line(6 * s, -3 * s, 6 * s, 3 * s);

    noStroke();
    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    circle(11.5 * s, -2.5 * s, 2.2 * s);
    circle(15.2 * s, -1.5 * s, 2.4 * s);
    pop();
  }

  function drawFjordSalmon(critter, totalBeats, waterTopY, stageScale) {
    const { t } = critter;
    const jumpIdx = Math.floor(t * 3.0);
    const jumpProg = (t * 3.0) % 1.0;
    const arcLift = Math.sin(jumpProg * Math.PI) * 40 * stageScale - 10 * stageScale;
    if (arcLift <= 0) return;

    const fs = stageScale * 1.02;
    const dir = (jumpIdx % 2 === 0) ? 1 : -1;
    const anchorFrac = [0.22, 0.78, 0.30][jumpIdx % 3];
    const spanX = 88 * fs * dir;
    const fishX = width * anchorFrac - spanX * 0.5 + spanX * jumpProg;
    const fishY = waterTopY + 26 * stageScale - arcLift;

    const pitch = (0.5 - jumpProg) * 1.1 * dir;
    const tailWag = Math.sin(totalBeats * TWO_PI * 3.0) * 3.2 * fs;

    push();
    translate(fishX, fishY);
    rotate(pitch);
    scale(dir, 1);

    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * fs);
    fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    triangle(-9 * fs, 0, -17 * fs, -6 * fs + tailWag, -17 * fs, 6 * fs + tailWag);

    fill(195, 232, 245);
    ellipse(0, 0, 22 * fs, 9.5 * fs);

    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    ellipse(1 * fs, 0, 12 * fs, 3.2 * fs);

    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    circle(6.2 * fs, -1.2 * fs, 2.5 * fs);
    pop();
  }

  function drawRooftopDrone(critter, totalBeats, kickPunch, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.05;
    const startX = (dir > 0) ? -32 * s : width + 32 * s;
    const endX = (dir > 0) ? width + 32 * s : -32 * s;
    const x = lerp(startX, endX, t);
    const y = lerp(height * 0.14, height * 0.28, 0.5 + 0.32 * Math.sin(t * TWO_PI)) + Math.sin(totalBeats * Math.PI) * 4 * s;
    const tilt = 0.08 * dir + Math.sin(totalBeats * Math.PI * 0.5) * 0.04;

    push();
    translate(x, y);
    rotate(tilt);

    // Landing skids
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 210);
    strokeWeight(1.8 * s);
    line(-11 * s, 5 * s, 11 * s, 5 * s);
    line(-7 * s, 2 * s, -9 * s, 5 * s);
    line(7 * s, 2 * s, 9 * s, 5 * s);

    // Rotor arms & spinning discs
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 220);
    strokeWeight(1.8 * s);
    line(-15 * s, -3 * s, 15 * s, -3 * s);
    const rotorW = (9 + Math.sin(totalBeats * TWO_PI * 4.0) * 3) * s;
    line(-15 * s - rotorW * 0.5, -5 * s, -15 * s + rotorW * 0.5, -5 * s);
    line(15 * s - rotorW * 0.5, -5 * s, 15 * s + rotorW * 0.5, -5 * s);

    // Hull & glowing beacon
    fill(14, 22, 38);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    strokeWeight(1.8 * s);
    rectMode(CENTER);
    rect(0, 0, 18 * s, 7 * s, 3 * s);

    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 190 + kickPunch * 65);
    circle(0, 0, (4 + kickPunch * 2.2) * s);
    pop();
  }

  function drawRooftopOwl(critter, totalBeats, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.1;
    const startX = (dir > 0) ? -28 * s : width + 28 * s;
    const endX = (dir > 0) ? width + 28 * s : -28 * s;
    const x = lerp(startX, endX, t);
    const y = lerp(height * 0.13, height * 0.27, 0.5 + 0.3 * Math.cos(t * TWO_PI)) + Math.sin(totalBeats * Math.PI * 0.5) * 4 * s;
    const wingTipY = Math.sin(totalBeats * TWO_PI * 1.8) * 5 * s;

    push();
    translate(x, y);

    // Gold sweeping wings
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    strokeWeight(2.4 * s);
    strokeCap(ROUND);
    noFill();
    line(-7 * s, -1 * s, -17 * s, -3 * s + wingTipY);
    line(7 * s, -1 * s, 17 * s, -3 * s + wingTipY);

    // Cyan oval body + glowing eyes
    fill(14, 22, 38);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    strokeWeight(2.0 * s);
    ellipse(0, 0, 15 * s, 12 * s);

    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    circle(-3 * s, -1 * s, 2.8 * s);
    circle(3 * s, -1 * s, 2.8 * s);
    pop();
  }

  function drawBackWallDividingLine(wallY, beatInBar, kickPunch, stageScale) {
    const leftX = width * 0.10;
    const rightX = width * 0.90;

    noStroke();
    fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 10 + kickPunch * 8);
    rectMode(CORNERS);
    rect(leftX, wallY - 52 * stageScale, rightX, wallY);

    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 95 + kickPunch * 45);
    strokeWeight(1.8 * stageScale);
    line(leftX, wallY, rightX, wallY);

    const tickCount = 12;
    for (let i = 0; i <= tickCount; i++) {
      const tx = lerp(leftX, rightX, i / tickCount);
      const isCenter = (i === tickCount / 2);
      stroke(
        isCenter ? COL_GOLD[0] : COL_CYAN[0],
        isCenter ? COL_GOLD[1] : COL_CYAN[1],
        isCenter ? COL_GOLD[2] : COL_CYAN[2],
        isCenter ? 160 : 75
      );
      strokeWeight((isCenter ? 2.0 : 1.2) * stageScale);
      line(tx, wallY - 6 * stageScale, tx, wallY + 4 * stageScale);
    }
  }

  function drawSmileyDJBooth(djX, djY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale, options) {
    const s = stageScale * 1.18;
    const opts = options || {};

    push();
    translate(djX, djY);

    const boothW = 78 * s;
    const boothH = 18 * s;
    const deckY = 18 * s;

    fill(COL_BG[0], COL_BG[1], COL_BG[2], 235);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 190);
    strokeWeight(1.5 * s);
    rectMode(CENTER);
    rect(0, deckY, boothW, boothH, 4 * s);

    for (const side of [-1, 1]) {
      const px = side * 23 * s;
      noFill();
      stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 150);
      strokeWeight(1.2 * s);
      circle(px, deckY - 1 * s, 11 * s);

      const spinA = totalBeats * (side < 0 ? 1.5 : -1.5);
      stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 210);
      line(px, deckY - 1 * s, px + Math.cos(spinA) * 5 * s, deckY - 1 * s + Math.sin(spinA) * 5 * s);
    }

    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 210);
    strokeWeight(1.5 * s);
    line(0, deckY - 5 * s, 0, deckY + 4 * s);

    const headY = -6 * s;
    const headR = 14 * s;
    const cupPulse = (beatInBar === 0 ? 1.0 : 0.45) * (0.4 + kickPunch * 0.8 + snareSnap * 0.4);

    noFill();
    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 200);
    strokeWeight(2.2 * s);
    arc(0, headY, headR * 2.15, headR * 2.15, Math.PI * 1.08, Math.PI * 1.92);

    for (const side of [-1, 1]) {
      const cx = side * (headR + 2.5 * s);
      fill(COL_BG[0], COL_BG[1], COL_BG[2]);
      stroke(
        beatInBar === 0 ? COL_GOLD[0] : COL_CYAN[0],
        beatInBar === 0 ? COL_GOLD[1] : COL_CYAN[1],
        beatInBar === 0 ? COL_GOLD[2] : COL_CYAN[2],
        160 + cupPulse * 95
      );
      strokeWeight((1.8 + cupPulse * 0.8) * s);
      rect(cx, headY, (5 + kickPunch * 2) * s, (11 + kickPunch * 2.5) * s, 2.5 * s);
    }

    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.4 * s);
    circle(0, headY, headR * 2);

    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    noStroke();
    circle(-4.8 * s, headY - 2.5 * s, 4.0 * s);
    circle(4.8 * s, headY - 2.5 * s, 4.0 * s);

    noFill();
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.8 * s);
    strokeCap(ROUND);
    arc(0, headY + 0.5 * s, 14.5 * s, 12.5 * s, 0.12 * Math.PI, 0.88 * Math.PI);

    if (opts.vikingHelmet && global.StageDancers && global.StageDancers.drawVikingHelmet) {
      global.StageDancers.drawVikingHelmet(0, headY, headR, s * 0.72);
    }
    pop();
  }

  function drawSingleRobotSpeaker(sx, sy, side, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, s) {
    const thump = kickPunch * 5.5 * s;
    const tilt = Math.sin(totalBeats * Math.PI + (side > 0 ? Math.PI : 0)) * 0.045;
    const w = 44 * s;
    const h = 58 * s;

    push();
    translate(sx, sy + thump * 0.35);
    rotate(tilt);

    noFill();
    for (let ring = 0; ring < 3; ring++) {
      const prog = (beatPhase + ring * 0.33) % 1.0;
      const rad = (15 + prog * 36 + kickPunch * 7) * s;
      const ringAlpha = (1.0 - prog) * (58 + kickPunch * 85 + snareSnap * 45);
      const isBarAccent = (beatInBar === 0 && ring === 0);
      stroke(
        isBarAccent ? COL_GOLD[0] : COL_CYAN[0],
        isBarAccent ? COL_GOLD[1] : COL_CYAN[1],
        isBarAccent ? COL_GOLD[2] : COL_CYAN[2],
        ringAlpha
      );
      strokeWeight((1.8 - prog * 0.9) * s);
      const startA = side < 0 ? Math.PI * 0.68 : -Math.PI * 0.32;
      const endA = side < 0 ? Math.PI * 1.32 : Math.PI * 0.32;
      arc(side * w * 0.5, 0, rad * 1.35, rad * 2.1, startA, endA);
    }

    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 185);
    strokeWeight(2 * s);
    line(side * w * 0.5, -h * 0.22, side * (w * 0.5 + 11 * s), -h * 0.44);
    line(side * (w * 0.5 + 11 * s), -h * 0.44, side * (w * 0.5 + 6 * s), -h * 0.56);

    fill(COL_BG[0], COL_BG[1], COL_BG[2], 235);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 205);
    strokeWeight(2 * s);
    rectMode(CENTER);
    rect(0, 0, w, h, 7 * s);

    const visorY = -h * 0.26;
    fill(COL_BG[0], COL_BG[1], COL_BG[2]);
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 210);
    strokeWeight(1.5 * s);
    rect(0, visorY, w * 0.68, 10 * s, 4 * s);

    const eyeShift = Math.sin(totalBeats * TWO_PI) * 3.5 * s;
    fill(snareSnap > 0.3 ? COL_GOLD[0] : COL_WHITE[0],
         snareSnap > 0.3 ? COL_GOLD[1] : COL_WHITE[1],
         snareSnap > 0.3 ? COL_GOLD[2] : COL_WHITE[2]);
    noStroke();
    circle(-7 * s + eyeShift, visorY, (4 + kickPunch * 2) * s);
    circle(7 * s + eyeShift, visorY, (4 + kickPunch * 2) * s);

    const coneY = h * 0.16;
    const coneR = (11 + kickPunch * 3.5) * s;
    noFill();
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 180 + kickPunch * 75);
    strokeWeight(1.8 * s);
    circle(0, coneY, coneR * 2);

    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 140 + kickPunch * 110);
    strokeWeight(1.2 * s);
    circle(0, coneY, coneR * 1.15);

    fill(beatInBar === 0 ? COL_GOLD[0] : COL_CYAN[0],
         beatInBar === 0 ? COL_GOLD[1] : COL_CYAN[1],
         beatInBar === 0 ? COL_GOLD[2] : COL_CYAN[2]);
    noStroke();
    circle(0, coneY, (4 + kickPunch * 3) * s);
    pop();
  }

  function drawRobotSpeakers(ballX, ballY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale) {
    const s = stageScale * 2.0;
    const offsetX = Math.max(145 * stageScale, width * 0.25);
    const spkY = Math.max(155, ballY + 20 * stageScale);

    drawSingleRobotSpeaker(ballX - offsetX, spkY, -1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, s);
    drawSingleRobotSpeaker(ballX + offsetX, spkY, 1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, s);
  }

  function drawDiscoBall(assets, by, totalBeats, beatInBar, kickPunch, stageScale) {
    const bx = width * 0.5;
    const r = (42 + kickPunch * 5.5) * stageScale;
    const spin = totalBeats * 0.35;

    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 95);
    strokeWeight(1.2);
    line(bx, 0, bx, by - r);

    const beamReach = Math.max(width, height) * 0.95;
    const sweepYaw = Math.sin(totalBeats * HALF_PI * 0.5) * 0.35;

    for (let i = 0; i < assets.beamDirs.length; i++) {
      const b = assets.beamDirs[i];
      const ca = Math.cos(spin + sweepYaw);
      const sa = Math.sin(spin + sweepYaw);
      const rx = b.dx * ca - b.dz * sa;
      const rz = b.dx * sa + b.dz * ca;

      const persp = 1.0 + rz * 0.35;
      const endX = bx + rx * beamReach * persp;
      const endY = by + b.dy * beamReach;

      const shimmer = 0.55 + 0.45 * Math.sin(totalBeats * Math.PI + i * 0.9);
      const rayAlpha = (34 + kickPunch * 45) * shimmer;

      if (beatInBar === 0 && kickPunch > 0.25) {
        stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], rayAlpha * 1.15);
      } else if (b.isGold) {
        stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], rayAlpha * 0.85);
      } else {
        stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], rayAlpha);
      }

      strokeWeight(1.0 + kickPunch * 0.35);
      line(bx, by, endX, endY);
    }

    push();
    translate(bx, by);
    fill(COL_BG[0], COL_BG[1], COL_BG[2]);
    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 220);
    strokeWeight(1.8);
    circle(0, 0, r * 2);

    noFill();
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 150);
    strokeWeight(1.2);
    for (const lat of [-0.65, -0.32, 0, 0.32, 0.65]) {
      const ly = lat * r;
      const lw = Math.sqrt(Math.max(0, r * r - ly * ly)) * 2;
      ellipse(0, ly, lw, Math.max(4, Math.abs(lat) * 12 * stageScale));
    }

    const numMeridians = 8;
    for (let m = 0; m < numMeridians; m++) {
      const phase = (m / numMeridians) * Math.PI + spin;
      const mw = Math.abs(Math.cos(phase)) * r * 2;
      stroke(m % 2 === 0 ? COL_WHITE[0] : COL_GOLD[0],
             m % 2 === 0 ? COL_WHITE[1] : COL_GOLD[1],
             m % 2 === 0 ? COL_WHITE[2] : COL_GOLD[2], 165);
      strokeWeight(1.2);
      ellipse(0, 0, Math.max(2, mw), r * 2);
    }
    pop();
  }

  function drawBeachBoatRig(boatX, waterY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale) {
    const bs = stageScale * 0.78;
    const driftX = Math.sin(totalBeats * TWO_PI / 128.0) * 140 * bs;
    const bobY = Math.sin(totalBeats * Math.PI) * 2.5 * bs;
    const rockAngle = Math.sin(totalBeats * HALF_PI) * 0.032;
    const hullHalfW = Math.min(width * 0.34, 210 * bs);
    const hullH = 18 * bs;
    const clampedX = constrain(boatX + driftX, hullHalfW + 8 * bs, width - hullHalfW - 8 * bs);

    push();
    translate(clampedX, waterY + bobY);
    rotate(rockAngle);

    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.5 * bs);
    line(-hullHalfW * 0.72, -hullH * 0.4, -hullHalfW * 0.72, -32 * bs);
    line(hullHalfW * 0.72, -hullH * 0.4, hullHalfW * 0.72, -32 * bs);

    fill(248, 244, 235);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.5 * bs);
    beginShape();
    vertex(-hullHalfW, -hullH * 0.55);
    vertex(hullHalfW, -hullH * 0.55);
    vertex(hullHalfW * 0.78, hullH * 0.55);
    vertex(-hullHalfW * 0.78, hullH * 0.55);
    endShape(CLOSE);

    stroke(220, 95, 55);
    strokeWeight(2 * bs);
    line(-hullHalfW * 0.92, -hullH * 0.1, hullHalfW * 0.92, -hullH * 0.1);

    const deckY = -hullH * 0.55 - 22 * bs;
    drawSmileyDJBooth(0, deckY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, bs * 0.92);

    const spkOffsetX = Math.min(hullHalfW * 0.68, 130 * bs);
    drawSingleRobotSpeaker(-spkOffsetX, deckY - 18 * bs, -1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, bs * 1.15);
    drawSingleRobotSpeaker(spkOffsetX, deckY - 18 * bs, 1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, bs * 1.15);
    pop();
  }

  function drawClubEnvironment(assets, scene, floorY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale) {
    const bg = (scene.palette && scene.palette.bg) || COL_BG;
    background(bg[0], bg[1], bg[2]);

    const ballY = Math.max(115, height * 0.19);
    const djY = ballY + 114 * stageScale;
    drawBackWallDividingLine(djY + 32 * stageScale, beatInBar, kickPunch, stageScale);
    drawRobotSpeakers(width * 0.5, ballY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale);
    drawSmileyDJBooth(width * 0.5, djY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale);
    drawDiscoBall(assets, ballY, totalBeats, beatInBar, kickPunch, stageScale);

    const bounds = (scene.zones && scene.zones.stageBounds) || { xMinFrac: 0.06, xMaxFrac: 0.94 };
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 70 + kickPunch * 35);
    strokeWeight(2);
    line(width * bounds.xMinFrac, floorY, width * bounds.xMaxFrac, floorY);
  }

  function drawBeachEnvironment(assets, scene, floorY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale, critterBars) {
    const horizonY = height * (typeof scene.horizonYFrac === 'number' ? scene.horizonYFrac : 0.56);
    const tideOffset = Math.sin(totalBeats * HALF_PI) * 5 * stageScale;
    const waterTopY = horizonY + tideOffset;
    const secNow = millis() * 0.001;
    const critter = getActiveCritter(totalBeats, scene.critters, critterBars);

    noStroke();
    fill(175, 224, 245);
    rectMode(CORNER);
    rect(0, 0, width, waterTopY);

    const sunFocus = (scene.zones && scene.zones.skyFocus) || { xFrac: 0.80, yFrac: 0.17 };
    const sunX = width * sunFocus.xFrac;
    const sunY = Math.max(92 * stageScale, height * sunFocus.yFrac);
    const sunPulse = kickPunch * 12 * stageScale;
    const sunR = 34 * stageScale + sunPulse;

    fill(255, 214, 72, 95 + kickPunch * 90);
    circle(sunX, sunY, (sunR + 18 * stageScale) * 2);

    fill(255, 200, 40);
    stroke(245, 165, 20);
    strokeWeight(2 * stageScale);
    circle(sunX, sunY, sunR * 2);

    if (critter.name === 'BIRD') {
      drawSoaringBird(critter, totalBeats, stageScale);
    }

    const beatPulse = Math.pow(1.0 - beatPhase, 2.0);
    for (let i = 0; i < assets.clouds.length; i++) {
      const c = assets.clouds[i];
      const cx = (((c.xFrac + secNow * c.speed * 60) % 1.30) + 1.30) % 1.30 - 0.15;
      const px = width * cx;
      const py = height * c.yFrac;
      const beatScale = c.pulseBeat ? (1.0 + beatPulse * 0.14) : 1.0;
      const cs = c.scale * stageScale * beatScale;

      noStroke();
      fill(255, 255, 255, 235);
      ellipse(px, py, 66 * cs, 22 * cs);
      circle(px - 16 * cs, py - 6 * cs, 28 * cs);
      circle(px + 12 * cs, py - 8 * cs, 32 * cs);
    }

    noStroke();
    fill(36, 148, 178);
    rect(0, waterTopY, width, Math.max(0, floorY - waterTopY));

    if (critter.name === 'FISH') {
      drawJumpingFish(critter, totalBeats, waterTopY, stageScale);
    }

    drawBeachBoatRig(width * 0.5, waterTopY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale);

    stroke(190, 242, 252, 150);
    strokeWeight(1.8 * stageScale);
    noFill();
    beginShape();
    for (let x = 0; x <= width; x += 24) {
      const wy = waterTopY + Math.sin(x * 0.025 + totalBeats * Math.PI) * 2.5 * stageScale;
      vertex(x, wy);
    }
    endShape();

    noStroke();
    fill(236, 206, 142);
    rect(0, floorY, width, height - floorY);

    stroke(196, 164, 102);
    strokeWeight(2 * stageScale);
    line(0, floorY, width, floorY);

    if (critter.name === 'CRAB') {
      drawBeachCrab(critter, totalBeats, floorY, stageScale);
    }
  }

  function drawRooftopEnvironment(scene, floorY, totalBeats, beatInBar, kickPunch, stageScale, critterBars) {
    const bg = (scene.palette && scene.palette.bg) || [7, 10, 18];
    background(bg[0], bg[1], bg[2]);

    // Glowing moon with soft halo
    const moonFocus = (scene.zones && scene.zones.skyFocus) || { xFrac: 0.84, yFrac: 0.17 };
    const moonX = width * moonFocus.xFrac;
    const moonY = Math.max(92 * stageScale, height * moonFocus.yFrac);
    const moonR = 26 * stageScale + kickPunch * 3.5 * stageScale;

    noStroke();
    fill(255, 224, 130, 38 + kickPunch * 28);
    circle(moonX, moonY, (moonR + 22 * stageScale) * 2);
    fill(255, 232, 145);
    circle(moonX, moonY, moonR * 2);

    // Critters in rooftop sky
    const critter = getActiveCritter(totalBeats, scene.critters, critterBars);
    if (critter.name === 'DRONE') {
      drawRooftopDrone(critter, totalBeats, kickPunch, stageScale);
    } else if (critter.name === 'OWL') {
      drawRooftopOwl(critter, totalBeats, stageScale);
    }

    // City skyline buildings behind the rooftop railing
    const baseLineY = floorY - 4 * stageScale;
    const bCol = (scene.palette && scene.palette.building) || [14, 22, 38];
    rectMode(CORNER);

    for (let bIdx = 0; bIdx < ROOFTOP_BUILDINGS.length; bIdx++) {
      const b = ROOFTOP_BUILDINGS[bIdx];
      const bx = width * b.xFrac;
      const bw = width * b.wFrac;
      const by = height * b.topFrac;
      const bh = Math.max(20, baseLineY - by);

      noStroke();
      fill(bCol[0], bCol[1], bCol[2]);
      rect(bx, by, bw, bh);

      // Cyan roof edge
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 145);
      strokeWeight(1.5 * stageScale);
      line(bx, by, bx + bw, by);

      // Antenna mast & pulsing gold tip
      if (b.antenna) {
        const antX = bx + bw * 0.5;
        const antTop = by - 26 * stageScale;
        stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 125);
        strokeWeight(1.2 * stageScale);
        line(antX, by, antX, antTop);

        noStroke();
        fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 200 + kickPunch * 55);
        circle(antX, antTop, (5 + kickPunch * 2) * stageScale);
      }

      // Diagonal lit cyan & gold windows
      const cols = 4;
      const stepX = bw / (cols + 1);
      const stepY = 20 * stageScale;
      const rows = Math.floor((bh - 28 * stageScale) / stepY);
      noStroke();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r + c + bIdx) % 3 !== 0) continue;
          const isGoldWin = (r + bIdx) % 4 === 1;
          const winAlpha = isGoldWin
            ? (130 + (beatInBar === 0 ? kickPunch * 90 : 0))
            : (110 + kickPunch * 65);
          fill(
            isGoldWin ? COL_GOLD[0] : COL_CYAN[0],
            isGoldWin ? COL_GOLD[1] : COL_CYAN[1],
            isGoldWin ? COL_GOLD[2] : COL_CYAN[2],
            winAlpha
          );
          const wx = bx + stepX * (c + 0.85);
          const wy = by + 16 * stageScale + r * stepY;
          rect(wx, wy, 4.2 * stageScale, 4.2 * stageScale);
        }
      }
    }

    // Rooftop balustrade / railing
    const railLeft = width * 0.03;
    const railRight = width * 0.97;
    const railTopY = floorY - 22 * stageScale;
    const railMidY = floorY - 8 * stageScale;

    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 130);
    strokeWeight(1.6 * stageScale);
    line(railLeft, railTopY, railRight, railTopY);

    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 145);
    strokeWeight(1.4 * stageScale);
    line(railLeft, railMidY, railRight, railMidY);

    const postCount = 22;
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 95);
    strokeWeight(1.2 * stageScale);
    for (let i = 0; i <= postCount; i++) {
      const px = lerp(railLeft, railRight, i / postCount);
      line(px, railTopY, px, floorY - 2 * stageScale);
    }

    // Stage floor line
    const bounds = (scene.zones && scene.zones.stageBounds) || { xMinFrac: 0.06, xMaxFrac: 0.94 };
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 80 + kickPunch * 35);
    strokeWeight(2);
    line(width * bounds.xMinFrac, floorY, width * bounds.xMaxFrac, floorY);
  }

  function drawVikingShield(x, y, radius, variant, s) {
    const schemes = [
      [[0, 200, 225], [245, 205, 65]],
      [[210, 82, 56], [238, 232, 214]],
      [[64, 178, 165], [245, 185, 55]]
    ];
    const pair = schemes[variant % schemes.length];

    push();
    translate(x, y);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);

    for (let q = 0; q < 4; q++) {
      const col = pair[q % 2];
      fill(col[0], col[1], col[2]);
      arc(0, 0, radius * 2, radius * 2, q * HALF_PI, (q + 1) * HALF_PI, PIE);
    }

    noFill();
    stroke(205, 198, 180);
    strokeWeight(2.0 * s);
    circle(0, 0, radius * 2);

    fill(235, 210, 120);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * s);
    circle(0, 0, radius * 0.52);
    pop();
  }

  function drawVikingTorch(x, baseY, totalBeats, kickPunch, s) {
    const postH = 64 * s;
    const topY = baseY - postH;
    const flicker = Math.sin(totalBeats * TWO_PI * 2.0 + x * 0.05) * 3.5 * s;
    const flameH = (18 + kickPunch * 7) * s;

    push();
    // Warm torchlight halo
    noStroke();
    fill(255, 160, 45, 36 + kickPunch * 38);
    circle(x, topY - 8 * s, (42 + kickPunch * 14) * s);

    // Timber pole & iron brazier
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    fill(96, 62, 38);
    rectMode(CORNER);
    rect(x - 3 * s, topY, 6 * s, postH, 2 * s);

    fill(128, 86, 52);
    quad(
      x - 8 * s, topY - 10 * s,
      x + 8 * s, topY - 10 * s,
      x + 5 * s, topY + 2 * s,
      x - 5 * s, topY + 2 * s
    );

    // Outer & inner flame
    noStroke();
    fill(245, 108, 36, 235);
    beginShape();
    vertex(x - 7 * s, topY - 10 * s);
    bezierVertex(x - 10 * s, topY - 18 * s, x - 3 * s + flicker, topY - 24 * s, x + flicker * 0.6, topY - 10 * s - flameH);
    bezierVertex(x + 5 * s + flicker, topY - 24 * s, x + 10 * s, topY - 18 * s, x + 7 * s, topY - 10 * s);
    endShape(CLOSE);

    fill(255, 215, 75);
    beginShape();
    vertex(x - 4 * s, topY - 10 * s);
    bezierVertex(x - 5 * s, topY - 16 * s, x - 1 * s + flicker * 0.5, topY - 19 * s, x + flicker * 0.4, topY - 10 * s - flameH * 0.62);
    bezierVertex(x + 3 * s + flicker * 0.5, topY - 19 * s, x + 5 * s, topY - 16 * s, x + 4 * s, topY - 10 * s);
    endShape(CLOSE);
    pop();
  }

  function drawVikingLongship(x, waterY, totalBeats, stageScale) {
    const s = stageScale * 0.92;
    const driftX = Math.sin(totalBeats * TWO_PI / 96.0) * 28 * s;
    const bobY = Math.sin(totalBeats * Math.PI) * 2.2 * s;
    const rock = Math.sin(totalBeats * HALF_PI) * 0.028;

    push();
    translate(x + driftX, waterY + bobY);
    rotate(rock);

    // Mast & billowing striped square sail
    stroke(90, 58, 34);
    strokeWeight(3.2 * s);
    line(0, -4 * s, 0, -68 * s);

    const sailW = 46 * s;
    const sailTop = -62 * s;
    const sailBot = -22 * s;
    const stripes = 6;
    const stripeW = sailW / stripes;
    noStroke();
    for (let i = 0; i < stripes; i++) {
      const sx = -sailW * 0.5 + i * stripeW;
      fill(i % 2 === 0 ? 205 : 245, i % 2 === 0 ? 74 : 240, i % 2 === 0 ? 52 : 230);
      rectMode(CORNER);
      rect(sx, sailTop, stripeW + 0.5, sailBot - sailTop);
    }
    noFill();
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    rectMode(CORNER);
    rect(-sailW * 0.5, sailTop, sailW, sailBot - sailTop);

    // Carved dragon-head prow (left) & curled stern (right)
    fill(108, 70, 42);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    beginShape();
    vertex(-48 * s, -4 * s);
    vertex(-58 * s, -22 * s);
    vertex(-66 * s, -26 * s);
    vertex(-56 * s, -31 * s);
    vertex(-49 * s, -24 * s);
    vertex(-38 * s, -4 * s);
    endShape(CLOSE);

    beginShape();
    vertex(46 * s, -4 * s);
    vertex(55 * s, -22 * s);
    vertex(48 * s, -27 * s);
    vertex(40 * s, -16 * s);
    vertex(36 * s, -4 * s);
    endShape(CLOSE);

    // Wooden hull
    fill(96, 62, 38);
    beginShape();
    vertex(-50 * s, -6 * s);
    vertex(48 * s, -6 * s);
    vertex(34 * s, 10 * s);
    vertex(-36 * s, 10 * s);
    endShape(CLOSE);

    // Shields along gunwale
    for (let i = 0; i < 4; i++) {
      drawVikingShield((-24 + i * 16) * s, -1 * s, 6.2 * s, i, s * 0.72);
    }
    pop();
  }

  function drawVikingSkyAndMountains(scene, horizonY, totalBeats, kickPunch, stageScale) {
    const bg = (scene.palette && scene.palette.bg) || [8, 13, 22];
    background(bg[0], bg[1], bg[2]);

    // Twinkling Nordic stars (deterministic golden-angle scatter)
    noStroke();
    for (let i = 0; i < 30; i++) {
      const sx = (((i * 0.6180339887) % 1) * 0.94 + 0.03) * width;
      const sy = (((i * 0.3819660113) % 1) * 0.72 + 0.06) * horizonY;
      const tw = 0.45 + 0.55 * Math.sin(totalBeats * Math.PI * 0.5 + i * 1.7);
      fill(235, 246, 255, (90 + tw * 135) * (0.85 + kickPunch * 0.25));
      circle(sx, sy, (1.4 + (i % 3) * 0.6) * stageScale);
    }

    // Glowing full moon
    const moonFocus = (scene.zones && scene.zones.skyFocus) || { xFrac: 0.72, yFrac: 0.16 };
    const moonX = width * moonFocus.xFrac;
    const moonY = Math.max(76 * stageScale, height * moonFocus.yFrac);
    const moonR = 25 * stageScale + kickPunch * 3.0 * stageScale;
    noStroke();
    fill(255, 226, 135, 36 + kickPunch * 28);
    circle(moonX, moonY, (moonR + 22 * stageScale) * 2);
    fill(255, 232, 152);
    circle(moonX, moonY, moonR * 2);

    // Aurora Borealis ribbons
    const aurora = (scene.palette && scene.palette.aurora) || [65, 245, 175];
    noFill();
    for (let band = 0; band < 2; band++) {
      const baseY = horizonY * (band === 0 ? 0.38 : 0.50);
      const col = band === 0 ? aurora : COL_CYAN;
      const startX = band === 0 ? 0 : width * 0.56;
      const endX = band === 0 ? width * 0.50 : width;

      for (const pass of [
        { weight: 10 * stageScale, alpha: 34 + kickPunch * 24 },
        { weight: 2.2 * stageScale, alpha: 165 + kickPunch * 65 }
      ]) {
        stroke(col[0], col[1], col[2], pass.alpha);
        strokeWeight(pass.weight);
        beginShape();
        for (let x = startX; x <= endX + 12; x += 18) {
          const cx = Math.min(x, endX);
          const wave = Math.sin(cx * 0.012 + totalBeats * 0.45 + band * 1.8) * 18 * stageScale
                     + Math.cos(cx * 0.022 - totalBeats * 0.30) * 8 * stageScale;
          vertex(cx, baseY + wave);
        }
        endShape();
      }
    }

    // Snow-capped Nordic mountains on left and right flanks
    const peaks = [
      { x0: -0.02, xPeak: 0.12, x1: 0.28, hFrac: 0.21 },
      { x0: 0.16, xPeak: 0.29, x1: 0.42, hFrac: 0.13 },
      { x0: 0.58, xPeak: 0.72, x1: 0.85, hFrac: 0.12 },
      { x0: 0.74, xPeak: 0.89, x1: 1.03, hFrac: 0.20 }
    ];
    for (const pk of peaks) {
      const x0 = width * pk.x0;
      const xp = width * pk.xPeak;
      const x1 = width * pk.x1;
      const yp = horizonY - height * pk.hFrac;

      fill(22, 34, 52);
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 95);
      strokeWeight(1.4 * stageScale);
      triangle(x0, horizonY, xp, yp, x1, horizonY);

      // Snow cap
      const capFrac = 0.30;
      const lx = lerp(xp, x0, capFrac);
      const rx = lerp(xp, x1, capFrac);
      const ly = lerp(yp, horizonY, capFrac);
      noStroke();
      fill(232, 244, 255);
      beginShape();
      vertex(xp, yp);
      vertex(rx, ly);
      vertex(lerp(xp, rx, 0.52), ly + 6 * stageScale);
      vertex(xp, ly - 2 * stageScale);
      vertex(lerp(xp, lx, 0.52), ly + 5 * stageScale);
      vertex(lx, ly);
      endShape(CLOSE);
    }

    // Pine tree silhouettes along left & right foothills
    const treeFracs = [0.03, 0.07, 0.11, 0.16, 0.84, 0.89, 0.93, 0.97];
    for (let i = 0; i < treeFracs.length; i++) {
      const tx = width * treeFracs[i];
      const th = (24 + (i % 3) * 8) * stageScale;
      const tw = 11 * stageScale;
      fill(16, 28, 42);
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 80);
      strokeWeight(1.1 * stageScale);
      triangle(tx - tw, horizonY, tx, horizonY - th, tx + tw, horizonY);
    }
  }

  function drawVikingEnvironment(scene, floorY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale, critterBars) {
    const horizonY = height * (typeof scene.horizonYFrac === 'number' ? scene.horizonYFrac : 0.45);
    const critter = getActiveCritter(totalBeats, scene.critters, critterBars);

    drawVikingSkyAndMountains(scene, horizonY, totalBeats, kickPunch, stageScale);

    if (critter.name === 'RAVEN') {
      drawNordicRaven(critter, totalBeats, stageScale);
    }

    // Fjord water band
    const waterCol = (scene.palette && scene.palette.water) || [16, 48, 72];
    noStroke();
    fill(waterCol[0], waterCol[1], waterCol[2]);
    rectMode(CORNER);
    rect(0, horizonY, width, Math.max(0, floorY - horizonY));

    // Gentle fjord ripples
    stroke(140, 220, 240, 55);
    strokeWeight(1.2 * stageScale);
    for (let r = 0; r < 4; r++) {
      const ry = lerp(horizonY + 12 * stageScale, floorY - 38 * stageScale, r / 3);
      const shift = Math.sin(totalBeats * HALF_PI + r * 1.4) * 18 * stageScale;
      line(width * 0.14 + shift, ry, width * 0.34 + shift, ry);
      line(width * 0.66 - shift, ry + 5 * stageScale, width * 0.88 - shift, ry + 5 * stageScale);
    }

    // Viking longship on the fjord
    drawVikingLongship(width * 0.74, horizonY + (floorY - horizonY) * 0.34, totalBeats, stageScale);

    if (critter.name === 'SALMON') {
      drawFjordSalmon(critter, totalBeats, horizonY + (floorY - horizonY) * 0.42, stageScale);
    }

    // Wooden dock floor below floorY
    noStroke();
    fill(38, 25, 16);
    rect(0, floorY, width, height - floorY);

    stroke(72, 48, 30, 140);
    strokeWeight(1.2 * stageScale);
    for (let p = 1; p <= 3; p++) {
      const py = floorY + (height - floorY) * (p / 4);
      line(0, py, width, py);
    }

    // Wooden Nordic railing with mounted Viking shields on left and right sides
    const railTopY = floorY - 24 * stageScale;
    const railLowY = floorY - 9 * stageScale;
    const wings = [
      { x0: width * 0.03, x1: width * 0.31, shieldCount: 3, offset: 0 },
      { x0: width * 0.69, x1: width * 0.97, shieldCount: 3, offset: 1 }
    ];
    for (const w of wings) {
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(4.5 * stageScale);
      line(w.x0, railTopY, w.x1, railTopY);
      line(w.x0, railLowY, w.x1, railLowY);
      stroke(96, 62, 38);
      strokeWeight(2.6 * stageScale);
      line(w.x0, railTopY, w.x1, railTopY);
      line(w.x0, railLowY, w.x1, railLowY);

      for (let i = 0; i <= 3; i++) {
        const px = lerp(w.x0, w.x1, i / 3);
        stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
        strokeWeight(5 * stageScale);
        line(px, railTopY - 4 * stageScale, px, floorY);
        stroke(96, 62, 38);
        strokeWeight(3 * stageScale);
        line(px, railTopY - 4 * stageScale, px, floorY);
      }

      for (let i = 0; i < w.shieldCount; i++) {
        const sx = lerp(w.x0 + 26 * stageScale, w.x1 - 26 * stageScale, i / (w.shieldCount - 1));
        drawVikingShield(sx, railTopY + 7 * stageScale, 12 * stageScale, i + w.offset, stageScale * 0.95);
      }
    }

    // Flanking torches
    drawVikingTorch(width * 0.075, floorY, totalBeats, kickPunch, stageScale);
    drawVikingTorch(width * 0.925, floorY, totalBeats, kickPunch, stageScale);

    // Midground Nordic DJ deck + dragon-head posts + 1 DJ + 2 speakers (above the 3 dancers)
    const djX = width * 0.50;
    const djY = Math.min(height * 0.42, floorY - 248 * stageScale);
    const tableW = 240 * stageScale;
    const tableY = djY + 26 * stageScale;

    // Wooden DJ table & legs
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * stageScale);
    fill(96, 62, 38);
    rectMode(CENTER);
    rect(djX, tableY, tableW, 10 * stageScale, 3 * stageScale);
    for (const side of [-1, 1]) {
      const postX = djX + side * (tableW * 0.46);
      rect(postX, tableY + 34 * stageScale, 8 * stageScale, 68 * stageScale, 2 * stageScale);
      // Carved dragon-head post finial
      beginShape();
      vertex(postX - side * 5 * stageScale, tableY - 2 * stageScale);
      vertex(postX - side * 12 * stageScale, tableY - 20 * stageScale);
      vertex(postX + side * 6 * stageScale, tableY - 26 * stageScale);
      vertex(postX + side * 10 * stageScale, tableY - 14 * stageScale);
      vertex(postX + side * 4 * stageScale, tableY - 2 * stageScale);
      endShape(CLOSE);
    }

    drawSingleRobotSpeaker(djX - 84 * stageScale, djY + 2 * stageScale, -1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 1.12);
    drawSingleRobotSpeaker(djX + 84 * stageScale, djY + 2 * stageScale, 1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 1.12);
    drawSmileyDJBooth(djX, djY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 0.96, { vikingHelmet: true });

    // Stage floor glow line
    const bounds = (scene.zones && scene.zones.stageBounds) || { xMinFrac: 0.06, xMaxFrac: 0.94 };
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 75 + kickPunch * 40);
    strokeWeight(2);
    line(width * bounds.xMinFrac, floorY, width * bounds.xMaxFrac, floorY);

    if (critter.name === 'FOX') {
      drawArcticFox(critter, totalBeats, floorY, stageScale);
    }
  }

  function drawImageBackdropEnvironment(scene, loadedImages, floorY, kickPunch) {
    const bg = (scene.palette && scene.palette.bg) || COL_BG;
    background(bg[0], bg[1], bg[2]);

    const img = scene.imageRef ? loadedImages[scene.imageRef] : null;
    if (img && img.width > 0 && img.height > 0) {
      const scaleCover = Math.max(width / img.width, height / img.height);
      const dw = img.width * scaleCover;
      const dh = img.height * scaleCover;
      imageMode(CENTER);
      image(img, width * 0.5, height * 0.5, dw, dh);
    }

    // Subtle beat-reactive floor line & stage glow overlay
    const primary = (scene.palette && scene.palette.primary) || COL_CYAN;
    const bounds = (scene.zones && scene.zones.stageBounds) || { xMinFrac: 0.06, xMaxFrac: 0.94 };
    stroke(primary[0], primary[1], primary[2], 85 + kickPunch * 65);
    strokeWeight(2);
    line(width * bounds.xMinFrac, floorY, width * bounds.xMaxFrac, floorY);
  }

  function renderStage(assets, scene, loadedImages, clockSnap, stageScale, critterBars, flashPulse) {
    const floorY = height * (typeof scene.floorYFrac === 'number' ? scene.floorYFrac : 0.80);
    const kickPunch = Math.pow(1.0 - clockSnap.beatPhase, 3.0);
    const isSnare = (clockSnap.beatInBar === 1 || clockSnap.beatInBar === 3);
    const snareSnap = isSnare ? Math.pow(1.0 - clockSnap.beatPhase, 3.2) : 0.0;

    if (scene.mode === 'image' && scene.imageRef && loadedImages[scene.imageRef]) {
      drawImageBackdropEnvironment(scene, loadedImages, floorY, kickPunch);
    } else if (scene.id === 'BEACH') {
      drawBeachEnvironment(
        assets, scene, floorY, clockSnap.totalBeats, clockSnap.beatPhase,
        clockSnap.beatInBar, kickPunch, snareSnap, stageScale, critterBars
      );
    } else if (scene.id === 'ROOFTOP') {
      drawRooftopEnvironment(
        scene, floorY, clockSnap.totalBeats, clockSnap.beatInBar, kickPunch, stageScale, critterBars
      );
    } else if (scene.id === 'VIKING') {
      drawVikingEnvironment(
        scene, floorY, clockSnap.totalBeats, clockSnap.beatPhase,
        clockSnap.beatInBar, kickPunch, snareSnap, stageScale, critterBars
      );
    } else {
      drawClubEnvironment(
        assets, scene, floorY, clockSnap.totalBeats, clockSnap.beatPhase,
        clockSnap.beatInBar, kickPunch, snareSnap, stageScale
      );
    }

    // Brief flash accent when Random Dance or scene trigger fires
    if (flashPulse > 0.01) {
      const accent = (scene.palette && scene.palette.accent) || COL_GOLD;
      noStroke();
      fill(accent[0], accent[1], accent[2], flashPulse * 48);
      rectMode(CORNER);
      rect(0, 0, width, height);
    }

    return { floorY, kickPunch, snareSnap };
  }

  global.StageRenderer = {
    createStageAssets,
    renderStage
  };
})(window);
