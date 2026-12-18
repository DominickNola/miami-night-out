// Modular stage renderer for CLUB, BEACH, ROOFTOP, VIKING, TOKYO, SALSA, critters, and Stage-3 image backdrops

(function (global) {
  const COL_BG = [5, 6, 10];
  const COL_CYAN = [0, 240, 255];
  const COL_GOLD = [255, 195, 35];
  const COL_WHITE = [245, 248, 255];
  const COL_INK = [20, 24, 34];

  const ROOFTOP_BUILDINGS = [
    { xFrac: 0.01, wFrac: 0.14, topFrac: 0.48, antenna: true },
    { xFrac: 0.14, wFrac: 0.12, topFrac: 0.56, antenna: false },
    { xFrac: 0.26, wFrac: 0.15, topFrac: 0.43, antenna: false },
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

  function drawStrayRobotCat(critter, totalBeats, floorY, stageScale, kickPunch) {
    const { t, dir } = critter;
    const s = stageScale * 1.05;
    const motion = scurryWithGroove(t);
    const catY = floorY + Math.min(23 * s, (height - floorY) * 0.29);
    const startX = (dir > 0) ? -34 * s : width + 34 * s;
    const endX = (dir > 0) ? width + 34 * s : -34 * s;
    const catX = lerp(startX, endX, motion.frac);

    const shakePhase = totalBeats * TWO_PI * (motion.scurrying ? 3.0 : 2.0);
    const grooveShakeX = motion.scurrying ? 0 : Math.sin(shakePhase) * 3.5 * s;
    const grooveBounceY = motion.scurrying
      ? Math.abs(Math.sin(shakePhase)) * 2.2 * s
      : Math.abs(Math.sin(totalBeats * TWO_PI)) * 3.8 * s;
    const grooveTilt = motion.scurrying
      ? Math.sin(shakePhase) * 0.04
      : Math.sin(shakePhase) * 0.13;
    const legSwing = motion.scurrying
      ? Math.sin(shakePhase) * 4.8 * s
      : Math.sin(totalBeats * TWO_PI) * 1.4 * s;
    const tailAngle = Math.sin(totalBeats * TWO_PI * 1.5) * 0.38;

    push();
    translate(catX + grooveShakeX, catY - grooveBounceY);
    rotate(grooveTilt);
    scale(dir, 1);

    // Articulated cyber tail with glowing tip
    push();
    translate(-10 * s, -2 * s);
    rotate(-0.45 + tailAngle);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    strokeWeight(2.2 * s);
    noFill();
    beginShape();
    vertex(0, 0);
    vertex(-7 * s, -6 * s);
    vertex(-12 * s, -12 * s);
    endShape();
    noStroke();
    fill(255, 55, 165, 210 + kickPunch * 45);
    circle(-12 * s, -12 * s, 3.6 * s);
    pop();

    // Mechanical legs
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    strokeWeight(2.0 * s);
    strokeCap(ROUND);
    line(-6 * s, 3 * s, -7 * s + legSwing, 9 * s);
    line(-2 * s, 3 * s, -1 * s - legSwing, 9 * s);
    line(4 * s, 3 * s, 3 * s + legSwing, 9 * s);
    line(8 * s, 3 * s, 9 * s - legSwing, 9 * s);

    // Metallic chassis + pointed cyber ears
    fill(24, 32, 52);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    strokeWeight(1.8 * s);
    rectMode(CENTER);
    rect(0, 0, 20 * s, 9.5 * s, 4 * s);
    triangle(5 * s, -4 * s, 7 * s, -11 * s, 10.5 * s, -4 * s);
    triangle(9 * s, -4 * s, 12.5 * s, -10.5 * s, 14.5 * s, -3.5 * s);
    ellipse(9.5 * s, -2 * s, 10.5 * s, 8.5 * s);

    // Glowing gold visor eyes & neon collar
    stroke(255, 55, 165);
    strokeWeight(2.0 * s);
    line(5.5 * s, -3 * s, 5.5 * s, 3 * s);
    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 220 + kickPunch * 35);
    rect(11 * s, -2.5 * s, 6.0 * s, 2.4 * s, 1 * s);
    pop();
  }

  function drawLurkingMouse(critter, totalBeats, floorY, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.02;
    // Lurks in from one side of the alley, pauses to twitch & peek, then darts back
    const edgeStart = (dir > 0) ? width * 0.04 : width * 0.96;
    const peekSpot = (dir > 0) ? width * 0.24 : width * 0.76;
    let frac;
    let lurking = false;
    if (t < 0.28) {
      const u = t / 0.28;
      frac = u * u * (3 - 2 * u);
    } else if (t < 0.72) {
      frac = 1.0;
      lurking = true;
    } else {
      const u = 1.0 - (t - 0.72) / 0.28;
      frac = u * u * (3 - 2 * u);
    }

    const mouseX = lerp(edgeStart, peekSpot, frac);
    const mouseY = floorY + Math.min(18 * s, (height - floorY) * 0.22);
    const faceDir = (t >= 0.72) ? -dir : dir;
    const twitchX = lurking ? Math.sin(totalBeats * TWO_PI * 3.0) * 2.5 * s : 0;
    const hopY = lurking
      ? Math.abs(Math.sin(totalBeats * TWO_PI * 1.5)) * 2.5 * s
      : Math.abs(Math.sin(totalBeats * TWO_PI * 4.0)) * 2.0 * s;

    push();
    translate(mouseX + twitchX, mouseY - hopY);
    scale(faceDir, 1);

    // Curled tail
    noFill();
    stroke(255, 55, 165, 200);
    strokeWeight(1.6 * s);
    const tailSwish = Math.sin(totalBeats * TWO_PI * 2.0) * 3.0 * s;
    bezier(-6 * s, 1 * s, -12 * s, 2 * s, -15 * s, -4 * s + tailSwish, -19 * s, -2 * s + tailSwish);

    // Body + round ears
    fill(42, 48, 72);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 210);
    strokeWeight(1.6 * s);
    ellipse(0, 0, 14 * s, 8 * s);
    circle(3.5 * s, -4.5 * s, 5.2 * s);
    circle(5.5 * s, -4.2 * s, 4.6 * s);

    // Glowing eye & neon whiskers
    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    circle(4.8 * s, -1.2 * s, 2.0 * s);
    fill(255, 55, 165);
    circle(7.4 * s, -0.2 * s, 2.2 * s);
    pop();
  }

  function drawAlleyBats(critter, totalBeats, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.02;
    for (let b = 0; b < 3; b++) {
      const localT = constrain(t * 1.18 - b * 0.09, 0, 1);
      if (localT <= 0 || localT >= 1) continue;
      const startX = (dir > 0) ? -26 * s : width + 26 * s;
      const endX = (dir > 0) ? width + 26 * s : -26 * s;
      const x = lerp(startX, endX, localT);
      const y = lerp(height * 0.12, height * 0.27, 0.45 + 0.30 * Math.sin(localT * TWO_PI + b * 1.1))
              + Math.sin(totalBeats * TWO_PI + b * 1.6) * 5 * s;
      const flap = Math.sin(totalBeats * TWO_PI * 2.5 + b * 1.3) * 6.5 * s;

      push();
      translate(x, y);
      scale(dir * (0.95 - b * 0.1), 0.95 - b * 0.1);
      stroke(b % 2 === 0 ? 255 : 0, b % 2 === 0 ? 55 : 240, b % 2 === 0 ? 165 : 255, 220);
      strokeWeight(2.0 * s);
      fill(16, 18, 34);
      beginShape();
      vertex(-14 * s, -2 * s + flap);
      vertex(-6 * s, -4 * s);
      vertex(0, 0);
      vertex(6 * s, -4 * s);
      vertex(14 * s, -2 * s + flap);
      vertex(6 * s, 3 * s);
      vertex(0, 1.5 * s);
      vertex(-6 * s, 3 * s);
      endShape(CLOSE);

      noStroke();
      fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
      circle(-1.8 * s, -0.5 * s, 1.6 * s);
      circle(1.8 * s, -0.5 * s, 1.6 * s);
      pop();
    }
  }

  function drawTropicalBird(critter, totalBeats, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.12;
    const startX = (dir > 0) ? -32 * s : width + 32 * s;
    const endX = (dir > 0) ? width + 32 * s : -32 * s;
    const x = lerp(startX, endX, t);
    const y = lerp(height * 0.16, height * 0.30, 0.5 + 0.32 * Math.sin(t * TWO_PI))
            + Math.sin(totalBeats * Math.PI * 0.8) * 5 * s;
    const flap = Math.sin(totalBeats * TWO_PI * 1.8) * 7 * s;

    push();
    translate(x, y);
    rotate(Math.cos(t * TWO_PI) * 0.14 * dir);
    scale(dir, 1);

    // Long colorful tail feathers
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    fill(36, 168, 198);
    triangle(-6 * s, 1 * s, -22 * s, -2 * s, -20 * s, 4 * s);
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    triangle(-6 * s, 2 * s, -19 * s, 3 * s, -17 * s, 7 * s);

    // Scarlet body + gold/turquoise wing
    fill(212, 42, 54);
    ellipse(0, 0, 16 * s, 8.5 * s);
    fill(36, 168, 198);
    beginShape();
    vertex(-4 * s, -2 * s);
    vertex(2 * s, -10 * s + flap);
    vertex(7 * s, -2 * s);
    endShape(CLOSE);

    // Cream cheek & curved parrot beak
    fill(248, 240, 220);
    noStroke();
    circle(5.5 * s, -1.2 * s, 4.5 * s);
    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    circle(6.2 * s, -1.4 * s, 1.8 * s);
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    triangle(7.5 * s, -2 * s, 12 * s, 0.5 * s, 7.5 * s, 2 * s);
    pop();
  }

  function drawStudioPup(critter, totalBeats, floorY, stageScale) {
    const { t, dir } = critter;
    const s = stageScale * 1.05;
    const motion = scurryWithGroove(t);
    const pupY = floorY + Math.min(24 * s, (height - floorY) * 0.30);
    const startX = (dir > 0) ? -32 * s : width + 32 * s;
    const endX = (dir > 0) ? width + 32 * s : -32 * s;
    const pupX = lerp(startX, endX, motion.frac);

    const shakePhase = totalBeats * TWO_PI * (motion.scurrying ? 3.0 : 2.0);
    const grooveShakeX = motion.scurrying ? 0 : Math.sin(shakePhase) * 3.5 * s;
    const grooveBounceY = motion.scurrying
      ? Math.abs(Math.sin(shakePhase)) * 3.0 * s
      : Math.abs(Math.sin(totalBeats * TWO_PI)) * 4.5 * s;
    const grooveTilt = motion.scurrying
      ? Math.sin(shakePhase) * 0.05
      : Math.sin(shakePhase) * 0.14;
    const legSwing = motion.scurrying
      ? Math.sin(shakePhase) * 5.0 * s
      : Math.sin(totalBeats * TWO_PI) * 1.6 * s;
    const tailWag = Math.sin(totalBeats * TWO_PI * 2.4) * 5.0 * s;

    push();
    translate(pupX + grooveShakeX, pupY - grooveBounceY);
    rotate(grooveTilt);
    scale(dir, 1);

    // Paws & legs
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.2 * s);
    strokeCap(ROUND);
    line(-6 * s, 3 * s, -7 * s + legSwing, 9 * s);
    line(-2 * s, 3 * s, -1 * s - legSwing, 9 * s);
    line(4 * s, 3 * s, 3 * s + legSwing, 9 * s);
    line(8 * s, 3 * s, 9 * s - legSwing, 9 * s);

    // Wagging tail
    noFill();
    stroke(196, 134, 68);
    strokeWeight(2.8 * s);
    line(-9 * s, -1 * s, -16 * s, -7 * s + tailWag * 0.45);

    // Warm golden-tan pup body + head
    fill(226, 168, 92);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    ellipse(0, 0, 19 * s, 10.5 * s);
    ellipse(9.5 * s, -3 * s, 11.5 * s, 9.5 * s);

    // Crimson studio bandana collar & floppy ear
    stroke(196, 36, 48);
    strokeWeight(2.4 * s);
    line(5.5 * s, -3.5 * s, 5.5 * s, 3.5 * s);

    fill(142, 88, 44);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.6 * s);
    ellipse(6.8 * s, -2.5 * s + grooveBounceY * 0.15, 4.5 * s, 8.2 * s);

    // Eye & nose
    noStroke();
    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    circle(11.8 * s, -4 * s, 2.2 * s);
    circle(15.2 * s, -2.2 * s, 2.6 * s);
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

  // Static rear-facing dual CDJ-3000 + center club mixer hardware setup
  function drawCDJ3000Rig(deckY, s) {
    rectMode(CENTER);

    // Slim dark riser deck shelf supporting the two CDJ-3000s and center mixer
    fill(26, 30, 38, 245);
    stroke(102, 118, 138, 185);
    strokeWeight(1.1 * s);
    rect(0, deckY + 7.2 * s, 102 * s, 2.4 * s, 1.0 * s);

    // Dual AlphaTheta / Pioneer CDJ-3000 players flanking the mixer (rear view matching reference)
    const pw = 30 * s;
    const ph = 11.0 * s;
    for (const side of [-1, 1]) {
      const px = side * 34.5 * s;

      // Rubber isolation feet under player corners
      noStroke();
      fill(12, 14, 18);
      rect(px - pw * 0.34, deckY + 5.7 * s, 5.2 * s, 1.8 * s, 0.6 * s);
      rect(px + pw * 0.34, deckY + 5.7 * s, 5.2 * s, 1.8 * s, 0.6 * s);

      // Left jog wheel rim & right tempo fader knob peeking cleanly above shoulders
      fill(24, 28, 34);
      stroke(84, 94, 110);
      strokeWeight(0.8 * s);
      rect(px - pw * 0.36, deckY - 6.0 * s, 4.4 * s, 2.2 * s, 0.8 * s);
      rect(px + pw * 0.40, deckY - 5.8 * s, 2.0 * s, 1.8 * s, 0.5 * s);

      // Raised angled rear touchscreen hood with white AlphaTheta / Pioneer swirl mark
      fill(28, 32, 40);
      stroke(98, 108, 126);
      strokeWeight(0.9 * s);
      rect(px, deckY - 6.8 * s, 15.2 * s, 3.8 * s, 0.8 * s);
      noFill();
      stroke(236, 242, 250, 220);
      strokeWeight(0.95 * s);
      arc(px - 0.8 * s, deckY - 6.8 * s, 3.4 * s, 2.4 * s, Math.PI * 0.4, Math.PI * 1.75);
      arc(px + 0.8 * s, deckY - 6.8 * s, 3.4 * s, 2.4 * s, -Math.PI * 0.6, Math.PI * 0.75);

      // Matte-black CDJ-3000 rear chassis
      fill(18, 20, 26, 250);
      stroke(90, 100, 116);
      strokeWeight(1.0 * s);
      rect(px, deckY, pw, ph, 1.6 * s);

      // Left power switch + iconic bright blue IEC AC IN connector
      noStroke();
      fill(32, 36, 44);
      rect(px - 11.4 * s, deckY - 0.6 * s, 2.6 * s, 2.4 * s, 0.4 * s);
      fill(26, 118, 226);
      rect(px - 7.8 * s, deckY + 2.4 * s, 4.4 * s, 2.8 * s, 0.6 * s);
      fill(12, 16, 24);
      rect(px - 7.8 * s, deckY + 2.4 * s, 2.4 * s, 1.4 * s);

      // White-framed AUDIO OUT (red/white RCA) + DIGITAL OUT (orange coax)
      noFill();
      stroke(202, 210, 222, 195);
      strokeWeight(0.65 * s);
      rect(px - 2.6 * s, deckY - 0.8 * s, 7.6 * s, 4.2 * s, 0.5 * s);
      noStroke();
      fill(218, 46, 46);
      circle(px - 4.8 * s, deckY - 0.8 * s, 1.8 * s);
      fill(242, 238, 222);
      circle(px - 2.7 * s, deckY - 0.8 * s, 1.8 * s);
      fill(228, 128, 36);
      circle(px - 0.3 * s, deckY - 0.8 * s, 1.8 * s);

      // White-framed LINK Ethernet square + USB-C port on right
      noFill();
      stroke(206, 214, 228, 205);
      strokeWeight(0.65 * s);
      rect(px + 4.4 * s, deckY - 0.6 * s, 3.6 * s, 3.6 * s, 0.5 * s);
      fill(204, 214, 228);
      noStroke();
      rect(px + 4.4 * s, deckY - 0.6 * s, 2.2 * s, 2.2 * s, 0.3 * s);
      fill(14, 16, 22);
      rect(px + 4.4 * s, deckY - 0.5 * s, 1.2 * s, 1.2 * s);
      fill(198, 208, 222);
      rect(px + 9.8 * s, deckY + 0.6 * s, 2.2 * s, 1.1 * s, 0.5 * s);
    }

    // Center Club Mixer (rear panel view matching uploaded small mixer image)
    const mw = 32 * s;
    const mh = 12.6 * s;

    // Alternating black & brushed-silver rotary EQ/FX knobs along top edge
    noStroke();
    for (let k = -3; k <= 3; k++) {
      const kx = k * 3.8 * s;
      const isSilver = (Math.abs(k) % 2 === 1);
      fill(isSilver ? 168 : 22, isSilver ? 178 : 26, isSilver ? 192 : 34);
      rect(kx, deckY - 7.3 * s, 2.2 * s, 2.4 * s, 0.4 * s);
    }

    // Matte-black mixer chassis
    fill(20, 22, 28, 252);
    stroke(102, 114, 132);
    strokeWeight(1.05 * s);
    rect(0, deckY, mw, mh, 1.4 * s);

    // Silver GND thumbscrews on top-left and top-right shoulders
    noStroke();
    fill(210, 218, 230);
    circle(-11.8 * s, deckY - 4.0 * s, 1.8 * s);
    circle(11.8 * s, deckY - 4.0 * s, 1.8 * s);

    // Left MULTI I/O Return/Send silver-ringed jacks + power IEC
    fill(14, 16, 22);
    stroke(176, 184, 198, 190);
    strokeWeight(0.55 * s);
    rect(-12.2 * s, deckY + 3.2 * s, 4.4 * s, 2.4 * s, 0.5 * s);
    for (const rowY of [-1.4, 1.2]) {
      fill(200, 208, 220);
      noStroke();
      circle(-8.6 * s, deckY + rowY * s, 1.6 * s);
    }

    // Center 3 white-framed Channel RCA banks (CH3, CH2, CH1) with cream & red phono/line jacks
    for (const chX of [-4.4, 0, 4.4]) {
      noFill();
      stroke(196, 204, 218, 195);
      strokeWeight(0.55 * s);
      rect(chX * s, deckY - 1.9 * s, 4.0 * s, 5.2 * s, 0.4 * s);
      noStroke();
      for (const rx of [-0.9, 0.9]) {
        fill(238, 234, 212);
        circle((chX + rx) * s, deckY - 2.9 * s, 1.3 * s);
        fill(216, 46, 46);
        circle((chX + rx) * s, deckY - 0.9 * s, 1.3 * s);
      }
    }

    // Lower MASTER dual XLR balanced outputs + BOOTH 1/4" jacks
    noFill();
    stroke(192, 200, 214, 185);
    strokeWeight(0.55 * s);
    rect(-1.4 * s, deckY + 3.3 * s, 6.4 * s, 3.6 * s, 0.4 * s);
    noStroke();
    for (const xlx of [-2.8, 0.0]) {
      fill(12, 14, 18);
      circle(xlx * s, deckY + 3.3 * s, 2.3 * s);
      fill(198, 208, 222);
      circle(xlx * s, deckY + 3.3 * s, 0.8 * s);
    }
    fill(204, 212, 224);
    circle(3.8 * s, deckY + 3.3 * s, 1.7 * s);
    circle(5.8 * s, deckY + 3.3 * s, 1.7 * s);

    // Right MIC XLR & LINK Ethernet + USB port
    fill(14, 16, 22);
    stroke(188, 196, 210, 185);
    strokeWeight(0.55 * s);
    circle(9.2 * s, deckY - 1.4 * s, 2.8 * s);
    noFill();
    rect(9.4 * s, deckY + 3.1 * s, 3.4 * s, 3.2 * s, 0.4 * s);
    fill(202, 212, 226);
    noStroke();
    rect(9.4 * s, deckY + 3.2 * s, 1.8 * s, 1.8 * s);
    rect(12.8 * s, deckY + 3.2 * s, 1.8 * s, 1.0 * s, 0.4 * s);
  }

  function drawSmileyDJBooth(djX, djY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale, options) {
    const s = stageScale * 1.18;
    const opts = options || {};
    const barIn64 = Math.floor(totalBeats / 4.0) % 64;

    push();
    translate(djX, djY);

    const boothW = 86 * s;
    const boothH = 14 * s;
    const deckY = 20 * s;

    // Head, shoulders & torso lifted cleanly ABOVE the turntable deck so DJ stands behind the decks
    const headBaseY = -23 * s;
    const beatBob = Math.sin(totalBeats * Math.PI);
    const slowGroove = Math.sin(totalBeats * HALF_PI);
    const medShake = Math.sin(totalBeats * TWO_PI);

    let headShiftX = 0;
    let headShiftY = Math.abs(beatBob) * 1.8 * s;
    let headTilt = 0;
    let shShakeL = 0;
    let shShakeR = 0;
    let footTapL = 0;
    let footTapR = 0;

    // Default hands poised at chest height above the decks
    const chestY = 2 * s;
    let lHandX = -19 * s;
    let lHandY = chestY;
    let rHandX = 19 * s;
    let rHandY = chestY;
    let isSmoking = false;
    let smokeDragAmt = 0;
    let smokeExhaleFrac = -1;
    let isPointing = false;
    let customElbows = null;

    // 64-bar alternating groove: 8 bars MAIN -> 8 bars variation -> 8 bars MAIN -> ...
    const phase8 = Math.floor(barIn64 / 8);
    if (phase8 % 2 === 0) {
      // MAIN PATTERN (Bars 0-7, 16-23, 32-39, 48-55):
      // Elbows tucked (~20 deg upper-arm-to-body); opposite shoulder/elbow counter-pump:
      // Shoulder DOWN -> elbow bends & hand goes UP; Shoulder UP -> elbow opens & hand goes DOWN
      const pump = Math.sin(totalBeats * Math.PI);
      const shDownL = 0.5 + 0.5 * pump; // 1 = L shoulder down (elbow bent, hand up)
      const shDownR = 1.0 - shDownL;
      const shL = (-8.5 + shDownL * 6.0) * s;
      const shR = (-8.5 + shDownR * 6.0) * s;
      shShakeL = shL - (-5.5 * s);
      shShakeR = shR - (-5.5 * s);
      const elxL = -18.3 * s;
      const elyL = shL + 9.2 * s; // ~20 deg upper-arm-to-body
      const elxR = 18.3 * s;
      const elyR = shR + 9.2 * s;
      customElbows = { lx: elxL, ly: elyL, rx: elxR, ry: elyR };
      // Forearm bends upward when shoulder is down, opens downward when shoulder is up
      lHandX = elxL - lerp(6.9, 8.2, shDownL) * s;
      lHandY = elyL + lerp(9.5, -4.9, shDownL) * s;
      rHandX = elxR + lerp(6.9, 8.2, shDownR) * s;
      rHandY = elyR + lerp(9.5, -4.9, shDownR) * s;
      headShiftX = -pump * 2.6 * s;
      headTilt = -pump * 0.08;
      if (beatInBar % 2 === 0) footTapR = Math.sin(beatPhase * Math.PI) * 5.0 * s;
      else footTapL = Math.sin(beatPhase * Math.PI) * 5.0 * s;
    } else if (phase8 === 1) {
      // Bars 8-15: Head-bob + left hand on headphone earcup + right hand chest/fader sweep
      headShiftX = 3.8 * s + beatBob * 2.2 * s;
      headTilt = 0.11 + beatBob * 0.04;
      shShakeL = slowGroove * 2.0 * s;
      shShakeR = -slowGroove * 2.0 * s;
      lHandX = -15 * s + headShiftX * 0.5;
      lHandY = headBaseY + 2 * s;
      rHandX = 18 * s - slowGroove * 6 * s;
      rHandY = 6 * s - Math.abs(slowGroove) * 4 * s;
      footTapR = Math.sin(beatPhase * Math.PI) * 4.8 * s;
    } else if (phase8 === 3) {
      // Bars 24-31: Chill smoke break — hold mostly relaxed (Bars 0-4,7), 1-bar drag (Bar 5), 1-bar exhale (Bar 6)
      isSmoking = true;
      const smokeBar = barIn64 - 24; // 0..7
      const barFrac = (beatInBar + beatPhase) / 4.0;
      headShiftX = -2.0 * s + slowGroove * 1.4 * s;
      headTilt = -0.07;

      const holdX = 22 * s;
      const holdY = 6 * s + slowGroove * 2.0 * s;
      const mouthHandX = headShiftX + 7.5 * s;
      const mouthHandY = headBaseY + headShiftY + 5.0 * s;

      if (smokeBar === 5) {
        // Bar 5: Lift to mouth and hold for a 1-bar drag
        smokeDragAmt = barFrac < 0.22 ? Math.sin((barFrac / 0.22) * HALF_PI) : 1.0;
        rHandX = lerp(holdX, mouthHandX, smokeDragAmt);
        rHandY = lerp(holdY, mouthHandY, smokeDragAmt);
      } else if (smokeBar === 6) {
        // Bar 6: Lower hand back down & 1-bar exhale from mouth
        const lowerBlend = barFrac < 0.24 ? Math.cos((barFrac / 0.24) * HALF_PI) : 0.0;
        rHandX = lerp(holdX, mouthHandX, lowerBlend);
        rHandY = lerp(holdY, mouthHandY, lowerBlend);
        headTilt = -0.07 - 0.11 * Math.sin(barFrac * Math.PI);
        smokeExhaleFrac = barFrac;
      } else {
        // Bars 0-4 & 7: Relaxed cigarette hold at side
        rHandX = holdX;
        rHandY = holdY;
      }

      lHandX = -18 * s;
      lHandY = chestY + beatBob * 3.5 * s;
      footTapL = Math.sin(beatPhase * Math.PI) * 4.0 * s;
    } else if (phase8 === 5) {
      // Bars 40-47: Repetitive pointing to the crew & crowd + chest-high off-hand bounce
      isPointing = true;
      const pointRight = (Math.floor(barIn64 / 2) % 2 === 0);
      const punch = Math.pow(1.0 - beatPhase, 2.0);
      shShakeL = beatBob * 2.4 * s;
      shShakeR = -beatBob * 2.4 * s;
      headShiftX = (pointRight ? 3.5 : -3.5) * s;
      headTilt = pointRight ? 0.09 : -0.09;
      if (pointRight) {
        rHandX = (28 + punch * 7) * s;
        rHandY = (-14 - punch * 4) * s;
        lHandY = chestY + beatBob * 4.5 * s;
      } else {
        lHandX = (-28 - punch * 7) * s;
        lHandY = (-14 - punch * 4) * s;
        rHandY = chestY + beatBob * 4.5 * s;
      }
      footTapR = Math.sin(beatPhase * Math.PI) * 5.0 * s;
    } else {
      // Bars 56-63: Both-hands crowd hype wave & shoulder shakes
      shShakeL = medShake * 3.0 * s;
      shShakeR = -medShake * 3.0 * s;
      headShiftY += Math.abs(beatBob) * 1.5 * s;
      rHandX = 25 * s + Math.sin(totalBeats * Math.PI) * 6 * s;
      rHandY = -26 * s + Math.cos(totalBeats * Math.PI) * 3.5 * s;
      lHandX = -25 * s - Math.sin(totalBeats * Math.PI) * 6 * s;
      lHandY = -26 * s + Math.cos(totalBeats * Math.PI) * 3.5 * s;
      if (beatInBar % 2 === 0) footTapR = Math.sin(beatPhase * Math.PI) * 5.2 * s;
      else footTapL = Math.sin(beatPhase * Math.PI) * 5.2 * s;
    }

    const headX = headShiftX;
    const headY = headBaseY + headShiftY;
    const headR = 13 * s;
    const neckY = -10 * s + headShiftY * 0.5;
    const lShX = -15 * s;
    const rShX = 15 * s;
    const lShY = -5.5 * s + shShakeL;
    const rShY = -5.5 * s + shShakeR;
    const waistY = deckY + 2 * s;
    const hipY = deckY + 11 * s;

    const shirtCol = opts.salsaDj
      ? [178, 32, 46]
      : (opts.discoDonnie
          ? [242, 232, 214] // Plush ivory-cream fur coat popping against night sky
          : (opts.gordoDj
              ? [68, 76, 92] // International DJ Gordo matte charcoal streetwear jacket over white tee
              : (opts.satoshiDj
                  ? [26, 28, 36] // Satoshi Tomiie minimalist Japanese all-black tailored designer jacket
                  : (opts.vikingHelmet ? [112, 74, 44] : (opts.cyberVisor ? [255, 55, 165] : COL_CYAN)))));
    const skinArmCol = opts.salsaDj
      ? [108, 66, 42]
      : (opts.discoDonnie ? [222, 178, 144] : (opts.gordoDj ? [204, 152, 114] : (opts.satoshiDj ? [226, 188, 152] : COL_WHITE)));

    // Legs & tapping feet behind open booths (hidden behind solid boat hull / Salsa counter)
    if (!opts.hideLegs) {
      const footBaseY = deckY + 38 * s;
      const legCol = opts.salsaDj ? [28, 32, 44] : (opts.satoshiDj ? [32, 36, 48] : COL_CYAN);
      stroke(legCol[0], legCol[1], legCol[2], opts.satoshiDj ? 240 : 210);
      strokeWeight(4.2 * s);
      strokeCap(ROUND);
      line(-7.5 * s, hipY, -9.5 * s, footBaseY - footTapL);
      line(7.5 * s, hipY, 9.5 * s, footBaseY - footTapR);
      noStroke();
      fill(opts.satoshiDj ? 210 : COL_GOLD[0], opts.satoshiDj ? 218 : COL_GOLD[1], opts.satoshiDj ? 232 : COL_GOLD[2], 230);
      ellipse(-11.5 * s, footBaseY - footTapL, 9 * s, 4 * s);
      ellipse(11.5 * s, footBaseY - footTapR, 9 * s, 4 * s);
    }

    // Neck & full DJ torso standing clearly ABOVE and BEHIND the turntable deck
    stroke(skinArmCol[0], skinArmCol[1], skinArmCol[2]);
    strokeWeight(4.2 * s);
    line(headX * 0.5, headY + headR * 0.72, 0, neckY + 4 * s);

    fill(shirtCol[0], shirtCol[1], shirtCol[2], opts.salsaDj || opts.vikingHelmet || opts.discoDonnie || opts.gordoDj || opts.satoshiDj ? 248 : 220);
    stroke(opts.gordoDj || opts.satoshiDj ? 104 : COL_INK[0], opts.gordoDj || opts.satoshiDj ? 114 : COL_INK[1], opts.gordoDj || opts.satoshiDj ? 132 : COL_INK[2]);
    strokeWeight(1.8 * s);
    beginShape();
    if (opts.discoDonnie || opts.gordoDj) {
      // Broad boxy fur coat / commanding oversized streetwear torso
      vertex(lShX - 4.5 * s, lShY - 2 * s);
      vertex(rShX + 4.5 * s, rShY - 2 * s);
      vertex(14.5 * s, waistY + 1 * s);
      vertex(-14.5 * s, waistY + 1 * s);
    } else {
      vertex(lShX - 2 * s, lShY);
      vertex(rShX + 2 * s, rShY);
      vertex(11.5 * s, waistY);
      vertex(-11.5 * s, waistY);
    }
    endShape(CLOSE);

    if (opts.satoshiDj) {
      // Minimalist Japanese designer placket & two crisp white front buttons (Bandcamp look)
      const midShY = (lShY + rShY) * 0.5;
      stroke(84, 92, 110, 180);
      strokeWeight(1.0 * s);
      line(0, midShY - 1 * s, 0, waistY - 1 * s);
      noStroke();
      fill(242, 246, 252);
      circle(0, midShY + 2.5 * s, 2.2 * s);
      circle(0, midShY + 8.0 * s, 2.2 * s);
    } else if (opts.gordoDj) {
      // Crisp white inner luxury streetwear tee + chunky silver Cuban link chain
      const midShY = (lShY + rShY) * 0.5;
      fill(238, 242, 248);
      noStroke();
      triangle(-6.2 * s, midShY - 1 * s, 6.2 * s, midShY - 1 * s, 0, waistY - 1 * s);
      noFill();
      stroke(204, 214, 228, 235);
      strokeWeight(2.2 * s);
      arc(0, midShY - 1.5 * s, 11.2 * s, 12.0 * s, 0.08 * Math.PI, 0.92 * Math.PI);
      stroke(255, 255, 255, 210);
      strokeWeight(0.9 * s);
      arc(0, midShY - 1.5 * s, 9.6 * s, 10.4 * s, 0.14 * Math.PI, 0.86 * Math.PI);
    } else if (opts.discoDonnie) {
      // Open deep-purple velvet inner shirt V + plush fluffy fur collar puffs + subtle caramel spots
      const midShY = (lShY + rShY) * 0.5;
      fill(128, 24, 142);
      noStroke();
      triangle(-6.2 * s, midShY - 1 * s, 6.2 * s, midShY - 1 * s, 0, waistY - 1 * s);

      // Plush fluffy fur collar puffs draped around shoulders & neck
      fill(248, 240, 224);
      stroke(168, 142, 110);
      strokeWeight(1.1 * s);
      for (const puff of [
        [-13.5, -2.5, 8.2], [-8.5, -3.5, 8.8], [8.5, -3.5, 8.8], [13.5, -2.5, 8.2],
        [-7.5, 2.5, 6.8], [7.5, 2.5, 6.8]
      ]) {
        circle(puff[0] * s, midShY + puff[1] * s, puff[2] * s);
      }
      // Subtle leopard/champagne fur coat speckles on coat flaps
      noStroke();
      fill(176, 134, 82, 155);
      for (const sp of [[-10.5, 6], [10.5, 7], [-9.2, 13], [9.8, 14]]) {
        circle(sp[0] * s, midShY + sp[1] * s, 2.4 * s);
      }

      // Big chunky Gold Rope Chain + flashing Bling Medallion!
      const chainDip = 9.5 * s + Math.abs(beatBob) * 1.1 * s;
      noFill();
      stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
      strokeWeight(2.8 * s);
      arc(0, midShY - 1 * s, 11.5 * s, chainDip * 2, 0.08 * Math.PI, 0.92 * Math.PI);
      stroke(255, 242, 168);
      strokeWeight(1.0 * s);
      arc(0, midShY - 1.2 * s, 11.5 * s, chainDip * 2, 0.14 * Math.PI, 0.86 * Math.PI);
      fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.2 * s);
      const medY = midShY + chainDip - 0.5 * s;
      circle(0, medY, 7.6 * s);
      // Diamond sparkle glint on medallion center
      stroke(255, 255, 255, 225);
      strokeWeight(1.2 * s);
      line(-2.2 * s, medY, 2.2 * s, medY);
      line(0, medY - 2.2 * s, 0, medY + 2.2 * s);
    } else {
      // Subtle open collar cue on torso chest
      fill(skinArmCol[0], skinArmCol[1], skinArmCol[2]);
      noStroke();
      triangle(-4.5 * s, lShY * 0.5 + rShY * 0.5, 4.5 * s, lShY * 0.5 + rShY * 0.5, 0, (lShY + rShY) * 0.5 + 8 * s);
    }

    // Sleek booth support legs on open-floor DJ decks (Club / Rooftop / Tokyo)
    if (!opts.hideLegs && !opts.vikingHelmet) {
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 145);
      strokeWeight(2.4 * s);
      line(-boothW * 0.48, deckY + 8.0 * s, -boothW * 0.48, deckY + 38 * s);
      line(boothW * 0.48, deckY + 8.0 * s, boothW * 0.48, deckY + 38 * s);
    }

    // Static real dual CDJ-3000 + Center Club Mixer setup IN FRONT OF the DJ's torso
    drawCDJ3000Rig(deckY, s);

    // DJ Head (rendered BEFORE arms/hands/cigarette so hands & cigarette sit cleanly in front of the face!)
    push();
    translate(headX, headY);
    rotate(headTilt);

    const cupPulse = isBeatlessFeels
      ? 0.35
      : (beatInBar === 0 ? 1.0 : 0.45) * (0.4 + kickPunch * 0.8 + snareSnap * 0.4);
    const cupAccent = (!isBeatlessFeels && beatInBar === 0);
    noFill();
    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 200);
    strokeWeight(2.2 * s);
    arc(0, 0, headR * 2.15, headR * 2.15, Math.PI * 1.08, Math.PI * 1.92);

    for (const side of [-1, 1]) {
      const cx = side * (headR + 2.5 * s);
      fill(COL_BG[0], COL_BG[1], COL_BG[2]);
      stroke(
        cupAccent ? COL_GOLD[0] : COL_CYAN[0],
        cupAccent ? COL_GOLD[1] : COL_CYAN[1],
        cupAccent ? COL_GOLD[2] : COL_CYAN[2],
        160 + cupPulse * 95
      );
      strokeWeight((1.8 + cupPulse * 0.8) * s);
      rect(cx, 0, (5 + kickPunch * 2) * s, (11 + kickPunch * 2.5) * s, 2.5 * s);
    }

    const headCol = opts.salsaDj
      ? [108, 66, 42]
      : (opts.discoDonnie
          ? [222, 178, 144]
          : (opts.gordoDj ? [204, 152, 114] : (opts.satoshiDj ? [226, 188, 152] : COL_GOLD)));
    const faceMarkCol = (opts.salsaDj || opts.gordoDj) ? [252, 248, 240] : COL_INK;

    if (opts.salsaDj || opts.gordoDj) {
      // Crisp dark-fade hair silhouette on Salsa DJ / closely-cropped fade on DJ Gordo
      fill(24, 22, 28);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.8 * s);
      arc(0, -2.5 * s, headR * 2.02, headR * 1.88, Math.PI * 1.06, Math.PI * 1.94, CHORD);
    } else if (opts.satoshiDj) {
      // Signature Satoshi Tomiie salt-and-pepper textured spiky crop
      fill(32, 34, 42);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.6 * s);
      arc(0, -3.0 * s, headR * 2.08, headR * 1.96, Math.PI * 1.02, Math.PI * 1.98, CHORD);
      for (let sp = -3; sp <= 3; sp++) {
        const bx = sp * 3.1 * s;
        const tipX = bx + sp * 0.9 * s;
        const tipY = (-16.8 + Math.abs(sp) * 1.1) * s;
        fill(sp % 2 === 0 ? 196 : 36, sp % 2 === 0 ? 204 : 38, sp % 2 === 0 ? 216 : 46);
        triangle(bx - 2.4 * s, -9.0 * s, bx + 2.4 * s, -9.0 * s, tipX, tipY);
      }
    } else if (opts.discoDonnie) {
      // Swept wavy salt-and-pepper rave-king hair silhouette
      fill(62, 58, 68);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.8 * s);
      arc(0, -2.5 * s, headR * 2.18, headR * 1.98, Math.PI * 0.96, Math.PI * 2.04, CHORD);
    }

    fill(headCol[0], headCol[1], headCol[2]);
    stroke(opts.gordoDj ? 235 : COL_INK[0], opts.gordoDj ? 200 : COL_INK[1], opts.gordoDj ? 155 : COL_INK[2], opts.gordoDj ? 165 : 255);
    strokeWeight(opts.gordoDj ? 1.8 * s : 2.4 * s);
    circle(0, 0, headR * 2);

    if (opts.satoshiDj) {
      // Textured silver-frosted bangs & clean-cut temple crop + minimalist designer optical glasses
      fill(32, 34, 42);
      noStroke();
      arc(0, -4.6 * s, headR * 1.88, headR * 1.32, Math.PI * 1.08, Math.PI * 1.92, CHORD);
      fill(198, 206, 218, 200);
      for (const sx of [-4.5, -1.2, 2.2, 5.2]) {
        triangle((sx - 1.6) * s, -6.4 * s, (sx + 1.6) * s, -6.4 * s, (sx + 0.4) * s, -12.6 * s);
      }
    } else if (opts.gordoDj) {
      // Clean buzz-cut hairline leaving visible warm forehead, lower jawline beard & designer shades
      fill(24, 22, 28);
      noStroke();
      arc(0, -5.0 * s, headR * 1.76, headR * 1.10, Math.PI * 1.10, Math.PI * 1.90, CHORD);
      // Full, sharply sculpted dark beard along chin & lower jawline (leaves cheeks warm & visible)
      arc(0, 2.8 * s, headR * 1.88, headR * 1.54, 0.06 * Math.PI, 0.94 * Math.PI, CHORD);
      fill(headCol[0], headCol[1], headCol[2]);
      ellipse(-5.4 * s, 1.4 * s, 6.2 * s, 4.4 * s);
      ellipse(5.4 * s, 1.4 * s, 6.2 * s, 4.4 * s);
      // Mustache bridge over Gordo's smile
      fill(24, 22, 28);
      arc(0, 1.2 * s, 9.2 * s, 4.0 * s, Math.PI * 1.05, Math.PI * 1.95, CHORD);
      // Signature dark luxury designer shield sunglasses with crisp silver rim & white glints
      fill(12, 14, 20, 248);
      stroke(224, 232, 244);
      strokeWeight(1.3 * s);
      rectMode(CENTER);
      rect(0, -2.2 * s, 19.8 * s, 5.4 * s, 2.0 * s);
      stroke(255, 255, 255, 220);
      strokeWeight(1.0 * s);
      line(-7.4 * s, -3.8 * s, -3.2 * s, -0.6 * s);
      line(3.0 * s, -3.8 * s, 7.2 * s, -0.6 * s);
    } else if (opts.salsaDj) {
      // Crisp top fade cap above forehead
      fill(24, 22, 26);
      noStroke();
      arc(0, -3.5 * s, headR * 1.85, headR * 1.45, Math.PI * 1.08, Math.PI * 1.92, CHORD);
    } else if (opts.discoDonnie) {
      // Swooped disco hair + silver highlight & neat mustache/goatee trim
      fill(62, 58, 68);
      noStroke();
      arc(0, -4.0 * s, headR * 1.92, headR * 1.48, Math.PI * 1.04, Math.PI * 1.96, CHORD);
      fill(198, 206, 220, 175);
      arc(-3 * s, -6.5 * s, headR * 0.9, headR * 0.45, Math.PI * 1.1, Math.PI * 1.9, CHORD);
      // Signature oversized Gold-Rimmed Pimp Glasses (magenta-violet tinted shields + brow bar + glare!)
      fill(142, 26, 152, 240);
      stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
      strokeWeight(1.75 * s);
      rectMode(CENTER);
      rect(-5.5 * s, -1.5 * s, 9.6 * s, 6.8 * s, 2.4 * s);
      rect(5.5 * s, -1.5 * s, 9.6 * s, 6.8 * s, 2.4 * s);
      // Heavy gold double-bridge & top pimp brow bar
      strokeWeight(1.9 * s);
      line(-9.8 * s, -4.4 * s, 9.8 * s, -4.4 * s);
      line(-0.9 * s, -1.8 * s, 0.9 * s, -1.8 * s);
      // Crisp bright cyan/white lens glints
      stroke(255, 245, 200, 225);
      strokeWeight(1.15 * s);
      line(-8.0 * s, -3.2 * s, -3.4 * s, -0.2 * s);
      line(3.0 * s, -3.2 * s, 7.6 * s, -0.2 * s);
    }

    if (!opts.discoDonnie && !opts.gordoDj) {
      fill(opts.salsaDj ? 18 : COL_INK[0], opts.salsaDj ? 16 : COL_INK[1], opts.salsaDj ? 20 : COL_INK[2]);
      noStroke();
      circle(-4.8 * s, -1.5 * s, opts.satoshiDj ? 3.4 * s : 4.0 * s);
      circle(4.8 * s, -1.5 * s, opts.satoshiDj ? 3.4 * s : 4.0 * s);

      if (opts.satoshiDj) {
        // Sleek minimalist rectangular Japanese designer optical glasses over eyes
        fill(140, 225, 255, 42);
        stroke(24, 28, 38);
        strokeWeight(1.35 * s);
        rectMode(CENTER);
        rect(-5.0 * s, -1.5 * s, 7.6 * s, 4.8 * s, 1.0 * s);
        rect(5.0 * s, -1.5 * s, 7.6 * s, 4.8 * s, 1.0 * s);
        line(-1.2 * s, -1.8 * s, 1.2 * s, -1.8 * s);
        stroke(255, 255, 255, 195);
        strokeWeight(0.8 * s);
        line(-7.2 * s, -2.8 * s, -5.0 * s, -0.6 * s);
        line(2.8 * s, -2.8 * s, 5.0 * s, -0.6 * s);
      }
    }

    noFill();
    stroke(faceMarkCol[0], faceMarkCol[1], faceMarkCol[2]);
    strokeWeight(2.8 * s);
    strokeCap(ROUND);
    arc(0, 1.0 * s, 14.5 * s, 12.0 * s, 0.12 * Math.PI, 0.88 * Math.PI);

    if (opts.vikingHelmet && global.StageDancers && global.StageDancers.drawVikingHelmet) {
      global.StageDancers.drawVikingHelmet(0, 0, headR, s * 0.72);
    } else if (opts.cyberVisor && global.StageDancers && global.StageDancers.drawCyberVisor) {
      global.StageDancers.drawCyberVisor(0, 0, headR, s * 0.72);
    }
    pop();

    // Articulated DJ arms & hands (drawn over head & deck so headphone grip & cigarette sit in front of face)
    const lElbowX = customElbows ? customElbows.lx : (lerp(lShX, lHandX, 0.48) - 4.0 * s);
    const lElbowY = customElbows ? Math.min(deckY - 5 * s, customElbows.ly) : Math.min(deckY - 5 * s, lerp(lShY, lHandY, 0.50) + 3.5 * s);
    const rElbowX = customElbows ? customElbows.rx : (lerp(rShX, rHandX, 0.48) + 4.0 * s);
    const rElbowY = customElbows ? Math.min(deckY - 5 * s, customElbows.ry) : Math.min(deckY - 5 * s, lerp(rShY, rHandY, 0.50) + 3.5 * s);

    // Sleeves on upper arm (extra plush full fur-coat sleeves / tailored designer jacket / streetwear tee)
    const sleeveEndT = opts.discoDonnie ? 0.85 : (opts.satoshiDj ? 0.80 : (opts.gordoDj ? 0.72 : 0.65));
    stroke(shirtCol[0], shirtCol[1], shirtCol[2]);
    strokeWeight((opts.discoDonnie ? 7.6 : (opts.gordoDj ? 6.4 : (opts.satoshiDj ? 5.0 : 4.4))) * s);
    strokeCap(ROUND);
    line(lShX, lShY + 2 * s, lerp(lShX, lElbowX, sleeveEndT), lerp(lShY, lElbowY, sleeveEndT));
    line(rShX, rShY + 2 * s, lerp(rShX, rElbowX, sleeveEndT), lerp(rShY, rElbowY, sleeveEndT));

    // Forearms & hands
    stroke(skinArmCol[0], skinArmCol[1], skinArmCol[2]);
    strokeWeight(3.4 * s);
    line(lerp(lShX, lElbowX, sleeveEndT - 0.08), lerp(lShY, lElbowY, sleeveEndT - 0.08), lElbowX, lElbowY);
    line(lElbowX, lElbowY, lHandX, lHandY);
    line(lerp(rShX, rElbowX, sleeveEndT - 0.08), lerp(rShY, rElbowY, sleeveEndT - 0.08), rElbowX, rElbowY);
    line(rElbowX, rElbowY, rHandX, rHandY);

    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.2 * s);
    circle(lHandX, lHandY, 5.0 * s);
    circle(rHandX, rHandY, 5.0 * s);

    if (isPointing) {
      // Pointing fingertip beam cue
      const ptSide = (Math.floor(barIn64 / 2) % 2 === 0) ? 1 : -1;
      const hx = ptSide > 0 ? rHandX : lHandX;
      const hy = ptSide > 0 ? rHandY : lHandY;
      stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2]);
      strokeWeight(2.0 * s);
      line(hx, hy, hx + ptSide * 6 * s, hy - 2 * s);
    }

    if (isSmoking) {
      // Cigarette & lit ember cleanly in front of hand/face layer
      const cigTipX = lerp(rHandX + 5.0 * s, rHandX - 5.5 * s, smokeDragAmt);
      const cigTipY = lerp(rHandY - 4.0 * s, rHandY - 2.0 * s, smokeDragAmt);
      stroke(245, 245, 248);
      strokeWeight(2.0 * s);
      line(rHandX, rHandY, cigTipX, cigTipY);
      noStroke();
      fill(255, smokeDragAmt > 0.3 ? 165 : 120, 40, smokeDragAmt > 0.3 ? 250 : 215);
      circle(cigTipX, cigTipY, (smokeDragAmt > 0.3 ? 4.2 : 3.0) * s);

      // Soft ambient wisps drifting from cigarette tip while holding
      for (let p = 0; p < 2; p++) {
        const pt = ((totalBeats * 0.35 + p * 0.5) % 1.0);
        const sx = cigTipX + Math.sin(pt * TWO_PI + p) * 2.5 * s;
        const sy = cigTipY - 3 * s - pt * 15 * s;
        fill(230, 242, 255, (1.0 - pt) * 105);
        circle(sx, sy, (2.6 + pt * 4.0) * s);
      }

      // Full 1-bar exhale plume from mouth during Bar 6 of the smoke break
      if (smokeExhaleFrac >= 0) {
        const mouthX = headX + 1.5 * s;
        const mouthY = headY + 3.0 * s;
        for (let k = 0; k < 5; k++) {
          const pk = constrain((smokeExhaleFrac - k * 0.10) / 0.70, 0, 1);
          if (pk > 0 && pk < 1) {
            const ex = mouthX + pk * (10 + k * 2.5) * s + Math.sin(pk * Math.PI + k) * 3 * s;
            const ey = mouthY - pk * (26 + k * 3.5) * s;
            const ea = Math.sin(pk * Math.PI) * 165;
            fill(235, 244, 255, ea);
            circle(ex, ey, (4.0 + pk * 8.5) * s);
          }
        }
      }
    }
    pop();
  }

  function drawSingleRobotSpeaker(sx, sy, side, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, s, options) {
    const opts = options || {};
    const monitorInward = !!opts.monitorInward;
    const w = 44 * s;
    const h = 58 * s;

    push();
    translate(sx, sy);

    if (!isBeatlessFeels) {
      noFill();
      const waveOriginX = monitorInward ? (-side * w * 0.22) : (side * w * 0.5);
      const waveDir = monitorInward ? -side : side;
      for (let ring = 0; ring < 3; ring++) {
        const prog = (beatPhase + ring * 0.33) % 1.0;
        const rad = ((monitorInward ? 11 : 15) + prog * (monitorInward ? 24 : 36) + kickPunch * 6) * s;
        const ringAlpha = (1.0 - prog) * (58 + kickPunch * 85 + snareSnap * 45);
        const isBarAccent = (beatInBar === 0 && ring === 0);
        stroke(
          isBarAccent ? COL_GOLD[0] : COL_CYAN[0],
          isBarAccent ? COL_GOLD[1] : COL_CYAN[1],
          isBarAccent ? COL_GOLD[2] : COL_CYAN[2],
          ringAlpha
        );
        strokeWeight((1.8 - prog * 0.9) * s);
        const startA = waveDir < 0 ? Math.PI * 0.68 : -Math.PI * 0.32;
        const endA = waveDir < 0 ? Math.PI * 1.32 : Math.PI * 0.32;
        arc(waveOriginX, 0, rad * 1.35, rad * 2.1, startA, endA);
      }
    }

    // Static enclosure, antenna, visor & eyes (only the woofer pumps to the beat)
    if (monitorInward) {
      // Turned ~38 deg inward toward DJ: outer rear cabinet cheek faces out, angled baffle faces DJ
      const rearOutX = side * w * 0.44;
      const frontOutX = side * w * 0.14;
      const frontInX = -side * w * 0.42;
      const halfH = h * 0.5;
      const rearH = halfH * 0.88;
      const midFrontX = (frontOutX + frontInX) * 0.5;
      const frontW = Math.abs(frontOutX - frontInX);

      // Antenna tucked neatly behind outer rear corner
      stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 185);
      strokeWeight(1.8 * s);
      line(rearOutX, -rearH * 0.42, rearOutX + side * 8 * s, -rearH * 0.84);
      line(rearOutX + side * 8 * s, -rearH * 0.84, rearOutX + side * 4 * s, -rearH * 1.04);

      // Outer 3D side-rear cabinet wall
      fill(12, 16, 24, 248);
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 145);
      strokeWeight(1.6 * s);
      quad(frontOutX, -halfH, rearOutX, -rearH, rearOutX, rearH, frontOutX, halfH);

      // Foreshortened front baffle angled toward DJ
      fill(COL_BG[0], COL_BG[1], COL_BG[2], 240);
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 210);
      strokeWeight(1.9 * s);
      rectMode(CENTER);
      rect(midFrontX, 0, frontW, h, 5 * s);

      const visorY = -h * 0.26;
      fill(COL_BG[0], COL_BG[1], COL_BG[2]);
      stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 210);
      strokeWeight(1.4 * s);
      rect(midFrontX, visorY, frontW * 0.68, 9.5 * s, 3.5 * s);

      fill(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2]);
      noStroke();
      circle(midFrontX - 4.2 * s, visorY, 3.6 * s);
      circle(midFrontX + 4.2 * s, visorY, 3.6 * s);

      // Elliptical foreshortened woofer aimed inward at DJ
      const coneY = h * 0.16;
      const coneR = (10.5 + (isBeatlessFeels ? 0 : kickPunch * 3.8)) * s;
      const xSquash = 0.68;
      noFill();
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 185 + (isBeatlessFeels ? 0 : kickPunch * 70));
      strokeWeight(1.7 * s);
      ellipse(midFrontX, coneY, coneR * 2 * xSquash, coneR * 2);

      stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 140 + (isBeatlessFeels ? 0 : kickPunch * 110));
      strokeWeight(1.1 * s);
      ellipse(midFrontX, coneY, coneR * 1.15 * xSquash, coneR * 1.15);

      const coneGold = (!isBeatlessFeels && beatInBar === 0);
      fill(coneGold ? COL_GOLD[0] : COL_CYAN[0],
           coneGold ? COL_GOLD[1] : COL_CYAN[1],
           coneGold ? COL_GOLD[2] : COL_CYAN[2]);
      noStroke();
      ellipse(midFrontX, coneY, (4 + (isBeatlessFeels ? 0 : kickPunch * 3.2)) * s * xSquash, (4 + (isBeatlessFeels ? 0 : kickPunch * 3.2)) * s);
      pop();
      return;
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

    fill(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2]);
    noStroke();
    circle(-7 * s, visorY, 4 * s);
    circle(7 * s, visorY, 4 * s);

    const coneY = h * 0.16;
    const coneR = (11 + (isBeatlessFeels ? 0 : kickPunch * 3.8)) * s;
    noFill();
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 180 + (isBeatlessFeels ? 0 : kickPunch * 75));
    strokeWeight(1.8 * s);
    circle(0, coneY, coneR * 2);

    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 140 + (isBeatlessFeels ? 0 : kickPunch * 110));
    strokeWeight(1.2 * s);
    circle(0, coneY, coneR * 1.15);

    const coneGold = (!isBeatlessFeels && beatInBar === 0);
    fill(coneGold ? COL_GOLD[0] : COL_CYAN[0],
         coneGold ? COL_GOLD[1] : COL_CYAN[1],
         coneGold ? COL_GOLD[2] : COL_CYAN[2]);
    noStroke();
    circle(0, coneY, (4 + (isBeatlessFeels ? 0 : kickPunch * 3.2)) * s);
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
    const r = (42 + (isBeatlessFeels ? 0 : kickPunch * 5.5)) * stageScale;
    const spin = totalBeats * (isBeatlessFeels ? 0.14 : 0.35);

    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 95);
    strokeWeight(1.2);
    line(bx, 0, bx, by - r);

    const beamReach = Math.max(width, height) * 0.95;
    const sweepYaw = isBeatlessFeels
      ? Math.sin(totalBeats * 0.12) * 0.22
      : Math.sin(totalBeats * HALF_PI * 0.5) * 0.35;

    for (let i = 0; i < assets.beamDirs.length; i++) {
      const b = assets.beamDirs[i];
      const ca = Math.cos(spin + sweepYaw);
      const sa = Math.sin(spin + sweepYaw);
      const rx = b.dx * ca - b.dz * sa;
      const rz = b.dx * sa + b.dz * ca;

      const persp = 1.0 + rz * 0.35;
      const endX = bx + rx * beamReach * persp;
      const endY = by + b.dy * beamReach;

      const shimmer = isBeatlessFeels ? 0.72 : (0.55 + 0.45 * Math.sin(totalBeats * Math.PI + i * 0.9));
      const rayAlpha = (34 + (isBeatlessFeels ? 0 : kickPunch * 45)) * shimmer;

      if (!isBeatlessFeels && beatInBar === 0 && kickPunch > 0.25) {
        stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], rayAlpha * 1.15);
      } else if (b.isGold) {
        stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], rayAlpha * 0.85);
      } else {
        stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], rayAlpha);
      }

      strokeWeight(1.0 + (isBeatlessFeels ? 0 : kickPunch * 0.35));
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
    drawSmileyDJBooth(0, deckY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, bs * 0.92, { hideLegs: true });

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

  function drawBeachTowel(cx, cy, w, h, colA, colB, tilt, s) {
    push();
    translate(cx, cy);
    // Perspective trapezoidal beach towel resting flat on the warm sand
    const topW = w * 0.78;
    const botW = w;
    const hh = h * 0.5;
    fill(192, 158, 96, 130);
    noStroke();
    quad(-topW * 0.5 + 2 * s, -hh + 2 * s, topW * 0.5 + 2 * s, -hh + 2 * s, botW * 0.5 + 2 * s, hh + 2 * s, -botW * 0.5 + 2 * s, hh + 2 * s);

    // Base towel body & crisp bold beach stripes
    fill(colA[0], colA[1], colA[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.5 * s);
    strokeJoin(ROUND);
    quad(-topW * 0.5 + tilt * s, -hh, topW * 0.5 + tilt * s, -hh, botW * 0.5, hh, -botW * 0.5, hh);

    noStroke();
    fill(colB[0], colB[1], colB[2]);
    for (let st = 0; st < 3; st++) {
      const f0 = (st * 2 + 1) / 7;
      const f1 = (st * 2 + 2) / 7;
      const lx0 = lerp(-topW * 0.5 + tilt * s, topW * 0.5 + tilt * s, f0);
      const lx1 = lerp(-topW * 0.5 + tilt * s, topW * 0.5 + tilt * s, f1);
      const bx0 = lerp(-botW * 0.5, botW * 0.5, f0);
      const bx1 = lerp(-botW * 0.5, botW * 0.5, f1);
      quad(lx0, -hh + 1.2 * s, lx1, -hh + 1.2 * s, bx1, hh - 1.2 * s, bx0, hh - 1.2 * s);
    }

    // Little white cotton fringe tassels along front & back ends
    stroke(248, 246, 238);
    strokeWeight(1.1 * s);
    for (let t = 0; t <= 6; t++) {
      const ft = t / 6;
      const fx = lerp(-botW * 0.46, botW * 0.46, ft);
      line(fx, hh, fx, hh + 2.8 * s);
      const tx = lerp(-topW * 0.46, topW * 0.46, ft) + tilt * s;
      line(tx, -hh, tx, -hh - 2.2 * s);
    }
    pop();
  }

  function drawBeachSandcastle(cx, baseY, flagCol, totalBeats, s) {
    push();
    translate(cx, baseY);

    // Soft packed sand mound base under castle
    noStroke();
    fill(210, 174, 108);
    ellipse(0, 1 * s, 52 * s, 11 * s);

    const sandLight = [228, 192, 126];
    const sandDark = [194, 156, 92];
    const towers = [
      { x: -13 * s, w: 13 * s, h: 20 * s, merlons: 3 },
      { x: 13 * s,  w: 13 * s, h: 20 * s, merlons: 3 },
      { x: 0,       w: 18 * s, h: 30 * s, merlons: 4 }
    ];

    // Draw side towers then center keep tower with crenellated battlements
    for (const tw of towers) {
      fill(sandLight[0], sandLight[1], sandLight[2]);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.4 * s);
      rectMode(CORNER);
      rect(tw.x - tw.w * 0.5, -tw.h, tw.w, tw.h, 1.5 * s);

      // Right-edge sand shading band
      noStroke();
      fill(sandDark[0], sandDark[1], sandDark[2], 155);
      rect(tw.x + tw.w * 0.14, -tw.h + 1 * s, tw.w * 0.32, tw.h - 2 * s);

      // Castle battlement merlons along top
      fill(sandLight[0], sandLight[1], sandLight[2]);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.2 * s);
      const mw = tw.w / (tw.merlons * 1.75);
      for (let m = 0; m < tw.merlons; m++) {
        const mx = lerp(tw.x - tw.w * 0.44, tw.x + tw.w * 0.44 - mw, m / (tw.merlons - 1));
        rect(mx, -tw.h - 4.2 * s, mw, 4.5 * s, 0.8 * s);
      }
    }

    // Center dark arched castle gate
    fill(92, 68, 38);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.2 * s);
    arc(0, 0, 8.5 * s, 18 * s, Math.PI, TWO_PI, CHORD);

    // Flagpole & fluttering triangular beach pennant atop center keep
    const poleX = 0;
    const poleTop = -44 * s;
    const flutter = Math.sin(totalBeats * Math.PI + cx * 0.05) * 2.2 * s;
    stroke(92, 62, 34);
    strokeWeight(1.5 * s);
    line(poleX, -30 * s, poleX, poleTop);
    fill(flagCol[0], flagCol[1], flagCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.1 * s);
    triangle(poleX, poleTop, poleX + 12 * s, poleTop + 4 * s + flutter * 0.4, poleX, poleTop + 8 * s);
    pop();
  }

  function drawBeachBucketAndShovel(cx, baseY, bucketCol, shovelCol, tiltDir, s) {
    push();
    translate(cx, baseY);

    // Tapered plastic beach pail + rim + wire carry handle
    fill(bucketCol[0], bucketCol[1], bucketCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * s);
    strokeJoin(ROUND);
    quad(-7.5 * s, -14 * s, 7.5 * s, -14 * s, 5.5 * s, 0, -5.5 * s, 0);

    // White top plastic lip
    fill(248, 250, 255);
    rectMode(CENTER);
    rect(0, -14 * s, 16.5 * s, 3.2 * s, 1.2 * s);

    // Curved metal bail handle draped down front of bucket
    noFill();
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * s);
    arc(0, -13 * s, 15 * s, 11 * s, 0.1 * Math.PI, 0.9 * Math.PI);

    // Bright plastic sand shovel leaning in the sand next to the pail
    push();
    translate(tiltDir * 11.5 * s, -5.5 * s);
    rotate(tiltDir * 0.38);
    // Shaft & D-grip handle
    stroke(shovelCol[0], shovelCol[1], shovelCol[2]);
    strokeWeight(2.4 * s);
    line(0, -12 * s, 0, 5 * s);
    noFill();
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.3 * s);
    rect(0, -14.5 * s, 6.2 * s, 4.2 * s, 1.5 * s);
    // Curved scoop blade buried slightly into sand
    fill(shovelCol[0], shovelCol[1], shovelCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.3 * s);
    arc(0, 3 * s, 8.8 * s, 11 * s, 0, Math.PI, CHORD);
    pop();
    pop();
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

    // Sandcastles, buckets, shovels, and striped beach towels across the warm beach sand
    drawBeachTowel(width * 0.095, floorY + 28 * stageScale, 66 * stageScale, 20 * stageScale, [242, 86, 94], [252, 248, 232], 8, stageScale);
    drawBeachSandcastle(width * 0.168, floorY + 12 * stageScale, [242, 68, 72], totalBeats, stageScale * 0.96);
    drawBeachBucketAndShovel(width * 0.372, floorY + 15 * stageScale, [232, 62, 62], [255, 206, 48], 1, stageScale * 0.96);
    drawBeachSandcastle(width * 0.622, floorY + 11 * stageScale, [36, 178, 218], totalBeats + 1.4, stageScale * 0.88);
    drawBeachBucketAndShovel(width * 0.668, floorY + 16 * stageScale, [32, 178, 216], [255, 118, 56], -1, stageScale * 0.94);
    drawBeachTowel(width * 0.895, floorY + 26 * stageScale, 66 * stageScale, 19 * stageScale, [32, 192, 210], [255, 206, 56], -8, stageScale);

    if (critter.name === 'CRAB') {
      drawBeachCrab(critter, totalBeats, floorY, stageScale);
    }
  }

  // First-person open round kettle BBQ grill reaching up from bottom foreground edge of monitor
  function drawBeachForegroundGrill(totalBeats, stageScale) {
    const baseS = stageScale * 1.15;
    const s = baseS * 2.0; // Twice as big while keeping right rim anchored in the same horizontal spot
    const gx = width * 0.875 - 70 * baseS;
    const gy = height - 22 * s;
    const rx = 70 * s;
    const ry = 25 * s;
    const secNow = millis() * 0.001;
    const emberPulse = 0.72 + 0.28 * Math.sin(secNow * 3.4);

    push();
    translate(gx, gy);

    // Subtle ground shadow beneath grill legs reaching down past monitor rim
    noStroke();
    fill(186, 152, 92, 130);
    ellipse(0, 26 * s, rx * 1.75, 16 * s);

    // Metallic aluminum tripod legs extending below bottom frame of screen
    stroke(188, 198, 212);
    strokeWeight(4.2 * s);
    strokeCap(ROUND);
    line(-rx * 0.56, 10 * s, -rx * 0.68, 42 * s);
    line(rx * 0.56, 10 * s, rx * 0.68, 42 * s);
    line(0, 16 * s, 0, 44 * s);

    // Deep glossy crimson-red Weber-style kettle bowl body
    fill(192, 38, 42);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    arc(0, 0, rx * 2, ry * 2.65, 0, Math.PI, CHORD);

    // Dark interior heat basin + glowing orange-red hardwood charcoal ember bed
    fill(26, 22, 22);
    stroke(132, 142, 156);
    strokeWeight(2.2 * s);
    ellipse(0, 0, rx * 2, ry * 2);

    noStroke();
    fill(255, 88, 22, 130 * emberPulse);
    ellipse(0, 3 * s, rx * 1.56, ry * 1.38);
    fill(255, 158, 36, 95 * emberPulse);
    ellipse(0, 2 * s, rx * 1.12, ry * 0.96);

    // Charcoal briquettes peeking through glowing orange coals
    fill(38, 28, 26);
    for (const c of [[-32, 4], [-14, 7], [6, 5], [26, 7], [-22, -2], [0, 0], [20, -2]]) {
      ellipse(c[0] * s, c[1] * s, 12 * s, 6 * s);
    }

    // Chrome stainless-steel cooking grate bars across the open round rim
    stroke(212, 222, 234, 210);
    strokeWeight(1.25 * s);
    for (let g = -4; g <= 4; g++) {
      const fy = (g / 5) * ry * 0.92;
      const chordHalfW = rx * Math.sqrt(Math.max(0, 1 - (fy / ry) * (fy / ry)));
      line(-chordHalfW + 3 * s, fy, chordHalfW - 3 * s, fy);
    }
    noFill();
    stroke(224, 232, 244);
    strokeWeight(2.2 * s);
    ellipse(0, 0, rx * 2, ry * 2);

    // Side insulated black kettle handles
    fill(30, 34, 42);
    stroke(196, 206, 220);
    strokeWeight(1.2 * s);
    rectMode(CENTER);
    rect(-rx - 5 * s, 0, 11 * s, 5.2 * s, 2 * s);
    rect(rx + 5 * s, 0, 11 * s, 5.2 * s, 2 * s);

    // Sizzling BBQ Burgers (thick seared patties + melted cheddar cheese + grill sear marks)
    const burgers = [
      { x: -34 * s, y: -4 * s, cheese: true },
      { x: -12 * s, y: 6 * s,  cheese: true }
    ];
    for (const bg of burgers) {
      fill(96, 48, 26);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.2 * s);
      ellipse(bg.x, bg.y, 20 * s, 10.5 * s);
      stroke(38, 18, 12);
      strokeWeight(1.0 * s);
      line(bg.x - 5 * s, bg.y - 3 * s, bg.x + 4 * s, bg.y + 3 * s);
      if (bg.cheese) {
        fill(255, 204, 44);
        noStroke();
        quad(bg.x - 7 * s, bg.y - 2 * s, bg.x + 7 * s, bg.y - 2 * s, bg.x + 5 * s, bg.y + 3.5 * s, bg.x - 8 * s, bg.y + 2 * s);
      }
    }

    // Sizzling BBQ Chicken Drumsticks (golden glaze + white bone tips)
    const drumsticks = [
      { x: 10 * s, y: -7 * s, rot: -0.22 },
      { x: 34 * s, y: -2 * s, rot: 0.25 }
    ];
    for (const dm of drumsticks) {
      push();
      translate(dm.x, dm.y);
      rotate(dm.rot);
      fill(248, 244, 232);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.0 * s);
      rect(10 * s, 0, 8 * s, 3.0 * s, 1.2 * s);
      circle(14 * s, -1.2 * s, 3.0 * s);
      circle(14 * s, 1.2 * s, 3.0 * s);
      fill(198, 94, 34);
      ellipse(-1 * s, 0, 19 * s, 9.5 * s);
      stroke(78, 32, 12);
      strokeWeight(1.0 * s);
      line(-4 * s, -3 * s, -2 * s, 3 * s);
      line(2 * s, -3 * s, 4 * s, 3 * s);
      pop();
    }

    // Sizzling Plump Hot Dogs with diagonal grill marks
    const hotdogs = [
      { x: 18 * s, y: 9 * s,  rot: -0.10 },
      { x: -34 * s, y: 9 * s, rot: 0.16 }
    ];
    for (const hd of hotdogs) {
      push();
      translate(hd.x, hd.y);
      rotate(hd.rot);
      fill(214, 76, 44);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.1 * s);
      rectMode(CENTER);
      rect(0, 0, 21 * s, 6.2 * s, 3.1 * s);
      stroke(54, 18, 12);
      strokeWeight(0.95 * s);
      for (const sx of [-5, 0, 5]) {
        line(sx * s, -2.5 * s, (sx + 2) * s, 2.5 * s);
      }
      pop();
    }

    // First-person stainless BBQ tongs reaching in from bottom-right monitor edge onto the grate
    push();
    translate(44 * s, 12 * s);
    rotate(-0.62);
    stroke(224, 232, 244);
    strokeWeight(2.2 * s);
    line(0, 0, -24 * s, -22 * s);
    line(3 * s, -2 * s, -18 * s, -26 * s);
    fill(32, 36, 46);
    noStroke();
    rect(2 * s, 2 * s, 9 * s, 5 * s, 1.5 * s);
    pop();

    // Continuous curling wisps of aromatic BBQ grill smoke drifting upward into the beach breeze
    noStroke();
    for (let k = 0; k < 14; k++) {
      const cycle = (secNow * 0.42 + k / 14) % 1.0;
      const startX = lerp(-42 * s, 40 * s, (k * 0.37) % 1.0);
      const sx = startX + Math.sin(cycle * Math.PI * 3.0 + k * 1.4) * (10 + cycle * 16) * s - cycle * 12 * s;
      const sy = -4 * s - cycle * 105 * s;
      const rad = (7 + cycle * 24) * s;
      const alpha = Math.sin(cycle * Math.PI) * 92;
      fill(246, 248, 252, alpha);
      ellipse(sx, sy, rad * 1.25, rad * 0.85);
    }

    pop();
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

    // Famous Rave King Disco Donnie Estopinal DJing live on the left-center tower rooftop with flanking robot speakers!
    const roofBldg = ROOFTOP_BUILDINGS[2];
    const roofCx = width * (roofBldg.xFrac + roofBldg.wFrac * 0.5);
    const roofTopY = height * roofBldg.topFrac;
    const roofDjScale = stageScale * 0.76;
    const roofSpkScale = stageScale * 0.72;
    const roofDjS = roofDjScale * 1.18;
    const roofDjY = roofTopY - 58 * roofDjS;
    const roofSpkY = roofTopY - 29 * roofSpkScale;
    const beatPhase = ((totalBeats % 1.0) + 1.0) % 1.0;
    const isSnare = (beatInBar === 1 || beatInBar === 3);
    const roofSnare = (!isBeatlessFeels && isSnare) ? Math.pow(1.0 - beatPhase, 3.2) : 0.0;

    drawSingleRobotSpeaker(roofCx - 58 * stageScale, roofSpkY, -1, totalBeats, beatPhase, beatInBar, kickPunch, roofSnare, roofSpkScale);
    drawSingleRobotSpeaker(roofCx + 58 * stageScale, roofSpkY, 1, totalBeats, beatPhase, beatInBar, kickPunch, roofSnare, roofSpkScale);
    drawSmileyDJBooth(roofCx, roofDjY, totalBeats, beatPhase, beatInBar, kickPunch, roofSnare, roofDjScale, { discoDonnie: true });

    // Subtle neon "DISCO DONNIE" rooftop sign badge mounted just below the rooftop edge
    rectMode(CENTER);
    fill(14, 18, 32, 230);
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 190);
    strokeWeight(1.4 * stageScale);
    rect(roofCx, roofTopY + 12 * stageScale, 90 * stageScale, 15 * stageScale, 4 * stageScale);
    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(8.5 * stageScale);
    text('DISCO DONNIE', roofCx, roofTopY + 12.5 * stageScale);
    textStyle(NORMAL);
    rectMode(CORNER);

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

    // Lightweight, calm & wispy Aurora Borealis curtains gliding smoothly without beat-pumping
    const aurora = (scene.palette && scene.palette.aurora) || [65, 245, 175];
    const auroraBands = [
      { x0: -0.02, x1: 0.64, yFrac: 0.44, h: 68, baseCol: aurora, tipCol: [148, 72, 248], speed: 0.18, phase: 0.0 },
      { x0: 0.24, x1: 0.96, yFrac: 0.34, h: 58, baseCol: [88, 248, 212], tipCol: aurora, speed: 0.14, phase: 2.1 },
      { x0: 0.46, x1: 1.04, yFrac: 0.50, h: 50, baseCol: COL_CYAN, tipCol: [168, 92, 255], speed: 0.20, phase: 4.3 }
    ];
    const segs = 16;
    for (const band of auroraBands) {
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const endTaper = Math.pow(Math.sin(u * Math.PI), 1.35);
        const px = lerp(width * band.x0, width * band.x1, u);
        const wave = Math.sin(u * 6.0 + totalBeats * band.speed + band.phase) * 16 * stageScale
                   + Math.cos(u * 10.5 - totalBeats * band.speed * 0.65 + band.phase) * 7 * stageScale;
        const curtainH = band.h * stageScale * endTaper
                         * (0.86 + 0.14 * Math.sin(u * 8.0 + totalBeats * 0.18 + band.phase));
        pts.push({ x: px, y: horizonY * band.yFrac + wave, h: curtainH, taper: endTaper });
      }

      noStroke();
      // Upper wispy violet/emerald mist fading silently into night sky
      fill(band.tipCol[0], band.tipCol[1], band.tipCol[2], 15);
      beginShape();
      for (let i = 0; i <= segs; i++) vertex(pts[i].x, pts[i].y - pts[i].h * 0.18);
      for (let i = segs; i >= 0; i--) vertex(pts[i].x, pts[i].y - pts[i].h * 1.15);
      endShape(CLOSE);

      // Soft mid-curtain aurora veil
      fill(band.baseCol[0], band.baseCol[1], band.baseCol[2], 23);
      beginShape();
      for (let i = 0; i <= segs; i++) vertex(pts[i].x, pts[i].y);
      for (let i = segs; i >= 0; i--) vertex(pts[i].x, pts[i].y - pts[i].h * 0.68);
      endShape(CLOSE);

      // Faint drifting solar-wind wisps inside the curtain
      strokeCap(ROUND);
      for (let i = 2; i < segs - 1; i += 2) {
        const shimmer = 0.5 + 0.5 * Math.sin(totalBeats * 0.28 + i * 1.35 + band.phase);
        stroke(band.baseCol[0], band.baseCol[1], band.baseCol[2], 18 * shimmer * pts[i].taper);
        strokeWeight(3.8 * stageScale);
        line(pts[i].x, pts[i].y, pts[i].x - 3 * stageScale, pts[i].y - pts[i].h * (0.68 + shimmer * 0.22));
      }

      // Soft airbrushed lower aurora glow
      noFill();
      stroke(band.baseCol[0], band.baseCol[1], band.baseCol[2], 26);
      strokeWeight(8.5 * stageScale);
      beginShape();
      for (let i = 1; i < segs; i++) vertex(pts[i].x, pts[i].y);
      endShape();

      stroke(195, 255, 232, 36);
      strokeWeight(2.8 * stageScale);
      beginShape();
      for (let i = 2; i < segs - 1; i++) vertex(pts[i].x, pts[i].y);
      endShape();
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

    // Fjord water band + subtle emerald-cyan Aurora reflection shimmer
    const waterCol = (scene.palette && scene.palette.water) || [16, 48, 72];
    const auroraRef = (scene.palette && scene.palette.aurora) || [65, 245, 175];
    noStroke();
    fill(waterCol[0], waterCol[1], waterCol[2]);
    rectMode(CORNER);
    rect(0, horizonY, width, Math.max(0, floorY - horizonY));

    fill(auroraRef[0], auroraRef[1], auroraRef[2], 18);
    ellipse(width * 0.34, horizonY + (floorY - horizonY) * 0.38, width * 0.48, (floorY - horizonY) * 0.46);
    fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 14);
    ellipse(width * 0.72, horizonY + (floorY - horizonY) * 0.44, width * 0.42, (floorY - horizonY) * 0.40);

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

  function drawTokyoLantern(x, y, radius, col, totalBeats, kickPunch, s, phaseOffset) {
    const sway = Math.sin(totalBeats * HALF_PI + phaseOffset) * 0.08;
    push();
    translate(x, y);
    rotate(sway);

    // Hanging cord
    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 120);
    strokeWeight(1.2 * s);
    line(0, -10 * s, 0, 0);

    // Outer lantern glow
    noStroke();
    fill(col[0], col[1], col[2], 34 + kickPunch * 38);
    circle(0, radius * 1.1, radius * 3.1);

    // Lantern body + ribs
    fill(col[0], col[1], col[2], 220);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.6 * s);
    ellipse(0, radius * 1.1, radius * 1.65, radius * 2.1);

    stroke(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55, 165);
    strokeWeight(1.0 * s);
    line(-radius * 0.75, radius * 0.65, radius * 0.75, radius * 0.65);
    line(-radius * 0.80, radius * 1.1, radius * 0.80, radius * 1.1);
    line(-radius * 0.75, radius * 1.55, radius * 0.75, radius * 1.55);

    // Top/bottom caps + tassel
    fill(20, 22, 34);
    noStroke();
    rectMode(CENTER);
    rect(0, 0.1 * radius, radius * 1.0, 3.2 * s, 1 * s);
    rect(0, 2.1 * radius, radius * 0.9, 3.0 * s, 1 * s);
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 200);
    strokeWeight(1.5 * s);
    line(0, 2.2 * radius, 0, 2.8 * radius);
    pop();
  }

  function drawTokyoNeonSign(x, y, w, h, col, kickPunch, s, glyphCount) {
    push();
    translate(x, y);
    rectMode(CENTER);
    // Soft outer neon bloom
    noStroke();
    fill(col[0], col[1], col[2], 22 + kickPunch * 24);
    rect(0, 0, w + 12 * s, h + 12 * s, 6 * s);

    // Dark signboard & neon frame
    fill(10, 14, 28, 235);
    stroke(col[0], col[1], col[2], 195 + kickPunch * 60);
    strokeWeight(1.8 * s);
    rect(0, 0, w, h, 4 * s);

    // Stylized geometric neon glyph bars inside sign
    stroke(col[0], col[1], col[2], 225);
    strokeWeight(1.6 * s);
    for (let g = 0; g < glyphCount; g++) {
      const gy = lerp(-h * 0.34, h * 0.34, glyphCount === 1 ? 0.5 : g / (glyphCount - 1));
      line(-w * 0.28, gy, w * 0.28, gy);
      if (g % 2 === 0) {
        line(0, gy - 4 * s, 0, gy + 5 * s);
      } else {
        line(-w * 0.16, gy - 4 * s, w * 0.16, gy + 4 * s);
      }
    }
    pop();
  }

  // Synchronized Tokyo neon running chase LEDs shared by booth awning and DJ riser platform
  function drawTokyoChaseStrip(cx, cy, stripW, count, totalBeats, kickPunch, pink, s) {
    const chaseHead = (totalBeats * 3.0) % count;
    noStroke();
    for (let i = 0; i < count; i++) {
      const lx = lerp(cx - stripW * 0.45, cx + stripW * 0.45, count === 1 ? 0.5 : i / (count - 1));
      const dist = Math.min(Math.abs(i - chaseHead), count - Math.abs(i - chaseHead));
      const wave = Math.max(0.22, 1.0 - dist * 0.34);
      const col = (i % 3 === 0) ? pink : ((i % 3 === 1) ? COL_CYAN : COL_GOLD);
      const r = (2.4 + wave * 1.4 + kickPunch * 0.8) * s;
      fill(col[0], col[1], col[2], (65 + wave * 190));
      circle(lx, cy, r * 2);
      if (wave > 0.65) {
        fill(255, 250, 240, 210 * wave);
        circle(lx, cy, r * 0.9);
      }
    }
  }

  // Easy DJ riser platform supporting Satoshi Tomiie, CDJs, and speakers down to alley asphalt
  function drawTokyoDJPlatform(djX, platTopY, floorY, platW, pink, totalBeats, kickPunch, s) {
    const platH = 20 * s;
    const deckMidY = platTopY + platH * 0.5;

    // Steel neon-edged support legs anchoring platform solidly onto wet alley floor
    rectMode(CENTER);
    for (const sxFrac of [-0.42, -0.16, 0.16, 0.42]) {
      const px = djX + platW * sxFrac;
      fill(12, 16, 30, 245);
      stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 145);
      strokeWeight(1.4 * s);
      rect(px, (platTopY + platH + floorY) * 0.5, 11 * s, Math.max(8 * s, floorY - (platTopY + platH)));
    }

    // Speaker pedestal risers connecting speakers cleanly down to platform top deck
    for (const side of [-1, 1]) {
      fill(16, 20, 36, 245);
      stroke(pink[0], pink[1], pink[2], 170);
      strokeWeight(1.4 * s);
      rect(djX + side * 86 * s, platTopY - 14 * s, 26 * s, 28 * s, 2 * s);
    }

    // Main platform deck + easy front access step with matching running chase lights
    fill(14, 18, 34, 248);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 210);
    strokeWeight(1.8 * s);
    rect(djX, deckMidY, platW, platH, 3 * s);

    // Lower front easy-step riser bar
    fill(18, 24, 42, 242);
    stroke(pink[0], pink[1], pink[2], 195);
    strokeWeight(1.5 * s);
    rect(djX, platTopY + platH + 7 * s, platW * 0.72, 13 * s, 2.5 * s);

    drawTokyoChaseStrip(djX, deckMidY, platW, 14, totalBeats, kickPunch, pink, s);
  }

  // Urban Tokyo alley spray graffiti along lower concrete building walls
  function drawTokyoBuildingGraffiti(x, y, w, h, pink, s, variant) {
    push();
    translate(x, y);
    noFill();
    strokeCap(ROUND);
    strokeJoin(ROUND);

    const accent = variant === 0 ? [42, 245, 205] : pink;
    const alt = variant === 0 ? pink : COL_GOLD;

    // Soft spray-paint mist halo behind throw-up
    noStroke();
    fill(accent[0], accent[1], accent[2], 32);
    ellipse(w * 0.52, h * 0.52, w * 0.96, h * 0.72);

    // Bold dark outline & wildstyle neon graffiti strokes + paint drips
    stroke(8, 10, 18, 220);
    strokeWeight(5.2 * s);
    beginShape();
    vertex(w * 0.12, h * 0.72);
    vertex(w * 0.24, h * 0.24);
    vertex(w * 0.40, h * 0.68);
    vertex(w * 0.56, h * 0.22);
    vertex(w * 0.70, h * 0.70);
    vertex(w * 0.88, h * 0.28);
    endShape();

    stroke(accent[0], accent[1], accent[2], 230);
    strokeWeight(3.0 * s);
    beginShape();
    vertex(w * 0.12, h * 0.72);
    vertex(w * 0.24, h * 0.24);
    vertex(w * 0.40, h * 0.68);
    vertex(w * 0.56, h * 0.22);
    vertex(w * 0.70, h * 0.70);
    vertex(w * 0.88, h * 0.28);
    endShape();

    // Accent tag underline swoosh + vertical spray drips
    stroke(alt[0], alt[1], alt[2], 235);
    strokeWeight(2.4 * s);
    arc(w * 0.50, h * 0.72, w * 0.76, h * 0.24, 0.05 * Math.PI, 0.95 * Math.PI);
    strokeWeight(1.4 * s);
    for (const dx of [0.22, 0.54, 0.82]) {
      line(w * dx, h * 0.74, w * dx, h * (0.86 + (dx * 0.1)));
    }
    pop();
  }

  // Saw Recordings style wheatpaste gig flyer on outer Tokyo building (Satoshi Tomiie + Japanese copy)
  function drawTokyoSawFlyer(cx, cy, fw, fh, pink, kickPunch, s) {
    push();
    translate(cx, cy);
    rotate(-0.035);
    rectMode(CENTER);

    // Subtle concrete shadow & off-white wheatpasted poster sheet
    noStroke();
    fill(4, 6, 12, 165);
    rect(2.5 * s, 3.0 * s, fw, fh, 1.5 * s);
    fill(242, 244, 248, 245);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.2 * s);
    rect(0, 0, fw, fh, 1.2 * s);

    // Top-left & top-right translucent masking tape strips
    fill(228, 220, 188, 210);
    noStroke();
    push();
    translate(-fw * 0.36, -fh * 0.47);
    rotate(-0.45);
    rect(0, 0, 14 * s, 5 * s);
    pop();
    push();
    translate(fw * 0.36, -fh * 0.47);
    rotate(0.42);
    rect(0, 0, 14 * s, 5 * s);
    pop();

    // Upper Swiss-techno header bar + iconic black circle "saw." scanline logo badge
    fill(14, 16, 22);
    rect(0, -fh * 0.27, fw * 0.88, fh * 0.38, 1.0 * s);

    // Circular "saw." emblem matching uploaded Beatport image (striped horizontal scanline glyphs)
    const badgeR = fw * 0.20;
    const badgeY = -fh * 0.32;
    fill(8, 10, 14);
    stroke(240, 244, 250, 210);
    strokeWeight(1.0 * s);
    circle(0, badgeY, badgeR * 2);

    noStroke();
    fill(246, 248, 252);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(12.2 * s);
    text('saw.', 0, badgeY - 0.5 * s);
    // Horizontal black scanline slices cutting across "saw." to recreate the striped Saw Recordings font
    fill(8, 10, 14);
    for (let sl = -5; sl <= 5; sl++) {
      if (sl % 2 === 0) {
        rect(0, badgeY + sl * 1.15 * s, badgeR * 1.48, 0.55 * s);
      }
    }

    // Japanese label sub-strip inside top dark panel
    fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    textSize(6.2 * s);
    textStyle(BOLD);
    text('ソー・レコーディングス', 0, -fh * 0.13);

    // Bold modernist cyan & coral-pink color blocks (inspired by the SAW Satoshi Tomiie flyer)
    fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2]);
    rect(-fw * 0.22, -fh * 0.01, fw * 0.44, fh * 0.08);
    fill(pink[0], pink[1], pink[2]);
    rect(fw * 0.22, -fh * 0.01, fw * 0.44, fh * 0.08);

    fill(14, 16, 22);
    textSize(6.4 * s);
    text('東京一夜限定公演', 0, -fh * 0.01);

    // Center headline: SATOSHI TOMIIE in Saw Recordings scanline-striped block display type
    fill(12, 14, 20);
    textSize(12.4 * s);
    textStyle(BOLD);
    text('SATOSHI', 0, fh * 0.105);
    text('TOMIIE', 0, fh * 0.205);
    // Crisp white horizontal scanline cuts matching the Saw Records typeface aesthetic
    fill(242, 244, 248);
    for (const lineY of [fh * 0.095, fh * 0.120, fh * 0.195, fh * 0.220]) {
      rect(0, lineY, fw * 0.84, 0.7 * s);
    }

    // Remaining flyer schedule & Shibuya club info strictly in Japanese
    fill(pink[0], pink[1], pink[2]);
    rect(0, fh * 0.305, fw * 0.88, fh * 0.075);
    fill(248, 250, 255);
    textSize(6.4 * s);
    text('金曜日 24:00 開演', 0, fh * 0.305);

    fill(18, 20, 28);
    textSize(6.2 * s);
    text('渋谷 路地裏クラブ', 0, fh * 0.388);
    textStyle(NORMAL);
    textSize(5.2 * s);
    text('限定盤発売記念', 0, fh * 0.448);

    pop();
  }

  // Elevated Shinkansen viaduct + high-speed bullet train passing for 2 bars every 64 bars
  function drawTokyoBulletTrain(floorY, totalBeats, kickPunch, s) {
    const trackY = height * 0.212;
    const girderH = 8 * s;

    // Lightweight static elevated viaduct bridge spanning behind alley towers
    noStroke();
    fill(14, 18, 32, 235);
    rectMode(CORNER);
    rect(0, trackY, width, girderH);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 70);
    strokeWeight(1.0 * s);
    line(0, trackY, width, trackY);
    line(0, trackY + girderH, width, trackY + girderH);

    // Subtle overhead catenary wire above viaduct
    stroke(180, 198, 224, 48);
    strokeWeight(0.9 * s);
    line(0, trackY - 17 * s, width, trackY - 17 * s);

    // Viaduct concrete piers tucked neatly inside the open background sky flanks
    noStroke();
    fill(12, 16, 28, 220);
    for (const pxFrac of [0.31, 0.69]) {
      rect(width * pxFrac - 5 * s, trackY + girderH, 10 * s, floorY - (trackY + girderH));
    }

    // Active high-speed pass: strictly 2 bars every 64 bars (bars 2-3 of each 64-bar cycle)
    const beatsIn64 = ((totalBeats % 256) + 256) % 256;
    const barIn64 = Math.floor(beatsIn64 / 4.0);
    if (barIn64 !== 2 && barIn64 !== 3) return;

    const prog = (beatsIn64 - 8.0) / 8.0; // 0..1 across the 2 active bars
    const cycleIdx = Math.floor(totalBeats / 256.0);
    const dir = (cycleIdx % 2 === 0) ? 1 : -1;

    const carCount = 4;
    const carW = Math.max(76 * s, width * 0.125);
    const carH = 13.5 * s;
    const gap = 3.5 * s;
    const totalTrainW = carCount * (carW + gap);
    const travelSpan = width + totalTrainW + 140 * s;
    const noseX = dir > 0
      ? (-50 * s + prog * travelSpan)
      : (width + 50 * s - prog * travelSpan);
    const trainY = trackY - carH * 0.5 - 0.5 * s;

    push();
    translate(noseX, trainY);
    scale(dir, 1); // Mirror cleanly so +x always points forward in travel direction

    // Warm/cyan headlight cone cutting ahead of the aerodynamic nose
    noStroke();
    fill(210, 244, 255, 42 + kickPunch * 20);
    triangle(0, -1 * s, 95 * s, -11 * s, 95 * s, 7 * s);

    // Aerodynamic Shinkansen bullet nose lead cone + 4 linked passenger cars
    const cars = carCount;
    for (let c = 0; c < cars; c++) {
      const carFrontX = -c * (carW + gap);
      const carBackX = carFrontX - carW;
      const carMidX = (carFrontX + carBackX) * 0.5;

      // Dark vestibule connector between cars
      if (c > 0) {
        fill(18, 22, 34);
        rectMode(CENTER);
        rect(carFrontX + gap * 0.5, 0.5 * s, gap + 1.5 * s, carH * 0.78);
      }

      // Pearl-white bullet fuselage
      fill(238, 244, 255);
      stroke(140, 162, 194);
      strokeWeight(0.8 * s);
      if (c === 0) {
        // Tapered Shinkansen duckbill nose
        beginShape();
        vertex(carBackX, -carH * 0.5);
        vertex(carFrontX - 18 * s, -carH * 0.5);
        vertex(carFrontX + 10 * s, carH * 0.18);
        vertex(carFrontX + 10 * s, carH * 0.48);
        vertex(carBackX, carH * 0.5);
        endShape(CLOSE);

        // Sleek cockpit windshield visor + glowing headlight LED
        fill(20, 28, 46);
        noStroke();
        quad(carFrontX - 14 * s, -carH * 0.36, carFrontX - 4 * s, -carH * 0.36, carFrontX + 2 * s, -carH * 0.02, carFrontX - 10 * s, -carH * 0.02);
        fill(255, 252, 230);
        ellipse(carFrontX + 6 * s, carH * 0.28, 4.5 * s, 2.2 * s);
      } else {
        rectMode(CENTER);
        rect(carMidX, 0, carW, carH, c === cars - 1 ? 3 * s : 1 * s);
      }

      // Signature Shinkansen cyan/cobalt racing stripe along side
      noStroke();
      fill(0, 196, 255);
      rectMode(CORNER);
      const stripeLeft = carBackX + 1.5 * s;
      const stripeW = (c === 0 ? carW - 8 * s : carW - 3 * s);
      rect(stripeLeft, carH * 0.16, stripeW, 2.2 * s);

      // Motion-blurred illuminated cyan cabin window strip
      fill(130, 236, 255, 220);
      const winCount = c === 0 ? 5 : 7;
      for (let w = 0; w < winCount; w++) {
        const wx = carBackX + 6 * s + w * ((carW - (c === 0 ? 26 : 12) * s) / winCount);
        rect(wx, -carH * 0.22, 6.8 * s, 3.0 * s, 0.8 * s);
      }
    }

    // Subtle crimson taillight & high-speed cyan slipstream streaks trailing behind tail car
    const tailX = -(cars - 1) * (carW + gap) - carW;
    fill(255, 42, 74, 215);
    circle(tailX + 2 * s, 1.5 * s, 2.8 * s);
    stroke(0, 232, 255, 115);
    strokeWeight(1.1 * s);
    line(tailX - 4 * s, -carH * 0.35, tailX - 58 * s, -carH * 0.35);
    line(tailX - 10 * s, carH * 0.25, tailX - 82 * s, carH * 0.25);
    pop();
  }

  function drawTokyoEnvironment(scene, floorY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale, critterBars) {
    const bg = (scene.palette && scene.palette.bg) || [6, 8, 18];
    const pink = (scene.palette && scene.palette.neonPink) || [255, 55, 165];
    const bCol = (scene.palette && scene.palette.building) || [14, 18, 34];
    const critter = getActiveCritter(totalBeats, scene.critters, critterBars);
    background(bg[0], bg[1], bg[2]);

    // Deep alley perspective backdrop glow
    noStroke();
    fill(pink[0], pink[1], pink[2], 18 + kickPunch * 16);
    ellipse(width * 0.50, floorY * 0.58, width * 0.55, height * 0.45);
    fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 14 + kickPunch * 14);
    ellipse(width * 0.50, floorY * 0.42, width * 0.38, height * 0.32);

    // Elevated Shinkansen viaduct & high-speed bullet train (passes behind alley skyscrapers for 2 bars every 64)
    drawTokyoBulletTrain(floorY, totalBeats, kickPunch, stageScale);

    // Left & right Tokyo alley storefronts/towers
    const towers = [
      { xFrac: 0.00, wFrac: 0.16, topFrac: 0.05 },
      { xFrac: 0.14, wFrac: 0.12, topFrac: 0.14 },
      { xFrac: 0.74, wFrac: 0.12, topFrac: 0.14 },
      { xFrac: 0.84, wFrac: 0.16, topFrac: 0.05 }
    ];
    rectMode(CORNER);
    for (let i = 0; i < towers.length; i++) {
      const tw = towers[i];
      const bx = width * tw.xFrac;
      const bw = width * tw.wFrac;
      const by = height * tw.topFrac;
      const bh = floorY - by;

      fill(bCol[0], bCol[1], bCol[2]);
      stroke(i % 2 === 0 ? COL_CYAN[0] : pink[0], i % 2 === 0 ? COL_CYAN[1] : pink[1], i % 2 === 0 ? COL_CYAN[2] : pink[2], 115);
      strokeWeight(1.5 * stageScale);
      rect(bx, by, bw, bh);

      // Lit cyber windows
      noStroke();
      const winStepY = 26 * stageScale;
      for (let wy = by + 22 * stageScale; wy < floorY - 36 * stageScale; wy += winStepY) {
        for (let c = 0; c < 2; c++) {
          if ((Math.floor(wy) + c + i) % 3 === 0) continue;
          const isPinkWin = (c + i) % 2 === 0;
          fill(
            isPinkWin ? pink[0] : COL_CYAN[0],
            isPinkWin ? pink[1] : COL_CYAN[1],
            isPinkWin ? pink[2] : COL_CYAN[2],
            95 + (beatInBar === 0 ? kickPunch * 60 : 0)
          );
          rect(bx + bw * (0.28 + c * 0.38), wy, 7 * stageScale, 10 * stageScale, 1.5 * stageScale);
        }
      }
    }

    // Vertical neon signs along alley facades
    drawTokyoNeonSign(width * 0.08, height * 0.29, 26 * stageScale, 76 * stageScale, pink, kickPunch, stageScale, 4);
    drawTokyoNeonSign(width * 0.21, height * 0.36, 22 * stageScale, 58 * stageScale, COL_CYAN, kickPunch, stageScale, 3);
    drawTokyoNeonSign(width * 0.79, height * 0.36, 22 * stageScale, 58 * stageScale, COL_GOLD, kickPunch, stageScale, 3);
    drawTokyoNeonSign(width * 0.92, height * 0.25, 26 * stageScale, 66 * stageScale, COL_CYAN, kickPunch, stageScale, 4);

    // Street graffiti along outer alley concrete bases + Saw Recordings Satoshi Tomiie Japanese flyer on outer-right building
    drawTokyoBuildingGraffiti(width * 0.006, floorY - 56 * stageScale, width * 0.145, 50 * stageScale, pink, stageScale, 0);
    drawTokyoBuildingGraffiti(width * 0.848, floorY - 52 * stageScale, width * 0.145, 48 * stageScale, pink, stageScale, 1);
    const flyerW = Math.min(width * 0.138, 108 * stageScale);
    const flyerH = flyerW * 1.32;
    drawTokyoSawFlyer(width * 0.92, Math.min(floorY - flyerH * 0.5 - 42 * stageScale, height * 0.53), flyerW, flyerH, pink, kickPunch, stageScale * (flyerW / (104 * stageScale)));

    // Overhead power lines & glowing hanging neon lanterns
    stroke(COL_WHITE[0], COL_WHITE[1], COL_WHITE[2], 70);
    strokeWeight(1.2 * stageScale);
    noFill();
    beginShape();
    vertex(width * 0.04, height * 0.14);
    quadraticVertex(width * 0.22, height * 0.20, width * 0.34, height * 0.16);
    endShape();
    beginShape();
    vertex(width * 0.96, height * 0.14);
    quadraticVertex(width * 0.78, height * 0.20, width * 0.66, height * 0.16);
    endShape();

    const lanterns = [
      { xFrac: 0.11, yFrac: 0.17, col: pink },
      { xFrac: 0.19, yFrac: 0.18, col: COL_GOLD },
      { xFrac: 0.27, yFrac: 0.175, col: COL_CYAN },
      { xFrac: 0.73, yFrac: 0.175, col: COL_CYAN },
      { xFrac: 0.81, yFrac: 0.18, col: pink },
      { xFrac: 0.89, yFrac: 0.17, col: COL_GOLD }
    ];
    for (let i = 0; i < lanterns.length; i++) {
      const lt = lanterns[i];
      drawTokyoLantern(width * lt.xFrac, height * lt.yFrac, 11 * stageScale, lt.col, totalBeats, kickPunch, stageScale, i * 1.1);
    }

    if (critter.name === 'BATS') {
      drawAlleyBats(critter, totalBeats, stageScale);
    }

    // Midground cyber-ramen DJ booth canopy + speakers + 1 DJ
    const djX = width * 0.50;
    const djY = Math.min(height * 0.42, floorY - 248 * stageScale);
    const boothW = 248 * stageScale;
    const awningY = djY - 56 * stageScale;

    // Cyber awning & matching running chase lights
    fill(18, 22, 40, 235);
    stroke(pink[0], pink[1], pink[2], 210);
    strokeWeight(2.0 * stageScale);
    rectMode(CENTER);
    rect(djX, awningY, boothW, 16 * stageScale, 4 * stageScale);
    drawTokyoChaseStrip(djX, awningY, boothW * 0.94, 14, totalBeats, kickPunch, pink, stageScale);
    drawTokyoLantern(djX - boothW * 0.46, awningY + 10 * stageScale, 8.5 * stageScale, pink, totalBeats, kickPunch, stageScale, 0.4);
    drawTokyoLantern(djX + boothW * 0.46, awningY + 10 * stageScale, 8.5 * stageScale, COL_GOLD, totalBeats, kickPunch, stageScale, 2.1);

    // Easy DJ platform with matching running lights supporting Satoshi Tomiie, CDJs, and speakers
    const platTopY = djY + 66 * stageScale;
    drawTokyoDJPlatform(djX, platTopY, floorY, boothW, pink, totalBeats, kickPunch, stageScale);

    // Booth counter below DJ
    fill(14, 20, 36, 240);
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 185);
    strokeWeight(1.8 * stageScale);
    rect(djX, djY + 30 * stageScale, boothW * 0.92, 12 * stageScale, 3 * stageScale);

    drawSingleRobotSpeaker(djX - 86 * stageScale, djY + 2 * stageScale, -1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 1.12);
    drawSingleRobotSpeaker(djX + 86 * stageScale, djY + 2 * stageScale, 1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 1.12);
    drawSmileyDJBooth(djX, djY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 0.96, { satoshiDj: true });

    // Falling diagonal neon rain streaks
    const secNow = millis() * 0.001;
    strokeWeight(1.2 * stageScale);
    for (let r = 0; r < 42; r++) {
      const rxBase = ((r * 0.6180339887) % 1) * width;
      const speed = 280 + (r % 5) * 45;
      const ry = (((r * 73 + secNow * speed) % (floorY + 30)) - 20);
      const rx = rxBase - ry * 0.12;
      const isPinkDrop = r % 4 === 0;
      stroke(
        isPinkDrop ? pink[0] : COL_CYAN[0],
        isPinkDrop ? pink[1] : COL_CYAN[1],
        isPinkDrop ? pink[2] : COL_CYAN[2],
        isPinkDrop ? 75 : 95
      );
      line(rx, ry, rx - 4 * stageScale, ry + 16 * stageScale);
    }

    // Wet alley asphalt & neon puddle reflections below floorY
    noStroke();
    fill(9, 12, 24);
    rectMode(CORNER);
    rect(0, floorY, width, height - floorY);

    const puddles = [
      { xFrac: 0.22, wFrac: 0.16, col: pink },
      { xFrac: 0.50, wFrac: 0.22, col: COL_CYAN },
      { xFrac: 0.78, wFrac: 0.15, col: COL_GOLD }
    ];
    for (let p = 0; p < puddles.length; p++) {
      const pd = puddles[p];
      const py = floorY + (14 + p * 8) * stageScale;
      const pw = width * pd.wFrac;
      const shimmer = 0.6 + 0.4 * Math.sin(totalBeats * Math.PI + p);
      fill(pd.col[0], pd.col[1], pd.col[2], (35 + kickPunch * 40) * shimmer);
      ellipse(width * pd.xFrac, py, pw, 10 * stageScale);
      stroke(pd.col[0], pd.col[1], pd.col[2], 125 * shimmer);
      strokeWeight(1.2 * stageScale);
      line(width * pd.xFrac - pw * 0.35, py, width * pd.xFrac + pw * 0.35, py);
      noStroke();
    }

    // Neon stage floor edge
    const bounds = (scene.zones && scene.zones.stageBounds) || { xMinFrac: 0.06, xMaxFrac: 0.94 };
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 90 + kickPunch * 55);
    strokeWeight(2);
    line(width * bounds.xMinFrac, floorY, width * bounds.xMaxFrac, floorY);

    if (critter.name === 'ROBOT_CAT') {
      drawStrayRobotCat(critter, totalBeats, floorY, stageScale, kickPunch);
    } else if (critter.name === 'MOUSE') {
      drawLurkingMouse(critter, totalBeats, floorY, stageScale);
    }
  }

  const SALSA_BG_COUPLES = [
    { xFrac: 0.16, yFrac: 0.56, scale: 0.36, phase: 0.0, leadCol: [32, 36, 46], ladyCol: [196, 32, 48], hairCol: [34, 24, 22] },
    { xFrac: 0.32, yFrac: 0.54, scale: 0.34, phase: 2.0, leadCol: [242, 238, 228], ladyCol: [36, 138, 168], hairCol: [112, 76, 42] },
    { xFrac: 0.68, yFrac: 0.54, scale: 0.34, phase: 4.0, leadCol: [34, 46, 72], ladyCol: [228, 168, 48], hairCol: [42, 26, 22] },
    { xFrac: 0.84, yFrac: 0.56, scale: 0.36, phase: 6.0, leadCol: [152, 28, 40], ladyCol: [30, 32, 42], hairCol: [148, 108, 62] },
    { xFrac: 0.27, yFrac: 0.64, scale: 0.44, phase: 8.0, leadCol: [28, 32, 44], ladyCol: [210, 38, 66], hairCol: [30, 20, 18] },
    { xFrac: 0.39, yFrac: 0.62, scale: 0.41, phase: 10.0, leadCol: [236, 232, 222], ladyCol: [168, 32, 52], hairCol: [74, 44, 28] },
    { xFrac: 0.61, yFrac: 0.62, scale: 0.41, phase: 3.0, leadCol: [28, 30, 38], ladyCol: [232, 162, 48], hairCol: [32, 22, 20] },
    { xFrac: 0.73, yFrac: 0.64, scale: 0.44, phase: 5.0, leadCol: [38, 52, 78], ladyCol: [198, 36, 56], hairCol: [122, 84, 46] }
  ];

  function drawBackgroundSalsaCouple(c, totalBeats, stageScale) {
    const s = c.scale * stageScale;
    const baseCx = width * c.xFrac;
    const baseY = height * c.yFrac;

    // 12-beat couple step: R(2 beats) -> L(2) -> R(2) -> R-back(2) -> L-back(2) -> R-back(2)
    const b12 = ((totalBeats + c.phase) % 12.0 + 12.0) % 12.0;
    const stepIdx = Math.floor(b12 / 2.0); // 0..5
    const stepPhase = (b12 % 2.0) / 2.0;
    const stepEase = stepPhase * stepPhase * (3 - 2 * stepPhase);
    const isRightStep = (stepIdx === 0 || stepIdx === 2 || stepIdx === 3 || stepIdx === 5);
    const isForwardHalf = stepIdx < 3;
    const strideDir = isForwardHalf ? 1 : -1;
    const shiftX = (isForwardHalf ? lerp(-10, 12, b12 / 6.0) : lerp(12, -10, (b12 - 6.0) / 6.0)) * s;
    const stepLift = Math.sin(stepPhase * Math.PI) * 7 * s;
    const hipSway = Math.sin(b12 * Math.PI * 0.5) * 6 * s;

    // Ladies spin often: every 6 beats (steps 2 and 5)
    const isSpinStep = (stepIdx === 2 || stepIdx === 5);
    const spinAngle = isSpinStep ? stepEase * TWO_PI : 0;
    const spinCos = Math.cos(spinAngle);
    const spinSin = Math.sin(spinAngle);
    const spinLift = isSpinStep ? Math.sin(stepPhase * Math.PI) : 0;

    const leadX = baseCx - 16 * s + shiftX;
    const ladyX = baseCx + 16 * s + shiftX;

    // Soft studio floor shadow under couple
    noStroke();
    fill(118, 78, 38, 65);
    ellipse(baseCx + shiftX, baseY + 2 * s, 64 * s, 12 * s);

    // --- LEADER ---
    const lHipX = leadX + hipSway * 0.7;
    const lHipY = baseY - 68 * s;
    const lShY = lHipY - 48 * s;
    const lHeadY = lShY - 22 * s;
    const lRFootX = leadX + (12 + (isRightStep ? strideDir * 10 * Math.sin(stepPhase * Math.PI) : 0)) * s;
    const lLFootX = leadX - (12 + (!isRightStep ? strideDir * 10 * Math.sin(stepPhase * Math.PI) : 0)) * s;
    const lRFootY = baseY - (isRightStep ? stepLift : 0);
    const lLFootY = baseY - (!isRightStep ? stepLift : 0);

    strokeCap(ROUND);
    stroke(24, 26, 36);
    strokeWeight(7.5 * s);
    line(lHipX + 6 * s, lHipY, lRFootX, lRFootY - 2 * s);
    line(lHipX - 6 * s, lHipY, lLFootX, lLFootY - 2 * s);

    fill(c.leadCol[0], c.leadCol[1], c.leadCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.6 * s);
    beginShape();
    vertex(leadX - 13 * s, lShY);
    vertex(leadX + 13 * s, lShY);
    vertex(lHipX + 10 * s, lHipY);
    vertex(lHipX - 10 * s, lHipY);
    endShape(CLOSE);

    // Leader raised spin-lead hand or partner frame hand
    const leadHandX = isSpinStep ? lerp(leadX + 18 * s, ladyX, spinLift) : (leadX + 20 * s);
    const leadHandY = isSpinStep ? lerp(lShY + 12 * s, lHeadY - 24 * s, spinLift) : (lShY + 12 * s);
    stroke(c.leadCol[0], c.leadCol[1], c.leadCol[2]);
    strokeWeight(4.8 * s);
    line(leadX + 12 * s, lShY + 4 * s, leadHandX, leadHandY);
    line(leadX - 12 * s, lShY + 4 * s, leadX - 16 * s, lShY + 24 * s);

    fill(214, 170, 134);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.6 * s);
    circle(leadX, lHeadY, 22 * s);
    fill(38, 28, 24);
    arc(leadX, lHeadY - 3 * s, 22 * s, 16 * s, Math.PI * 1.05, Math.PI * 1.95, CHORD);

    // --- LADY (with extra spin moves & flared salsa dress!) ---
    const fHipX = ladyX - hipSway;
    const fHipY = baseY - 68 * s;
    const fShY = fHipY - 46 * s;
    const fHeadY = fShY - 22 * s;
    const fpx = (x, z = 0) => ladyX + (x - ladyX) * spinCos + z * spinSin;
    const fRFootX = fpx(ladyX + (10 + (isRightStep ? -strideDir * 9 * Math.sin(stepPhase * Math.PI) : 0)) * s, 8 * s);
    const fLFootX = fpx(ladyX - (10 + (!isRightStep ? -strideDir * 9 * Math.sin(stepPhase * Math.PI) : 0)) * s, -8 * s);
    const fRFootY = baseY - (isRightStep ? stepLift : 0);
    const fLFootY = baseY - (!isRightStep ? stepLift : 0);

    // Hair behind
    const hairW = (14 + Math.abs(spinSin) * 10) * s;
    fill(c.hairCol[0], c.hairCol[1], c.hairCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * s);
    ellipse(ladyX, fHeadY + 10 * s, hairW * 2, 26 * s);

    // Legs
    stroke(212, 162, 126);
    strokeWeight(5.2 * s);
    line(fpx(fHipX + 5 * s, 3 * s), fHipY, fRFootX, fRFootY - 2 * s);
    line(fpx(fHipX - 5 * s, -3 * s), fHipY, fLFootX, fLFootY - 2 * s);

    // Flared salsa dress
    const flare = (10 + Math.abs(spinSin) * 15 + Math.abs(hipSway) * 0.4) * s;
    fill(c.ladyCol[0], c.ladyCol[1], c.ladyCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.6 * s);
    beginShape();
    vertex(fpx(ladyX - 10 * s, -4 * s), fShY + 2 * s);
    vertex(fpx(ladyX + 10 * s, 4 * s), fShY + 2 * s);
    vertex(fHipX + 9 * s, fHipY);
    vertex(fHipX - 9 * s, fHipY);
    endShape(CLOSE);
    beginShape();
    vertex(fHipX - 9 * s, fHipY);
    vertex(fHipX + 9 * s, fHipY);
    vertex(fHipX + 14 * s + flare, fHipY + 32 * s);
    vertex(fHipX - 14 * s - flare, fHipY + 35 * s);
    endShape(CLOSE);

    // Lady arms (connected to leader's spin hand + flared free styling arm)
    stroke(212, 162, 126);
    strokeWeight(4.2 * s);
    line(fpx(ladyX - 10 * s, -4 * s), fShY + 4 * s, leadHandX, leadHandY);
    line(fpx(ladyX + 10 * s, 4 * s), fShY + 4 * s, fpx(ladyX + 20 * s, 12 * s), fShY + 14 * s - spinLift * 14 * s);

    // Lady head + top hair
    fill(212, 162, 126);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.6 * s);
    circle(ladyX, fHeadY, 21 * s);
    fill(c.hairCol[0], c.hairCol[1], c.hairCol[2]);
    arc(ladyX, fHeadY - 3 * s, 21.5 * s, 16 * s, Math.PI, TWO_PI, CHORD);
  }

  function drawSalsaChandelier(x, y, kickPunch, s, phaseOffset) {
    const secNow = millis() * 0.001;
    const shimmer = 0.78 + 0.22 * Math.sin(secNow * 4.5 + phaseOffset);
    push();
    translate(x, y);

    // Warm golden ambient chandelier halo across ceiling
    noStroke();
    fill(255, 206, 98, (46 + kickPunch * 28) * shimmer);
    ellipse(0, 16 * s, 118 * s, 72 * s);
    fill(255, 232, 165, 38 * shimmer);
    ellipse(0, 14 * s, 82 * s, 48 * s);

    // Ceiling medallion & heavy antique-bronze hanging rod/chain
    fill(102, 74, 42);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * s);
    ellipse(0, -24 * s, 16 * s, 5 * s);
    stroke(68, 48, 28);
    strokeWeight(2.4 * s);
    line(0, -24 * s, 0, 22 * s);

    // Two-tier scrolled bronze & brass chandelier arms
    const tiers = [
      { y: 18 * s, hw: 34 * s, candles: 5, crystalDrop: 12 * s },
      { y: 2 * s,  hw: 21 * s, candles: 3, crystalDrop: 9 * s }
    ];
    for (const tier of tiers) {
      // Scrolled bronze arm bowl curve
      noFill();
      stroke(72, 52, 30);
      strokeWeight(2.6 * s);
      arc(0, tier.y - 4 * s, tier.hw * 2, 14 * s, 0.04 * Math.PI, 0.96 * Math.PI);
      stroke(194, 150, 66);
      strokeWeight(1.2 * s);
      line(-tier.hw, tier.y, tier.hw, tier.y);

      // Draped crystal prism swag beads & faceted diamond teardrops
      for (let c = 0; c < tier.candles; c++) {
        const ft = tier.candles === 1 ? 0.5 : c / (tier.candles - 1);
        const cx = lerp(-tier.hw * 0.92, tier.hw * 0.92, ft);
        const cy = tier.y + Math.sin(ft * Math.PI) * 3.0 * s;

        // Hanging crystal prism drop below each arm
        fill(218, 240, 255, 225);
        stroke(112, 144, 176);
        strokeWeight(0.95 * s);
        const dropTop = cy + 2 * s;
        const dropBot = dropTop + tier.crystalDrop;
        quad(cx, dropTop, cx + 2.8 * s, lerp(dropTop, dropBot, 0.55), cx, dropBot, cx - 2.8 * s, lerp(dropTop, dropBot, 0.55));

        // Wax candle stick & brass bobeche saucer
        fill(186, 144, 62);
        stroke(68, 48, 28);
        strokeWeight(0.9 * s);
        rectMode(CENTER);
        rect(cx, cy - 1 * s, 6.2 * s, 2.2 * s, 1 * s);
        fill(252, 248, 234);
        stroke(148, 134, 114);
        strokeWeight(0.8 * s);
        rect(cx, cy - 6.5 * s, 3.8 * s, 9.5 * s, 1 * s);

        // Organic independent flickering candle flame + warm halo
        const fSeed = phaseOffset + c * 2.17 + tier.y * 0.1;
        const flick = 0.80 + 0.20 * Math.sin(secNow * 11.5 + fSeed) * Math.cos(secNow * 7.3 + fSeed * 0.7);
        const swayX = Math.sin(secNow * 9.0 + fSeed) * 1.1 * s;
        const fy = cy - 12.5 * s;

        noStroke();
        fill(255, 196, 68, 95 * flick);
        circle(cx + swayX * 0.4, fy - 2 * s, 12 * s * flick);
        fill(255, 134, 28, 235);
        triangle(cx - 2.3 * s, fy + 1.5 * s, cx + 2.3 * s, fy + 1.5 * s, cx + swayX, fy - 7.5 * s * flick);
        fill(255, 244, 168, 245);
        ellipse(cx + swayX * 0.35, fy - 1.5 * s, 2.2 * s, 4.2 * s * flick);
      }
    }

    // Center crystal finial pendant at the very bottom
    fill(218, 240, 255, 235);
    stroke(112, 144, 176);
    strokeWeight(1.0 * s);
    quad(0, 22 * s, 3.8 * s, 28 * s, 0, 35 * s, -3.8 * s, 28 * s);
    pop();
  }

  function drawSalsaStandStaff(cx, waistY, s, totalBeats, opts) {
    // Shared animated vendor/staff figure standing behind a Salsa stand counter
    const bob = Math.sin((totalBeats || 0) * Math.PI * 2) * 1.6 * s;
    const actionWave = Math.sin((totalBeats || 0) * Math.PI * 2 + (opts.facingDir > 0 ? 0 : 1.4));
    const dir = opts.facingDir || 1;
    const ty = waistY + bob;

    // Torso & vest/apron
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    rectMode(CENTER);
    fill(opts.shirtCol[0], opts.shirtCol[1], opts.shirtCol[2]);
    rect(cx, ty - 15 * s, 18 * s, 26 * s, 4 * s);

    if (opts.vestCol) {
      fill(opts.vestCol[0], opts.vestCol[1], opts.vestCol[2]);
      rect(cx + dir * 1 * s, ty - 14 * s, 14 * s, 22 * s, 3 * s);
    }

    // Bowtie or apron strap detail
    if (opts.propKind === 'shaker') {
      fill(206, 36, 48);
      triangle(cx + dir * 2 * s, ty - 24 * s, cx + dir * 2 * s - 4 * s, ty - 27 * s, cx + dir * 2 * s - 4 * s, ty - 21 * s);
      triangle(cx + dir * 2 * s, ty - 24 * s, cx + dir * 2 * s + 4 * s, ty - 27 * s, cx + dir * 2 * s + 4 * s, ty - 21 * s);
    } else {
      fill(250, 246, 238);
      rect(cx + dir * 1.5 * s, ty - 12 * s, 12 * s, 18 * s, 2 * s);
    }

    // Head & friendly smile
    const headY = ty - 35 * s;
    fill(opts.skinCol[0], opts.skinCol[1], opts.skinCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    circle(cx, headY, 15 * s);

    // Hair / Hat
    noStroke();
    fill(opts.hairCol[0], opts.hairCol[1], opts.hairCol[2]);
    arc(cx, headY - 2 * s, 16 * s, 12 * s, Math.PI, TWO_PI);
    if (opts.hatCol) {
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.4 * s);
      fill(opts.hatCol[0], opts.hatCol[1], opts.hatCol[2]);
      arc(cx, headY - 4 * s, 16 * s, 10 * s, Math.PI, TWO_PI, CHORD);
      line(cx - 8 * s, headY - 4 * s, cx + dir * 11 * s, headY - 4 * s);
    }

    // Eyes & smile facing inward toward dance floor
    fill(COL_INK[0], COL_INK[1], COL_INK[2]);
    noStroke();
    circle(cx + dir * 1.5 * s, headY - 1 * s, 1.8 * s);
    circle(cx + dir * 4.8 * s, headY - 1 * s, 1.8 * s);
    noFill();
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.3 * s);
    arc(cx + dir * 3 * s, headY + 2 * s, 6 * s, 4 * s, 0.15, Math.PI - 0.15);

    // Animated serving arm + prop
    const handX = cx + dir * (14 + actionWave * 2) * s;
    const handY = ty - (19 + Math.abs(actionWave) * 5) * s;
    stroke(opts.skinCol[0], opts.skinCol[1], opts.skinCol[2]);
    strokeWeight(2.8 * s);
    line(cx + dir * 6 * s, ty - 22 * s, handX, handY);

    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.3 * s);
    if (opts.propKind === 'shaker') {
      // Chrome cocktail shaker tilted on beat
      const tilt = actionWave * 0.35;
      push();
      translate(handX, handY);
      rotate(tilt);
      fill(228, 236, 246);
      rectMode(CENTER);
      rect(0, 0, 6.5 * s, 12 * s, 2 * s);
      fill(248, 250, 255);
      rect(0, -7 * s, 3.6 * s, 2.8 * s, 1 * s);
      pop();
    } else {
      // Spatula / serving paddle flipping tacos on beat
      fill(198, 204, 214);
      line(handX, handY, handX + dir * 7 * s, handY - actionWave * 3 * s);
      rectMode(CENTER);
      rect(handX + dir * 9 * s, handY - actionWave * 3.5 * s, 6 * s, 3.5 * s, 1 * s);
    }
    rectMode(CORNER);
  }

  function drawSalsaSideBar(horizonY, floorY, totalBeats, kickPunch, s) {
    // Left-side cocktail bar aligned with the left floor perspective line (v = 0),
    // top shifted right ~1 square, bottom pulled back ~1 square, stools left in place.
    const backX = width * 0.112;
    const frontX = width * 0.072;
    const backTopY = lerp(horizonY, floorY, 0.18);
    const frontTopY = lerp(horizonY, floorY, 0.40);
    const barDepth = 34 * s;
    const backInnerX = Math.max(4 * s, backX - barDepth);
    const frontInnerX = Math.max(0, frontX - barDepth);
    const barH = 29 * s;

    // Back-wall bottle shelf & warm bar neon sign well above the bartender
    fill(104, 66, 38);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    rectMode(CORNER);
    rect(4 * s, backTopY - 62 * s, Math.max(48 * s, backX * 0.62), 30 * s, 2 * s);
    const bottleCols = [COL_GOLD, COL_CYAN, [206, 36, 54], [74, 182, 112]];
    for (let b = 0; b < 4; b++) {
      fill(bottleCols[b][0], bottleCols[b][1], bottleCols[b][2]);
      rect((10 + b * 12) * s, backTopY - 51 * s, 6 * s, 15 * s, 1.5 * s);
    }

    // Small glowing "BAR" sign
    fill(20, 24, 34);
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 190 + kickPunch * 65);
    strokeWeight(1.6 * s);
    rect(8 * s, backTopY - 82 * s, 38 * s, 16 * s, 3 * s);
    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    textAlign(CENTER, CENTER);
    textSize(9.5 * s);
    textStyle(BOLD);
    text('BAR', 27 * s, backTopY - 74 * s);

    // Bartender standing behind the bar counter shaking cocktails
    const tenderX = lerp(0, lerp(backInnerX, frontInnerX, 0.48), 0.58);
    const tenderWaistY = lerp(backTopY, frontTopY, 0.48) + 4 * s;
    drawSalsaStandStaff(tenderX, tenderWaistY, s, totalBeats, {
      shirtCol: [246, 244, 238],
      vestCol: [32, 34, 46],
      skinCol: [216, 164, 122],
      hairCol: [28, 22, 20],
      facingDir: 1,
      propKind: 'shaker'
    });

    // Angled mahogany bar front (aligned with floor grid line v = 0) + front end cap + oak top
    fill(84, 50, 28);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    quad(frontInnerX, frontTopY, frontX, frontTopY, frontX, frontTopY + barH, frontInnerX, frontTopY + barH);

    fill(98, 60, 34);
    quad(backX, backTopY, frontX, frontTopY, frontX, frontTopY + barH, backX, backTopY + barH);

    fill(186, 130, 74);
    quad(backInnerX, backTopY - 5 * s, backX + 3 * s, backTopY - 5 * s, frontX + 3 * s, frontTopY + 2 * s, frontInnerX, frontTopY + 2 * s);

    // Bar items actually sitting on top of the bar counter
    const cx1 = lerp(lerp(backInnerX, backX, 0.52), lerp(frontInnerX, frontX, 0.52), 0.28);
    const cy1 = lerp(backTopY - 5 * s, frontTopY + 1 * s, 0.28);
    const cx2 = lerp(lerp(backInnerX, backX, 0.52), lerp(frontInnerX, frontX, 0.52), 0.58);
    const cy2 = lerp(backTopY - 5 * s, frontTopY + 1 * s, 0.58);
    const cx3 = lerp(lerp(backInnerX, backX, 0.55), lerp(frontInnerX, frontX, 0.55), 0.82);
    const cy3 = lerp(backTopY - 5 * s, frontTopY + 1 * s, 0.82);

    // Rum/tequila bottle + shot glass
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.3 * s);
    rectMode(CENTER);
    fill(44, 152, 92);
    rect(cx1, cy1 - 9 * s, 7 * s, 14 * s, 2 * s);
    fill(232, 188, 64);
    rect(cx1, cy1 - 17 * s, 3.2 * s, 5 * s, 1 * s);
    fill(226, 244, 255, 220);
    rect(cx1 + 8 * s, cy1 - 3 * s, 4.5 * s, 6 * s, 1 * s);

    // Stemmed cocktail martini glass with lime wedge
    fill(220, 245, 255, 225);
    line(cx2, cy2, cx2, cy2 - 7 * s);
    line(cx2 - 4 * s, cy2, cx2 + 4 * s, cy2);
    triangle(cx2 - 6.5 * s, cy2 - 14 * s, cx2 + 6.5 * s, cy2 - 14 * s, cx2, cy2 - 7 * s);
    fill(106, 204, 62);
    arc(cx2 + 4.5 * s, cy2 - 14 * s, 6 * s, 6 * s, Math.PI, TWO_PI);

    // Highball mojito glass with straw & stack of napkins/coasters
    fill(244, 240, 232);
    rect(cx3 - 9 * s, cy3 - 2 * s, 8 * s, 3.5 * s, 1 * s);
    fill(164, 236, 178, 225);
    rect(cx3 + 2 * s, cy3 - 6 * s, 6.5 * s, 11 * s, 1.5 * s);
    stroke(236, 68, 86);
    line(cx3 + 2 * s, cy3 - 8 * s, cx3 + 5 * s, cy3 - 15 * s);
    rectMode(CORNER);

    // 2 barstools left in their original lower-left area in front of the bar
    const origBackX = 0;
    const origFrontX = width * 0.105;
    const origBackY = lerp(horizonY, floorY, 0.22);
    const origFrontY = lerp(horizonY, floorY, 0.62);
    for (let i = 0; i < 2; i++) {
      const t = 0.42 + i * 0.38;
      const sx = lerp(origBackX, origFrontX, t) + 12 * s;
      const sy = lerp(origBackY, origFrontY, t) + (i === 0 ? 48 : 36) * s;
      stroke(34, 36, 46);
      strokeWeight(2.2 * s);
      line(sx - 4 * s, sy - 14 * s, sx - 6 * s, sy + 6 * s);
      line(sx + 4 * s, sy - 14 * s, sx + 6 * s, sy + 6 * s);
      fill(196, 36, 48);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.5 * s);
      ellipse(sx, sy - 15 * s, 15 * s, 6 * s);
    }
  }

  function drawSalsaTacoStand(horizonY, floorY, totalBeats, kickPunch, s) {
    // Right-side taco & burrito stand aligned with the right floor perspective line (v = 12),
    // bottom pulled back ~1 square and tucked against the right wing with a taco worker behind it.
    const backOuterX = width * 0.888;
    const frontOuterX = width * 0.922;
    const backTopY = lerp(horizonY, floorY, 0.18);
    const frontTopY = lerp(horizonY, floorY, 0.40);
    const standDepth = 36 * s;
    const backInnerX = Math.min(width, backOuterX + standDepth);
    const frontInnerX = Math.min(width, frontOuterX + standDepth);
    const standH = 29 * s;

    // Back-wall hot-sauce & spice shelf + glowing "TACOS" sign well above taco worker
    const shelfW = 54 * s;
    const shelfX = width - shelfW - 4 * s;
    fill(104, 66, 38);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.8 * s);
    rectMode(CORNER);
    rect(shelfX, backTopY - 62 * s, shelfW, 28 * s, 2 * s);
    const jarCols = [[206, 36, 48], [86, 184, 72], COL_GOLD, [242, 138, 42]];
    for (let j = 0; j < 4; j++) {
      fill(jarCols[j][0], jarCols[j][1], jarCols[j][2]);
      rect(shelfX + (6 + j * 12) * s, backTopY - 51 * s, 6 * s, 13 * s, 1.5 * s);
    }

    fill(20, 24, 34);
    stroke(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2], 190 + kickPunch * 65);
    strokeWeight(1.5 * s);
    rectMode(CENTER);
    const signX = width - 31 * s;
    const signY = backTopY - 76 * s;
    rect(signX, signY, 48 * s, 15 * s, 3 * s);
    noStroke();
    fill(COL_GOLD[0], COL_GOLD[1], COL_GOLD[2]);
    textAlign(CENTER, CENTER);
    textSize(8.8 * s);
    textStyle(BOLD);
    text('TACOS', signX, signY);
    rectMode(CORNER);

    // Taco worker standing behind the stand tending tacos & flipping with spatula
    const workerX = lerp(frontOuterX, width, 0.56);
    const workerWaistY = lerp(backTopY, frontTopY, 0.46) + 4 * s;
    drawSalsaStandStaff(workerX, workerWaistY, s, totalBeats, {
      shirtCol: [248, 212, 72],
      hatCol: [206, 36, 52],
      skinCol: [198, 138, 92],
      hairCol: [24, 18, 16],
      facingDir: -1,
      propKind: 'spatula'
    });

    // Angled wooden stand base & oak counter top aligned along v = 12
    fill(124, 74, 38);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * s);
    quad(frontOuterX, frontTopY, frontInnerX, frontTopY, frontInnerX, frontTopY + standH, frontOuterX, frontTopY + standH);

    fill(142, 88, 46);
    quad(frontOuterX, frontTopY, backOuterX, backTopY, backOuterX, backTopY + standH, frontOuterX, frontTopY + standH);

    fill(226, 178, 108);
    quad(frontOuterX - 3 * s, frontTopY + 2 * s, backOuterX - 3 * s, backTopY - 5 * s, backInnerX, backTopY - 5 * s, frontInnerX, frontTopY + 2 * s);

    // Taco shells, wrapped burritos & salsa bowls sitting on the counter top
    const mx1 = lerp(lerp(backOuterX, backInnerX, 0.48), lerp(frontOuterX, frontInnerX, 0.48), 0.34);
    const my1 = lerp(backTopY - 4 * s, frontTopY + 1 * s, 0.34);
    fill(242, 198, 72);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * s);
    arc(mx1 - 4 * s, my1, 13 * s, 10 * s, Math.PI, TWO_PI, CHORD);
    arc(mx1 + 8 * s, my1 - 1 * s, 13 * s, 10 * s, Math.PI, TWO_PI, CHORD);

    const mx2 = lerp(lerp(backOuterX, backInnerX, 0.50), lerp(frontOuterX, frontInnerX, 0.50), 0.72);
    const my2 = lerp(backTopY - 4 * s, frontTopY + 1 * s, 0.72);
    fill(238, 224, 194);
    rectMode(CENTER);
    rect(mx2, my2 - 2 * s, 13 * s, 6.5 * s, 3 * s); // Burrito wrap
    fill(206, 36, 48);
    circle(mx2 - 12 * s, my2 - 1 * s, 6.5 * s); // Salsa bowl
    fill(92, 186, 74);
    circle(mx2 + 10 * s, my2 - 1 * s, 5.5 * s); // Guac bowl
    rectMode(CORNER);
  }

  function drawSalsaRestingTable(tx, ty, stageScale) {
    const s = stageScale * 0.78;
    push();
    rectMode(CENTER);

    // Soft studio floor shadow under table & chairs
    noStroke();
    fill(118, 78, 38, 65);
    ellipse(tx, ty + 2 * s, 72 * s, 11 * s);

    // Two cozy cushioned chairs flanking the table for resting between dances
    for (const side of [-1, 1]) {
      const cx = tx + side * 24 * s;
      const cy = ty - 2 * s;
      // Chair legs
      stroke(78, 48, 28);
      strokeWeight(2.0 * s);
      line(cx - 7 * s, cy - 11 * s, cx - 8 * s, cy + 2 * s);
      line(cx + 7 * s, cy - 11 * s, cx + 8 * s, cy + 2 * s);
      // Curved wooden backrest + posts
      line(cx + side * 7 * s, cy - 26 * s, cx + side * 7 * s, cy - 11 * s);
      fill(104, 64, 38);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.3 * s);
      rect(cx + side * 4 * s, cy - 25 * s, 11 * s, 5.5 * s, 2 * s);
      // Velvet burgundy/terracotta seat cushion
      fill(176, 44, 54);
      rect(cx, cy - 12 * s, 17 * s, 5 * s, 2 * s);
    }

    // Pedestal table base & column
    fill(44, 48, 58);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * s);
    ellipse(tx, ty, 20 * s, 6 * s);
    stroke(44, 48, 58);
    strokeWeight(3.2 * s);
    line(tx, ty, tx, ty - 22 * s);

    // Round bistro tabletop with warm cream tablecloth & wood rim
    fill(246, 238, 222);
    stroke(126, 78, 42);
    strokeWeight(1.8 * s);
    ellipse(tx, ty - 23 * s, 40 * s, 12.5 * s);
    fill(228, 214, 190);
    noStroke();
    arc(tx, ty - 22.5 * s, 38 * s, 11 * s, 0, Math.PI);

    // Refreshment glasses & small tabletop candle/rose centerpiece
    fill(178, 228, 246);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.0 * s);
    rect(tx - 10 * s, ty - 26.5 * s, 4.2 * s, 6 * s, 1 * s);
    rect(tx + 10 * s, ty - 26.5 * s, 4.2 * s, 6 * s, 1 * s);
    fill(224, 176, 68);
    rect(tx, ty - 25.5 * s, 4.5 * s, 4.5 * s, 1 * s);
    fill(214, 44, 62);
    noStroke();
    circle(tx, ty - 29 * s, 4.2 * s);
    pop();
  }

  // Compact vector car parked in strip mall lot, scaled proportionally to ~44*s background dancers
  function drawLotCar(cx, baseY, dir, bodyCol, isSuv, s) {
    push();
    translate(cx, baseY);
    scale(dir, 1);

    const w = (isSuv ? 52 : 56) * s;
    const h = (isSuv ? 26 : 22) * s;

    // Ground shadow on asphalt stall
    noStroke();
    fill(32, 34, 42, 165);
    ellipse(0, 1.5 * s, w * 1.04, 6 * s);

    // Lower chassis & upper cabin profile
    fill(bodyCol[0], bodyCol[1], bodyCol[2]);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.15 * s);
    strokeJoin(ROUND);
    rectMode(CENTER);
    rect(0, -h * 0.34, w, h * 0.48, 3.5 * s);

    // Tapered roof greenhouse
    beginShape();
    vertex(-w * 0.34, -h * 0.55);
    vertex(-w * (isSuv ? 0.24 : 0.16), -h * 0.96);
    vertex(w * (isSuv ? 0.26 : 0.18), -h * 0.96);
    vertex(w * 0.32, -h * 0.55);
    endShape(CLOSE);

    // Windshield & side glass windows
    fill(142, 186, 214);
    noStroke();
    quad(-w * 0.27, -h * 0.58, -w * (isSuv ? 0.20 : 0.13), -h * 0.88, -w * 0.02, -h * 0.88, -w * 0.02, -h * 0.58);
    quad(w * 0.02, -h * 0.58, w * 0.02, -h * 0.88, w * (isSuv ? 0.21 : 0.14), -h * 0.88, w * 0.26, -h * 0.58);

    // Amber headlights & red taillights
    fill(255, 232, 148);
    rect(-w * 0.48, -h * 0.38, 3.2 * s, 3.4 * s, 1 * s);
    fill(224, 44, 52);
    rect(w * 0.48, -h * 0.38, 2.8 * s, 3.4 * s, 1 * s);

    // Tires & alloy hubs
    for (const wx of [-w * 0.30, w * 0.30]) {
      fill(24, 26, 32);
      stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
      strokeWeight(1.0 * s);
      circle(wx, -3.5 * s, 9.0 * s);
      fill(198, 206, 218);
      noStroke();
      circle(wx, -3.5 * s, 4.2 * s);
    }
    pop();
  }

  // Outdoor sidewalk passerby strolling past windows (64 bars L->R, 64 wait, 64 R->L, 64 wait)
  function drawSalsaSidewalkPasserby(totalBeats, horizonY, s, clipX, clipY, clipW, clipH) {
    const beatsIn256Bars = ((totalBeats % 1024) + 1024) % 1024;
    const barIn256 = Math.floor(beatsIn256Bars / 4.0);
    let walkDir = 0;
    let prog = 0;
    if (barIn256 < 64) {
      walkDir = 1;
      prog = beatsIn256Bars / 256.0;
    } else if (barIn256 >= 128 && barIn256 < 192) {
      walkDir = -1;
      prog = (beatsIn256Bars - 512.0) / 256.0;
    } else {
      return;
    }

    const travelDist = width + 44 * s;
    const px = walkDir > 0
      ? (-22 * s + prog * travelDist)
      : (width + 22 * s - prog * travelDist);
    if (px + 24 * s < clipX || px - 24 * s > clipX + clipW) return;

    const footY = horizonY - 2 * s;
    const ps = s * 0.96;
    const stepAmp = 5.6 * ps;
    // Exact ground-locked gait phase so planted-foot stance speed matches ground pace (zero rapid leg churn)
    const walkTheta = (prog * travelDist) / stepAmp;
    const stride = Math.sin(walkTheta) * stepAmp;
    const bob = Math.abs(Math.cos(walkTheta)) * 1.4 * ps;

    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.rect(clipX, clipY, clipW, clipH);
    drawingContext.clip();

    push();
    translate(px, footY - bob);
    scale(walkDir, 1);

    // Subtle sidewalk shadow under shoes
    noStroke();
    fill(140, 134, 122, 135);
    ellipse(0, bob + 0.5 * ps, 18 * ps, 4 * ps);

    // Striding legs & sneakers (~43*s tall matching background Salsa dancers)
    stroke(34, 48, 76);
    strokeWeight(3.2 * ps);
    strokeCap(ROUND);
    line(-2.5 * ps, -15 * ps, -stride, -1 * ps);
    line(2.5 * ps, -15 * ps, stride, -1 * ps);
    fill(244, 246, 250);
    noStroke();
    ellipse(-stride + 1.8 * ps, -0.5 * ps, 6.0 * ps, 3.0 * ps);
    ellipse(stride + 1.8 * ps, -0.5 * ps, 6.0 * ps, 3.0 * ps);

    // Casual teal-coral polo torso + swinging arm & shopping tote bag
    fill(42, 168, 178);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * ps);
    rectMode(CENTER);
    rect(0, -24 * ps, 12.5 * ps, 17 * ps, 3.5 * ps);

    // Swinging outer arm & warm tote bag
    stroke(214, 164, 124);
    strokeWeight(2.5 * ps);
    line(0, -29 * ps, -stride * 0.85, -18 * ps);
    fill(228, 92, 74);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.1 * ps);
    rect(-stride * 0.85 - 1.5 * ps, -14 * ps, 6.5 * ps, 7.5 * ps, 1.2 * ps);

    // Head, cropped hair & outdoor sunglasses facing walk direction
    fill(214, 164, 124);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(1.4 * ps);
    circle(0, -37.5 * ps, 11.5 * ps);
    fill(32, 24, 22);
    noStroke();
    arc(0, -39.0 * ps, 11.5 * ps, 10.0 * ps, Math.PI * 0.9, Math.PI * 2.05, CHORD);
    fill(22, 26, 36);
    rect(3.2 * ps, -37.5 * ps, 5.0 * ps, 2.8 * ps, 0.8 * ps);

    pop();
    drawingContext.restore();
  }

  // Strip mall commercial glass storefront door + plate-glass parking lot view sized to background dancers
  function drawSalsaStripMallBay(mx, my, mw, mh, side, totalBeats, s) {
    const horizonBotY = my + mh;
    const doorH = Math.min(mh * 0.62, 62 * s); // ~7ft glass door vs ~44*s background dancer
    const transomY = horizonBotY - doorH;
    const lotTopY = Math.max(my + 8 * s, horizonBotY - 52 * s);
    const curbY = horizonBotY - 11 * s;

    push();
    rectMode(CORNER);

    // 1. Exterior Strip Mall Horizon: sky, neighbor stucco strip roofline & palms, asphalt parking lot, sidewalk
    noStroke();
    fill(176, 220, 246);
    rect(mx, my, mw, lotTopY - my);

    // Low stucco strip mall building facade across the parking lot with warm sun trim & palms
    const farShopTop = lotTopY - 22 * s;
    fill(226, 214, 194);
    rect(mx, farShopTop, mw, lotTopY - farShopTop);
    fill(186, 86, 68);
    rect(mx, farShopTop, mw, 4.5 * s); // Terracotta strip-mall awning fascia
    fill(132, 168, 192);
    for (let sx = mx + 10 * s; sx < mx + mw - 16 * s; sx += 22 * s) {
      rect(sx, farShopTop + 7 * s, 14 * s, 11 * s, 1 * s);
    }
    // Small palm tree silhouette behind strip mall roofline
    const palmX = mx + mw * (side < 0 ? 0.78 : 0.22);
    stroke(116, 86, 56);
    strokeWeight(2.2 * s);
    line(palmX, farShopTop, palmX + side * 2 * s, farShopTop - 22 * s);
    noStroke();
    fill(74, 142, 72);
    for (const ang of [-0.9, -0.35, 0.35, 0.9]) {
      ellipse(palmX + Math.sin(ang) * 9 * s, farShopTop - 23 * s + Math.abs(ang) * 2.5 * s, 13 * s, 4.2 * s);
    }

    // Asphalt parking lot with perspective white stall lines & yellow concrete wheel stops
    fill(66, 70, 82);
    rect(mx, lotTopY, mw, curbY - lotTopY);
    stroke(236, 238, 242, 165);
    strokeWeight(1.4 * s);
    for (let st = 1; st <= 3; st++) {
      const bx = lerp(mx, mx + mw, st / 3.8);
      line(bx, lotTopY + 3 * s, bx - side * 14 * s, curbY - 2 * s);
    }

    // Exterior concrete sidewalk curb outside the dance school door & window
    noStroke();
    fill(212, 206, 194);
    rect(mx, curbY, mw, horizonBotY - curbY);
    stroke(166, 158, 144);
    strokeWeight(1.2 * s);
    line(mx, curbY, mx + mw, curbY);

    // Yellow parking bumper curbs along sidewalk edge
    noStroke();
    fill(236, 194, 52);
    for (const pxFrac of [0.28, 0.72]) {
      rect(mx + mw * pxFrac - 12 * s, curbY - 3.5 * s, 24 * s, 3.2 * s, 1 * s);
    }

    // 2. Parked cars in the lot sized cleanly to the ~44*s background dancers
    const carBaseY = curbY - 3 * s;
    if (side < 0) {
      drawLotCar(mx + mw * 0.30, carBaseY, 1, [168, 186, 206], false, s * 0.94);
      drawLotCar(mx + mw * 0.76, carBaseY, 1, [196, 56, 62], true, s * 0.96);
    } else {
      drawLotCar(mx + mw * 0.26, carBaseY, -1, [232, 184, 58], false, s * 0.94);
      drawLotCar(mx + mw * 0.72, carBaseY, -1, [238, 242, 246], true, s * 0.96);
    }

    // Outside sidewalk passerby behind storefront glass & aluminum door frame
    drawSalsaSidewalkPasserby(totalBeats, horizonBotY, s, mx, my, mw, mh);

    // 3. Commercial Strip-Mall Brushed-Aluminum Storefront Frame, Transom, Display Window & Entry Door
    const doorW = Math.min(mw * 0.38, 52 * s);
    const doorX = side < 0 ? mx : (mx + mw - doorW);
    const glassWinX = side < 0 ? (mx + doorW) : mx;
    const glassWinW = mw - doorW;

    // Subtle glass sheen across display window & transom
    noStroke();
    fill(226, 242, 252, 48);
    rect(mx, my, mw, mh);
    stroke(255, 255, 255, 115);
    strokeWeight(1.6 * s);
    line(glassWinX + 10 * s, horizonBotY - 12 * s, glassWinX + glassWinW * 0.58, transomY + 8 * s);

    // Aluminum storefront frame perimeter, transom rail & door/window mullion divider
    noFill();
    stroke(148, 158, 174);
    strokeWeight(2.8 * s);
    rect(mx, my, mw, mh, 1.5 * s);
    line(mx, transomY, mx + mw, transomY);
    strokeWeight(2.4 * s);
    line(side < 0 ? mx + doorW : doorX, my, side < 0 ? mx + doorW : doorX, horizonBotY);

    // Vertical transom mullions above
    strokeWeight(1.6 * s);
    line(mx + mw * 0.50, my, mx + mw * 0.50, transomY);

    // Commercial glass strip-mall entry door (inner frame, crash push-bar, kickplate & OPEN/SALSA placard)
    stroke(188, 198, 212);
    strokeWeight(2.0 * s);
    rect(doorX + 3 * s, transomY + 3 * s, doorW - 6 * s, doorH - 4 * s);
    // Bottom aluminum kickplate
    noStroke();
    fill(172, 182, 196);
    rect(doorX + 3 * s, horizonBotY - 8 * s, doorW - 6 * s, 7 * s);
    // Horizontal commercial panic/push-bar across waist height (~26*s up from sill)
    stroke(214, 222, 234);
    strokeWeight(2.6 * s);
    line(doorX + 5 * s, horizonBotY - 26 * s, doorX + doorW - 5 * s, horizonBotY - 26 * s);
    // Small hanging neon-crimson "OPEN" door sign
    fill(192, 32, 44, 235);
    stroke(255, 216, 120);
    strokeWeight(0.9 * s);
    rectMode(CENTER);
    const signCx = doorX + doorW * 0.50;
    const signCy = transomY + 15 * s;
    rect(signCx, signCy, Math.min(doorW * 0.62, 24 * s), 9 * s, 1.5 * s);
    fill(255, 248, 220);
    noStroke();
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(4.8 * s);
    text('OPEN', signCx, signCy);
    textStyle(NORMAL);

    // Crisp outer dark trim edge
    rectMode(CORNER);
    noFill();
    stroke(54, 60, 72);
    strokeWeight(1.4 * s);
    rect(mx, my, mw, mh, 1.5 * s);
    pop();
  }

  function drawSalsaEnvironment(scene, floorY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale, critterBars) {
    const horizonY = height * (typeof scene.horizonYFrac === 'number' ? scene.horizonYFrac : 0.48);
    const critter = getActiveCritter(totalBeats, scene.critters, critterBars);

    // Bright ballroom walls & vaulted ceiling
    noStroke();
    fill(234, 228, 218);
    rectMode(CORNER);
    rect(0, 0, width, horizonY);

    // Vaulted ceiling timber beams & soft warm molding filling upper ballroom feng shui
    fill(244, 240, 232);
    triangle(0, 0, width * 0.50, height * 0.11, width, 0);
    stroke(176, 152, 124);
    strokeWeight(3.2 * stageScale);
    line(0, height * 0.095, width * 0.50, height * 0.015);
    line(width, height * 0.095, width * 0.50, height * 0.015);
    stroke(204, 190, 170);
    strokeWeight(1.8 * stageScale);
    line(0, height * 0.185, width * 0.27, height * 0.185);
    line(width * 0.73, height * 0.185, width, height * 0.185);

    // Grand ornate crystal & flickering-candle chandeliers
    drawSalsaChandelier(width * 0.17, height * 0.140, kickPunch, stageScale * 1.12, 0.0);
    drawSalsaChandelier(width * 0.50, height * 0.125, kickPunch, stageScale * 1.24, 1.4);
    drawSalsaChandelier(width * 0.83, height * 0.140, kickPunch, stageScale * 1.12, 2.8);

    // Outdoor bright window backdrop (sky + lush green palms/trees) behind arched & side windows
    const winTop = height * 0.20;
    const winLeft = width * 0.27;
    const winRight = width * 0.73;
    const winW = winRight - winLeft;
    const winH = horizonY - winTop;

    const winFrameY = winTop + 34 * stageScale;
    const winFrameH = horizonY - winFrameY;

    noStroke();
    fill(188, 228, 248);
    rect(winLeft, winFrameY, winW, winFrameH);
    arc(width * 0.50, winFrameY, width * 0.15, 72 * stageScale, Math.PI, 0);

    // Clip lush exterior greenery & passerby strictly inside the center window pane
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.rect(winLeft, winFrameY, winW, winFrameH);
    drawingContext.clip();

    fill(74, 138, 76);
    for (let g = 0; g < 9; g++) {
      const gx = lerp(winLeft + 14 * stageScale, winRight - 14 * stageScale, g / 8);
      const gr = (28 + (g % 3) * 10) * stageScale;
      circle(gx, horizonY - 8 * stageScale, gr * 2);
    }

    drawingContext.restore();

    // Outside sidewalk passerby strolling behind the center window glass & mullions
    drawSalsaSidewalkPasserby(totalBeats, horizonY, stageScale, winLeft, winFrameY, winW, winFrameH);

    // Black steel studio window mullions & central arched window frame
    stroke(34, 38, 48);
    strokeWeight(2.4 * stageScale);
    noFill();
    rect(winLeft, winFrameY, winW, winFrameH);
    arc(width * 0.50, winFrameY, width * 0.15, 72 * stageScale, Math.PI, 0);
    for (let m = 1; m < 6; m++) {
      const mx = lerp(winLeft, winRight, m / 6);
      line(mx, winFrameY, mx, horizonY);
    }
    line(winLeft, lerp(winFrameY, horizonY, 0.52), winRight, lerp(winFrameY, horizonY, 0.52));

    // Strip mall dance school storefronts (commercial glass doors, display windows & parking lot outside)
    for (const side of [-1, 1]) {
      const mx = side < 0 ? width * 0.04 : width * 0.77;
      const mw = width * 0.19;
      const my = height * 0.22;
      const mh = horizonY - my;
      drawSalsaStripMallBay(mx, my, mw, mh, side, totalBeats, stageScale);
    }

    // Studio pet tropical bird swooping inside in front of all storefront & center windows
    if (critter.name === 'TROPICAL_BIRD') {
      drawTropicalBird(critter, totalBeats, stageScale);
    }

    // Honey-oak hardwood ballroom floor extending all the way back to the windows (horizonY)
    noStroke();
    fill(198, 146, 86);
    rect(0, horizonY, width, height - horizonY);

    // Slight warm sunlit depth gradient near back windows
    fill(226, 186, 128, 70);
    rect(0, horizonY, width, Math.max(0, floorY - horizonY) * 0.45);

    // Perspective hardwood planks & glossy studio sheen across entire floor
    stroke(168, 116, 62, 125);
    strokeWeight(1.2 * stageScale);
    for (let p = 1; p <= 8; p++) {
      const py = lerp(horizonY, height, p / 9);
      line(0, py, width, py);
    }
    for (let v = 0; v <= 12; v++) {
      const topX = lerp(width * 0.14, width * 0.86, v / 12);
      const botX = lerp(-width * 0.10, width * 1.10, v / 12);
      line(topX, horizonY, botX, height);
    }
    noStroke();
    fill(255, 242, 212, 42 + kickPunch * 28);
    ellipse(width * 0.50, floorY + 26 * stageScale, width * 0.65, 36 * stageScale);

    // Bistro resting tables flanking the DJ booth in the blank back-wall floor squares between couples
    const wallTableY = lerp(horizonY, height, 0.72 / 9);
    drawSalsaRestingTable(width * 0.24, wallTableY, stageScale);
    drawSalsaRestingTable(width * 0.76, wallTableY, stageScale);

    // Back-row salsa couples behind the DJ booth line
    for (const c of SALSA_BG_COUPLES) {
      if (c.yFrac < 0.60) {
        drawBackgroundSalsaCouple(c, totalBeats, stageScale);
      }
    }

    // Midground Studio DJ Booth with our Black DJ friend & flanking speakers
    const djX = width * 0.50;
    const djY = Math.min(height * 0.44, floorY - 238 * stageScale);
    const boothW = 240 * stageScale;

    fill(142, 92, 52);
    stroke(COL_INK[0], COL_INK[1], COL_INK[2]);
    strokeWeight(2.0 * stageScale);
    rectMode(CENTER);
    rect(djX, djY + 30 * stageScale, boothW, 12 * stageScale, 3 * stageScale);
    rect(djX, djY + 58 * stageScale, boothW * 0.88, 46 * stageScale, 4 * stageScale);

    // Front DJ desk banner: "Salsa Night" + smaller "with DJ Tony"
    const bannerW = boothW * 0.78;
    const bannerH = 34 * stageScale;
    const bannerY = djY + 59 * stageScale;
    fill(164, 24, 38);
    stroke(255, 206, 72);
    strokeWeight(1.8 * stageScale);
    rect(djX, bannerY, bannerW, bannerH, 3 * stageScale);
    noStroke();
    fill(255, 218, 96);
    for (const cxOff of [-bannerW * 0.45, bannerW * 0.45]) {
      for (const cyOff of [-bannerH * 0.36, bannerH * 0.36]) {
        circle(djX + cxOff, bannerY + cyOff, 2.6 * stageScale);
      }
    }
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    fill(255, 244, 208);
    textSize(14.5 * stageScale);
    text('Salsa Night', djX, bannerY - 6.5 * stageScale);
    fill(255, 212, 88);
    textSize(8.4 * stageScale);
    text('with DJ Tony', djX, bannerY + 8.5 * stageScale);
    textStyle(NORMAL);

    drawSingleRobotSpeaker(djX - 84 * stageScale, djY + 2 * stageScale, -1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 1.10);
    drawSingleRobotSpeaker(djX + 84 * stageScale, djY + 2 * stageScale, 1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 1.10);
    drawSmileyDJBooth(djX, djY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 0.96, { salsaDj: true, hideLegs: true });

    // Side Bar (left) & Taco/Burrito Stand (right) aligned with floor lines
    drawSalsaSideBar(horizonY, floorY, totalBeats, kickPunch, stageScale);
    drawSalsaTacoStand(horizonY, floorY, totalBeats, kickPunch, stageScale);

    // Midground salsa couples filling the floor space between parents/crew and the DJ/back
    for (const c of SALSA_BG_COUPLES) {
      if (c.yFrac >= 0.60) {
        drawBackgroundSalsaCouple(c, totalBeats, stageScale);
      }
    }

    // Subtle crimson/gold stage floor edge line
    const bounds = (scene.zones && scene.zones.stageBounds) || { xMinFrac: 0.05, xMaxFrac: 0.95 };
    stroke(196, 36, 48, 125 + kickPunch * 55);
    strokeWeight(2.2);
    line(width * bounds.xMinFrac, floorY, width * bounds.xMaxFrac, floorY);

    if (critter.name === 'STUDIO_PUP') {
      drawStudioPup(critter, totalBeats, floorY, stageScale);
    }
  }

  // Compact truss-clamped uplight fixture aimed upward toward the ceiling canopy
  function drawUpwardRigLight(lx, ly, tiltRad, rgb, energy, beamLen, s) {
    push();
    translate(lx, ly);
    rotate(tiltRad);

    // Feathered upward canopy beam wash (drawn behind fixture body)
    noStroke();
    const bwTop = (22 + beamLen * 0.26) * s;
    const bwBase = 3.2 * s;
    const bl = beamLen * s;
    const washA = 20 + energy * 18;
    fill(rgb[0], rgb[1], rgb[2], washA * 0.45);
    quad(-bwBase, -4 * s, bwBase, -4 * s, bwTop * 1.35, -bl * 1.15, -bwTop * 1.35, -bl * 1.15);
    fill(rgb[0], rgb[1], rgb[2], washA);
    quad(-bwBase * 0.8, -4 * s, bwBase * 0.8, -4 * s, bwTop * 0.82, -bl * 0.88, -bwTop * 0.82, -bl * 0.88);
    fill(255, 250, 236, washA * 1.15);
    quad(-bwBase * 0.55, -4 * s, bwBase * 0.55, -4 * s, bwTop * 0.42, -bl * 0.48, -bwTop * 0.42, -bl * 0.48);

    // Silver aluminum truss clamp + U-yoke bracket
    stroke(176, 190, 212, 225);
    strokeWeight(1.5 * s);
    noFill();
    line(0, 3.8 * s, 0, 1.2 * s);
    line(-4.6 * s, 1.2 * s, 4.6 * s, 1.2 * s);
    line(-4.6 * s, 1.2 * s, -4.6 * s, -2.5 * s);
    line(4.6 * s, 1.2 * s, 4.6 * s, -2.5 * s);

    // Matte-black LED PAR / beam light can pointed upward at ceiling
    fill(18, 22, 28);
    stroke(96, 108, 128);
    strokeWeight(1.0 * s);
    rectMode(CENTER);
    rect(0, -2.6 * s, 7.2 * s, 7.8 * s, 1.4 * s);

    // Glowing upward-facing lens aperture
    noStroke();
    fill(255, 250, 236, 225);
    rect(0, -6.2 * s, 5.6 * s, 1.8 * s, 0.7 * s);
    fill(rgb[0], rgb[1], rgb[2], 145);
    ellipse(0, -6.6 * s, 8.5 * s, 3.2 * s);
    pop();
  }

  function drawTerraceVineRing(cx, cy, side, totalBeats, beatInBar, kickPunch, s) {
    const rw = 124 * s;
    const rh = 42 * s;
    const sway = Math.sin(totalBeats * HALF_PI * 0.5 + (side < 0 ? 0 : 1.7)) * 3.8 * s;

    push();
    translate(cx, cy);

    // Steel overhead rigging bridle cables + shackle rings suspending the circular scaffold
    stroke(158, 174, 196, 195);
    strokeWeight(1.6 * s);
    for (const bx of [-0.72, -0.24, 0.24, 0.72]) {
      const rx = rw * bx;
      const ry = -Math.sqrt(Math.max(0, 1 - bx * bx)) * rh * 0.55;
      line(rx, ry, rx * 0.72, -138 * s);
    }

    // Tilted aluminum circular truss hoop + lattice cross-bracing
    noFill();
    stroke(188, 200, 218, 215);
    strokeWeight(3.0 * s);
    ellipse(0, 0, rw * 2, rh * 2);
    stroke(118, 130, 148, 195);
    strokeWeight(1.8 * s);
    ellipse(0, 5 * s, rw * 1.88, rh * 1.78);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TWO_PI;
      const x0 = Math.cos(a) * rw;
      const y0 = Math.sin(a) * rh;
      const x1 = Math.cos(a + 0.14) * rw * 0.94;
      const y1 = Math.sin(a + 0.14) * rh * 0.89 + 5 * s;
      line(x0, y0, x1, y1);
    }

    // Compact scaffold-mounted uplights clamped around top rim, aimed upward at the ceiling
    const uplightMounts = [
      { a: -Math.PI * 0.76, tilt: -0.24, rgb: [255, 224, 168] },
      { a: -Math.PI * 0.50, tilt: 0.0,   rgb: [212, 240, 255] },
      { a: -Math.PI * 0.24, tilt: 0.24,  rgb: [255, 224, 168] }
    ];
    for (const um of uplightMounts) {
      const ux = Math.cos(um.a) * rw * 0.96;
      const uy = Math.sin(um.a) * rh * 0.94;
      drawUpwardRigLight(ux, uy, um.tilt, um.rgb, kickPunch, 68, s);
    }

    // Small mirror ball nestled inside the hanging plant ring
    const mbx = -side * 20 * s;
    const mby = 38 * s;
    stroke(210, 224, 240, 140);
    strokeWeight(1.0 * s);
    line(mbx, 8 * s, mbx, mby - 12 * s);
    fill(28, 34, 48);
    stroke(235, 245, 255, 190);
    strokeWeight(1.2 * s);
    circle(mbx, mby, 23 * s);
    noStroke();
    fill(255, 246, 210, 175);
    circle(mbx - 3 * s, mby - 3 * s, 6 * s);

    // Dense cascading Club Space fern tendrils with smaller, angled leaf-shaped foliage
    for (let v = 0; v < 15; v++) {
      const a = lerp(0.10, Math.PI - 0.10, v / 14);
      const vx0 = Math.cos(a) * rw * 0.96;
      const vy0 = Math.sin(a) * rh * 0.88 + 3 * s;
      const vineLen = (68 + ((v * 41) % 58)) * s;
      const leafSw = sway * (0.55 + (v % 3) * 0.25);

      stroke(36, 74, 26, 220);
      strokeWeight(1.9 * s);
      line(vx0, vy0, vx0 + leafSw * 0.45, vy0 + vineLen);

      const leaves = 8;
      for (let l = 0; l < leaves; l++) {
        const lt = l / (leaves - 1);
        const lx = lerp(vx0, vx0 + leafSw * 0.45, lt) + Math.sin(l * 2.3 + v) * 3.5 * s;
        const ly = vy0 + lt * vineLen;
        const dir = ((l + v) % 2 === 0) ? 1 : -1;
        const sunlit = (l + v) % 3 === 0;
        const leafLen = (11.5 - lt * 3.6) * s;
        const leafW = (6.0 - lt * 1.8) * s;

        noStroke();
        fill(sunlit ? 114 : (l % 2 === 0 ? 48 : 74), sunlit ? 166 : (l % 2 === 0 ? 94 : 130), sunlit ? 50 : 34, 234);
        push();
        translate(lx + dir * 3.5 * s, ly);
        rotate(dir * (0.58 + (l % 2) * 0.24));
        ellipse(0, 0, leafLen, leafW);
        pop();
      }
    }

    // Dense crown fern leaf tufts hugging the truss hoop edge (angled leaf clusters instead of round balls)
    noStroke();
    for (let t = 0; t < 15; t++) {
      const a = lerp(0.05, Math.PI - 0.05, t / 14);
      const tx = Math.cos(a) * rw * 0.98;
      const ty = Math.sin(a) * rh * 0.92 + 3 * s;
      for (const tilt of [-0.55, 0.45]) {
        fill((t % 2 === 0) ? 58 : 96, (t % 2 === 0) ? 112 : 152, 42, 236);
        push();
        translate(tx + tilt * 5 * s, ty + Math.abs(tilt) * 3 * s);
        rotate(tilt + Math.sin(t) * 0.25);
        ellipse(0, 0, 16 * s, 9.5 * s);
        pop();
      }
    }
    pop();
  }

  function drawClubSpaceLogoRing(cx, cy, kickPunch, s) {
    push();
    translate(cx, cy);
    const r = 38 * s;
    const glow = 220 + kickPunch * 35;

    // Soft outer white neon bloom
    noFill();
    stroke(255, 255, 255, 34 + kickPunch * 28);
    strokeWeight(10 * s);
    circle(0, 0, r * 2);
    stroke(240, 248, 255, 72 + kickPunch * 34);
    strokeWeight(5.2 * s);
    circle(0, 0, r * 2);

    // Dark medallion disc behind logo so single-line CLUB SPACE pops cleanly
    fill(12, 15, 22, 238);
    stroke(250, 252, 255, glow);
    strokeWeight(2.6 * s);
    circle(0, 0, r * 2);

    // Subtle inner top/bottom hairline arcs
    noFill();
    stroke(235, 242, 255, 130);
    strokeWeight(1.0 * s);
    arc(0, 0, r * 1.80, r * 1.80, -Math.PI * 0.84, -Math.PI * 0.16);
    arc(0, 0, r * 1.80, r * 1.80, Math.PI * 0.16, Math.PI * 0.84);

    // Single-line "CLUB SPACE": "CLUB" thinner/lighter font weight, "SPACE" thick/bold weight
    const fs = 9.2 * s;
    textSize(fs);
    textStyle(NORMAL);
    const wClub = textWidth('CLUB ');
    textStyle(BOLD);
    const wSpace = textWidth('SPACE');
    const totalW = wClub + wSpace;
    const startX = -totalW * 0.5;

    textAlign(LEFT, CENTER);
    noStroke();
    fill(242, 246, 255, glow);
    textStyle(NORMAL);
    text('CLUB ', startX, 0.5 * s);

    // Bold + crisp stroke reinforcement on SPACE so it is visibly thicker than CLUB
    fill(255, 255, 255, glow);
    stroke(255, 255, 255, glow * 0.92);
    strokeWeight(0.65 * s);
    textStyle(BOLD);
    text('SPACE', startX + wClub, 0.5 * s);

    noStroke();
    textStyle(NORMAL);
    pop();
  }

  // Towering static horn-loaded Funktion-One style Terrace PA stack (enclosures fixed; inner cones pulse)
  function drawTerraceHornStack(cx, baseY, topY, side, kickPunch, s) {
    const stackH = Math.max(80 * s, baseY - topY);
    const pulse = isBeatlessFeels ? 0 : kickPunch;
    const tier1H = stackH * 0.42;
    const tier2H = stackH * 0.31;
    const tier3H = stackH * 0.27;
    const w1 = 80 * s;
    const w2 = 70 * s;

    rectMode(CENTER);

    // Tier 1: Double-stacked wide folded bass horn sub bins (static cabinets, breathing throat ports)
    const subRowH = tier1H * 0.5;
    for (let r = 0; r < 2; r++) {
      const cy = baseY - subRowH * (r + 0.5);
      fill(36, 42, 54, 248);
      stroke(84, 96, 118, 210);
      strokeWeight(1.2 * s);
      rect(cx, cy, w1, subRowH - 1.2 * s, 1.5 * s);

      // Symmetrical left & right dark folded horn chambers + angled outer wing panels
      for (const dir of [-1, 1]) {
        fill(14, 17, 24);
        stroke(68, 78, 96, 180);
        strokeWeight(0.8 * s);
        rect(cx + dir * w1 * 0.25, cy, w1 * 0.34, subRowH * 0.80, 1.0 * s);
        // Folded inner slate baffle flare
        fill(48, 56, 72);
        noStroke();
        quad(
          cx + dir * w1 * 0.42, cy - subRowH * 0.40,
          cx + dir * w1 * 0.11, cy - subRowH * 0.28,
          cx + dir * w1 * 0.11, cy + subRowH * 0.28,
          cx + dir * w1 * 0.42, cy + subRowH * 0.40
        );
      }

      // Vertical center port column with triple circular woofer vents
      fill(20, 24, 34);
      stroke(98, 112, 134, 190);
      strokeWeight(0.85 * s);
      rect(cx, cy, w1 * 0.14, subRowH * 0.84, 1.0 * s);
      for (const py of [-0.27, 0.0, 0.27]) {
        const portR = (2.8 + pulse * 0.9) * s;
        fill(10, 12, 16);
        stroke(116, 132, 158, 170 + pulse * 80);
        strokeWeight(0.75 * s);
        circle(cx, cy + subRowH * py, portR * 2);
      }
    }

    // Tier 2: Stepped mid-bass folded horn grid (2 side-by-side multi-vane bays)
    const tier2BaseY = baseY - tier1H;
    const midBoxH = tier2H * 0.5;
    for (let r = 0; r < 2; r++) {
      const cy = tier2BaseY - midBoxH * (r + 0.5);
      fill(44, 52, 66, 248);
      stroke(102, 116, 138, 215);
      strokeWeight(1.15 * s);
      rect(cx, cy, w2, midBoxH - 1.2 * s, 1.2 * s);

      for (const dir of [-1, 1]) {
        const bx = cx + dir * w2 * 0.24;
        fill(14, 17, 24);
        stroke(82, 94, 116, 185);
        strokeWeight(0.8 * s);
        rect(bx, cy, w2 * 0.42, midBoxH * 0.78, 1.0 * s);
        // Horizontal folded horn vane divider & woofer throat pulse
        stroke(114, 128, 152, 185);
        strokeWeight(0.95 * s);
        line(bx - w2 * 0.19, cy, bx + w2 * 0.19, cy);
        noStroke();
        fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 32 + pulse * 90);
        ellipse(bx, cy, w2 * 0.20 * (1 + pulse * 0.24), midBoxH * 0.42 * (1 + pulse * 0.24));
      }
    }

    // Tier 3: Paired sculpted trapezoidal grey-silver top horn heads reaching up to booth top border
    const headBaseY = tier2BaseY - tier2H;
    const headH = tier3H * 0.92;
    const headW = 35 * s;
    const headY = headBaseY - headH * 0.52;
    const heads = [
      { dx: -18.5 * s, tilt: -0.07 },
      { dx: 18.5 * s, tilt: 0.07 }
    ];
    for (const hd of heads) {
      push();
      translate(cx + hd.dx, headY);
      rotate(hd.tilt);

      // Sculpted matte silver-grey fiberglass horn cabinet shroud
      fill(118, 130, 150, 248);
      stroke(176, 190, 212, 225);
      strokeWeight(1.25 * s);
      rect(0, 0, headW, headH, 3.2 * s);

      // Outer contoured rim bevel
      fill(66, 76, 94);
      stroke(42, 48, 60);
      strokeWeight(0.9 * s);
      rect(0, 0, headW * 0.80, headH * 0.80, 2.2 * s);

      // Upper HF compression tweeter horn square
      fill(18, 22, 30);
      stroke(148, 162, 184, 180);
      strokeWeight(0.75 * s);
      rect(0, -headH * 0.18, headW * 0.40, headH * 0.24, 1.0 * s);

      // Lower mid-high horn flare + dynamic phase-plug cone excursion
      fill(14, 18, 26);
      stroke(136, 152, 176, 185);
      strokeWeight(0.8 * s);
      quad(
        -headW * 0.30, headH * 0.02,
        headW * 0.30, headH * 0.02,
        headW * 0.22, headH * 0.33,
        -headW * 0.22, headH * 0.33
      );
      noStroke();
      fill(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 70 + pulse * 145);
      circle(0, headH * 0.17, (4.2 + pulse * 2.6) * s);
      pop();
    }
  }

  function drawTerraceCrowd(horizonY, floorY, totalBeats, beatPhase, kickPunch, stageScale) {
    // 5 progressive perspective rows fitted cleanly between the DJ booth barrier and foreground floor line
    const crowdRows = [
      { yFrac: 0.548, count: 24, scale: 0.50, shade: 0.66 },
      { yFrac: 0.585, count: 21, scale: 0.62, shade: 0.75 },
      { yFrac: 0.628, count: 18, scale: 0.76, shade: 0.83 },
      { yFrac: 0.680, count: 15, scale: 0.94, shade: 0.90 },
      { yFrac: 0.740, count: 12, scale: 1.14, shade: 0.96 }
    ];
    const shirts = [
      [182, 188, 198], [32, 56, 112], [28, 32, 44], [164, 150, 128],
      [126, 152, 182], [68, 96, 128], [194, 174, 138], [46, 52, 66], [116, 48, 56]
    ];
    const skins = [[220, 174, 140], [194, 144, 108], [140, 94, 66], [234, 192, 160]];
    const hairCols = [[22, 18, 18], [38, 26, 20], [56, 40, 28], [18, 18, 24]];

    for (let rIdx = 0; rIdx < crowdRows.length; rIdx++) {
      const row = crowdRows[rIdx];
      const baseY = height * row.yFrac;
      const cs = stageScale * row.scale;
      for (let i = 0; i < row.count; i++) {
        const seed = i * 19 + rIdx * 53;
        const cx = lerp(width * 0.03, width * 0.97, (i + (rIdx % 2) * 0.48) / (row.count - 0.5))
                   + Math.sin(seed) * 10 * cs;
        const bounce = Math.abs(Math.sin(totalBeats * Math.PI + seed * 0.35)) * 4.2 * cs;
        const py = baseY + bounce;
        const shCol = shirts[seed % shirts.length];
        const skCol = skins[(seed * 3) % skins.length];
        const hrCol = hairCols[(seed * 5) % hairCols.length];

        // Raised cheering hands / occasional double-hand rave salute or glowing phone screen
        const oneHand = (seed % 5) === 0 || (seed % 7) === 0;
        const twoHands = (seed % 11) === 0;
        if (oneHand || twoHands) {
          const handSides = twoHands ? [-1, 1] : [(seed % 2 === 0) ? 1 : -1];
          for (const side of handSides) {
            const handWave = Math.sin(totalBeats * HALF_PI + seed + side) * 3.8 * cs;
            stroke(skCol[0] * row.shade, skCol[1] * row.shade, skCol[2] * row.shade);
            strokeWeight(3.4 * cs);
            strokeCap(ROUND);
            const handX = cx + side * 12.5 * cs + handWave;
            const handY = py - 30 * cs;
            line(cx + side * 8.5 * cs, py - 3 * cs, handX, handY);
            // Warm festival wristband detail
            stroke(seed % 2 === 0 ? 255 : 0, seed % 2 === 0 ? 92 : 230, seed % 2 === 0 ? 64 : 255, 220);
            strokeWeight(3.6 * cs);
            line(cx + side * 11 * cs + handWave * 0.85, py - 22 * cs, cx + side * 11.4 * cs + handWave * 0.9, py - 24 * cs);
            // Occasional glowing phone filming DJ Gordo
            if (!twoHands && (seed % 14) === 0) {
              noStroke();
              fill(220, 240, 255, 215);
              rectMode(CENTER);
              rect(handX, handY - 3 * cs, 4.4 * cs, 6.2 * cs, 1.0 * cs);
            }
          }
        }

        // Torso & natural shoulders (kept cleanly above the foreground floor line so line never slices through)
        noStroke();
        fill(shCol[0] * row.shade, shCol[1] * row.shade, shCol[2] * row.shade, 242);
        const torsoTop = py - 4 * cs;
        const torsoBot = Math.min(py + 22 * cs, floorY - 3 * stageScale);
        const torsoH = Math.max(8 * cs, torsoBot - torsoTop);
        rectMode(CENTER);
        rect(cx, (torsoTop + torsoBot) * 0.5, 26 * cs, torsoH, 7 * cs);

        // Neck & head facing DJ booth
        fill(skCol[0] * row.shade, skCol[1] * row.shade, skCol[2] * row.shade);
        circle(cx, py - 10.5 * cs, 14.5 * cs);
        fill(hrCol[0] * row.shade, hrCol[1] * row.shade, hrCol[2] * row.shade);
        arc(cx, py - 11.2 * cs, 15 * cs, 13 * cs, Math.PI * 0.88, Math.PI * 2.12, CHORD);
      }
    }
  }

  function drawTerraceEnvironment(assets, scene, floorY, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale) {
    const horizonY = height * (typeof scene.horizonYFrac === 'number' ? scene.horizonYFrac : 0.44);
    const bg = (scene.palette && scene.palette.bg) || [18, 22, 30];
    background(bg[0], bg[1], bg[2]);

    // 1. Sunlit morning translucent Club Space Terrace canopy roof glowing gold/warm-white through beams
    noStroke();
    fill(32, 42, 56);
    rectMode(CORNER);
    rect(0, 0, width, horizonY);

    // Warm morning sun glow bleeding softly in feathered cloud-like patches through translucent canopy
    const sunSpots = [
      {
        x: 0.24, y: 0.085, a: 76,
        lobes: [
          { dx: -0.09, dy: 0.015, w: 0.22, h: 0.12 },
          { dx: 0.00, dy: -0.015, w: 0.26, h: 0.15 },
          { dx: 0.09, dy: 0.010, w: 0.21, h: 0.11 },
          { dx: -0.03, dy: 0.030, w: 0.19, h: 0.10 }
        ]
      },
      {
        x: 0.73, y: 0.100, a: 84,
        lobes: [
          { dx: -0.08, dy: 0.012, w: 0.22, h: 0.13 },
          { dx: 0.01, dy: -0.018, w: 0.25, h: 0.15 },
          { dx: 0.10, dy: 0.008, w: 0.20, h: 0.11 },
          { dx: 0.04, dy: 0.032, w: 0.18, h: 0.10 }
        ]
      },
      {
        x: 0.49, y: 0.055, a: 50,
        lobes: [
          { dx: -0.05, dy: 0.008, w: 0.15, h: 0.09 },
          { dx: 0.02, dy: -0.010, w: 0.16, h: 0.09 },
          { dx: 0.06, dy: 0.012, w: 0.13, h: 0.08 }
        ]
      }
    ];
    for (const sp of sunSpots) {
      // Feathered 3-layer cloud-like canopy diffusion (outer amber mist -> warm cream -> sunlit white core)
      for (const lb of sp.lobes) {
        const lx = width * (sp.x + lb.dx);
        const ly = height * (sp.y + lb.dy);
        const lw = width * lb.w;
        const lh = height * lb.h;
        fill(228, 186, 118, (sp.a + kickPunch * 8) * 0.30);
        ellipse(lx, ly, lw * 1.38, lh * 1.38);
        fill(244, 218, 168, (sp.a + kickPunch * 10) * 0.36);
        ellipse(lx, ly, lw, lh);
        fill(255, 246, 224, sp.a * 0.34);
        ellipse(lx, ly, lw * 0.56, lh * 0.54);
      }
    }

    // Steel ceiling rafters, central overhead truss tower & diagonal rigging truss arms with uplights
    stroke(18, 24, 34, 210);
    strokeWeight(4.5 * stageScale);
    for (const ang of [-0.46, -0.22, 0.0, 0.22, 0.46]) {
      line(width * 0.50, 0, width * (0.50 + ang * 1.15), horizonY * 0.62);
    }
    // Overhead aluminum cross-braced rigging trusses bridging center tower toward hanging circular scaffolds
    for (const side of [-1, 1]) {
      const x0 = width * 0.50 + side * 18 * stageScale;
      const y0 = height * 0.115;
      const x1 = width * (0.50 + side * 0.255);
      const y1 = height * 0.148;
      stroke(152, 166, 188, 195);
      strokeWeight(2.0 * stageScale);
      line(x0, y0, x1, y1);
      line(x0, y0 + 7 * stageScale, x1, y1 + 7 * stageScale);
      stroke(108, 122, 144, 175);
      strokeWeight(1.2 * stageScale);
      const segs = 6;
      for (let g = 0; g < segs; g++) {
        const t0 = g / segs;
        const t1 = (g + 1) / segs;
        line(lerp(x0, x1, t0), lerp(y0, y1, t0), lerp(x0, x1, t1), lerp(y0, y1, t1) + 7 * stageScale);
      }
      // Small uplight cans mounted along the overhead truss bridge pointed upward at ceiling
      for (const frac of [0.36, 0.72]) {
        const lx = lerp(x0, x1, frac);
        const ly = lerp(y0, y1, frac);
        drawUpwardRigLight(lx, ly, side * 0.16, frac < 0.5 ? [255, 224, 168] : [206, 238, 255], kickPunch, 62, stageScale);
      }
    }
    stroke(24, 30, 42, 220);
    strokeWeight(2.4 * stageScale);
    rectMode(CENTER);
    fill(14, 18, 26, 220);
    rect(width * 0.50, height * 0.06, 36 * stageScale, height * 0.14);

    // 2. Center Giant Mirror Disco Ball + Subtle Warm/Gold Terrace Rays
    const ballY = Math.max(82 * stageScale, height * 0.185);
    drawDiscoBall(assets, ballY, totalBeats, beatInBar, kickPunch, stageScale * 0.98);

    // 3. Raised Back Terrace Booth Wall + Lit Wooden Lattice Columns + Green Canopy Marquee
    const boothLeft = width * 0.23;
    const boothW = width * 0.54;
    const boothTop = horizonY - 98 * stageScale;
    const barrierY = horizonY + 50 * stageScale;
    noStroke();
    fill(16, 18, 24, 245);
    rectMode(CORNER);
    rect(boothLeft, boothTop, boothW, barrierY - boothTop);

    // Hanging sunlit foliage strip along the booth canopy marquee edge
    for (let x = boothLeft; x <= boothLeft + boothW; x += 14 * stageScale) {
      fill((Math.floor(x) % 3 === 0) ? 104 : 62, (Math.floor(x) % 3 === 0) ? 156 : 112, 42, 235);
      circle(x, boothTop + 3 * stageScale, 15 * stageScale);
    }

    // Twin warm glowing slatted wooden pillar boxes flanking the larger Club Space sign
    const signY = boothTop + 42 * stageScale;
    for (const pxFrac of [0.355, 0.645]) {
      const px = width * pxFrac;
      const py = signY;
      fill(228, 172, 86, 220);
      stroke(48, 32, 18);
      strokeWeight(2.0 * stageScale);
      rectMode(CENTER);
      rect(px, py, 22 * stageScale, 58 * stageScale, 2 * stageScale);
      stroke(68, 44, 24, 185);
      strokeWeight(1.4 * stageScale);
      for (let s = -2; s <= 2; s++) {
        line(px - 9 * stageScale, py + s * 10 * stageScale, px + 9 * stageScale, py + s * 10 * stageScale);
      }
      line(px, py - 27 * stageScale, px, py + 27 * stageScale);
    }

    // 4. Iconic Circular Glowing CLUB SPACE Logo centered proudly above DJ Gordo
    const djX = width * 0.50;
    const djY = Math.min(horizonY + 10 * stageScale, floorY - 210 * stageScale);
    drawClubSpaceLogoRing(djX, signY, kickPunch, stageScale * 1.02);

    // 5. Dark Moody Terrace Floor + Morning Spill Glow (drawn behind DJ riser front & crowd)
    noStroke();
    fill(18, 20, 28);
    rectMode(CORNER);
    rect(0, barrierY, width, height - barrierY);

    fill(238, 198, 128, 22 + kickPunch * 18);
    ellipse(width * 0.50, floorY + 24 * stageScale, width * 0.72, 46 * stageScale);

    // Towering horn-loaded Terrace PA stacks flanking DJ booth outside the monitor perimeter
    const stackTopY = boothTop + 14 * stageScale;
    const stackBaseY = barrierY - 3 * stageScale;
    drawTerraceHornStack(width * 0.278, stackBaseY, stackTopY, -1, kickPunch, stageScale);
    drawTerraceHornStack(width * 0.722, stackBaseY, stackTopY, 1, kickPunch, stageScale);

    // Terrace DJ Booth featuring International DJ Gordo + angled booth monitors + static CDJ-3000 setup
    noStroke();
    fill(245, 206, 138, 34 + kickPunch * 18);
    ellipse(djX, djY - 8 * stageScale, 82 * stageScale, 76 * stageScale);
    drawSingleRobotSpeaker(djX - 82 * stageScale, djY + 8 * stageScale, -1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 0.86, { monitorInward: true });
    drawSingleRobotSpeaker(djX + 82 * stageScale, djY + 8 * stageScale, 1, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 0.86, { monitorInward: true });
    drawSmileyDJBooth(djX, djY + 6 * stageScale, totalBeats, beatPhase, beatInBar, kickPunch, snareSnap, stageScale * 0.90, { hideLegs: true, gordoDj: true });

    // Subtle red/amber booth barrier line separating raised booth from terrace crowd
    stroke(188, 36, 42, 185);
    strokeWeight(3.0 * stageScale);
    line(width * 0.06, barrierY, width * 0.94, barrierY);

    // 6. Left & Right Iconic Circular Plant-Draped Truss Rings (framed cleanly over outer canopy)
    drawTerraceVineRing(width * 0.142, height * 0.175, -1, totalBeats, beatInBar, kickPunch, stageScale);
    drawTerraceVineRing(width * 0.858, height * 0.175, 1, totalBeats, beatInBar, kickPunch, stageScale);

    // 7. Packed Cheering Terrace Crowd Behind Crew (5 perspective depth rows)
    drawTerraceCrowd(horizonY, floorY, totalBeats, beatPhase, kickPunch, stageScale);

    // Subtle foreground stage shadow pad anchoring the 3 main dancers cleanly in front of the crowd
    noStroke();
    fill(14, 16, 22, 145);
    ellipse(width * 0.50, floorY + 26 * stageScale, width * 0.78, 58 * stageScale);

    // Subtle glowing cyan/gold foreground terrace stage line
    const bounds = (scene.zones && scene.zones.stageBounds) || { xMinFrac: 0.05, xMaxFrac: 0.95 };
    stroke(COL_CYAN[0], COL_CYAN[1], COL_CYAN[2], 80 + kickPunch * 45);
    strokeWeight(2);
    line(width * bounds.xMinFrac, floorY, width * bounds.xMaxFrac, floorY);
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

  let isBeatlessFeels = false;

  function renderStage(assets, scene, loadedImages, clockSnap, stageScale, critterBars, flashPulse, atmosphereState) {
    isBeatlessFeels = !!(atmosphereState && atmosphereState.feelsSolid);
    const floorY = height * (typeof scene.floorYFrac === 'number' ? scene.floorYFrac : 0.80);
    const kickPunch = isBeatlessFeels ? 0.0 : Math.pow(1.0 - clockSnap.beatPhase, 3.0);
    const isSnare = (clockSnap.beatInBar === 1 || clockSnap.beatInBar === 3);
    const snareSnap = (!isBeatlessFeels && isSnare) ? Math.pow(1.0 - clockSnap.beatPhase, 3.2) : 0.0;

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
    } else if (scene.id === 'TOKYO') {
      drawTokyoEnvironment(
        scene, floorY, clockSnap.totalBeats, clockSnap.beatPhase,
        clockSnap.beatInBar, kickPunch, snareSnap, stageScale, critterBars
      );
    } else if (scene.id === 'SALSA') {
      drawSalsaEnvironment(
        scene, floorY, clockSnap.totalBeats, clockSnap.beatPhase,
        clockSnap.beatInBar, kickPunch, snareSnap, stageScale, critterBars
      );
    } else if (scene.id === 'TERRACE') {
      drawTerraceEnvironment(
        assets, scene, floorY, clockSnap.totalBeats, clockSnap.beatPhase,
        clockSnap.beatInBar, kickPunch, snareSnap, stageScale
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

  const SPACE_COLORS = [
    [0, 240, 255],   // Electric cyan
    [255, 42, 185],  // Club Space hot magenta
    [155, 72, 255],  // Deep terrace violet
    [255, 195, 35],  // Miami sunrise gold
    [65, 255, 165]   // Laser emerald
  ];

  function resolveEffectEnergy(mode, barIn16, kickPunch, snareSnap) {
    if (!mode || mode === 'OFF') return 0;
    if (mode === '1') return 0.48;
    if (mode === '2') return 0.86;
    if (mode === '3') return 1.32;

    // AUTO: Musical 16-bar Club Space DJ phrasing curve
    let base = 0.58;
    if (barIn16 < 4) {
      base = 0.56;
    } else if (barIn16 < 8) {
      base = lerp(0.74, 1.02, (barIn16 - 4) / 3.0);
    } else if (barIn16 < 12) {
      base = 1.24 + kickPunch * 0.14;
    } else if (barIn16 < 14) {
      base = 0.44;
    } else {
      base = 1.30 + snareSnap * 0.16;
    }
    return base;
  }

  function resolveChaosProfile(baseEnergy, chaosState, beatPhase, isLightChannel) {
    if (!chaosState || !chaosState.active) {
      return { energy: baseEnergy, strobeMul: 1.0, strobeFlash: false, isChaos: false, isFeels: false, feelsSolid: false, barIn16: 0 };
    }
    const barIn16 = typeof chaosState.barIn16 === 'number' ? chaosState.barIn16 : 0;
    if (chaosState.isFeels) {
      const feelsSolid = !!chaosState.feelsSolid;
      const tranceEnergy = isLightChannel
        ? Math.max(baseEnergy, feelsSolid ? 1.18 : (0.72 + Math.sin(barIn16 * 0.4) * 0.14))
        : baseEnergy;
      return {
        energy: tranceEnergy,
        strobeMul: feelsSolid ? 1.0 : 0.92,
        strobeFlash: false,
        isChaos: false,
        chaosLevel: 0,
        isFeels: true,
        feelsSolid,
        feelsTint: chaosState.feelsTint || null,
        barIn16
      };
    }
    const chaosLevel = typeof chaosState.chaosLevel === 'number' ? chaosState.chaosLevel : 1;
    const barCurve = [
      0.55, 0.72, 0.90, 1.10, // Bars 0-3: L/R pump build
      1.18, 1.32, 1.46, 1.60, // Bars 4-7: Both-hand pump surge
      1.64, 1.74, 1.84, 1.92, // Bars 8-11: Precision fist pumps + jumps
      1.88, 1.94, 2.00, 2.08  // Bars 12-15: Figure-8 celebration climax
    ][barIn16] || 1.64;
    const tierBoost = chaosLevel >= 3 ? 0.34 : (chaosLevel === 2 ? 0.18 : 0.0);
    const energy = Math.max(baseEnergy, barCurve + tierBoost);
    const strobeStartBar = chaosLevel >= 3 ? 0 : (chaosLevel === 2 ? 4 : 8);
    if (barIn16 >= strobeStartBar) {
      // Strobe synchronized to the downbeat-peaking jump/stomp window
      const inAir = chaosLevel >= 3 ? (beatPhase < 0.28 || beatPhase > 0.84) : (beatPhase < 0.36 || beatPhase > 0.78);
      const pulseFreq = chaosLevel >= 3 ? 6.0 : 4.0;
      const pulseOn = Math.cos(beatPhase * TWO_PI * pulseFreq) > -0.10;
      return {
        energy,
        strobeMul: (inAir && pulseOn) ? (1.42 + tierBoost * 0.5) : 0.24,
        strobeFlash: inAir && pulseOn,
        isChaos: true,
        chaosLevel,
        isFeels: false,
        feelsSolid: false,
        feelsTint: null,
        barIn16
      };
    }
    return { energy, strobeMul: 1.0, strobeFlash: false, isChaos: true, chaosLevel, isFeels: false, feelsSolid: false, feelsTint: null, barIn16 };
  }

  function drawClubSpaceLights(scene, clockSnap, dancerFloorY, stageScale, dancers, lightsMode, chaosState, fxState) {
    if (!lightsMode || lightsMode === 'OFF') return;
    const sfx = fxState && fxState.synthFx;
    const barIn16 = clockSnap.totalBars % 16;
    const rawKick = Math.pow(1.0 - clockSnap.beatPhase, 3.0);
    const isSnare = (clockSnap.beatInBar === 1 || clockSnap.beatInBar === 3);
    const rawSnare = isSnare ? Math.pow(1.0 - clockSnap.beatPhase, 3.2) : 0.0;
    const kickPunch = sfx ? Math.max(rawKick * 0.35, sfx.drumKick) : rawKick;
    const snareSnap = sfx ? Math.max(rawSnare * 0.35, sfx.drumClap) : rawSnare;

    const baseEnergy = resolveEffectEnergy(lightsMode, barIn16, kickPunch, snareSnap);
    const chaos = resolveChaosProfile(baseEnergy, chaosState, clockSnap.beatPhase, true);
    let energy = chaos.energy;
    if (sfx && energy > 0) {
      energy *= (0.72 + sfx.acidCut * 0.56 + sfx.acidAccent * 0.68 + sfx.vu * 0.42 + (sfx.isRoll ? 0.35 : 0));
    }
    if (energy <= 0) return;

    const solid = !!chaos.feelsSolid;
    const k = solid ? (sfx ? sfx.drumKick * 0.5 : 0) : kickPunch;
    const sn = solid ? (sfx ? sfx.drumClap * 0.5 : 0) : snareSnap;
    const isLightScene = scene && scene.palette && scene.palette.dancerStyle === 'ink';
    const sceneVis = isLightScene ? 0.72 : 1.0;
    const totalBeats = clockSnap.totalBeats;
    const fixtureY = Math.max(46 * stageScale, height * 0.062);

    // Overhead haze wash (solid calm glow in FEELS: SOLID, gentle breath in FEELS: ON, strobe in Chaos or 303 Accent Scream)
    if ((energy >= 0.8 || chaos.isChaos || chaos.isFeels || (sfx && sfx.acidAccent > 0.55)) && !isLightScene) {
      const sfxColIdx = sfx ? (Math.floor(sfx.acidPitch * 4 + (sfx.acidAccent > 0.6 ? 2 : 0)) % SPACE_COLORS.length) : 0;
      const washCol = (chaos.strobeFlash || (sfx && sfx.isRoll))
        ? [245, 248, 255]
        : (chaos.isFeels ? (chaos.feelsTint || [166, 98, 255]) : SPACE_COLORS[sfx ? sfxColIdx : ((Math.floor(totalBeats / 8) + 1) % 3)]);
      noStroke();
      const washAlpha = (chaos.strobeFlash || (sfx && sfx.isRoll))
        ? (16 + chaos.barIn16 * 1.8 + (sfx ? sfx.acidAccent * 14 : 0))
        : (solid ? 24 : (chaos.isFeels ? (14 + Math.sin(totalBeats * HALF_PI) * 5) : (10 + k * 14 + (sfx ? sfx.acidAccent * 18 : 0)) * Math.min(1.6, energy)));
      fill(washCol[0], washCol[1], washCol[2], washAlpha);
      rectMode(CORNER);
      rect(0, 0, width, dancerFloorY);
    }

    const targets = (Array.isArray(dancers) && dancers.length >= 3)
      ? dancers.map(d => d.xFrac)
      : [0.24, 0.50, 0.76];
    const dPres = (fxState && typeof fxState.dancerPresence === 'number') ? fxState.dancerPresence : 1.0;
    const isSlowPan = solid || chaos.isFeels || energy < 0.85 || (clockSnap.bpm && clockSnap.bpm <= 116);
    const followWeight = (isSlowPan ? 0.18 : 0.38) * dPres;
    const fixtureXs = [width * 0.22, width * 0.50, width * 0.78];
    const wideHomes = [0.22, 0.50, 0.78];

    for (let i = 0; i < 3; i++) {
      const fx = fixtureXs[i];
      const sfxSpeed = sfx ? (0.25 + sfx.acidCut * 0.45 + (sfx.isRoll ? 0.75 : 0)) : 0;
      const panBeatPhase = totalBeats * (isSlowPan ? (0.5 * Math.PI * 0.5) : (0.55 + energy * 0.22 + sfxSpeed)) + i * 2.09;
      const panAmp = (isSlowPan ? (95 + (1 - Math.min(1, dPres)) * 45) : (56 + energy * 32)) * stageScale;
      const sweep = Math.sin(panBeatPhase) * panAmp;
      const anchorFrac = lerp(wideHomes[i], targets[i] || wideHomes[i], followWeight);
      const tx = width * anchorFrac + sweep;
      const spread = (62 + energy * 24 + k * 18 + (sfx ? sfx.acidAccent * 28 : 0)) * stageScale;

      let col;
      if (solid && !sfx) {
        const cPos = ((totalBeats / 16.0) + i * 0.45) % SPACE_COLORS.length;
        const cA = SPACE_COLORS[Math.floor(cPos)];
        const cB = SPACE_COLORS[(Math.floor(cPos) + 1) % SPACE_COLORS.length];
        const f = cPos - Math.floor(cPos);
        col = [lerp(cA[0], cB[0], f), lerp(cA[1], cB[1], f), lerp(cA[2], cB[2], f)];
      } else {
        const pitchShift = sfx ? Math.floor(sfx.acidPitch * 4 + (sfx.acidAccent > 0.65 ? 1 : 0)) : 0;
        const colorIdx = (Math.floor(totalBeats / 4) + i + pitchShift) % 4;
        col = (chaos.strobeFlash || (sfx && sfx.isRoll) || (sfx && sfx.acidAccent > 0.85 && sfx.drumKick > 0.5) || (clockSnap.beatInBar === 0 && energy > 1.05 && k > 0.45))
          ? [245, 248, 255]
          : SPACE_COLORS[colorIdx];
      }

      // Translucent overhead spotlight cone aimed onto the crew
      const coneAlpha = (solid ? 34 : (24 + k * 26 + sn * 14)) * energy * chaos.strobeMul * sceneVis;
      noStroke();
      fill(col[0], col[1], col[2], coneAlpha);
      triangle(fx, fixtureY, tx - spread, dancerFloorY, tx + spread, dancerFloorY);

      fill(col[0], col[1], col[2], coneAlpha * 0.65);
      triangle(fx, fixtureY, tx - spread * 0.48, dancerFloorY, tx + spread * 0.48, dancerFloorY);

      // Glowing Club Space floor pool around each dancer
      const poolW = spread * 2.05;
      const poolH = (18 + energy * 6) * stageScale;
      fill(col[0], col[1], col[2], (solid ? 56 : (46 + k * 44)) * energy * chaos.strobeMul * sceneVis);
      ellipse(tx, dancerFloorY + 4 * stageScale, poolW, poolH);
      fill(255, 255, 255, (solid ? 26 : (22 + k * 28)) * energy * chaos.strobeMul * sceneVis);
      ellipse(tx, dancerFloorY + 4 * stageScale, poolW * 0.48, poolH * 0.46);

      // Compact minimalist fixture pod (never bulky!)
      fill(18, 20, 30, 225);
      stroke(col[0], col[1], col[2], 190);
      strokeWeight(1.4 * stageScale);
      rectMode(CENTER);
      rect(fx, fixtureY - 3 * stageScale, 15 * stageScale, 7 * stageScale, 3 * stageScale);

      noStroke();
      fill(col[0], col[1], col[2], 220 + k * 35);
      circle(fx, fixtureY + 1 * stageScale, (4.5 + k * 2.0) * stageScale);
    }
  }

  function drawLaserProjector(x, y, col, active, kickPunch, s) {
    push();
    translate(x, y);
    fill(14, 18, 28, 235);
    stroke(col[0], col[1], col[2], active ? 210 : 120);
    strokeWeight(1.4 * s);
    rectMode(CENTER);
    rect(0, 0, 18 * s, 9 * s, 3 * s);

    if (active) {
      noStroke();
      fill(col[0], col[1], col[2], 115 + kickPunch * 95);
      circle(0, 3 * s, (12 + kickPunch * 5) * s);
      fill(255, 255, 255, 235);
      circle(0, 3 * s, (4.5 + kickPunch * 2.0) * s);
    }
    pop();
  }

  function drawLaserBeam(x0, y0, x1, y1, col, alpha, s, addHitDot, depthScale) {
    const a = constrain(alpha, 0, 255);
    if (a < 4) return;
    const ds = typeof depthScale === 'number' ? depthScale : 1.0;

    strokeCap(ROUND);
    // Wide outer bloom
    stroke(col[0], col[1], col[2], a * 0.24);
    strokeWeight(7.8 * s * ds);
    line(x0, y0, x1, y1);

    // Saturated laser core
    stroke(col[0], col[1], col[2], a * 0.85);
    strokeWeight(2.6 * s * ds);
    line(x0, y0, x1, y1);

    // Razor-sharp white-hot laser filament
    stroke(255, 255, 255, a * 0.94);
    strokeWeight(1.0 * s * ds);
    line(x0, y0, x1, y1);

    if (addHitDot) {
      noStroke();
      fill(col[0], col[1], col[2], a * 0.65);
      circle(x1, y1, 10 * s * ds);
      fill(255, 255, 255, a * 0.95);
      circle(x1, y1, 4.2 * s * ds);
    }
  }

  function drawProjectorCameraFlare(x, y, col, flareAmt, s) {
    if (flareAmt <= 0.02) return;
    noStroke();
    fill(col[0], col[1], col[2], 52 * flareAmt);
    circle(x, y, (38 + flareAmt * 44) * s);
    fill(255, 255, 255, 110 * flareAmt);
    circle(x, y, (12 + flareAmt * 14) * s);
    stroke(col[0], col[1], col[2], 90 * flareAmt);
    strokeWeight(1.6 * s);
    const arm = (22 + flareAmt * 32) * s;
    line(x - arm, y, x + arm, y);
    line(x, y - arm * 0.6, x, y + arm * 0.6);
  }

  function drawClubSpaceLasers(scene, clockSnap, dancerFloorY, stageScale, laserMode, pass, chaosState, fxState) {
    const sfx = fxState && fxState.synthFx;
    const isFrontPass = pass === 'front';
    const barIn16 = clockSnap.totalBars % 16;
    const totalBeats = clockSnap.totalBeats;
    const beatInBar = clockSnap.beatInBar;
    const beatPhase = clockSnap.beatPhase;
    const rawKick = Math.pow(1.0 - beatPhase, 3.0);
    const isSnare = (beatInBar === 1 || beatInBar === 3);
    const rawSnare = isSnare ? Math.pow(1.0 - beatPhase, 3.2) : 0.0;
    const kickPunch = sfx ? Math.max(rawKick * 0.35, sfx.drumKick) : rawKick;
    const snareSnap = sfx ? Math.max(rawSnare * 0.35, sfx.drumClap) : rawSnare;

    const baseEnergy = resolveEffectEnergy(laserMode, barIn16, kickPunch, snareSnap);
    const chaos = resolveChaosProfile(baseEnergy, chaosState, beatPhase, false);
    const energy = chaos.energy;
    if (energy <= 0) return;

    const isLightScene = scene && scene.palette && scene.palette.dancerStyle === 'ink';
    const vis = isLightScene ? 0.80 : 1.0;
    const solidLasers = !!chaos.feelsSolid;
    const lk = solidLasers ? (sfx ? sfx.drumKick * 0.5 : 0) : kickPunch;
    const ls = solidLasers ? (sfx ? sfx.drumClap * 0.5 : 0) : snareSnap;
    const atmosScatter = Math.min(0.85, atmosFx.smokeLevel * 0.36 + atmosFx.cryoLevel * 0.48);
    const sfxLaserGain = sfx ? (0.58 + sfx.acidCut * 0.72 + sfx.acidAccent * 0.62 + sfx.clipVu * 0.45 + (sfx.isRoll ? 0.45 : 0)) : 1.0;
    const beamAlpha = (145 + lk * 75 + ls * 35) * Math.min(1.25, energy * 0.92) * chaos.strobeMul * vis * (1.0 + atmosScatter * 0.28) * sfxLaserGain;
    const scatterScale = 1.0 + atmosScatter * 0.45 + (sfx ? sfx.acidAccent * 0.28 : 0);

    // 3 sleek compact laser projectors: Left wing, Center overhead, Right wing
    const pLeft = { x: width * 0.12, y: Math.max(52 * stageScale, height * 0.072) };
    const pCenter = { x: width * 0.50, y: Math.max(46 * stageScale, height * 0.058) };
    const pRight = { x: width * 0.88, y: Math.max(52 * stageScale, height * 0.072) };

    const barColIdx = (Math.floor(barIn16 / 2) + (sfx ? Math.floor(sfx.acidPitch * 4) : 0)) % SPACE_COLORS.length;
    const primaryCol = (chaos.strobeFlash || (sfx && sfx.isRoll)) ? [255, 255, 255] : SPACE_COLORS[barColIdx];
    const secondaryCol = chaos.strobeFlash ? SPACE_COLORS[1] : SPACE_COLORS[(barColIdx + 1) % SPACE_COLORS.length];
    const accentCol = chaos.strobeFlash ? [255, 255, 255] : SPACE_COLORS[(barColIdx + 3) % SPACE_COLORS.length];

    // Front-to-back Z-depth pan: modulated smoothly by 303 cutoff + roll
    const sfxPanMul = sfx ? (0.75 + sfx.acidCut * 0.85 + (sfx.isRoll ? 0.75 : 0)) : 1.0;
    const panSpeed = (solidLasers ? 0.22 : (barIn16 >= 14 ? 0.95 : (barIn16 >= 8 && barIn16 < 12 ? 0.68 : 0.44))) * sfxPanMul;
    const zCenter = 0.5 + 0.5 * Math.sin(totalBeats * panSpeed);
    const zWings = 0.5 + 0.5 * Math.sin(totalBeats * panSpeed + 1.85);

    const depthMetrics = (z) => {
      const djBackY = Math.min(height * 0.46, dancerFloorY - 210 * stageScale);
      const viewerY = height * 1.12;
      return {
        y: lerp(djBackY, viewerY, z),
        spreadScale: lerp(0.46, 1.56, z),
        beamScale: lerp(0.62, 1.82, z) * scatterScale,
        inFront: z >= 0.52,
        atViewerFlare: constrain((z - 0.74) / 0.26, 0, 1)
      };
    };

    const mCenter = depthMetrics(zCenter);
    const mWings = depthMetrics(zWings);
    const drawCenter = (mCenter.inFront === isFrontPass);
    const drawWings = (mWings.inFront === isFrontPass);

    let leftFiring = false;
    let centerFiring = false;
    let rightFiring = false;

    if (barIn16 < 4) {
      // BARS 0-3: Space Terrace Warmup — liquid sheet & wing beams panning DJ <-> Viewer
      centerFiring = true;
      leftFiring = true;
      rightFiring = true;
      if (drawCenter) {
        const rays = energy >= 1.1 ? 9 : 7;
        const halfSpan = width * 0.44 * mCenter.spreadScale;
        for (let i = 0; i < rays; i++) {
          const frac = i / (rays - 1);
          const waveY = mCenter.y + Math.sin(totalBeats * 0.9 + i * 0.7) * 20 * stageScale * mCenter.beamScale;
          const tx = width * 0.50 + lerp(-halfSpan, halfSpan, frac);
          drawLaserBeam(pCenter.x, pCenter.y, tx, waveY, i % 2 === 0 ? primaryCol : secondaryCol, beamAlpha * 0.88, stageScale, zCenter < 0.88, mCenter.beamScale);
        }
      }
      if (drawWings) {
        const wingSwing = Math.sin(totalBeats * 0.55) * width * 0.22 * mWings.spreadScale;
        drawLaserBeam(pLeft.x, pLeft.y, width * 0.54 + wingSwing, mWings.y, secondaryCol, beamAlpha * 0.78, stageScale, zWings < 0.88, mWings.beamScale);
        drawLaserBeam(pRight.x, pRight.y, width * 0.46 - wingSwing, mWings.y, primaryCol, beamAlpha * 0.78, stageScale, zWings < 0.88, mWings.beamScale);
      }
    } else if (barIn16 < 8) {
      // BARS 4-7: Terrace Build — crisscrossing twin fans panning back-to-front
      leftFiring = true;
      rightFiring = true;
      centerFiring = barIn16 >= 6;
      const buildProg = (barIn16 - 4 + (beatInBar + beatPhase) / 4.0) / 4.0;
      const rays = energy >= 1.1 ? 8 : 6;
      const sway = Math.sin(totalBeats * (0.9 + buildProg * 1.4)) * width * 0.14 * mWings.spreadScale;
      const snareBoost = barIn16 === 7 ? (0.85 + snareSnap * 0.45) : 1.0;

      if (drawWings) {
        const wingSpan = width * 0.36 * mWings.spreadScale;
        for (let i = 0; i < rays; i++) {
          const u = i / (rays - 1);
          const lx = width * 0.52 + lerp(-wingSpan * 0.65, wingSpan, u) + sway;
          const rx = width * 0.48 + lerp(wingSpan * 0.65, -wingSpan, u) - sway;
          drawLaserBeam(pLeft.x, pLeft.y, lx, mWings.y, primaryCol, beamAlpha * snareBoost, stageScale, zWings < 0.88, mWings.beamScale);
          drawLaserBeam(pRight.x, pRight.y, rx, mWings.y, secondaryCol, beamAlpha * snareBoost, stageScale, zWings < 0.88, mWings.beamScale);
        }
      }
      if (centerFiring && drawCenter) {
        const cSpan = width * 0.22 * mCenter.spreadScale;
        for (let c = -1; c <= 1; c++) {
          drawLaserBeam(pCenter.x, pCenter.y, width * 0.50 + c * cSpan, mCenter.y, accentCol, beamAlpha * 0.76 * snareBoost, stageScale, zCenter < 0.88, mCenter.beamScale);
        }
      }
    } else if (barIn16 < 12) {
      // BARS 8-11: The Drop — 3D cone tunnel & floor curtains surging from DJ straight at viewer
      leftFiring = true;
      centerFiring = true;
      rightFiring = true;
      const dropCol = SPACE_COLORS[(beatInBar === 0 && kickPunch > 0.3) ? 3 : (barIn16 % SPACE_COLORS.length)];
      if (drawCenter) {
        const coneRays = energy >= 1.1 ? 12 : 9;
        const coneRadX = (135 + kickPunch * 50 + energy * 24) * stageScale * mCenter.spreadScale;
        const coneRadY = (44 + kickPunch * 18) * stageScale * mCenter.beamScale;
        const coneCenterY = lerp(height * 0.42, height * 0.96, zCenter);

        for (let i = 0; i < coneRays; i++) {
          const ang = (i / coneRays) * TWO_PI + totalBeats * 0.65;
          const tx = width * 0.50 + Math.cos(ang) * coneRadX;
          const ty = coneCenterY + Math.sin(ang) * coneRadY;
          drawLaserBeam(pCenter.x, pCenter.y, tx, ty, i % 2 === 0 ? dropCol : secondaryCol, beamAlpha, stageScale, false, mCenter.beamScale);
        }
      }

      if (drawWings) {
        const curtainRays = energy >= 1.1 ? 7 : 5;
        const scan = Math.sin(totalBeats * 1.35) * width * 0.16 * mWings.spreadScale;
        const halfW = width * 0.40 * mWings.spreadScale;
        for (let i = 0; i < curtainRays; i++) {
          const u = i / (curtainRays - 1);
          const lx = width * 0.46 + lerp(-halfW, halfW, u) + scan;
          const rx = width * 0.54 + lerp(halfW, -halfW, u) - scan;
          drawLaserBeam(pLeft.x, pLeft.y, lx, mWings.y, primaryCol, beamAlpha * 0.92, stageScale, zWings < 0.88, mWings.beamScale);
          drawLaserBeam(pRight.x, pRight.y, rx, mWings.y, secondaryCol, beamAlpha * 0.92, stageScale, zWings < 0.88, mWings.beamScale);
        }
      }
    } else if (barIn16 < 14) {
      // BARS 12-13: Airy Breakdown — slow hypnotic horizon plane gliding DJ <-> Viewer
      centerFiring = true;
      leftFiring = true;
      rightFiring = true;
      if (drawCenter) {
        const rays = 5;
        const halfW = width * 0.42 * mCenter.spreadScale;
        for (let i = 0; i < rays; i++) {
          const tx = width * 0.50 + lerp(-halfW, halfW, i / (rays - 1));
          drawLaserBeam(pCenter.x, pCenter.y, tx, mCenter.y, primaryCol, beamAlpha * 0.82, stageScale, zCenter < 0.88, mCenter.beamScale);
        }
      }
      if (drawWings) {
        const cross = Math.sin(totalBeats * 0.30) * width * 0.32 * mWings.spreadScale;
        drawLaserBeam(pLeft.x, pLeft.y, width * 0.50 + cross, mWings.y, secondaryCol, beamAlpha * 0.68, stageScale, zWings < 0.88, mWings.beamScale);
        drawLaserBeam(pRight.x, pRight.y, width * 0.50 - cross, mWings.y, secondaryCol, beamAlpha * 0.68, stageScale, zWings < 0.88, mWings.beamScale);
      }
    } else {
      // BARS 14-15: Peak Sunrise Finale — rapid DJ-to-screen mirrored fans + strobe sheets (steady in FEELS: SOLID)
      leftFiring = true;
      centerFiring = true;
      rightFiring = true;
      const strobe = solidLasers ? 1.0 : ((beatPhase < 0.38) ? 1.18 : 0.72);
      const mirrorRays = energy >= 1.1 ? 9 : 7;
      const sweep = Math.sin(totalBeats * TWO_PI * 0.5) * width * 0.20 * mWings.spreadScale;

      if (drawWings) {
        const halfW = width * 0.42 * mWings.spreadScale;
        for (let i = 0; i < mirrorRays; i++) {
          const u = i / (mirrorRays - 1);
          const lx = width * 0.50 + lerp(-halfW, halfW, u) + sweep;
          const rx = width * 0.50 + lerp(halfW, -halfW, u) - sweep;
          drawLaserBeam(pLeft.x, pLeft.y, lx, mWings.y, i % 2 === 0 ? accentCol : primaryCol, beamAlpha * strobe, stageScale, zWings < 0.88, mWings.beamScale);
          drawLaserBeam(pRight.x, pRight.y, rx, mWings.y, i % 2 === 0 ? secondaryCol : accentCol, beamAlpha * strobe, stageScale, zWings < 0.88, mWings.beamScale);
        }
      }

      if (drawCenter) {
        const burstRays = energy >= 1.1 ? 11 : 7;
        const burstCol = beatInBar === 0 ? [255, 255, 255] : accentCol;
        const halfW = width * 0.46 * mCenter.spreadScale;
        for (let i = 0; i < burstRays; i++) {
          const tx = width * 0.50 + lerp(-halfW, halfW, i / (burstRays - 1));
          drawLaserBeam(pCenter.x, pCenter.y, tx, mCenter.y + (i % 2) * 28 * stageScale, burstCol, beamAlpha * strobe, stageScale, zCenter < 0.88, mCenter.beamScale);
        }
      }
    }

    if (!isFrontPass) {
      drawLaserProjector(pLeft.x, pLeft.y, primaryCol, leftFiring, kickPunch, stageScale);
      drawLaserProjector(pCenter.x, pCenter.y, accentCol, centerFiring, kickPunch, stageScale);
      drawLaserProjector(pRight.x, pRight.y, secondaryCol, rightFiring, kickPunch, stageScale);
    } else {
      // Optical lens flare when beams sweep right toward the viewer/screen
      if (drawCenter && centerFiring && mCenter.atViewerFlare > 0) {
        drawProjectorCameraFlare(pCenter.x, pCenter.y + 3 * stageScale, accentCol, mCenter.atViewerFlare * Math.min(1.2, energy), stageScale);
      }
      if (drawWings && leftFiring && mWings.atViewerFlare > 0) {
        drawProjectorCameraFlare(pLeft.x, pLeft.y + 3 * stageScale, primaryCol, mWings.atViewerFlare * Math.min(1.2, energy), stageScale);
      }
      if (drawWings && rightFiring && mWings.atViewerFlare > 0) {
        drawProjectorCameraFlare(pRight.x, pRight.y + 3 * stageScale, secondaryCol, mWings.atViewerFlare * Math.min(1.2, energy), stageScale);
      }
    }
  }

  const atmosFx = {
    lastMs: null,
    smokeLevel: 0,
    cryoLevel: 0,
    cryoBlastFlash: 0,
    cryoValvePressure: 0,
    smokeVentPressure: 0,
    smokeSpawnAccum: 0,
    cryoSpawnAccum: 0,
    lastAutoKey: null,
    autoBlastUntilMs: 0,
    smokePuffs: [],
    cryoPlumes: []
  };

  function sampleAtmosTint(xFrac, clockSnap, chaos, fxState, isLightScene) {
    const lightsOn = fxState && fxState.lightsMode && fxState.lightsMode !== 'OFF';
    const laserOn = fxState && fxState.laserMode && fxState.laserMode !== 'OFF';
    const hasLight = Boolean(lightsOn || laserOn || chaos.isChaos || chaos.isFeels);
    if (!hasLight) {
      return { hasLight: false, col: isLightScene ? [232, 238, 245] : [205, 222, 238] };
    }
    if (chaos.strobeFlash) {
      return { hasLight: true, col: [255, 255, 255] };
    }
    if (chaos.isFeels) {
      return { hasLight: true, col: xFrac < 0.5 ? [176, 108, 255] : [255, 206, 108] };
    }
    const zone = xFrac < 0.34 ? 0 : (xFrac < 0.66 ? 1 : 2);
    const colorIdx = (Math.floor(clockSnap.totalBeats / 4) + zone) % SPACE_COLORS.length;
    return { hasLight: true, col: SPACE_COLORS[colorIdx] };
  }

  function resolveSmokeControl(smokeMode, barIn16, beatInBar, beatPhase, kickPunch, chaos) {
    if (!smokeMode || smokeMode === 'OFF') {
      return { active: false, targetLevel: 0, vent: 0 };
    }
    if (smokeMode === 'ON') {
      // Comically continuous smoke machine fill-up: vents nonstop until the floor & room are blanketed
      return { active: true, targetLevel: 1.42, vent: 1.0 + kickPunch * 0.25 };
    }
    if (smokeMode === 'PULSE') {
      const surge = (beatInBar % 2 === 0 && beatPhase < 0.48) ? (1.0 - beatPhase / 0.48) : 0.14;
      return { active: true, targetLevel: 0.78 + surge * 0.25, vent: 0.28 + surge * 0.92 };
    }
    // AUTO: Musical 16-bar DJ phrase smoke build & drop
    let target = 0.42;
    let vent = 0.28;
    if (barIn16 < 4) {
      target = 0.42;
      vent = beatInBar === 0 ? 0.55 : 0.22;
    } else if (barIn16 < 8) {
      target = lerp(0.55, 0.96, (barIn16 - 4) / 3.0);
      vent = 0.62 + (beatInBar % 2 === 0 ? 0.25 : 0);
    } else if (barIn16 < 12) {
      target = 1.18;
      vent = 0.90 + kickPunch * 0.22;
    } else if (barIn16 < 14) {
      target = 0.28;
      vent = 0.08;
    } else {
      target = 1.24;
      vent = 0.95 + kickPunch * 0.25;
    }
    if (chaos.isChaos && chaos.barIn16 >= 8) {
      target = Math.max(target, 1.28);
      vent = 1.05;
    }
    return { active: true, targetLevel: target, vent };
  }

  function updateAtmosphereParticles(clockSnap, dancerFloorY, stageScale, chaosState, fxState) {
    const fx = fxState || {};
    const nowMs = millis();
    const dt = atmosFx.lastMs === null ? 0.016 : constrain((nowMs - atmosFx.lastMs) / 1000, 0.004, 0.06);
    atmosFx.lastMs = nowMs;

    const barIn16 = clockSnap.totalBars % 16;
    const beatInBar = clockSnap.beatInBar;
    const beatPhase = clockSnap.beatPhase;
    const kickPunch = Math.pow(1.0 - beatPhase, 3.0);
    const chaos = resolveChaosProfile(1.0, chaosState, beatPhase, false);

    // 1. Update Smoke Machine state & particle pool (club AC circulation + dancer wake outward diffusion!)
    const smokeCtrl = resolveSmokeControl(fx.smokeMode, barIn16, beatInBar, beatPhase, kickPunch, chaos);
    const smokeUpRate = fx.smokeMode === 'ON' ? 0.34 : 0.45;
    if (!smokeCtrl.active) {
      // Big club AC ventilation decay (tau = 38s -> half-life ~26s, clears naturally over ~60-90s)
      atmosFx.smokeLevel *= Math.exp(-dt / 38.0);
      if (atmosFx.smokeLevel < 0.0015) atmosFx.smokeLevel = 0;
    } else if (atmosFx.smokeLevel < smokeCtrl.targetLevel) {
      atmosFx.smokeLevel = Math.min(smokeCtrl.targetLevel, atmosFx.smokeLevel + dt * smokeUpRate);
    } else {
      atmosFx.smokeLevel = Math.max(smokeCtrl.targetLevel, atmosFx.smokeLevel - dt * 0.28);
    }
    atmosFx.smokeVentPressure = lerp(atmosFx.smokeVentPressure, smokeCtrl.vent, Math.min(1, dt * 8));

    if (!smokeCtrl.active && atmosFx.smokeLevel <= 0 && atmosFx.smokePuffs.length === 0) {
      atmosFx.smokePuffs.length = 0;
    } else {
      if (smokeCtrl.active && atmosFx.smokePuffs.length < 78) {
        atmosFx.smokeSpawnAccum += dt * (fx.smokeMode === 'ON' ? 16 : 9) * Math.max(0.25, smokeCtrl.vent);
        while (atmosFx.smokeSpawnAccum >= 1.0 && atmosFx.smokePuffs.length < 78) {
          atmosFx.smokeSpawnAccum -= 1.0;
          const fromLeft = Math.random() < 0.5;
          const nozzleX = fromLeft ? width * 0.045 : width * 0.955;
          const speed = (180 + Math.random() * 190 + smokeCtrl.vent * 95) * stageScale;
          const spreadAngle = (Math.random() - 0.5) * 0.48 - 0.16;
          atmosFx.smokePuffs.push({
            x: nozzleX + (fromLeft ? 10 : -10) * stageScale,
            y: dancerFloorY - (6 + Math.random() * 14) * stageScale,
            vx: (fromLeft ? 1 : -1) * Math.cos(spreadAngle) * speed,
            vy: Math.sin(spreadAngle) * speed * 0.65 - (10 + Math.random() * 20) * stageScale,
            r0: (18 + Math.random() * 16) * stageScale,
            rMax: (78 + Math.random() * 72 + (fx.smokeMode === 'ON' ? 42 : 0)) * stageScale,
            diffuseR: 0,
            age: 0,
            life: (fx.smokeMode === 'ON' ? 10.5 : 7.5) + Math.random() * 3.5,
            seed: Math.random() * TWO_PI,
            front: Math.random() < 0.42
          });
        }
      }
      // Big AC currents + dancer air turbulence diffuse puffs continuously outward while thinning over ~60-90s
      const smokeDecay = smokeCtrl.active ? 1.0 : 0.16;
      const topCeilY = height * 0.22;
      const cxStage = width * 0.50;
      for (let i = atmosFx.smokePuffs.length - 1; i >= 0; i--) {
        const p = atmosFx.smokePuffs[i];
        p.age += dt * smokeDecay;
        if (p.age >= p.life || atmosFx.smokeLevel <= 0) {
          atmosFx.smokePuffs.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-dt * 1.45);
        // Outward AC push from center + rhythmic dancer wake swirl
        const outDir = p.x >= cxStage ? 1 : -1;
        const acPushX = (smokeCtrl.active ? 12 : 24) * outDir * stageScale;
        const wakeSwirlX = Math.sin(nowMs * 0.0012 + (p.seed || 0) + kickPunch * 0.5) * (18 + kickPunch * 14) * stageScale;
        p.vx = p.vx * drag + (acPushX + wakeSwirlX) * dt;
        const driftUp = smokeCtrl.active ? -8 : (p.y > topCeilY ? -4.5 : 2.0);
        const acStirY = Math.cos(nowMs * 0.0011 + (p.seed || 0)) * (10 + kickPunch * 8) * stageScale;
        p.vy = p.vy * Math.exp(-dt * 1.2) + (driftUp + acStirY) * dt;
        p.x = constrain(p.x + p.vx * dt, width * 0.01, width * 0.99);
        p.y = constrain(p.y + p.vy * dt, topCeilY, dancerFloorY + 14 * stageScale);
        // Continuous outward puff expansion & thinning once turned OFF (real diffusion)
        p.diffuseR = (p.diffuseR || 0) + (smokeCtrl.active ? 2.5 : 14.0) * stageScale * dt;
      }
    }

    // 2. Update Club Space CO2 Cryojet System (continuous RIP, BLAST + 5.5s linger, & AUTO drop sync)
    const cryoMode = fx.cryoMode || 'OFF';
    let jetPressure = 0;
    if (cryoMode === 'RIP') {
      jetPressure = 1.0 + kickPunch * 0.35;
    } else if (cryoMode === 'BLAST') {
      const elapsed = typeof fx.cryoBlastMs === 'number' ? Math.max(0, (nowMs - fx.cryoBlastMs) / 1000) : 99;
      if (elapsed < 1.85) {
        jetPressure = elapsed < 0.12 ? (elapsed / 0.12) * 1.25 : (elapsed < 1.45 ? 1.22 : (1.85 - elapsed) / 0.40 * 1.22);
        if (elapsed < 0.18) atmosFx.cryoBlastFlash = Math.max(atmosFx.cryoBlastFlash, 1.0);
      }
    } else if (cryoMode === 'AUTO') {
      const autoTrigKey = `${clockSnap.totalBars}:${chaos.isChaos ? chaos.barIn16 : -1}`;
      const isDropBar = barIn16 === 0 || barIn16 === 4 || barIn16 === 8 || barIn16 === 14 || (chaos.isChaos && chaos.barIn16 === 8);
      if (isDropBar && beatInBar === 0 && atmosFx.lastAutoKey !== autoTrigKey) {
        atmosFx.lastAutoKey = autoTrigKey;
        atmosFx.autoBlastUntilMs = nowMs + 1850;
        atmosFx.cryoBlastFlash = 1.0;
      }
      if (nowMs < atmosFx.autoBlastUntilMs) {
        jetPressure = 1.15;
      }
    } else {
      atmosFx.lastAutoKey = null;
      atmosFx.autoBlastUntilMs = 0;
    }

    atmosFx.cryoValvePressure = lerp(atmosFx.cryoValvePressure, jetPressure, Math.min(1, dt * 14));
    atmosFx.cryoBlastFlash = Math.max(0, atmosFx.cryoBlastFlash - dt * 2.2);

    const djX = width * 0.50;
    const djBackY = Math.min(height * 0.46, dancerFloorY - 210 * stageScale);
    const cryoJets = [
      // 2 Vertical Booth Cannons (back pass, flanking DJ booth)
      { x: djX - 118 * stageScale, y: djBackY + 18 * stageScale, angle: -HALF_PI - 0.14, front: false },
      { x: djX + 118 * stageScale, y: djBackY + 18 * stageScale, angle: -HALF_PI + 0.14, front: false },
      // 2 Terrace Wing Diagonal Cannons (front pass, blasting inward across crowd)
      { x: width * 0.065, y: height * 0.24, angle: 0.46, front: true },
      { x: width * 0.935, y: height * 0.24, angle: Math.PI - 0.46, front: true }
    ];

    if (cryoMode === 'OFF' && atmosFx.cryoLevel <= 0.01) {
      atmosFx.cryoPlumes.length = 0;
    } else {
      if (jetPressure > 0.08 && atmosFx.cryoPlumes.length < 110) {
        atmosFx.cryoSpawnAccum += dt * (cryoMode === 'RIP' ? 38 : 34) * jetPressure;
        while (atmosFx.cryoSpawnAccum >= 1.0 && atmosFx.cryoPlumes.length < 110) {
          atmosFx.cryoSpawnAccum -= 1.0;
          const j = cryoJets[Math.floor(Math.random() * cryoJets.length)];
          const ang = j.angle + (Math.random() - 0.5) * 0.20;
          const speed = (540 + Math.random() * 280) * stageScale * Math.min(1.3, 0.7 + jetPressure * 0.5);
          atmosFx.cryoPlumes.push({
            x: j.x,
            y: j.y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            r0: (11 + Math.random() * 8) * stageScale,
            rMax: (78 + Math.random() * 68) * stageScale,
            age: 0,
            life: 5.2 + Math.random() * 1.4, // Long 5.2–6.6s lingering cold mist cloud!
            front: j.front
          });
        }
      }
      const cryoDecay = cryoMode === 'OFF' ? 3.8 : 1.0;
      for (let i = atmosFx.cryoPlumes.length - 1; i >= 0; i--) {
        const c = atmosFx.cryoPlumes[i];
        c.age += dt * cryoDecay;
        if (c.age >= c.life) {
          atmosFx.cryoPlumes.splice(i, 1);
          continue;
        }
        // High-pressure jet slows rapidly by ~0.7s into a drifting, slowly settling lingering vapor cloud
        const drag = Math.exp(-dt * 2.55);
        c.vx *= drag;
        c.vy = c.vy * drag + 16 * stageScale * dt;
        c.x += c.vx * dt;
        c.y = Math.min(dancerFloorY + 18 * stageScale, c.y + c.vy * dt);
      }
    }

    const activeCloudStrength = Math.min(1.35, (atmosFx.cryoPlumes.length / 45) * 0.85 + jetPressure * 0.45);
    atmosFx.cryoLevel = lerp(atmosFx.cryoLevel, cryoMode === 'OFF' ? 0 : activeCloudStrength, Math.min(1, dt * 6));
    return { barIn16, kickPunch, chaos, cryoJets };
  }

  function drawClubSmokeLayer(scene, clockSnap, dancerFloorY, stageScale, pass, frameAtmos, fxState) {
    const smokeMode = fxState && fxState.smokeMode ? fxState.smokeMode : 'OFF';
    if (smokeMode === 'OFF' && atmosFx.smokeLevel <= 0 && atmosFx.smokePuffs.length === 0) return;

    const isFront = pass === 'front';
    const isLightScene = scene && scene.palette && scene.palette.dancerStyle === 'ink';
    const lvl = atmosFx.smokeLevel;
    const { kickPunch, chaos } = frameAtmos;

    // 1. Ambient Rising Room Smoke Soup & Rolling Floor Bank (continuous smooth fade all the way to 0)
    if (!isFront && lvl > 0.002) {
      noStroke();
      const tintL = sampleAtmosTint(0.20, clockSnap, chaos, fxState, isLightScene);
      const tintC = sampleAtmosTint(0.50, clockSnap, chaos, fxState, isLightScene);
      const tintR = sampleAtmosTint(0.80, clockSnap, chaos, fxState, isLightScene);
      const baseAlpha = Math.min(92, (isLightScene ? 46 : 62) * Math.min(1.35, lvl));
      // Broad floor fog bank hugging the stage floor
      for (const [xf, tint] of [[0.22, tintL], [0.50, tintC], [0.78, tintR]]) {
        const col = tint.col;
        fill(col[0], col[1], col[2], baseAlpha * (0.62 + kickPunch * 0.18));
        ellipse(width * xf, dancerFloorY - 14 * stageScale, width * 0.56, (105 + lvl * 95) * stageScale);
      }
      // Mid-room rising theatrical haze
      const fillH = (160 + Math.max(0, lvl - 0.5) * 260) * stageScale;
      fill(tintC.col[0], tintC.col[1], tintC.col[2], Math.min(72, lvl * 38));
      rectMode(CORNER);
      rect(0, Math.max(0, dancerFloorY - fillH), width, fillH + 40 * stageScale);
    }

    // 2. Billowing multi-lobe smoke puffs diffusing wider & sheerer as AC stirs the room
    noStroke();
    const smokeOpacityScale = constrain(lvl * 1.05, 0, 1.35);
    for (const p of atmosFx.smokePuffs) {
      if (p.front !== isFront) continue;
      const t = p.age / p.life;
      const fadeIn = constrain(t / 0.10, 0, 1);
      const fadeOut = 1.0 - Math.pow(constrain((t - 0.35) / 0.65, 0, 1), 1.35);
      const r = lerp(p.r0, p.rMax, Math.pow(t, 0.65)) + (p.diffuseR || 0);
      const diffusionThin = 1.0 / (1.0 + (p.diffuseR || 0) / Math.max(1, 130 * stageScale));
      const tint = sampleAtmosTint(p.x / Math.max(1, width), clockSnap, chaos, fxState, isLightScene);
      const mistCol = tint.hasLight
        ? [lerp(220, tint.col[0], 0.55), lerp(228, tint.col[1], 0.55), lerp(238, tint.col[2], 0.55)]
        : [228, 234, 242];
      const maxA = isFront ? (isLightScene ? 42 : 52) : (isLightScene ? 56 : 74);
      const alpha = maxA * fadeIn * fadeOut * smokeOpacityScale * diffusionThin;

      fill(mistCol[0], mistCol[1], mistCol[2], alpha * 0.52);
      circle(p.x, p.y, r * 2.0);
      fill(244, 248, 255, alpha * 0.34);
      circle(p.x - r * 0.22, p.y + r * 0.08, r * 1.15);
    }

    // 3. Extra comically dense lower floor mist curls when FILL / heavy smoke builds up (`front` pass)
    if (isFront && lvl > 0.65) {
      const thick = constrain((lvl - 0.65) / 0.70, 0, 1);
      noStroke();
      for (let k = 0; k < 5; k++) {
        const bx = width * (0.10 + k * 0.20) + Math.sin(clockSnap.totalBeats * 0.65 + k * 1.7) * 28 * stageScale;
        const by = dancerFloorY + (6 - thick * 18) * stageScale;
        const tint = sampleAtmosTint(bx / Math.max(1, width), clockSnap, chaos, fxState, isLightScene);
        fill(lerp(232, tint.col[0], tint.hasLight ? 0.42 : 0), lerp(238, tint.col[1], tint.hasLight ? 0.42 : 0), lerp(246, tint.col[2], tint.hasLight ? 0.42 : 0), 48 * thick);
        ellipse(bx, by, width * 0.32, (62 + thick * 58) * stageScale);
      }
    }

    // 4. Compact floor-wing smoke machine foggers (`back` pass while active)
    if (!isFront && (smokeMode !== 'OFF' || lvl > 0.04)) {
      for (const side of [-1, 1]) {
        const fx = side < 0 ? width * 0.045 : width * 0.955;
        const fy = dancerFloorY - 6 * stageScale;
        push();
        translate(fx, fy);
        fill(24, 28, 38, 230);
        stroke(0, 240, 255, 160);
        strokeWeight(1.4 * stageScale);
        rectMode(CENTER);
        rect(0, 0, 22 * stageScale, 12 * stageScale, 3 * stageScale);
        noStroke();
        fill(235, 246, 255, 95 + atmosFx.smokeVentPressure * 130);
        ellipse(-side * 12 * stageScale, -1 * stageScale, 16 * stageScale, 8 * stageScale);
        pop();
      }
    }
  }

  function drawClubCryoLayer(scene, clockSnap, dancerFloorY, stageScale, pass, frameAtmos, fxState) {
    const cryoMode = fxState && fxState.cryoMode ? fxState.cryoMode : 'OFF';
    if (cryoMode === 'OFF' && atmosFx.cryoPlumes.length === 0) return;

    const isFront = pass === 'front';
    const isLightScene = scene && scene.palette && scene.palette.dancerStyle === 'ink';
    const { kickPunch, chaos, cryoJets } = frameAtmos;
    const pressure = atmosFx.cryoValvePressure;

    // 1. Brief cold backscatter room glow when the high-pressure CO2 valve snaps open
    if (!isFront && atmosFx.cryoBlastFlash > 0.02) {
      noStroke();
      fill(215, 246, 255, atmosFx.cryoBlastFlash * (isLightScene ? 42 : 68));
      rectMode(CORNER);
      rect(0, 0, width, dancerFloorY);
    }

    // 2. Active supersonic pressurized CO2 nozzle streams + mounted cryo pods
    for (const j of cryoJets) {
      if (j.front !== isFront) continue;
      const tint = sampleAtmosTint(j.x / Math.max(1, width), clockSnap, chaos, fxState, isLightScene);
      const rimCol = tint.hasLight ? tint.col : [145, 232, 255];

      if (pressure > 0.08) {
        const jetLen = (195 + pressure * 145 + kickPunch * 28) * stageScale;
        const jx1 = j.x + Math.cos(j.angle) * jetLen;
        const jy1 = j.y + Math.sin(j.angle) * jetLen;
        const px = -Math.sin(j.angle);
        const py = Math.cos(j.angle);
        const spreadEnd = (26 + pressure * 16) * stageScale;

        noStroke();
        fill(rimCol[0], rimCol[1], rimCol[2], (isLightScene ? 54 : 74) * pressure);
        triangle(
          j.x + px * 4 * stageScale, j.y + py * 4 * stageScale,
          jx1 + px * spreadEnd * 1.45, jy1 + py * spreadEnd * 1.45,
          jx1 - px * spreadEnd * 1.45, jy1 - py * spreadEnd * 1.45
        );
        fill(242, 250, 255, 165 * pressure);
        triangle(
          j.x + px * 2.5 * stageScale, j.y + py * 2.5 * stageScale,
          jx1 + px * spreadEnd * 0.72, jy1 + py * spreadEnd * 0.72,
          jx1 - px * spreadEnd * 0.72, jy1 - py * spreadEnd * 0.72
        );
        stroke(255, 255, 255, 210 * pressure);
        strokeWeight(3.4 * stageScale);
        line(j.x, j.y, lerp(j.x, jx1, 0.65), lerp(j.y, jy1, 0.65));
      }

      // Sleek mounted cryo valve nozzle pod
      push();
      translate(j.x, j.y);
      rotate(j.angle + HALF_PI);
      fill(20, 24, 34, 235);
      stroke(rimCol[0], rimCol[1], rimCol[2], pressure > 0.08 ? 225 : 145);
      strokeWeight(1.4 * stageScale);
      rectMode(CENTER);
      rect(0, 4 * stageScale, 13 * stageScale, 15 * stageScale, 3 * stageScale);
      noStroke();
      fill(240, 252, 255, 120 + pressure * 135);
      circle(0, -3 * stageScale, (4 + pressure * 3.5) * stageScale);
      pop();
    }

    // 3. Long-lingering (5–6.5s) cold expanding ice-white CO2 clouds catching laser/light colors!
    noStroke();
    for (const c of atmosFx.cryoPlumes) {
      if (c.front !== isFront) continue;
      const t = c.age / c.life;
      const fadeIn = constrain(t / 0.06, 0, 1);
      const fadeOut = 1.0 - Math.pow(constrain((t - 0.34) / 0.66, 0, 1), 1.35);
      const r = lerp(c.r0, c.rMax, Math.pow(t, 0.52));
      const tint = sampleAtmosTint(c.x / Math.max(1, width), clockSnap, chaos, fxState, isLightScene);
      const rimCol = tint.hasLight
        ? [lerp(225, tint.col[0], 0.48), lerp(244, tint.col[1], 0.48), lerp(255, tint.col[2], 0.48)]
        : [196, 236, 252];
      const baseAlpha = (isLightScene ? 76 : 96) * fadeIn * fadeOut;

      fill(rimCol[0], rimCol[1], rimCol[2], baseAlpha * 0.46);
      circle(c.x, c.y, r * 2.05);
      fill(245, 252, 255, baseAlpha * 0.66);
      circle(c.x, c.y, r * 1.18);
    }
  }

  let lastAtmosFrameInfo = null;

  function drawSynthCircusHorizon(dancerFloorY, stageScale, sfx) {
    if (!sfx || !sfx.active) return;
    const colA = SPACE_COLORS[Math.floor(sfx.acidPitch * 3.99) % SPACE_COLORS.length];
    const colB = SPACE_COLORS[(Math.floor(sfx.acidPitch * 3.99) + 2) % SPACE_COLORS.length];
    const yFloor = dancerFloorY + 2 * stageScale;
    const energy = Math.min(1.4, sfx.acidStep * 0.6 + sfx.acidAccent * 0.8 + sfx.drumKick * 0.5 + sfx.clipVu * 0.8);
    if (energy <= 0.02) return;

    push();
    // Glowing synth-reactive horizon ribbon & corner strobe pips across every scene
    noFill();
    stroke(colA[0], colA[1], colA[2], Math.min(220, 45 + energy * 110));
    strokeWeight((1.6 + sfx.acidCut * 2.4 + sfx.acidAccent * 2.2) * stageScale);
    const waveAmp = (4 + sfx.acidAccent * 14 + sfx.drumKick * 8 + sfx.clipVu * 12) * stageScale;
    const t = millis() * 0.008;
    beginShape();
    for (let i = 0; i <= 24; i++) {
      const f = i / 24;
      const x = lerp(width * 0.06, width * 0.94, f);
      const bell = Math.sin(f * Math.PI);
      const dy = Math.sin(f * TWO_PI * (2 + Math.round(sfx.acidCut * 3)) + t) * waveAmp * bell;
      vertex(x, yFloor + dy);
    }
    endShape();

    if (sfx.acidAccent > 0.45 || sfx.drumClap > 0.45 || sfx.clipVu > 0.35) {
      noStroke();
      const pipA = Math.min(230, (sfx.acidAccent * 180 + sfx.drumClap * 140 + sfx.clipVu * 160));
      fill(colB[0], colB[1], colB[2], pipA * 0.45);
      circle(width * 0.08, yFloor - 18 * stageScale, (20 + sfx.acidAccent * 22) * stageScale);
      circle(width * 0.92, yFloor - 18 * stageScale, (20 + sfx.clipVu * 22 + sfx.drumClap * 18) * stageScale);
      fill(255, 255, 255, pipA * 0.8);
      circle(width * 0.08, yFloor - 18 * stageScale, 7 * stageScale);
      circle(width * 0.92, yFloor - 18 * stageScale, 7 * stageScale);
    }
    pop();
  }

  function renderClubSpaceAtmosphere(scene, clockSnap, dancerFloorY, stageScale, dancers, lightsMode, laserMode, chaosState, fxState) {
    lastAtmosFrameInfo = updateAtmosphereParticles(clockSnap, dancerFloorY, stageScale, chaosState, fxState);
    drawClubSpaceLights(scene, clockSnap, dancerFloorY, stageScale, dancers, lightsMode, chaosState, fxState);
    drawClubSmokeLayer(scene, clockSnap, dancerFloorY, stageScale, 'back', lastAtmosFrameInfo, fxState);
    drawClubCryoLayer(scene, clockSnap, dancerFloorY, stageScale, 'back', lastAtmosFrameInfo, fxState);
    drawClubSpaceLasers(scene, clockSnap, dancerFloorY, stageScale, laserMode, 'back', chaosState, fxState);
  }

  function renderClubSpaceForegroundLasers(scene, clockSnap, dancerFloorY, stageScale, laserMode, chaosState, fxState) {
    if (scene && scene.id === 'BEACH') {
      drawBeachForegroundGrill(clockSnap ? clockSnap.totalBeats : 0, stageScale);
    }
    drawClubSpaceLasers(scene, clockSnap, dancerFloorY, stageScale, laserMode, 'front', chaosState, fxState);
    if (fxState && fxState.synthFx) {
      drawSynthCircusHorizon(dancerFloorY, stageScale, fxState.synthFx);
    }
    if (lastAtmosFrameInfo) {
      drawClubCryoLayer(scene, clockSnap, dancerFloorY, stageScale, 'front', lastAtmosFrameInfo, fxState);
      drawClubSmokeLayer(scene, clockSnap, dancerFloorY, stageScale, 'front', lastAtmosFrameInfo, fxState);
    }
  }

  global.StageRenderer = {
    createStageAssets,
    renderStage,
    renderClubSpaceAtmosphere,
    renderClubSpaceForegroundLasers
  };
})(window);
