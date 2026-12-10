/* Derin Maden — OyunKöşe için özgün 2D maden / kazı oyunu.
 * Harici görsel yok; maden, cevherler, madenci ve efektler canvas ile çizilir.
 */
(() => {
  "use strict";

  const OK = window.OK;
  const W = 360;
  const H = 225;
  const TILE = 20;
  const COLS = 18;
  const ROWS = 76;
  const PLAY_TOP = 34;
  const CORE_ROW = 72;
  const CORE_COL = 9;
  const START_COL = 9;
  const VIEW_H = H - PLAY_TOP;

  const C = {
    ink: "#f4e6cf",
    dim: "#b7a488",
    amber: "#e8a33d",
    amberHi: "#ffd27a",
    amberDark: "#8a5a1e",
    teal: "#3dd6c3",
    tealHi: "#8ff5e8",
    red: "#d94b3a",
    danger: "#f45b8a",
    green: "#6ee7b7",
    purple: "#c9c0ff",
    dark: "#070504",
  };

  const TYPES = {
    empty: { hard: 0, solid: false },
    dirt: {
      hard: 0.9,
      base: "#4a3322",
      hi: "#6b4a2e",
      dark: "#2a1b10",
      name: "toprak",
    },
    stone: {
      hard: 2.1,
      base: "#44423e",
      hi: "#625e56",
      dark: "#252320",
      name: "taş",
    },
    coal: {
      hard: 1.25,
      base: "#3b312b",
      hi: "#5d5046",
      dark: "#241d18",
      crystal: "#9a8f80",
      value: 12,
      ore: true,
      name: "kömür",
    },
    copper: {
      hard: 1.55,
      base: "#3b2a21",
      hi: "#5b3c2a",
      dark: "#241812",
      crystal: "#d9822b",
      value: 28,
      ore: true,
      name: "bakır",
    },
    silver: {
      hard: 1.85,
      base: "#37393b",
      hi: "#53585a",
      dark: "#202224",
      crystal: "#d5e2e0",
      value: 55,
      ore: true,
      name: "gümüş",
    },
    gold: {
      hard: 2.25,
      base: "#3a301f",
      hi: "#5c4828",
      dark: "#221a10",
      crystal: "#ffd27a",
      value: 110,
      ore: true,
      name: "altın",
    },
    gem: {
      hard: 2.65,
      base: "#2b2639",
      hi: "#453a5a",
      dark: "#18141f",
      crystal: "#c9c0ff",
      value: 240,
      ore: true,
      name: "elmas",
    },
    fossil: {
      hard: 2.15,
      base: "#3c352a",
      hi: "#5d523f",
      dark: "#221d17",
      crystal: "#f4e6cf",
      value: 420,
      ore: true,
      name: "fosil",
    },
    oil: {
      hard: 0.7,
      base: "#3b2b1d",
      hi: "#5d4228",
      dark: "#241810",
      fuel: 28,
      name: "yağ",
    },
    chest: {
      hard: 1.1,
      base: "#4a3420",
      hi: "#75552d",
      dark: "#2b1d10",
      boon: true,
      name: "sandık",
    },
    lava: {
      hard: 1.1,
      base: "#5d1d16",
      hi: "#c54a2d",
      dark: "#2b0c09",
      hazard: "lava",
      name: "lav",
    },
    gas: {
      hard: 0.8,
      base: "#263d2b",
      hi: "#4d7452",
      dark: "#121d15",
      hazard: "gas",
      name: "gaz",
    },
    obsidian: {
      hard: 3.25,
      base: "#191624",
      hi: "#322b48",
      dark: "#0d0b12",
      name: "obsidyen",
    },
    core: {
      hard: 2.4,
      base: "#123b39",
      hi: "#1f6d64",
      dark: "#071b1a",
      crystal: "#8ff5e8",
      core: true,
      name: "ana damar",
    },
    bedrock: {
      hard: Infinity,
      base: "#121016",
      hi: "#23202a",
      dark: "#08070a",
      name: "ana kaya",
    },
  };

  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const BOONS = [
    {
      title: "MATKAP BİLEYLENDİ",
      apply() {
        drillSpeed = Math.min(1.8, drillSpeed * 1.18);
      },
    },
    {
      title: "FENER DEPOSU BÜYÜDÜ",
      apply() {
        fuelMax += 22;
        fuel = Math.min(fuelMax, fuel + 42);
      },
    },
    {
      title: "DAMAR USTASI",
      apply() {
        oreBonus += 0.16;
      },
    },
  ];

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const menuDepthEl = document.getElementById("menuDepth");
  const overKicker = document.getElementById("overKicker");
  const overTitle = document.getElementById("overTitle");
  const finalDepthEl = document.getElementById("finalDepth");

  const fx = new OK.Fx();
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#0b0805");
  bgGrad.addColorStop(0.55, "#100b07");
  bgGrad.addColorStop(1, "#060403");

  let world = [];
  let col = START_COL;
  let row = 0;
  let cameraY = 0;
  let score = 0;
  let best = 0;
  let bestDepth = 0;
  let fuel = 100;
  let fuelMax = 100;
  let drillSpeed = 1;
  let oreBonus = 0;
  let combo = 0;
  let comboCap = 5;
  let chainType = null;
  let chainTimer = 0;
  let maxDepth = 0;
  let running = false;
  let finished = false;
  let won = false;
  let action = null;
  let cooldown = 0;
  let facing = 1;
  let padDir = null;
  let heldDirs = [];
  let clock = 0;
  let bannerText = "";
  let bannerTimer = 0;
  let introTimer = 0;
  let boonIndex = 0;
  let lastChip = 0;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function randomInt(max) {
    return Math.floor(Math.random() * max);
  }

  function inBounds(c, r) {
    return c >= 0 && c < COLS && r >= 0 && r < ROWS;
  }

  function tileAt(c, r) {
    return inBounds(c, r) ? world[r][c] : null;
  }

  function tileMeta(c, r) {
    const tile = tileAt(c, r);
    return tile ? TYPES[tile.type] || TYPES.dirt : TYPES.bedrock;
  }

  function depthMultiplier(r = maxDepth) {
    return 1 + Math.floor(Math.max(0, r) / 12) * 0.2;
  }

  function depthMeters(r = maxDepth) {
    return Math.max(0, r) * 2;
  }

  function readBestDepth() {
    const value = Number(OK.storageGet("oyunkose:derin-maden:depth", "0"));
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  function refreshDepthLabel() {
    if (menuDepthEl) menuDepthEl.textContent = String(bestDepth);
  }

  function setOverText(kicker, title) {
    if (overKicker) overKicker.textContent = kicker;
    if (overTitle) overTitle.textContent = title;
  }

  function oreForRow(r) {
    const roll = Math.random();
    if (r < 10) return roll < 0.72 ? "coal" : "copper";
    if (r < 24) {
      if (roll < 0.42) return "copper";
      if (roll < 0.76) return "silver";
      return "coal";
    }
    if (r < 40) {
      if (roll < 0.36) return "silver";
      if (roll < 0.76) return "gold";
      return "copper";
    }
    if (r < 56) {
      if (roll < 0.42) return "gold";
      if (roll < 0.74) return "gem";
      return "silver";
    }
    if (roll < 0.52) return "gem";
    if (roll < 0.78) return "gold";
    return "fossil";
  }

  function placeTile(c, r, type) {
    if (!inBounds(c, r) || r <= 0 || r >= ROWS - 3) return;
    world[r][c] = { type };
  }

  function addVein(type, startR, startC, length) {
    let c = startC;
    let r = startR;
    for (let i = 0; i < length; i += 1) {
      placeTile(c, r, type);
      r += randomInt(3) - 1;
      c += randomInt(3) - 1;
      r = clamp(r, 2, ROWS - 4);
      c = clamp(c, 0, COLS - 1);
    }
  }

  function generateWorld() {
    const next = [];
    for (let r = 0; r < ROWS; r += 1) {
      const line = [];
      for (let c = 0; c < COLS; c += 1) {
        let type = "dirt";
        if (r === 0) {
          type = "empty";
        } else if (r >= ROWS - 3) {
          type = "bedrock";
        } else {
          const stoneChance = r < 8 ? 0 : r < 22 ? 0.22 : r < 40 ? 0.42 : 0.58;
          type = Math.random() < stoneChance ? "stone" : "dirt";
          if (r > 44 && Math.random() < 0.1) type = "obsidian";
        }
        line.push({ type });
      }
      next.push(line);
    }
    world = next;

    for (let i = 0; i < 28; i += 1) {
      const startR = 2 + randomInt(ROWS - 8);
      const startC = randomInt(COLS);
      addVein(oreForRow(startR), startR, startC, 3 + randomInt(5));
    }

    for (let i = 0; i < 14; i += 1) {
      const startR = 12 + randomInt(ROWS - 20);
      const startC = randomInt(COLS);
      addVein(i % 2 === 0 ? "lava" : "gas", startR, startC, 2 + randomInt(3));
    }

    const oilRows = [7, 13, 20, 28, 36, 44, 52, 60, 68];
    for (const r of oilRows) {
      placeTile(randomInt(COLS), r, "oil");
    }

    const chestRows = [18, 36, 54];
    for (const r of chestRows) {
      placeTile(randomInt(COLS), r, "chest");
    }

    placeTile(CORE_COL, CORE_ROW, "core");
    placeTile(CORE_COL - 1, CORE_ROW, "gem");
    placeTile(CORE_COL + 1, CORE_ROW, "gem");
    placeTile(CORE_COL, CORE_ROW - 1, "obsidian");

    return next;
  }

  function resetRun() {
    world = generateWorld();
    col = START_COL;
    row = 0;
    cameraY = 0;
    score = 0;
    fuelMax = 100;
    fuel = fuelMax;
    drillSpeed = 1;
    oreBonus = 0;
    combo = 0;
    comboCap = 5;
    chainType = null;
    chainTimer = 0;
    maxDepth = 0;
    running = false;
    finished = false;
    won = false;
    action = null;
    cooldown = 0;
    facing = 1;
    padDir = null;
    heldDirs = [];
    bannerText = "";
    bannerTimer = 0;
    introTimer = 0;
    boonIndex = 0;
    lastChip = 0;
    best = OK.getBest();
    bestDepth = readBestDepth();
    refreshDepthLabel();
    fx.clear();
  }

  function startGame() {
    resetRun();
    running = true;
    introTimer = 6;
  }

  function setBanner(value, duration = 1.5) {
    bannerText = value;
    bannerTimer = duration;
  }

  function rankFor(depth, victory) {
    if (victory) return "MADEN EFSANESİ";
    if (depth >= 120) return "DERİN DAMAR";
    if (depth >= 80) return "USTA MADENCI";
    if (depth >= 40) return "ÇIRAK MADENCI";
    return "YENİ MADENCİ";
  }

  function finish(victory) {
    if (finished) return;
    finished = true;
    running = false;
    action = null;
    introTimer = 0;
    won = victory;

    const meters = depthMeters();
    if (meters > bestDepth) {
      bestDepth = meters;
      OK.storageSet("oyunkose:derin-maden:depth", bestDepth);
      refreshDepthLabel();
    }

    const depthBonus = Math.floor(maxDepth * 9);
    const leftoverBonus = Math.floor(Math.max(0, fuel) * 2);
    score = Math.floor(score + depthBonus + leftoverBonus + (victory ? 1000 : 0));

    if (finalDepthEl) finalDepthEl.textContent = `${meters}m`;
    setOverText(
      victory ? "ANA DAMAR BULUNDU" : "MADEN KAPANDI",
      victory ? "MADENİN KALBİ" : "FENER SÖNDÜ",
    );

    if (victory) {
      fx.addBurst(W / 2, PLAY_TOP + 90, [C.teal, C.tealHi, C.amberHi, "#fff0d0"], 42, 130);
      fx.addFlash(0.28, C.tealHi);
      fx.addShake(4);
      OK.audio.tone(660, 0.07, "square", 0.035, 880);
      OK.audio.tone(880, 0.07, "square", 0.035, 1100);
      OK.audio.tone(1320, 0.14, "square", 0.03, 1700);
    } else {
      fx.addFlash(0.4, "#3a1a14");
      fx.addShake(7);
      OK.audio.noise(0.5, 0.12, 760);
      OK.audio.tone(150, 0.42, "sawtooth", 0.05, 45);
    }

    OK.showOver(score, rankFor(meters, victory));
    best = OK.getBest();
  }

  function addScore(gain, c, r, color) {
    score += Math.max(0, Math.round(gain));
    const x = c * TILE + TILE / 2;
    const y = PLAY_TOP + r * TILE - cameraY + TILE / 2;
    fx.addFloater(x, y, `+${Math.round(gain)}`, color || C.amberHi, 7);
  }

  function collectOre(c, r, type, meta) {
    const sameChain = chainType === type && chainTimer > 0;
    combo = sameChain ? Math.min(combo + 1, comboCap) : 1;
    chainType = type;
    chainTimer = 3.4;

    const chainMultiplier = 1 + (combo - 1) * 0.35;
    const gain = Math.round(
      meta.value * depthMultiplier(r) * (1 + oreBonus) * chainMultiplier,
    );
    addScore(gain, c, r, meta.crystal || C.amberHi);

    const palette = [meta.crystal || C.amber, meta.hi, C.amberHi];
    fx.addBurst(c * TILE + TILE / 2, PLAY_TOP + r * TILE - cameraY + TILE / 2, palette, 12, 54);
    fx.addShake(combo > 1 ? 1.8 : 1.1);
    OK.audio.tone(420 + Math.min(3, combo) * 90, 0.05, "square", 0.025, 700);

    if (combo >= 3) {
      setBanner(`DAMAR x${combo}`, 0.85);
    }
  }

  function applyBoon(c, r) {
    const boon = BOONS[boonIndex % BOONS.length];
    boonIndex += 1;
    boon.apply();
    addScore(150, c, r, C.amberHi);
    setBanner(boon.title, 2.4);
    fx.addFlash(0.15, C.amberHi);
    fx.addBurst(c * TILE + TILE / 2, PLAY_TOP + r * TILE - cameraY + TILE / 2, [C.amber, C.amberHi, C.tealHi], 24, 84);
    OK.audio.tone(520, 0.06, "square", 0.03, 780);
    OK.audio.tone(780, 0.09, "square", 0.03, 1040);
  }

  function breakTile(c, r) {
    const tile = tileAt(c, r);
    if (!tile) return;
    const meta = TYPES[tile.type];
    if (!meta || meta.solid === false) return;

    const sx = c * TILE + TILE / 2;
    const sy = PLAY_TOP + r * TILE - cameraY + TILE / 2;
    world[r][c] = { type: "empty" };
    maxDepth = Math.max(maxDepth, r);

    const digCost = 0.55 + (Number.isFinite(meta.hard) ? meta.hard : 1) * 0.52;
    fuel = Math.max(0, fuel - digCost);

    if (meta.core) {
      addScore(1200, c, r, C.tealHi);
      fx.addBurst(sx, sy, [C.teal, C.tealHi, C.amberHi, "#fff0d0"], 40, 130);
      fx.addFlash(0.32, C.tealHi);
      fx.addShake(6);
      OK.audio.tone(440, 0.08, "square", 0.035, 660);
      OK.audio.tone(880, 0.16, "square", 0.035, 1320);
      finish(true);
      return;
    }

    if (meta.hazard === "lava") {
      fuel = Math.max(0, fuel - 22);
      combo = 0;
      chainType = null;
      chainTimer = 0;
      setBanner("LAV! FENER -22", 1.5);
      fx.addBurst(sx, sy, [C.red, "#ffb347", C.danger], 24, 92);
      fx.addFlash(0.34, C.red);
      fx.addShake(8);
      OK.audio.noise(0.35, 0.12, 750);
      OK.audio.tone(140, 0.28, "sawtooth", 0.05, 42);
    } else if (meta.hazard === "gas") {
      fuel = Math.max(0, fuel - 10);
      combo = 0;
      chainType = null;
      chainTimer = 0;
      setBanner("GAZ! FENER -10", 1.4);
      fx.addBurst(sx, sy, [C.green, "#a7f3d0", C.teal], 22, 72);
      fx.addFlash(0.2, C.green);
      fx.addShake(3);
      OK.audio.noise(0.22, 0.08, 1100);
      OK.audio.tone(280, 0.16, "triangle", 0.035, 180);
    } else if (meta.fuel) {
      fuel = Math.min(fuelMax, fuel + meta.fuel);
      addScore(25, c, r, C.amberHi);
      setBanner(`YAĞ +${meta.fuel}`, 1.1);
      fx.addBurst(sx, sy, [C.amber, C.amberHi, "#fff0d0"], 16, 58);
      OK.audio.tone(600, 0.06, "square", 0.025, 800);
    } else if (meta.boon) {
      applyBoon(c, r);
    } else if (meta.ore) {
      collectOre(c, r, tile.type, meta);
    } else {
      fx.addBurst(sx, sy, [meta.hi, meta.base, meta.dark], 7, 36);
      OK.audio.tone(190, 0.035, "square", 0.02, 150);
    }

    if (fuel <= 0) {
      finish(false);
    }
  }

  function digDuration(meta) {
    const hard = Number.isFinite(meta.hard) ? meta.hard : 2;
    return clamp((0.16 + hard * 0.12) / drillSpeed, 0.12, 0.7);
  }

  function startStep(direction) {
    if (!running || finished || !direction) return false;
    if (action || cooldown > 0) return false;

    const tc = col + direction.x;
    const tr = row + direction.y;
    if (!inBounds(tc, tr)) return false;

    if (direction.x !== 0) facing = direction.x;
    const tile = tileAt(tc, tr);
    const meta = TYPES[tile.type] || TYPES.bedrock;

    if (tile.type === "empty") {
      action = { kind: "move", tc, tr, t: 0, dur: 0.075, facing };
      OK.audio.tone(150, 0.025, "square", 0.012, 125);
      return true;
    }

    if (tile.type === "bedrock") {
      fx.addShake(1.2);
      OK.audio.tone(95, 0.08, "square", 0.025, 70);
      return false;
    }

    action = {
      kind: "dig",
      tc,
      tr,
      t: 0,
      dur: digDuration(meta),
      facing,
      type: tile.type,
    };
    lastChip = 0;
    OK.audio.tone(220, 0.028, "square", 0.018, 175);
    return true;
  }

  function activeDirection() {
    if (padDir) return DIRECTIONS[padDir] || null;
    if (heldDirs.length > 0) return heldDirs[heldDirs.length - 1];
    return null;
  }

  function tryStep(dx, dy) {
    return startStep({ x: dx, y: dy });
  }

  function update(dt) {
    clock += dt;
    fx.update(dt);

    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);

    if (chainTimer > 0 && running && !finished) {
      chainTimer = Math.max(0, chainTimer - dt);
      if (chainTimer <= 0) {
        combo = 0;
        chainType = null;
      }
    }

    if (!running || finished) return;

    if (introTimer > 0) {
      introTimer = Math.max(0, introTimer - dt);
      if (maxDepth >= 2) introTimer = Math.min(introTimer, 0.6);
    }

    fuel = Math.max(0, fuel - (0.26 + maxDepth * 0.003) * dt);
    if (fuel <= 0) {
      finish(false);
      return;
    }

    if (action) {
      action.t += dt;
      if (action.kind === "dig") {
        const meta = TYPES[action.type] || TYPES.dirt;
        if (clock - lastChip > 0.07) {
          lastChip = clock;
          fx.addBurst(
            action.tc * TILE + TILE / 2,
            PLAY_TOP + action.tr * TILE - cameraY + TILE / 2,
            [meta.hi, meta.base],
            1,
            18,
          );
        }
      }
      if (action.t >= action.dur) {
        const finishedAction = action;
        action = null;
        col = finishedAction.tc;
        row = finishedAction.tr;
        maxDepth = Math.max(maxDepth, row);
        cooldown = finishedAction.kind === "dig" ? 0.075 : 0.035;
        if (finishedAction.kind === "dig") {
          breakTile(finishedAction.tc, finishedAction.tr);
        }
      }
    } else if (cooldown > 0) {
      cooldown = Math.max(0, cooldown - dt);
    } else if (!finished) {
      const direction = activeDirection();
      if (direction) startStep(direction);
    }

    const focusY = row * TILE + TILE / 2;
    const target = clamp(focusY - VIEW_H * 0.58, 0, ROWS * TILE - VIEW_H);
    cameraY = OK.lerp(cameraY, target, 1 - Math.pow(0.0012, dt));
  }

  function visibleStartRow() {
    return Math.max(0, Math.floor(cameraY / TILE) - 1);
  }

  function visibleEndRow() {
    return Math.min(ROWS - 1, Math.ceil((cameraY + VIEW_H) / TILE) + 1);
  }

  function screenY(worldY) {
    return PLAY_TOP + worldY - cameraY;
  }

  function drawBackdrop() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const depthTone = clamp(maxDepth / CORE_ROW, 0, 1);
    ctx.fillStyle = `rgba(96, 44, 16, ${0.05 + depthTone * 0.1})`;
    ctx.fillRect(0, PLAY_TOP, W, VIEW_H);

    ctx.globalAlpha = 0.18;
    for (let y = PLAY_TOP; y < H; y += 20) {
      const lineY = ((y - cameraY * 0.16) % 20) + PLAY_TOP;
      OK.px(ctx, 0, lineY, W, 1, "#3a2717");
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < 38; i += 1) {
      const x = (i * 79 + 13) % W;
      const drift = (clock * (4 + (i % 5)) + i * 31) % (VIEW_H + 30);
      const y = PLAY_TOP + drift - 15;
      const alpha = 0.05 + ((i * 3) % 8) / 130;
      ctx.globalAlpha = alpha;
      OK.px(ctx, x, y, i % 7 === 0 ? 2 : 1, 1, i % 9 === 0 ? C.amberHi : "#d8b88d");
    }
    ctx.globalAlpha = 1;
  }

  function drawSurfaceFrame() {
    const sy = screenY(0);
    if (sy < -48 || sy > H + 20) return;

    OK.px(ctx, 0, sy + TILE - 2, W, 2, "rgba(232,163,61,0.18)");
    OK.px(ctx, 0, sy + TILE, W, 1, "rgba(0,0,0,0.45)");

    const entranceX = START_COL * TILE;
    OK.px(ctx, entranceX - 12, sy - 9, 5, 29, "#2d2015");
    OK.px(ctx, entranceX + 27, sy - 9, 5, 29, "#2d2015");
    OK.px(ctx, entranceX - 15, sy - 11, 39, 4, "#5a4127");
    OK.px(ctx, entranceX - 15, sy - 11, 39, 1, "#8a6b42");
    OK.px(ctx, entranceX - 10, sy + 1, 3, 3, C.amber);
    OK.px(ctx, entranceX + 28, sy + 1, 3, 3, C.amber);
    OK.text(ctx, "MADEN", entranceX + 10, sy - 20, {
      size: 5,
      color: "rgba(232,163,61,0.6)",
      align: "center",
    });
  }

  function drawEmptyTile(x, y, r, c) {
    if (r % 4 === 0) {
      OK.px(ctx, x + 2, y + TILE - 4, TILE - 4, 2, "rgba(86,64,40,0.12)");
      OK.px(ctx, x + 3, y + TILE - 5, 2, 2, "rgba(232,163,61,0.08)");
    }
    if (r === 0 || r === CORE_ROW - 1) {
      OK.px(ctx, x + 9, y + 9, 2, 2, (r + c) % 3 === 0 ? C.amberHi : "rgba(255,210,122,0.16)");
    }
  }

  function drawOreSpots(x, y, meta, c, r) {
    const crystal = meta.crystal || C.amberHi;
    const seed = r * 31 + c * 17;
    if (meta.name === "elmas") {
      const cx = x + 10;
      const cy = y + 11;
      OK.px(ctx, cx - 2, cy - 4, 4, 2, crystal);
      OK.px(ctx, cx - 4, cy - 2, 8, 3, crystal);
      OK.px(ctx, cx - 2, cy + 1, 4, 2, crystal);
      OK.px(ctx, cx - 1, cy - 1, 2, 2, "#fff0d0");
    } else if (meta.name === "altın") {
      for (let i = 0; i < 5; i += 1) {
        const sx = x + 3 + ((seed + i * 7) % 13);
        const sy = y + 3 + ((seed * 3 + i * 5) % 13);
        OK.px(ctx, sx, sy, 2, 2, crystal);
        OK.px(ctx, sx, sy, 1, 1, "#fff4c6");
      }
    } else {
      for (let i = 0; i < 4; i += 1) {
        const sx = x + 3 + ((seed + i * 9) % 14);
        const sy = y + 3 + ((seed + i * 11) % 14);
        OK.px(ctx, sx, sy, 2, 2, crystal);
        OK.px(ctx, sx, sy, 1, 1, meta.hi);
      }
    }
    const glint = Math.sin(clock * 3.5 + c + r * 0.7);
    if (glint > 0.82) {
      OK.px(ctx, x + 15, y + 4, 1, 1, "#fff8dc");
    }
  }

  function drawOil(x, y) {
    OK.px(ctx, x + 6, y + 5, 8, 11, "#60251d");
    OK.px(ctx, x + 7, y + 4, 6, 2, "#8f3b2b");
    OK.px(ctx, x + 8, y + 2, 4, 2, "#3a1a16");
    OK.px(ctx, x + 8, y + 8, 4, 3, C.amber);
    OK.px(ctx, x + 9, y + 9, 2, 1, "#fff0d0");
    OK.px(ctx, x + 7, y + 6, 1, 1, "#d9822b");
  }

  function drawChest(x, y) {
    OK.px(ctx, x + 3, y + 6, 14, 10, "#5b3a1d");
    OK.px(ctx, x + 4, y + 4, 12, 4, "#8a5a1e");
    OK.px(ctx, x + 4, y + 4, 12, 1, C.amberHi);
    OK.px(ctx, x + 4, y + 7, 12, 1, "#2b1a0d");
    OK.px(ctx, x + 9, y + 8, 3, 4, C.amber);
    OK.px(ctx, x + 10, y + 9, 1, 1, "#fff0d0");
    OK.px(ctx, x + 5, y + 14, 2, 2, "#3a2412");
    OK.px(ctx, x + 13, y + 14, 2, 2, "#3a2412");
  }

  function drawCore(x, y) {
    const pulse = 0.55 + Math.sin(clock * 4) * 0.2;
    ctx.globalAlpha = 0.18 + pulse * 0.18;
    ctx.fillStyle = C.teal;
    ctx.beginPath();
    ctx.arc(x + 10, y + 10, 16 + pulse * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    OK.px(ctx, x + 6, y + 3, 8, 2, C.tealHi);
    OK.px(ctx, x + 4, y + 5, 12, 4, C.teal);
    OK.px(ctx, x + 6, y + 9, 8, 4, C.teal);
    OK.px(ctx, x + 8, y + 13, 4, 3, C.tealHi);
    OK.px(ctx, x + 8, y + 6, 4, 4, "#fff0d0");
    OK.px(ctx, x + 9, y + 7, 2, 2, C.amberHi);
  }

  function drawLava(x, y) {
    const pulse = 0.72 + Math.sin(clock * 5 + x) * 0.12;
    ctx.globalAlpha = pulse;
    OK.px(ctx, x + 1, y + 1, TILE - 2, TILE - 2, "#5d1d16");
    OK.px(ctx, x + 2, y + 3, TILE - 4, 4, "#a52e1d");
    OK.px(ctx, x + 4, y + 10, 7, 3, "#e85b2a");
    OK.px(ctx, x + 12, y + 14, 4, 2, "#ffb347");
    ctx.globalAlpha = 1;
    OK.px(ctx, x + 5, y + 4, 2, 2, "#ffd27a");
  }

  function drawGas(x, y) {
    OK.px(ctx, x + 1, y + 1, TILE - 2, TILE - 2, "#263d2b");
    const pulse = Math.sin(clock * 4 + x) * 0.5 + 0.5;
    ctx.globalAlpha = 0.4 + pulse * 0.3;
    OK.px(ctx, x + 4, y + 11, 5, 5, C.green);
    OK.px(ctx, x + 11, y + 6, 4, 4, "#a7f3d0");
    OK.px(ctx, x + 10, y + 13, 3, 3, C.teal);
    ctx.globalAlpha = 1;
  }

  function drawTile(c, r, x, y) {
    const tile = world[r][c];
    const meta = TYPES[tile.type];
    if (!meta || !meta.solid) {
      drawEmptyTile(x, y, r, c);
      return;
    }

    if (tile.type === "lava") {
      drawLava(x, y);
    } else if (tile.type === "gas") {
      drawGas(x, y);
    } else if (tile.type === "oil") {
      OK.px(ctx, x, y, TILE, TILE, meta.dark);
      OK.px(ctx, x + 1, y + 1, TILE - 2, TILE - 2, meta.base);
      OK.px(ctx, x + 2, y + 2, TILE - 4, 1, meta.hi);
      drawOil(x, y);
    } else if (tile.type === "chest") {
      OK.px(ctx, x, y, TILE, TILE, meta.dark);
      OK.px(ctx, x + 1, y + 1, TILE - 2, TILE - 2, meta.base);
      OK.px(ctx, x + 2, y + 2, TILE - 4, 1, meta.hi);
      drawChest(x, y);
    } else if (tile.type === "core") {
      OK.px(ctx, x, y, TILE, TILE, meta.dark);
      OK.px(ctx, x + 1, y + 1, TILE - 2, TILE - 2, meta.base);
      drawCore(x, y);
    } else {
      OK.px(ctx, x, y, TILE, TILE, meta.dark);
      OK.px(ctx, x + 1, y + 1, TILE - 2, TILE - 2, meta.base);
      OK.px(ctx, x + 2, y + 2, TILE - 4, 1, meta.hi);
      OK.px(ctx, x + 1, y + TILE - 2, TILE - 2, 1, "rgba(0,0,0,0.28)");

      const seed = r * 13 + c * 7;
      for (let i = 0; i < 5; i += 1) {
        const sx = x + 3 + ((seed + i * 11) % 13);
        const sy = y + 3 + ((seed + i * 7) % 12);
        OK.px(ctx, sx, sy, i % 3 === 0 ? 2 : 1, 1, i % 2 === 0 ? meta.dark : meta.hi);
      }

      if (meta.ore) {
        drawOreSpots(x, y, meta, c, r);
      }
    }

    if (action && action.kind === "dig" && action.tc === c && action.tr === r) {
      const progress = clamp(action.t / Math.max(0.01, action.dur), 0, 1);
      ctx.globalAlpha = 0.45 + progress * 0.3;
      OK.px(ctx, x + 10, y + 3, 1, 8, "#1a120c");
      OK.px(ctx, x + 8, y + 10, 5, 1, "#1a120c");
      if (progress > 0.35) {
        OK.px(ctx, x + 13, y + 8, 4, 1, "#1a120c");
        OK.px(ctx, x + 6, y + 13, 1, 4, "#1a120c");
      }
      if (progress > 0.7) {
        OK.px(ctx, x + 4, y + 5, 4, 1, "#1a120c");
        OK.px(ctx, x + 12, y + 11, 4, 1, "#1a120c");
      }
      ctx.globalAlpha = 1;
    }

    const pc = col + (action && action.kind === "dig" ? Math.sign(action.tc - col) * 0.35 : 0);
    const pr = row + (action && action.kind === "dig" ? Math.sign(action.tr - row) * 0.35 : 0);
    const distance = Math.hypot(c - pc, r - pr);
    const lightRadius = 5.7 + Math.sin(clock * 7) * 0.15;
    const darkness = clamp((distance - lightRadius) / 5.5, 0, 0.82);
    if (darkness > 0.01) {
      ctx.globalAlpha = darkness;
      ctx.fillStyle = "#050302";
      ctx.fillRect(x, y, TILE, TILE);
      ctx.globalAlpha = 1;
    }
  }

  function drawTiles() {
    const first = visibleStartRow();
    const last = visibleEndRow();
    for (let r = first; r <= last; r += 1) {
      const y = screenY(r * TILE);
      if (y > H || y + TILE < PLAY_TOP) continue;
      for (let c = 0; c < COLS; c += 1) {
        drawTile(c, r, c * TILE, y);
      }
    }
  }

  function playerVisual() {
    let px = col * TILE;
    let py = row * TILE;
    if (action) {
      const t = clamp(action.t / Math.max(0.01, action.dur), 0, 1);
      if (action.kind === "move") {
        const eased = OK.easeOut(t);
        px = (col + (action.tc - col) * eased) * TILE;
        py = (row + (action.tr - row) * eased) * TILE;
      } else {
        const lean = Math.sin(t * Math.PI) * 2.2;
        px += Math.sign(action.tc - col) * lean;
        py += Math.sign(action.tr - row) * lean;
      }
    }
    return { x: px, y: py };
  }

  function drawLampGlow() {
    const visual = playerVisual();
    const lx = visual.x + TILE / 2;
    const ly = screenY(visual.y) + TILE / 2;
    const glow = ctx.createRadialGradient(lx, ly, 3, lx, ly, 94);
    glow.addColorStop(0, "rgba(255,210,122,0.17)");
    glow.addColorStop(0.38, "rgba(232,163,61,0.07)");
    glow.addColorStop(1, "rgba(232,163,61,0)");
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = glow;
    ctx.fillRect(0, PLAY_TOP, W, VIEW_H);
    ctx.globalCompositeOperation = "source-over";
  }

  function drawPlayer() {
    const visual = playerVisual();
    const bob = running ? Math.sin(clock * 6) * 0.6 : 0;
    const sx = visual.x + TILE / 2;
    const sy = screenY(visual.y) + TILE / 2 + bob;

    ctx.save();
    ctx.translate(sx, sy);
    if (facing < 0) ctx.scale(-1, 1);

    OK.px(ctx, -6, 6, 12, 7, "#275c56");
    OK.px(ctx, -5, 7, 10, 5, "#357a70");
    OK.px(ctx, -5, 12, 4, 3, "#142a2a");
    OK.px(ctx, 1, 12, 4, 3, "#142a2a");
    OK.px(ctx, -4, 13, 3, 2, "#0b1114");
    OK.px(ctx, 1, 13, 3, 2, "#0b1114");

    OK.px(ctx, -4, 0, 8, 6, "#e6b98a");
    OK.px(ctx, -5, -2, 10, 3, C.amber);
    OK.px(ctx, -4, -2, 8, 1, C.amberHi);
    OK.px(ctx, 4, 1, 3, 3, C.amberHi);
    OK.px(ctx, 5, 2, 1, 1, "#fff8dc");
    OK.px(ctx, 0, 2, 1, 1, "#1a120a");
    OK.px(ctx, 2, 2, 1, 1, "#1a120a");

    const swing =
      action && action.kind === "dig"
        ? Math.sin(clamp(action.t / Math.max(0.01, action.dur), 0, 1) * Math.PI) * 5
        : 0;
    OK.px(ctx, 4, 5, 5, 2, "#d6a46e");
    OK.px(ctx, 7, 4 - swing * 0.3, 2, 6, "#5a3a20");
    OK.px(ctx, 8, 2 - swing * 0.3, 5, 2, "#b8c8c5");
    OK.px(ctx, 12, 2 - swing * 0.3, 2, 1, "#fff8dc");
    OK.px(ctx, 3, 6, 3, 1, "#f4e6cf");

    ctx.restore();
  }

  function drawHud() {
    OK.px(ctx, 0, 0, W, PLAY_TOP, "rgba(8,6,4,0.96)");
    OK.px(ctx, 0, PLAY_TOP - 1, W, 1, "rgba(232,163,61,0.28)");
    OK.px(ctx, 0, 0, W, 1, "rgba(255,210,122,0.08)");

    OK.text(ctx, "SKOR", 10, 5, { size: 5, color: C.dim });
    OK.text(ctx, OK.pad(score, 6), 10, 11, { size: 9, color: C.ink });

    OK.text(ctx, "DERİNLİK / HEDEF 144m", W / 2, 5, {
      size: 5,
      color: C.dim,
      align: "center",
    });
    OK.text(ctx, `${OK.pad(depthMeters(), 3)}m`, W / 2, 11, {
      size: 8,
      color: C.ink,
      align: "center",
    });
    OK.text(ctx, `x${depthMultiplier().toFixed(1)}`, W / 2 + 38, 12, {
      size: 5,
      color: C.amber,
    });

    OK.text(ctx, "REKOR", W - 86, 5, { size: 5, color: C.dim, align: "right" });
    OK.text(ctx, OK.pad(best, 6), W - 86, 11, {
      size: 9,
      color: C.amberHi,
      align: "right",
    });

    const ratio = clamp(fuel / fuelMax, 0, 1);
    const barX = 44;
    const barY = 23;
    const barW = 220;
    const barH = 4;
    OK.text(ctx, "FENER", 10, 21, { size: 5, color: C.dim });
    OK.px(ctx, barX, barY, barW, barH, "#1c130c");
    OK.px(
      ctx,
      barX,
      barY,
      Math.max(0, barW * ratio),
      barH,
      ratio < 0.25 ? C.red : ratio < 0.5 ? C.amber : C.teal,
    );
    for (let i = 1; i < 4; i += 1) {
      OK.px(ctx, barX + (barW * i) / 4, barY, 1, barH, "rgba(0,0,0,0.48)");
    }
    OK.text(ctx, String(Math.ceil(fuel)).padStart(3, "0"), barX + barW + 5, 21, {
      size: 5,
      color: ratio < 0.25 ? C.red : C.dim,
    });

    const goalRatio = clamp(maxDepth / CORE_ROW, 0, 1);
    OK.px(ctx, 10, PLAY_TOP - 4, W - 20, 2, "#1c130c");
    OK.px(ctx, 10, PLAY_TOP - 4, (W - 20) * goalRatio, 2, goalRatio >= 1 ? C.tealHi : C.amber);
    OK.px(ctx, W - 13, PLAY_TOP - 6, 3, 6, C.teal);

    if (combo > 1 && chainTimer > 0) {
      const badgeW = 64;
      OK.px(ctx, W / 2 - badgeW / 2, PLAY_TOP + 5, badgeW, 13, "rgba(8,6,4,0.82)");
      OK.px(ctx, W / 2 - badgeW / 2, PLAY_TOP + 5, badgeW, 1, "rgba(232,163,61,0.5)");
      OK.text(ctx, `DAMAR x${combo}`, W / 2, PLAY_TOP + 12, {
        size: 6,
        color: combo >= 4 ? C.amberHi : C.tealHi,
        align: "center",
      });
      OK.px(ctx, W / 2 - 28, PLAY_TOP + 16, 56, 2, "rgba(255,210,122,0.18)");
      OK.px(ctx, W / 2 - 28, PLAY_TOP + 16, 56 * clamp(chainTimer / 3.4, 0, 1), 2, C.amber);
    }
  }

  function drawIntro() {
    if (introTimer <= 0) return;
    const alpha = clamp(introTimer * 1.4, 0, 1);
    const boxW = 266;
    const boxH = 58;
    const boxX = (W - boxW) / 2;
    const boxY = PLAY_TOP + 67;

    ctx.globalAlpha = alpha;
    OK.px(ctx, boxX, boxY, boxW, boxH, "rgba(8,6,4,0.9)");
    OK.px(ctx, boxX, boxY, boxW, 1, "rgba(232,163,61,0.75)");
    OK.px(ctx, boxX, boxY + boxH - 1, boxW, 1, "rgba(232,163,61,0.32)");
    OK.px(ctx, boxX, boxY, 1, boxH, "rgba(232,163,61,0.55)");
    OK.px(ctx, boxX + boxW - 1, boxY, 1, boxH, "rgba(232,163,61,0.55)");

    OK.text(ctx, "AMAÇ", W / 2, boxY + 7, {
      size: 6,
      color: C.amber,
      align: "center",
    });
    OK.text(ctx, "144m'deki ANA DAMAR'ı kır", W / 2, boxY + 18, {
      size: 8,
      color: C.amberHi,
      align: "center",
    });
    OK.text(ctx, "AŞAĞI KAZ / CEVHER TOPLA", W / 2, boxY + 33, {
      size: 5,
      color: C.tealHi,
      align: "center",
    });
    OK.text(ctx, "FENERİ DOLDUR / DERİNE İN", W / 2, boxY + 44, {
      size: 5,
      color: C.dim,
      align: "center",
    });
    ctx.globalAlpha = 1;
  }

  function drawBanner() {
    if (bannerTimer <= 0) return;
    const alpha = clamp(bannerTimer * 2.4, 0, 1);
    ctx.globalAlpha = alpha;
    OK.text(ctx, bannerText, W / 2, PLAY_TOP + 58, {
      size: 10,
      color: C.amberHi,
      align: "center",
      baseline: "middle",
    });
    ctx.globalAlpha = 1;
  }

  function draw() {
    const shifted = fx.begin(ctx);
    drawBackdrop();
    drawSurfaceFrame();
    drawTiles();
    drawLampGlow();
    drawPlayer();
    drawHud();
    drawIntro();
    drawBanner();
    fx.draw(ctx);
    fx.end(ctx, shifted);
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    let direction = null;
    if (event.key === "ArrowUp" || key === "w") direction = DIRECTIONS.up;
    else if (event.key === "ArrowDown" || key === "s") direction = DIRECTIONS.down;
    else if (event.key === "ArrowLeft" || key === "a") direction = DIRECTIONS.left;
    else if (event.key === "ArrowRight" || key === "d") direction = DIRECTIONS.right;

    if (!direction) return;
    event.preventDefault();
    if (!heldDirs.includes(direction)) heldDirs.push(direction);
  }

  function onKeyUp(event) {
    const key = event.key.toLowerCase();
    let direction = null;
    if (event.key === "ArrowUp" || key === "w") direction = DIRECTIONS.up;
    else if (event.key === "ArrowDown" || key === "s") direction = DIRECTIONS.down;
    else if (event.key === "ArrowLeft" || key === "a") direction = DIRECTIONS.left;
    else if (event.key === "ArrowRight" || key === "d") direction = DIRECTIONS.right;

    if (!direction) return;
    event.preventDefault();
    heldDirs = heldDirs.filter((entry) => entry !== direction);
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => {
    heldDirs = [];
    padDir = null;
  });

  for (const button of document.querySelectorAll("#dpad button")) {
    const name = button.getAttribute("data-dir");
    const setPad = (event) => {
      event.preventDefault();
      OK.audio.unlock();
      padDir = name;
    };
    const clearPad = (event) => {
      event.preventDefault();
      if (padDir === name) padDir = null;
    };
    button.addEventListener("pointerdown", setPad);
    button.addEventListener("pointerup", clearPad);
    button.addEventListener("pointercancel", clearPad);
    button.addEventListener("pointerleave", clearPad);
  }
  window.addEventListener("pointerup", () => {
    padDir = null;
  });

  OK.bindSwipe(canvas, {
    onUp: () => tryStep(0, -1),
    onDown: () => tryStep(0, 1),
    onLeft: () => tryStep(-1, 0),
    onRight: () => tryStep(1, 0),
  });

  resetRun();

  OK.init({
    slug: "derin-maden",
    onStart: startGame,
    onRestart: startGame,
    onPause: () => {
      running = false;
      heldDirs = [];
      padDir = null;
    },
    onResume: () => {
      if (!finished) running = true;
    },
    onQuit: () => {
      resetRun();
    },
    getScore: () => score,
    debug: {
      get col() {
        return col;
      },
      get row() {
        return row;
      },
      get depth() {
        return depthMeters();
      },
      get maxDepth() {
        return maxDepth;
      },
      get fuel() {
        return Math.floor(fuel);
      },
      get fuelMax() {
        return fuelMax;
      },
      get score() {
        return score;
      },
      get combo() {
        return combo;
      },
      get chainType() {
        return chainType;
      },
      get chainTimer() {
        return Number(chainTimer.toFixed(2));
      },
      get action() {
        return action ? { ...action } : null;
      },
      get boons() {
        return boonIndex;
      },
      get won() {
        return won;
      },
      get finished() {
        return finished;
      },
      get tileAt() {
        return (c, r) => tileAt(c, r)?.type ?? null;
      },
      get worldSnapshot() {
        return () => world.map((line) => line.map((tile) => tile.type));
      },
      step: tryStep,
      mine(c, r) {
        if (inBounds(c, r) && world[r][c].type !== "bedrock") {
          breakTile(c, r);
        }
      },
      teleport(c, r) {
        if (!inBounds(c, r)) return;
        col = c;
        row = r;
        maxDepth = Math.max(maxDepth, r);
        action = null;
        cooldown = 0;
        cameraY = clamp(row * TILE + TILE / 2 - VIEW_H * 0.58, 0, ROWS * TILE - VIEW_H);
      },
      setFuel(value) {
        fuel = clamp(Number(value) || 0, 0, fuelMax);
      },
      reset: resetRun,
    },
  });

  best = OK.getBest();
  refreshDepthLabel();

  OK.loop((dt) => {
    update(dt);
    draw();
  });
})();
