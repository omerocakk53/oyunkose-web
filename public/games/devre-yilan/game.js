/* Devre Yılanı — OyunKöşe için özgün 2D devre kartı yılan oyunu.
 * Harici görsel yok; tahta, yılan, çipler ve izler canvas ile çizilir.
 */
(() => {
  "use strict";

  const OK = window.OK;
  const W = 360;
  const H = 225;
  const COLS = 28;
  const ROWS = 16;
  const CELL = 12;
  const BX = 12;
  const BY = 28;
  const BW = COLS * CELL;
  const BH = ROWS * CELL;

  const C = {
    ink: "#f4e6cf",
    dim: "#7f9b93",
    teal: "#3dd6c3",
    tealHi: "#8ff5e8",
    green: "#6ee7b7",
    amber: "#e8a33d",
    amberHi: "#ffd27a",
    danger: "#f45b8a",
    board: "#04110d",
  };

  const DIRS = {
    right: { x: 1, y: 0 },
    left: { x: -1, y: 0 },
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
  };

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const fx = new OK.Fx();
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#06100d");
  bgGrad.addColorStop(0.55, "#04110d");
  bgGrad.addColorStop(1, "#030807");

  const boardGlow = ctx.createRadialGradient(
    BX + BW / 2,
    BY + BH / 2,
    20,
    BX + BW / 2,
    BY + BH / 2,
    230,
  );
  boardGlow.addColorStop(0, "rgba(61,214,195,0.08)");
  boardGlow.addColorStop(1, "rgba(61,214,195,0)");

  const traces = [
    [[2, 2], [9, 2], [9, 6], [17, 6], [17, 3], [25, 3]],
    [[2, 12], [6, 12], [6, 14], [14, 14], [14, 11], [23, 11], [23, 14], [26, 14]],
    [[3, 8], [8, 8], [8, 9], [12, 9]],
    [[18, 1], [18, 5], [21, 5], [21, 8], [26, 8]],
    [[1, 15], [4, 15], [4, 13], [10, 13]],
    [[22, 15], [22, 13], [25, 13], [25, 10]],
  ];

  let snake = [];
  let prevSnake = [];
  let dirName = "right";
  let queue = [];
  let food = null;
  let score = 0;
  let best = 0;
  let combo = 1;
  let comboTimer = 0;
  let foodsEaten = 0;
  let level = 1;
  let stepTime = 0.16;
  let stepTimer = 0;
  let clock = 0;
  let bannerText = "";
  let bannerTimer = 0;
  let running = false;
  let over = false;

  function cellCenter(c, r) {
    return [BX + c * CELL + CELL / 2, BY + r * CELL + CELL / 2];
  }

  function occupied(c, r) {
    return snake.some((segment) => segment.c === c && segment.r === r);
  }

  function spawnFood(gold = false) {
    const free = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        if (!occupied(c, r)) free.push({ c, r });
      }
    }
    if (free.length === 0) {
      food = null;
      return;
    }
    const spot = OK.pick(free);
    food = { c: spot.c, r: spot.r, gold, t: 0 };
  }

  function resetGame() {
    snake = [
      { c: 8, r: 8 },
      { c: 7, r: 8 },
      { c: 6, r: 8 },
      { c: 5, r: 8 },
    ];
    prevSnake = snake.map((segment) => ({ ...segment }));
    dirName = "right";
    queue = [];
    score = 0;
    combo = 1;
    comboTimer = 0;
    foodsEaten = 0;
    level = 1;
    stepTime = 0.16;
    stepTimer = 0;
    bannerText = "";
    bannerTimer = 0;
    over = false;
    fx.clear();
    spawnFood(false);
    best = OK.getBest();
  }

  function startGame() {
    resetGame();
    running = true;
  }

  function rankFor(value) {
    if (value >= 400) return "DEVRE EFSANESİ";
    if (value >= 220) return "KART USTASI";
    if (value >= 120) return "LEHİMCİ";
    if (value >= 50) return "ÇIRAK";
    return "YENİ BAŞLAYAN";
  }

  function die() {
    if (over) return;
    over = true;
    running = false;
    fx.addShake(8);
    fx.addFlash(0.48, "#d94b3a");
    OK.audio.noise(0.4, 0.14, 1000);
    OK.audio.tone(180, 0.45, "sawtooth", 0.05, 45);
    OK.showOver(score, rankFor(score));
    best = OK.getBest();
  }

  function eatFood() {
    if (!food) return;
    const gold = food.gold;
    if (comboTimer > 0) combo = Math.min(5, combo + 1);
    else combo = 1;
    comboTimer = 2.4;

    const base = gold ? 50 : 10;
    const points = base * combo;
    score += points;
    foodsEaten += 1;

    const [x, y] = cellCenter(food.c, food.r);
    fx.addBurst(x, y, gold ? [C.amber, C.amberHi, "#fff0d0"] : [C.teal, C.tealHi, C.danger], 12, 62);
    fx.addFloater(x, y, `+${points}`, gold ? C.amberHi : C.tealHi, 8);
    fx.addShake(gold ? 4 : 2);
    if (gold) {
      OK.audio.tone(660, 0.06, "square", 0.03, 880);
      OK.audio.tone(880, 0.06, "square", 0.03, 1100);
      OK.audio.tone(1320, 0.09, "square", 0.03, 1600);
    } else {
      OK.audio.tone(620, 0.05, "square", 0.025, 880);
      OK.audio.tone(880, 0.05, "square", 0.02, 1100);
    }

    const nextLevel = 1 + Math.floor(foodsEaten / 5);
    if (nextLevel > level) {
      level = nextLevel;
      stepTime = Math.max(0.075, 0.16 - (level - 1) * 0.014);
      bannerText = `HIZ ${level}`;
      bannerTimer = 1.0;
      fx.addFlash(0.18, "#8ff5e8");
      OK.audio.tone(440, 0.06, "square", 0.03, 660);
      OK.audio.tone(660, 0.08, "square", 0.03, 990);
    }

    spawnFood(foodsEaten % 5 === 0);
  }

  function step() {
    if (!running) return;

    if (queue.length > 0) dirName = queue.shift();
    const dir = DIRS[dirName];
    const head = snake[0];
    const next = { c: head.c + dir.x, r: head.r + dir.y };

    if (next.c < 0 || next.c >= COLS || next.r < 0 || next.r >= ROWS) {
      die();
      return;
    }

    const willEat = Boolean(food && next.c === food.c && next.r === food.r);
    const checkBody = willEat ? snake : snake.slice(0, -1);
    if (checkBody.some((segment) => segment.c === next.c && segment.r === next.r)) {
      die();
      return;
    }

    prevSnake = snake.map((segment) => ({ ...segment }));
    snake.unshift(next);
    if (!willEat) snake.pop();
    if (willEat) eatFood();
  }

  function turn(name) {
    if (!running || !DIRS[name]) return;
    const last = queue.length > 0 ? DIRS[queue[queue.length - 1]] : DIRS[dirName];
    const next = DIRS[name];
    if (next.x === -last.x && next.y === -last.y) return;
    if (next.x === last.x && next.y === last.y) return;
    if (queue.length >= 2) return;
    queue.push(name);
    OK.audio.tone(520, 0.03, "square", 0.015, 640);
  }

  function update(dt) {
    clock += dt;
    fx.update(dt);
    if (!running) return;

    if (comboTimer > 0) {
      comboTimer = Math.max(0, comboTimer - dt);
      if (comboTimer === 0) combo = 1;
    }
    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);

    if (food && food.gold) {
      food.t += dt;
      if (food.t > 7) {
        fx.addFloater(...cellCenter(food.c, food.r), "KAÇTI", C.danger, 7);
        spawnFood(false);
      }
    }

    stepTimer += dt;
    if (stepTimer >= stepTime) {
      stepTimer -= stepTime;
      step();
    }
  }

  function drawBackground() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = boardGlow;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    ctx.rect(BX, BY, BW, BH);
    ctx.clip();

    for (const path of traces) {
      ctx.beginPath();
      path.forEach(([c, r], index) => {
        const x = BX + c * CELL + CELL / 2;
        const y = BY + r * CELL + CELL / 2;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "rgba(232,163,61,0.13)";
      ctx.lineWidth = 2;
      ctx.stroke();
      for (const [c, r] of path) {
        const x = BX + c * CELL + CELL / 2;
        const y = BY + r * CELL + CELL / 2;
        OK.px(ctx, x - 2, y - 2, 4, 4, "rgba(232,163,61,0.28)");
        OK.px(ctx, x - 1, y - 1, 2, 2, "rgba(255,210,122,0.5)");
      }
    }

    ctx.strokeStyle = "rgba(61,214,195,0.07)";
    ctx.lineWidth = 1;
    for (let c = 0; c <= COLS; c += 1) {
      const x = BX + c * CELL + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, BY);
      ctx.lineTo(x, BY + BH);
      ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r += 1) {
      const y = BY + r * CELL + 0.5;
      ctx.beginPath();
      ctx.moveTo(BX, y);
      ctx.lineTo(BX + BW, y);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(61,214,195,0.5)";
    ctx.lineWidth = 1;
    ctx.strokeRect(BX - 1.5, BY - 1.5, BW + 3, BH + 3);

    const corners = [
      [BX - 2, BY - 2, 1, 1],
      [BX + BW + 1, BY - 2, -1, 1],
      [BX - 2, BY + BH + 1, 1, -1],
      [BX + BW + 1, BY + BH + 1, -1, -1],
    ];
    for (const [x, y, dx, dy] of corners) {
      OK.px(ctx, x, y, 8 * dx, 1, C.amber);
      OK.px(ctx, x, y, 1, 8 * dy, C.amber);
    }
  }

  function drawHud() {
    OK.text(ctx, "SKOR", 10, 8, { size: 6, color: C.dim });
    OK.text(ctx, OK.pad(score, 6), 10, 16, { size: 9, color: C.ink });

    OK.text(ctx, `UZUNLUK ${OK.pad(snake.length, 2)}`, W / 2, 8, {
      size: 6,
      color: C.dim,
      align: "center",
    });
    OK.text(ctx, combo > 1 ? `KOMBO x${combo}` : `HIZ ${level}`, W / 2, 16, {
      size: 8,
      color: combo > 1 ? C.tealHi : C.amberHi,
      align: "center",
    });

    OK.text(ctx, "REKOR", W - 86, 8, { size: 6, color: C.dim, align: "right" });
    OK.text(ctx, OK.pad(best, 6), W - 86, 16, { size: 9, color: C.amberHi, align: "right" });
  }

  function drawFood() {
    if (!food) return;
    const [x, y] = cellCenter(food.c, food.r);
    const pulse = 1 + Math.sin(clock * 9) * 0.08;
    const color = food.gold ? C.amber : C.danger;
    const hi = food.gold ? C.amberHi : "#ff9bb8";

    ctx.globalAlpha = 0.16 + Math.sin(clock * 9) * 0.05;
    OK.px(ctx, x - 7, y - 7, 14, 14, color);
    ctx.globalAlpha = 1;

    const size = Math.round(8 * pulse);
    OK.px(ctx, x - size / 2, y - size / 2, size, size, color);
    OK.px(ctx, x - size / 2 + 1, y - size / 2 + 1, size - 2, 1, hi);
    OK.px(ctx, x - 1, y - 1, 2, 2, "#fff0d0");

    OK.px(ctx, x - size / 2 - 2, y - 1, 2, 2, hi);
    OK.px(ctx, x + size / 2, y - 1, 2, 2, hi);
    OK.px(ctx, x - 1, y - size / 2 - 2, 2, 2, hi);
    OK.px(ctx, x - 1, y + size / 2, 2, 2, hi);
  }

  function drawSnake() {
    if (snake.length === 0) return;
    const t = OK.clamp(stepTimer / stepTime, 0, 1);
    const points = snake.map((segment, index) => {
      const from = prevSnake[index] || segment;
      return {
        x: OK.lerp(
          BX + from.c * CELL + CELL / 2,
          BX + segment.c * CELL + CELL / 2,
          t,
        ),
        y: OK.lerp(
          BY + from.r * CELL + CELL / 2,
          BY + segment.r * CELL + CELL / 2,
          t,
        ),
      };
    });

    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = "rgba(61,214,195,0.18)";
    ctx.lineWidth = 15;
    ctx.stroke();

    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = "#145a4d";
    ctx.lineWidth = 11;
    ctx.stroke();

    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = C.teal;
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = "rgba(143,245,232,0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 1; i < points.length; i += 1) {
      const point = points[i];
      ctx.globalAlpha = 0.45;
      OK.px(ctx, point.x - 1, point.y - 1, 2, 2, C.tealHi);
    }
    ctx.globalAlpha = 1;

    const head = points[0];
    const dir = DIRS[dirName];
    const perp = { x: -dir.y, y: dir.x };
    OK.roundRect(ctx, head.x - 5.5, head.y - 5.5, 11, 11, 3);
    ctx.fillStyle = C.tealHi;
    ctx.fill();
    ctx.strokeStyle = "#0b3f36";
    ctx.lineWidth = 1;
    ctx.stroke();

    const eyeA = {
      x: head.x + dir.x * 2 + perp.x * 2,
      y: head.y + dir.y * 2 + perp.y * 2,
    };
    const eyeB = {
      x: head.x + dir.x * 2 - perp.x * 2,
      y: head.y + dir.y * 2 - perp.y * 2,
    };
    OK.px(ctx, eyeA.x - 1, eyeA.y - 1, 2, 2, "#04110d");
    OK.px(ctx, eyeB.x - 1, eyeB.y - 1, 2, 2, "#04110d");
    OK.px(ctx, eyeA.x, eyeA.y, 1, 1, "#ffffff");
    OK.px(ctx, eyeB.x, eyeB.y, 1, 1, "#ffffff");

    const tail = points[points.length - 1];
    OK.px(ctx, tail.x - 3, tail.y - 3, 6, 6, "#1e7a70");
    OK.px(ctx, tail.x - 2, tail.y - 2, 4, 4, C.teal);
  }

  function drawBanner() {
    if (bannerTimer <= 0) return;
    ctx.globalAlpha = Math.min(1, bannerTimer * 2);
    OK.text(ctx, bannerText, W / 2, BY + BH / 2, {
      size: 14,
      color: C.tealHi,
      align: "center",
      baseline: "middle",
    });
    ctx.globalAlpha = 1;
  }

  function draw() {
    const shifted = fx.begin(ctx);
    drawBackground();
    drawHud();
    drawFood();
    drawSnake();
    drawBanner();
    fx.draw(ctx);
    fx.end(ctx, shifted);
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const name = {
      arrowleft: "left",
      arrowright: "right",
      arrowup: "up",
      arrowdown: "down",
      a: "left",
      d: "right",
      w: "up",
      s: "down",
    }[key];
    if (!name) return;
    event.preventDefault();
    turn(name);
  });

  OK.bindSwipe(canvas, {
    onLeft: () => turn("left"),
    onRight: () => turn("right"),
    onUp: () => turn("up"),
    onDown: () => turn("down"),
  });

  resetGame();

  OK.init({
    slug: "devre-yilan",
    onStart: startGame,
    onRestart: startGame,
    onPause: () => {
      running = false;
    },
    onResume: () => {
      if (!over) running = true;
    },
    onQuit: () => {
      running = false;
      resetGame();
    },
    getScore: () => score,
    debug: {
      get snake() {
        return snake.map((segment) => ({ ...segment }));
      },
      get food() {
        return food ? { ...food } : null;
      },
      get dir() {
        return dirName;
      },
      get combo() {
        return combo;
      },
      get stepTime() {
        return Number(stepTime.toFixed(3));
      },
      get foodsEaten() {
        return foodsEaten;
      },
      turn,
      step,
      reset: resetGame,
      setFood(c, r, gold = false) {
        food = { c, r, gold, t: 0 };
      },
    },
  });

  best = OK.getBest();
  OK.loop((dt) => {
    update(dt);
    draw();
  });
})();
