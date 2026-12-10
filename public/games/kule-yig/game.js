/* Kule Yığ — OyunKöşe için özgün 2D denge / yığma oyunu.
 * Harici görsel yok; şehir silueti, bloklar ve parçacıklar canvas ile çizilir.
 */
(() => {
  "use strict";

  const OK = window.OK;
  const W = 360;
  const H = 225;
  const GROUND_Y = 209;
  const BLOCK_H = 14;
  const BASE_W = 86;
  const BASE_X = (W - BASE_W) / 2;
  const CAMERA_OFFSET = 76;

  const C = {
    ink: "#f4e6cf",
    dim: "#9b8c7a",
    amber: "#e8a33d",
    amberHi: "#ffd27a",
    teal: "#3dd6c3",
    tealHi: "#8ff5e8",
    danger: "#f45b8a",
    night: "#070b14",
  };

  const COLORS = [
    { base: "#e8a33d", hi: "#ffd27a", dark: "#8a5a1e" },
    { base: "#3dd6c3", hi: "#8ff5e8", dark: "#1e7a70" },
    { base: "#f45b8a", hi: "#ff9bb8", dark: "#8a2c4a" },
    { base: "#f2c14e", hi: "#ffe08a", dark: "#8a6a1e" },
    { base: "#6ee7b7", hi: "#a7f3d0", dark: "#2e7a5a" },
    { base: "#9b8cff", hi: "#c9c0ff", dark: "#4a3f8a" },
  ];

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const fx = new OK.Fx();
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, "#050812");
  skyGrad.addColorStop(0.55, "#0a1016");
  skyGrad.addColorStop(1, "#0c0b09");

  const buildings = [
    { x: 0, w: 46, h: 54, tone: "#0b1019" },
    { x: 34, w: 28, h: 38, tone: "#0c111a" },
    { x: 70, w: 54, h: 70, tone: "#0a0e16" },
    { x: 128, w: 36, h: 48, tone: "#0b1119" },
    { x: 170, w: 62, h: 84, tone: "#080d14" },
    { x: 238, w: 34, h: 58, tone: "#0b1019" },
    { x: 280, w: 56, h: 74, tone: "#090e16" },
    { x: 322, w: 38, h: 44, tone: "#0b1019" },
  ];

  let tower = [];
  let current = null;
  let towerHeight = BLOCK_H;
  let cameraY = 0;
  let score = 0;
  let best = 0;
  let combo = 0;
  let debris = [];
  let running = false;
  let over = false;
  let pendingOver = false;
  let overTimer = 0;
  let bannerText = "";
  let bannerTimer = 0;
  let clock = 0;

  function towerTop() {
    return tower[tower.length - 1];
  }

  function spawnCurrent(width) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    current = {
      x: dir > 0 ? 0 : W - width,
      y: towerHeight,
      w: width,
      dir,
      speed: 48 + tower.length * 1.7,
    };
  }

  function resetGame() {
    tower = [{ x: BASE_X, y: 0, w: BASE_W, color: 0, perfect: false }];
    towerHeight = BLOCK_H;
    cameraY = 0;
    score = 0;
    combo = 0;
    debris = [];
    bannerText = "";
    bannerTimer = 0;
    over = false;
    pendingOver = false;
    overTimer = 0;
    fx.clear();
    spawnCurrent(BASE_W);
    best = OK.getBest();
    running = false;
  }

  function startGame() {
    resetGame();
    running = true;
    bannerText = "KAT 1";
    bannerTimer = 1.0;
  }

  function rankFor(height) {
    if (height >= 20) return "GÖKDELEN USTASI";
    if (height >= 12) return "KULE MÜHENDİSİ";
    if (height >= 7) return "İNŞAATÇI";
    if (height >= 3) return "ÇIRAK";
    return "YENİ BAŞLAYAN";
  }

  function fail() {
    if (over) return;
    over = true;
    running = false;
    pendingOver = true;
    overTimer = 0.55;
    fx.addShake(8);
    fx.addFlash(0.4, "#d94b3a");
    OK.audio.noise(0.4, 0.14, 900);
    OK.audio.tone(170, 0.4, "sawtooth", 0.05, 45);
  }

  function addDebris(x, y, w, vx) {
    if (w <= 0.5) return;
    debris.push({
      x,
      y,
      w,
      h: BLOCK_H,
      vx,
      vy: -25,
    });
  }

  function drop() {
    if (!running || over || pendingOver || !current) return;
    const top = towerTop();
    const left = Math.max(current.x, top.x);
    const right = Math.min(current.x + current.w, top.x + top.w);
    const overlap = right - left;
    const dropScreenTop = GROUND_Y - (towerHeight - cameraY) - BLOCK_H;

    if (overlap <= 0.5) {
      addDebris(current.x, dropScreenTop, current.w, current.dir * 24);
      current = null;
      fail();
      return;
    }

    const perfect =
      Math.abs(current.x - top.x) < 2.2 && Math.abs(current.w - top.w) < 1.5;
    const newX = perfect ? top.x : left;
    const newW = perfect ? top.w : overlap;

    if (current.x < newX - 0.5) {
      addDebris(current.x, dropScreenTop, newX - current.x, -38);
    }
    if (current.x + current.w > newX + newW + 0.5) {
      addDebris(newX + newW, dropScreenTop, current.x + current.w - (newX + newW), 38);
    }

    const block = {
      x: newX,
      y: towerHeight,
      w: newW,
      color: tower.length % COLORS.length,
      perfect,
    };
    tower.push(block);
    towerHeight += BLOCK_H;
    combo = perfect ? combo + 1 : 0;
    const gain = 1 + (perfect ? 5 + combo * 3 : 0);
    score += gain;

    const contactX = newX + newW / 2;
    const contactY = GROUND_Y - (block.y - cameraY) - BLOCK_H;
    if (perfect) {
      fx.addBurst(contactX, contactY, [C.amberHi, C.tealHi, "#fff0d0"], 16, 66);
      fx.addFloater(contactX, contactY - 8, `MÜKEMMEL +${gain}`, C.amberHi, 8);
      fx.addShake(3.5);
      fx.addFlash(0.15, "#ffd27a");
      bannerText = `MÜKEMMEL x${combo}`;
      bannerTimer = 0.9;
      OK.audio.tone(660, 0.05, "square", 0.03, 880);
      OK.audio.tone(880, 0.06, "square", 0.03, 1100);
      OK.audio.tone(1320, 0.09, "square", 0.025, 1600);
    } else {
      fx.addBurst(contactX, contactY, [COLORS[block.color].base, COLORS[block.color].hi], 7, 38);
      fx.addShake(1.4);
      OK.audio.tone(190, 0.045, "square", 0.025, 140);
    }

    const nextWidth = newW;
    spawnCurrent(nextWidth);
  }

  function updateDebris(dt) {
    for (let i = debris.length - 1; i >= 0; i -= 1) {
      const piece = debris[i];
      piece.vy += 360 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      if (piece.y > H + 30) debris.splice(i, 1);
    }
  }

  function updateCamera(dt) {
    const target = Math.max(0, towerHeight - CAMERA_OFFSET);
    cameraY = OK.lerp(cameraY, target, 1 - Math.pow(0.0015, dt));
  }

  function update(dt) {
    clock += dt;
    fx.update(dt);
    updateDebris(dt);
    updateCamera(dt);

    if (pendingOver) {
      overTimer -= dt;
      if (overTimer <= 0) {
        pendingOver = false;
        OK.showOver(score, rankFor(tower.length - 1));
        best = OK.getBest();
      }
    }

    if (!running) return;

    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);

    if (current) {
      current.x += current.dir * current.speed * dt;
      if (current.x < 0) {
        current.x = 0;
        current.dir = 1;
      } else if (current.x + current.w > W) {
        current.x = W - current.w;
        current.dir = -1;
      }
    }
  }

  function drawBackground() {
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 46; i += 1) {
      const x = (i * 83 + 17) % W;
      const y = (i * 41 + 9) % 120;
      const alpha = 0.12 + ((i * 5) % 9) / 100;
      ctx.globalAlpha = alpha;
      OK.px(ctx, x, y, 1, 1, i % 7 === 0 ? C.amberHi : "#c9e8ff");
    }
    ctx.globalAlpha = 1;

    const moonX = 305;
    const moonY = 38;
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = C.amberHi;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#e8d9b8";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 12, 0, Math.PI * 2);
    ctx.fill();
    OK.px(ctx, moonX - 5, moonY - 4, 3, 2, "rgba(120,100,70,0.5)");
    OK.px(ctx, moonX + 3, moonY + 2, 4, 3, "rgba(120,100,70,0.35)");

    for (const building of buildings) {
      const top = GROUND_Y - building.h;
      OK.px(ctx, building.x, top, building.w, building.h, building.tone);
      OK.px(ctx, building.x, top, building.w, 1, "rgba(255,210,122,0.1)");
      for (let wy = top + 8; wy < GROUND_Y - 8; wy += 12) {
        for (let wx = building.x + 6; wx < building.x + building.w - 4; wx += 12) {
          if ((wx + wy + building.x) % 17 < 6) {
            OK.px(ctx, wx, wy, 2, 3, "rgba(255,210,122,0.18)");
          }
        }
      }
    }

    OK.px(ctx, 0, GROUND_Y, W, H - GROUND_Y, "#100d0a");
    OK.px(ctx, 0, GROUND_Y, W, 2, "#3a2a18");
    OK.px(ctx, 0, GROUND_Y + 4, W, 1, "rgba(232,163,61,0.24)");
    for (let x = 8; x < W; x += 28) {
      OK.px(ctx, x, GROUND_Y + 9, 12, 2, "rgba(255,210,122,0.12)");
    }
  }

  function drawBlock(x, top, width, color, perfect, glow) {
    const palette = COLORS[color % COLORS.length];
    if (glow) {
      ctx.globalAlpha = 0.16 + Math.sin(clock * 8) * 0.05;
      OK.roundRect(ctx, x - 3, top - 3, width + 6, BLOCK_H + 6, 3);
      ctx.fillStyle = palette.hi;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    OK.px(ctx, x, top, width, BLOCK_H, palette.dark);
    OK.px(ctx, x + 1, top + 1, width - 2, BLOCK_H - 2, palette.base);
    OK.px(ctx, x + 2, top + 2, width - 4, 2, palette.hi);
    OK.px(ctx, x + 2, top + BLOCK_H - 3, width - 4, 1, "rgba(0,0,0,0.28)");

    for (let i = 8; i < width - 6; i += 14) {
      OK.px(ctx, x + i, top + 7, 4, 2, "rgba(0,0,0,0.2)");
      OK.px(ctx, x + i + 1, top + 7, 2, 1, "rgba(255,255,255,0.14)");
    }

    if (perfect) {
      OK.px(ctx, x + 1, top + 1, width - 2, 1, "#fff6d8");
      OK.px(ctx, x + 2, top + 2, 3, 1, "rgba(255,255,255,0.8)");
    }
  }

  function drawTower() {
    for (let i = 0; i < tower.length; i += 1) {
      const block = tower[i];
      const top = GROUND_Y - (block.y - cameraY) - BLOCK_H;
      if (top > H + BLOCK_H || top + BLOCK_H < -4) continue;
      drawBlock(block.x, top, block.w, block.color, block.perfect, false);
    }
  }

  function drawCurrent() {
    if (!current) return;
    const top = GROUND_Y - (current.y - cameraY) - BLOCK_H;
    if (top > H + BLOCK_H || top + BLOCK_H < -4) return;
    drawBlock(current.x, top, current.w, tower.length % COLORS.length, false, true);

    const center = current.x + current.w / 2;
    ctx.globalAlpha = 0.22 + Math.sin(clock * 8) * 0.06;
    OK.px(ctx, center - 1, top - 30, 2, 26, C.amberHi);
    ctx.globalAlpha = 1;
    OK.px(ctx, center - 3, top - 33, 6, 3, C.amber);
  }

  function drawDebris() {
    for (const piece of debris) {
      const palette = COLORS[0];
      OK.px(ctx, piece.x, piece.y, piece.w, piece.h, palette.dark);
      OK.px(ctx, piece.x + 1, piece.y + 1, Math.max(1, piece.w - 2), piece.h - 2, palette.base);
      OK.px(ctx, piece.x + 2, piece.y + 2, Math.max(1, piece.w - 4), 1, palette.hi);
    }
  }

  function drawHud() {
    OK.text(ctx, "SKOR", 10, 8, { size: 6, color: C.dim });
    OK.text(ctx, OK.pad(score, 6), 10, 16, { size: 9, color: C.ink });

    OK.text(ctx, `KAT ${OK.pad(tower.length - 1, 2)}`, W / 2, 8, {
      size: 6,
      color: C.dim,
      align: "center",
    });
    OK.text(ctx, combo > 0 ? `KOMBO x${combo}` : "MÜKEMMEL BEKLE", W / 2, 16, {
      size: 7,
      color: combo > 0 ? C.tealHi : C.dim,
      align: "center",
    });

    OK.text(ctx, "REKOR", W - 86, 8, { size: 6, color: C.dim, align: "right" });
    OK.text(ctx, OK.pad(best, 6), W - 86, 16, { size: 9, color: C.amberHi, align: "right" });

    OK.px(ctx, 0, 25, W, 1, "rgba(232,163,61,0.14)");
  }

  function drawBanner() {
    if (bannerTimer <= 0) return;
    ctx.globalAlpha = Math.min(1, bannerTimer * 2.2);
    OK.text(ctx, bannerText, W / 2, 78, {
      size: 12,
      color: C.amberHi,
      align: "center",
      baseline: "middle",
    });
    ctx.globalAlpha = 1;
  }

  function draw() {
    const shifted = fx.begin(ctx);
    drawBackground();
    drawTower();
    drawCurrent();
    drawDebris();
    drawHud();
    drawBanner();
    fx.draw(ctx);
    fx.end(ctx, shifted);
  }

  window.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      drop();
    }
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    drop();
  });

  resetGame();

  OK.init({
    slug: "kule-yig",
    onStart: startGame,
    onRestart: startGame,
    onPause: () => {
      running = false;
    },
    onResume: () => {
      if (!over && !pendingOver) running = true;
    },
    onQuit: () => {
      running = false;
      resetGame();
    },
    getScore: () => score,
    debug: {
      get tower() {
        return tower.map((block) => ({ ...block }));
      },
      get current() {
        return current ? { ...current } : null;
      },
      get cameraY() {
        return Math.round(cameraY);
      },
      get combo() {
        return combo;
      },
      get height() {
        return tower.length - 1;
      },
      get debris() {
        return debris.length;
      },
      get pendingOver() {
        return pendingOver;
      },
      drop,
      dropAt(x) {
        if (!current) return;
        current.x = OK.clamp(x, 0, W - current.w);
        drop();
      },
      reset: resetGame,
    },
  });

  best = OK.getBest();
  OK.loop((dt) => {
    update(dt);
    draw();
  });
})();
