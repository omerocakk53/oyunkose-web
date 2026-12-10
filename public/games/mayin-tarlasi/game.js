/* Mayın Tarlası — OyunKöşe için özgün 2D dedektör / mayın bulma oyunu.
 * Harici görsel yok; tahta, mayınlar, bayraklar ve radar efektleri canvas ile çizilir.
 */
(() => {
  "use strict";

  const OK = window.OK;
  const W = 360;
  const H = 225;
  const COLS = 9;
  const ROWS = 9;
  const MINES = 10;
  const CELL = 18;
  const BX = (W - COLS * CELL) / 2;
  const BY = 36;

  const C = {
    ink: "#f4e6cf",
    dim: "#9b9a7a",
    amber: "#e8a33d",
    amberHi: "#ffd27a",
    amberDark: "#8a5a1e",
    teal: "#3dd6c3",
    danger: "#f45b8a",
    red: "#d94b3a",
    board: "#0a0f0d",
    covered: "#2c3b36",
    coveredHi: "#5a7168",
    coveredDark: "#101a17",
  };

  const NUMBER_COLORS = [
    "",
    "#8ff5e8",
    "#6ee7b7",
    "#ffd27a",
    "#f2994a",
    "#f45b8a",
    "#c9c0ff",
    "#e8a33d",
    "#ffffff",
  ];

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const flagBtn = document.getElementById("flagBtn");
  const overKicker = document.getElementById("overKicker");
  const overTitle = document.getElementById("overTitle");

  const fx = new OK.Fx();
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#070d0b");
  bgGrad.addColorStop(0.55, "#0a0d0a");
  bgGrad.addColorStop(1, "#080604");

  const radarGlow = ctx.createRadialGradient(W / 2, BY + (ROWS * CELL) / 2, 20, W / 2, BY + (ROWS * CELL) / 2, 190);
  radarGlow.addColorStop(0, "rgba(232,163,61,0.08)");
  radarGlow.addColorStop(1, "rgba(232,163,61,0)");

  let cells = [];
  let minesPlaced = false;
  let started = false;
  let finished = false;
  let won = false;
  let lost = false;
  let elapsed = 0;
  let flags = 0;
  let revealed = 0;
  let score = 0;
  let best = 0;
  let flagMode = false;
  let hover = null;
  let running = false;
  let clock = 0;

  function createCells() {
    return Array.from({ length: COLS * ROWS }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      count: 0,
      exploded: false,
      wrong: false,
    }));
  }

  function idx(c, r) {
    return r * COLS + c;
  }

  function inBounds(c, r) {
    return c >= 0 && c < COLS && r >= 0 && r < ROWS;
  }

  function neighbors(c, r) {
    const list = [];
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dc === 0 && dr === 0) continue;
        if (inBounds(c + dc, r + dr)) list.push([c + dc, r + dr]);
      }
    }
    return list;
  }

  function updateFlagButton() {
    if (!flagBtn) return;
    flagBtn.textContent = flagMode ? "BAYRAK: AÇIK" : "BAYRAK: KAPALI";
    flagBtn.classList.toggle("on", flagMode);
    flagBtn.setAttribute("aria-pressed", String(flagMode));
    flagBtn.disabled = finished;
  }

  function resetGame() {
    cells = createCells();
    minesPlaced = false;
    started = false;
    finished = false;
    won = false;
    lost = false;
    elapsed = 0;
    flags = 0;
    revealed = 0;
    score = 0;
    flagMode = false;
    hover = null;
    running = false;
    best = OK.getBest();
    fx.clear();
    updateFlagButton();
  }

  function startGame() {
    resetGame();
    running = true;
  }

  function placeMines(safeC, safeR) {
    const forbidden = new Set([idx(safeC, safeR)]);
    for (const [c, r] of neighbors(safeC, safeR)) forbidden.add(idx(c, r));

    const candidates = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        if (!forbidden.has(idx(c, r))) candidates.push({ c, r });
      }
    }

    for (let i = candidates.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    for (let i = 0; i < MINES && i < candidates.length; i += 1) {
      const spot = candidates[i];
      cells[idx(spot.c, spot.r)].mine = true;
    }

    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const cell = cells[idx(c, r)];
        if (cell.mine) continue;
        cell.count = neighbors(c, r).filter(([nc, nr]) => cells[idx(nc, nr)].mine).length;
      }
    }

    minesPlaced = true;
  }

  function rankFor(value) {
    if (value >= 1800) return "TARLA EFSANESİ";
    if (value >= 1400) return "MAYIN UZMANI";
    if (value >= 1000) return "DEDEKTÖR";
    if (value >= 600) return "ÇIRAK";
    return "YENİ BAŞLAYAN";
  }

  function setOverText(kicker, title) {
    if (overKicker) overKicker.textContent = kicker;
    if (overTitle) overTitle.textContent = title;
  }

  function win() {
    if (finished) return;
    finished = true;
    won = true;
    running = false;

    let correctFlags = 0;
    for (const cell of cells) {
      if (cell.mine && cell.flagged) correctFlags += 1;
    }
    score = Math.max(200, 2000 - Math.floor(elapsed) * 8 + correctFlags * 20);

    for (const cell of cells) {
      if (cell.mine) cell.flagged = true;
    }
    flags = MINES;
    updateFlagButton();

    fx.addBurst(W / 2, BY + (ROWS * CELL) / 2, [C.amber, C.amberHi, C.teal, "#fff0d0"], 34, 110);
    fx.addFlash(0.26, "#ffd27a");
    fx.addShake(3);
    OK.audio.tone(660, 0.07, "square", 0.03, 880);
    OK.audio.tone(880, 0.07, "square", 0.03, 1100);
    OK.audio.tone(1320, 0.12, "square", 0.025, 1600);

    setOverText("TARLA TEMİZ", "TEBRİKLER");
    OK.showOver(score, rankFor(score));
    best = OK.getBest();
  }

  function lose(c, r) {
    if (finished) return;
    finished = true;
    lost = true;
    running = false;
    cells[idx(c, r)].exploded = true;

    for (const cell of cells) {
      if (cell.mine) {
        cell.revealed = true;
      } else if (cell.flagged) {
        cell.wrong = true;
        cell.revealed = true;
      }
    }

    score = 0;
    updateFlagButton();
    fx.addShake(9);
    fx.addFlash(0.5, "#d94b3a");
    fx.addBurst(BX + c * CELL + CELL / 2, BY + r * CELL + CELL / 2, [C.red, C.danger, "#fff0d0"], 24, 100);
    OK.audio.noise(0.5, 0.16, 800);
    OK.audio.tone(150, 0.5, "sawtooth", 0.05, 40);

    setOverText("MAYIN PATLADI", "TEKRAR DENE");
    OK.showOver(0, "MAYIN PATLADI", { submit: false });
    best = OK.getBest();
  }

  function reveal(c, r) {
    if (!running || finished || !inBounds(c, r)) return;
    const cell = cells[idx(c, r)];
    if (cell.revealed || cell.flagged) return;

    if (!minesPlaced) {
      placeMines(c, r);
      started = true;
    }

    if (cell.mine) {
      lose(c, r);
      return;
    }

    const stack = [[c, r]];
    let opened = 0;
    while (stack.length > 0) {
      const [cc, rr] = stack.pop();
      if (!inBounds(cc, rr)) continue;
      const current = cells[idx(cc, rr)];
      if (current.revealed || current.flagged || current.mine) continue;
      current.revealed = true;
      opened += 1;
      revealed += 1;
      if (current.count === 0) {
        for (const [nc, nr] of neighbors(cc, rr)) stack.push([nc, nr]);
      }
    }

    if (opened > 0) {
      const [x, y] = cellCenter(c, r);
      fx.addBurst(x, y, [C.amber, C.amberHi, C.teal], Math.min(12, 4 + opened), 38);
      OK.audio.tone(300 + Math.min(4, opened) * 45, 0.035, "square", 0.018, 420);
    }

    if (revealed >= COLS * ROWS - MINES) win();
  }

  function toggleFlag(c, r) {
    if (!running || finished || !inBounds(c, r)) return;
    const cell = cells[idx(c, r)];
    if (cell.revealed) return;
    cell.flagged = !cell.flagged;
    if (cell.flagged) {
      flags += 1;
      OK.audio.tone(520, 0.04, "square", 0.02, 660);
    } else {
      flags = Math.max(0, flags - 1);
      OK.audio.tone(360, 0.04, "square", 0.018, 280);
    }
  }

  function toggleFlagMode() {
    if (!running || finished) return;
    flagMode = !flagMode;
    updateFlagButton();
    OK.audio.tone(flagMode ? 640 : 420, 0.04, "square", 0.02, flagMode ? 780 : 540);
  }

  function cellCenter(c, r) {
    return [BX + c * CELL + CELL / 2, BY + r * CELL + CELL / 2];
  }

  function pointCell(point) {
    const c = Math.floor((point.x - BX) / CELL);
    const r = Math.floor((point.y - BY) / CELL);
    if (!inBounds(c, r)) return null;
    return { c, r };
  }

  function update(dt) {
    clock += dt;
    fx.update(dt);
    if (!running || finished) return;
    if (started) elapsed += dt;
  }

  function drawBackground() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = radarGlow;
    ctx.fillRect(0, 0, W, H);

    const cx = BX + (COLS * CELL) / 2;
    const cy = BY + (ROWS * CELL) / 2;
    ctx.globalAlpha = 0.12;
    for (let radius = 40; radius <= 140; radius += 25) {
      ctx.strokeStyle = C.amber;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const angle = clock * 0.8;
    ctx.strokeStyle = "rgba(232,163,61,0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * 145, cy + Math.sin(angle) * 145);
    ctx.stroke();

    for (let i = 0; i < 42; i += 1) {
      const x = (i * 79 + 17) % W;
      const y = (i * 53 + 11) % H;
      ctx.globalAlpha = 0.06 + ((i * 3) % 8) / 100;
      OK.px(ctx, x, y, 1, 1, "#ffd27a");
    }
    ctx.globalAlpha = 1;
  }

  function drawBoardPlate() {
    OK.px(ctx, BX - 7, BY - 7, COLS * CELL + 14, ROWS * CELL + 14, "#14100a");
    OK.px(ctx, BX - 7, BY - 7, COLS * CELL + 14, 1, "rgba(232,163,61,0.35)");
    OK.px(ctx, BX - 7, BY + ROWS * CELL + 6, COLS * CELL + 14, 1, "rgba(0,0,0,0.5)");
    OK.roundRect(ctx, BX - 4, BY - 4, COLS * CELL + 8, ROWS * CELL + 8, 4);
    ctx.strokeStyle = "rgba(232,163,61,0.34)";
    ctx.lineWidth = 1;
    ctx.stroke();

    const corners = [
      [BX - 6, BY - 6, 1, 1],
      [BX + COLS * CELL + 5, BY - 6, -1, 1],
      [BX - 6, BY + ROWS * CELL + 5, 1, -1],
      [BX + COLS * CELL + 5, BY + ROWS * CELL + 5, -1, -1],
    ];
    for (const [x, y, dx, dy] of corners) {
      OK.px(ctx, x, y, 7 * dx, 1, C.amber);
      OK.px(ctx, x, y, 1, 7 * dy, C.amber);
    }
  }

  function drawCovered(x, y, cell, isHover) {
    OK.px(ctx, x, y, CELL - 1, CELL - 1, C.covered);
    OK.px(ctx, x, y, CELL - 1, 1, C.coveredHi);
    OK.px(ctx, x, y, 1, CELL - 1, C.coveredHi);
    OK.px(ctx, x + 1, y + CELL - 2, CELL - 2, 1, C.coveredDark);
    OK.px(ctx, x + CELL - 2, y + 1, 1, CELL - 2, C.coveredDark);
    OK.px(ctx, x + 4, y + 4, 2, 2, "rgba(255,255,255,0.06)");
    OK.px(ctx, x + CELL - 6, y + CELL - 6, 2, 2, "rgba(0,0,0,0.18)");

    if (isHover && !cell.flagged) {
      ctx.strokeStyle = "rgba(255,210,122,0.65)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, CELL - 2, CELL - 2);
    }

    if (cell.flagged) {
      OK.px(ctx, x + 8, y + 4, 1, 9, C.amberHi);
      OK.px(ctx, x + 9, y + 4, 5, 1, C.danger);
      OK.px(ctx, x + 9, y + 5, 4, 1, C.danger);
      OK.px(ctx, x + 9, y + 6, 3, 1, C.danger);
      OK.px(ctx, x + 6, y + 13, 7, 1, C.amberDark);
    }
  }

  function drawMine(x, y, exploded) {
    const base = exploded ? "#ffe1d8" : "#1a0c0c";
    const hi = exploded ? "#ffffff" : C.red;
    if (exploded) {
      OK.px(ctx, x + 1, y + 1, CELL - 3, CELL - 3, "rgba(217,75,58,0.55)");
    }
    OK.px(ctx, x + 6, y + 5, 5, 8, base);
    OK.px(ctx, x + 5, y + 6, 7, 6, base);
    OK.px(ctx, x + 7, y + 3, 3, 2, base);
    OK.px(ctx, x + 7, y + 12, 3, 2, base);
    OK.px(ctx, x + 3, y + 7, 2, 3, base);
    OK.px(ctx, x + 12, y + 7, 2, 3, base);
    OK.px(ctx, x + 8, y + 7, 2, 2, hi);
    OK.px(ctx, x + 8, y + 7, 1, 1, exploded ? "#1a0c0c" : "#fff0d0");
  }

  function drawRevealed(x, y, cell) {
    OK.px(ctx, x, y, CELL - 1, CELL - 1, "#0b1513");
    OK.px(ctx, x, y, CELL - 1, 1, "rgba(0,0,0,0.7)");
    OK.px(ctx, x, y, 1, CELL - 1, "rgba(0,0,0,0.55)");
    OK.px(ctx, x + 2, y + 2, CELL - 5, CELL - 5, "rgba(61,214,195,0.035)");

    if (cell.mine) {
      drawMine(x, y, cell.exploded);
      return;
    }

    if (cell.wrong) {
      OK.px(ctx, x + 5, y + 5, 2, 2, C.red);
      OK.px(ctx, x + 11, y + 5, 2, 2, C.red);
      OK.px(ctx, x + 7, y + 7, 2, 2, C.red);
      OK.px(ctx, x + 9, y + 9, 2, 2, C.red);
      OK.px(ctx, x + 5, y + 11, 2, 2, C.red);
      OK.px(ctx, x + 11, y + 11, 2, 2, C.red);
      return;
    }

    if (cell.count > 0) {
      OK.text(ctx, cell.count, x + CELL / 2, y + CELL / 2 + 1, {
        size: 9,
        color: NUMBER_COLORS[cell.count] || C.ink,
        align: "center",
        baseline: "middle",
        shadow: false,
      });
    }
  }

  function drawCells() {
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const cell = cells[idx(c, r)];
        const x = BX + c * CELL;
        const y = BY + r * CELL;
        if (cell.revealed) {
          drawRevealed(x, y, cell);
        } else {
          drawCovered(x, y, cell, Boolean(hover && hover.c === c && hover.r === r));
        }
      }
    }
  }

  function drawHud() {
    OK.text(ctx, "SÜRE", 10, 8, { size: 6, color: C.dim });
    OK.text(ctx, OK.pad(Math.floor(elapsed), 3), 10, 16, { size: 9, color: C.ink });

    OK.text(ctx, "MAYIN", W / 2, 8, { size: 6, color: C.dim, align: "center" });
    OK.text(ctx, OK.pad(Math.max(0, MINES - flags), 2), W / 2, 16, {
      size: 9,
      color: C.amberHi,
      align: "center",
    });

    OK.text(ctx, "REKOR", W - 86, 8, { size: 6, color: C.dim, align: "right" });
    OK.text(ctx, OK.pad(best, 6), W - 86, 16, { size: 9, color: C.amberHi, align: "right" });

    OK.px(ctx, 0, 28, W, 1, "rgba(232,163,61,0.14)");
  }

  function draw() {
    const shifted = fx.begin(ctx);
    drawBackground();
    drawBoardPlate();
    drawCells();
    drawHud();
    fx.draw(ctx);
    fx.end(ctx, shifted);
  }

  OK.bindPointer(canvas, {
    onDown(point) {
      if (!running || finished) return;
      const pos = pointCell(point);
      if (!pos) return;
      hover = pos;
      if (flagMode) toggleFlag(pos.c, pos.r);
      else reveal(pos.c, pos.r);
    },
    onMove(point, event) {
      if (event.pointerType !== "mouse") return;
      hover = pointCell(point);
    },
  });

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    hover = pointCell(OK.canvasPoint(canvas, event));
  });

  canvas.addEventListener("pointerleave", () => {
    hover = null;
  });

  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    if (!running || finished) return;
    const pos = pointCell(OK.canvasPoint(canvas, event));
    if (pos) toggleFlag(pos.c, pos.r);
  });

  flagBtn?.addEventListener("click", toggleFlagMode);

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "f") {
      event.preventDefault();
      toggleFlagMode();
    }
  });

  resetGame();

  OK.init({
    slug: "mayin-tarlasi",
    onStart: startGame,
    onRestart: startGame,
    onPause: () => {
      running = false;
    },
    onResume: () => {
      if (!finished) running = true;
    },
    onQuit: () => {
      running = false;
      resetGame();
    },
    getScore: () => score,
    debug: {
      get cells() {
        return cells.map((cell) => ({ ...cell }));
      },
      get minesPlaced() {
        return minesPlaced;
      },
      get started() {
        return started;
      },
      get finished() {
        return finished;
      },
      get won() {
        return won;
      },
      get lost() {
        return lost;
      },
      get elapsed() {
        return Number(elapsed.toFixed(2));
      },
      get flags() {
        return flags;
      },
      get revealed() {
        return revealed;
      },
      get flagMode() {
        return flagMode;
      },
      reveal,
      toggleFlag,
      toggleFlagMode,
      reset: resetGame,
    },
  });

  best = OK.getBest();
  OK.loop((dt) => {
    update(dt);
    draw();
  });
})();
