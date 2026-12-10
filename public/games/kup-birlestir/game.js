/* Küp Birleştir — OyunKöşe için özgün 2D birleştirme bulmacası.
 * Harici görsel yok; tüm küpler, tahta ve efektler canvas ile çizilir.
 */
(() => {
  "use strict";

  const OK = window.OK;
  const W = 360;
  const H = 225;
  const N = 4;
  const CELL = 40;
  const GAP = 6;
  const BOARD = N * CELL + (N - 1) * GAP;
  const BX = (W - BOARD) / 2;
  const BY = 30;
  const ANIM_TIME = 0.12;

  const C = {
    ink: "#f4e6cf",
    dim: "#b7a488",
    amber: "#e8a33d",
    amberHi: "#ffd27a",
    line: "#5a4a33",
    board: "#17110c",
    hole: "rgba(0,0,0,0.2)",
  };

  const TILE = {
    2: { bg: "#3a2f23", fg: "#f4e6cf", edge: "#5a4a33" },
    4: { bg: "#59452f", fg: "#fff0d0", edge: "#7a6040" },
    8: { bg: "#8a5a1e", fg: "#fff0d0", edge: "#b17a2b" },
    16: { bg: "#b36b24", fg: "#fff0d0", edge: "#d98a3a" },
    32: { bg: "#d9822b", fg: "#1a120a", edge: "#f2a44a" },
    64: { bg: "#e8a33d", fg: "#1a120a", edge: "#ffd27a" },
    128: { bg: "#f2c14e", fg: "#1a120a", edge: "#ffe08a" },
    256: { bg: "#ffe08a", fg: "#1a120a", edge: "#fff4c6" },
    512: { bg: "#6ee7b7", fg: "#06281f", edge: "#a7f3d0" },
    1024: { bg: "#3dd6c3", fg: "#06281f", edge: "#8ff5e8" },
    2048: { bg: "#f4e6cf", fg: "#1a120a", edge: "#ffffff" },
  };

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const fx = new OK.Fx();
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#0c0910");
  bgGrad.addColorStop(0.5, "#120d0b");
  bgGrad.addColorStop(1, "#080605");

  const glow = ctx.createRadialGradient(W / 2, 0, 10, W / 2, 0, 250);
  glow.addColorStop(0, "rgba(232,163,61,0.09)");
  glow.addColorStop(1, "rgba(232,163,61,0)");

  let grid = [];
  let score = 0;
  let moves = 0;
  let best = 0;
  let highest = 0;
  let running = false;
  let over = false;
  let animating = false;
  let pendingOver = false;
  let animT = 0;
  let animTiles = [];

  function emptyGrid() {
    return Array.from({ length: N }, () => Array(N).fill(0));
  }

  function tileStyle(value) {
    return TILE[value] || { bg: "#f45b8a", fg: "#1a120a", edge: "#ffd27a" };
  }

  function cellXY(r, c) {
    return [BX + c * (CELL + GAP), BY + r * (CELL + GAP)];
  }

  function fontFor(value) {
    const digits = String(value).length;
    if (digits <= 2) return 14;
    if (digits === 3) return 11;
    if (digits === 4) return 9;
    if (digits === 5) return 7;
    return 6;
  }

  function isGameOver() {
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        if (grid[r][c] === 0) return false;
        if (c + 1 < N && grid[r][c] === grid[r][c + 1]) return false;
        if (r + 1 < N && grid[r][c] === grid[r + 1][c]) return false;
      }
    }
    return true;
  }

  function addRandomTile(animate = true) {
    const empty = [];
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        if (grid[r][c] === 0) empty.push([r, c]);
      }
    }
    if (empty.length === 0) return null;
    const [r, c] = OK.pick(empty);
    const value = Math.random() < 0.9 ? 2 : 4;
    grid[r][c] = value;
    highest = Math.max(highest, value);
    if (animate) {
      animTiles.push({
        fromR: r,
        fromC: c,
        toR: r,
        toC: c,
        value,
        ghost: false,
        merged: false,
        spawn: true,
        t: 0,
      });
    }
    return { r, c, value };
  }

  function reset() {
    grid = emptyGrid();
    score = 0;
    moves = 0;
    highest = 0;
    over = false;
    animating = false;
    pendingOver = false;
    animT = 0;
    animTiles = [];
    best = OK.getBest();
    fx.clear();
    addRandomTile(false);
    addRandomTile(false);
  }

  function startGame() {
    reset();
    running = true;
    over = false;
  }

  function rankFor(value) {
    if (value >= 2048) return "KÜP EFSANESİ · 2048";
    if (value >= 1024) return "USTA BİRLEŞTİRİCİ";
    if (value >= 512) return "KARARLI OYUNCU";
    if (value >= 256) return "MERAKLI";
    return "YENİ BAŞLAYAN";
  }

  function endGame() {
    if (over) return;
    over = true;
    running = false;
    animating = false;
    animTiles = [];
    best = OK.getBest();
    fx.addShake(6);
    fx.addFlash(0.45, "#d94b3a");
    OK.audio.noise(0.4, 0.12, 900);
    OK.audio.tone(150, 0.45, "sawtooth", 0.05, 45);
    OK.showOver(score, rankFor(highest));
    best = OK.getBest();
  }

  function getLines(direction) {
    const lines = [];
    if (direction === "left" || direction === "right") {
      for (let r = 0; r < N; r += 1) {
        const coords = [];
        if (direction === "left") {
          for (let c = 0; c < N; c += 1) coords.push([r, c]);
        } else {
          for (let c = N - 1; c >= 0; c -= 1) coords.push([r, c]);
        }
        lines.push(coords);
      }
    } else {
      for (let c = 0; c < N; c += 1) {
        const coords = [];
        if (direction === "up") {
          for (let r = 0; r < N; r += 1) coords.push([r, c]);
        } else {
          for (let r = N - 1; r >= 0; r -= 1) coords.push([r, c]);
        }
        lines.push(coords);
      }
    }
    return lines;
  }

  function move(direction) {
    if (!running || animating || over) return false;

    const lines = getLines(direction);
    const next = emptyGrid();
    const nextAnim = [];
    let changed = false;
    let gain = 0;
    let merges = 0;

    for (const coords of lines) {
      const items = coords
        .map(([r, c]) => ({ r, c, value: grid[r][c] }))
        .filter((item) => item.value > 0);

      const outputs = [];
      for (let i = 0; i < items.length; i += 1) {
        if (i + 1 < items.length && items[i].value === items[i + 1].value) {
          outputs.push({
            value: items[i].value * 2,
            a: items[i],
            b: items[i + 1],
            merged: true,
          });
          i += 1;
        } else {
          outputs.push({
            value: items[i].value,
            a: items[i],
            b: null,
            merged: false,
          });
        }
      }

      for (let i = 0; i < outputs.length; i += 1) {
        const [tr, tc] = coords[i];
        const output = outputs[i];
        next[tr][tc] = output.value;

        if (output.a.r !== tr || output.a.c !== tc || output.merged) changed = true;

        if (output.merged) {
          gain += output.value;
          merges += 1;
          nextAnim.push({
            fromR: output.a.r,
            fromC: output.a.c,
            toR: tr,
            toC: tc,
            value: output.value,
            ghost: false,
            merged: true,
            spawn: false,
            t: 0,
          });
          nextAnim.push({
            fromR: output.b.r,
            fromC: output.b.c,
            toR: tr,
            toC: tc,
            value: output.b.value,
            ghost: true,
            merged: false,
            spawn: false,
            t: 0,
          });
        } else {
          nextAnim.push({
            fromR: output.a.r,
            fromC: output.a.c,
            toR: tr,
            toC: tc,
            value: output.value,
            ghost: false,
            merged: false,
            spawn: false,
            t: 0,
          });
        }
      }
    }

    if (!changed) {
      OK.audio.tone(120, 0.04, "square", 0.012, 90);
      return false;
    }

    grid = next;
    moves += 1;
    score += gain;
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) highest = Math.max(highest, grid[r][c]);
    }

    animTiles = nextAnim;
    animT = 0;
    animating = true;
    addRandomTile(true);
    pendingOver = isGameOver();

    if (merges > 0) {
      fx.addShake(2 + Math.min(4, merges * 0.7));
      fx.addFlash(0.12, "#ffd27a");
      for (const tile of nextAnim) {
        if (!tile.merged) continue;
        const [x, y] = cellXY(tile.toR, tile.toC);
        const style = tileStyle(tile.value);
        fx.addBurst(x + CELL / 2, y + CELL / 2, [style.bg, C.amberHi, "#fff0d0"], 8, 48);
        fx.addFloater(x + CELL / 2, y + CELL / 2, `+${tile.value}`, C.amberHi, 7);
      }
      OK.audio.tone(520, 0.06, "square", 0.03, 760);
      OK.audio.tone(880, 0.08, "square", 0.02, 1100);
    } else {
      OK.audio.tone(220, 0.035, "square", 0.012, 180);
    }

    if (highest >= 2048 && score > 0) {
      OK.audio.tone(660, 0.08, "square", 0.025, 990);
    }

    return true;
  }

  function update(dt) {
    fx.update(dt);
    if (!running) return;

    if (animating) {
      animT = Math.min(1, animT + dt / ANIM_TIME);
      for (const tile of animTiles) tile.t = animT;
      if (animT >= 1) {
        animating = false;
        animTiles = [];
        if (pendingOver) {
          pendingOver = false;
          endGame();
        }
      }
    }
  }

  function drawBackground() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 34; i += 1) {
      const x = (i * 97 + 13) % W;
      const y = (i * 53 + 7) % H;
      ctx.globalAlpha = 0.08 + ((i * 7) % 10) / 100;
      OK.px(ctx, x, y, 1, 1, "#ffd27a");
    }
    ctx.globalAlpha = 1;
  }

  function drawHud() {
    OK.text(ctx, "SKOR", 10, 8, { size: 6, color: C.dim });
    OK.text(ctx, OK.pad(score, 6), 10, 16, { size: 9, color: C.ink });

    OK.text(ctx, "HAMLE", W / 2, 8, { size: 6, color: C.dim, align: "center" });
    OK.text(ctx, OK.pad(moves, 3), W / 2, 16, { size: 9, color: C.dim, align: "center" });

    OK.text(ctx, "REKOR", W - 86, 8, { size: 6, color: C.dim, align: "right" });
    OK.text(ctx, OK.pad(best, 6), W - 86, 16, { size: 9, color: C.amberHi, align: "right" });
  }

  function drawBoard() {
    OK.roundRect(ctx, BX - 5, BY - 5, BOARD + 10, BOARD + 10, 8);
    ctx.fillStyle = C.board;
    ctx.fill();
    ctx.strokeStyle = "rgba(232,163,61,0.28)";
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        const [x, y] = cellXY(r, c);
        OK.roundRect(ctx, x + 1, y + 1, CELL - 2, CELL - 2, 5);
        ctx.fillStyle = C.hole;
        ctx.fill();
      }
    }
  }

  function drawTile(x, y, value, scale = 1, alpha = 1) {
    if (scale <= 0.02 || alpha <= 0.02) return;
    const style = tileStyle(value);
    const size = CELL * scale;
    const dx = x + (CELL - size) / 2;
    const dy = y + (CELL - size) / 2;

    ctx.globalAlpha = alpha;
    OK.roundRect(ctx, dx, dy, size, size, 5);
    ctx.fillStyle = style.bg;
    ctx.fill();
    ctx.strokeStyle = style.edge;
    ctx.lineWidth = 1;
    ctx.stroke();

    if (size > 12) {
      OK.px(ctx, dx + 4, dy + 4, Math.max(1, size - 8), 2, "rgba(255,255,255,0.14)");
      OK.px(ctx, dx + 4, dy + size - 6, Math.max(1, size - 8), 2, "rgba(0,0,0,0.25)");
    }

    OK.text(ctx, value, dx + size / 2, dy + size / 2 + 1, {
      size: Math.max(6, Math.round(fontFor(value) * Math.min(1, scale))),
      color: style.fg,
      align: "center",
      baseline: "middle",
      shadow: false,
    });
    ctx.globalAlpha = 1;
  }

  function drawAnimTiles() {
    for (const tile of animTiles) {
      const [x1, y1] = cellXY(tile.fromR, tile.fromC);
      const [x2, y2] = cellXY(tile.toR, tile.toC);
      const p = OK.easeOut(OK.clamp(tile.t, 0, 1));
      const x = OK.lerp(x1, x2, p);
      const y = OK.lerp(y1, y2, p);

      let scale = 1;
      let alpha = 1;
      if (tile.spawn) {
        const grow = OK.easeOutBack(OK.clamp(tile.t / 0.65, 0, 1));
        scale = OK.clamp(grow, 0, 1.12);
        alpha = OK.clamp(tile.t / 0.18, 0, 1);
      } else if (tile.ghost) {
        alpha = 0.34 * (1 - p);
        scale = 0.94;
      } else if (tile.merged) {
        scale = 1 + 0.13 * Math.sin(Math.PI * OK.clamp((tile.t - 0.52) / 0.48, 0, 1));
      }
      drawTile(x, y, tile.value, scale, alpha);
    }
  }

  function draw() {
    const shifted = fx.begin(ctx);
    drawBackground();
    drawHud();
    drawBoard();

    if (animating && animTiles.length > 0) {
      drawAnimTiles();
    } else {
      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          if (grid[r][c] === 0) continue;
          const [x, y] = cellXY(r, c);
          drawTile(x, y, grid[r][c], 1, 1);
        }
      }
    }

    fx.draw(ctx);
    fx.end(ctx, shifted);
  }

  function onStart() {
    startGame();
  }

  function onQuit() {
    running = false;
    reset();
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const direction = {
      arrowleft: "left",
      arrowright: "right",
      arrowup: "up",
      arrowdown: "down",
      a: "left",
      d: "right",
      w: "up",
      s: "down",
    }[key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  });

  OK.bindSwipe(canvas, {
    onLeft: () => move("left"),
    onRight: () => move("right"),
    onUp: () => move("up"),
    onDown: () => move("down"),
  });

  reset();

  OK.init({
    slug: "kup-birlestir",
    onStart,
    onRestart: onStart,
    onPause: () => {
      running = false;
    },
    onResume: () => {
      if (!over) running = true;
    },
    onQuit,
    getScore: () => score,
    debug: {
      get grid() {
        return grid.map((row) => row.slice());
      },
      get highest() {
        return highest;
      },
      get moves() {
        return moves;
      },
      get animating() {
        return animating;
      },
      move,
      reset,
    },
  });

  best = OK.getBest();
  OK.loop((dt) => {
    update(dt);
    draw();
  });
})();
