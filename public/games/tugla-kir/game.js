/* Tuğla Kır — OyunKöşe için özgün 2D breakout oyunu.
 * Harici görsel yok; tuğlalar, raket, top ve efektler canvas ile çizilir.
 */
(() => {
  "use strict";

  const OK = window.OK;
  const W = 360;
  const H = 225;
  const WALL = 6;
  const TOP = 28;
  const PADDLE_Y = 202;
  const PADDLE_H = 7;
  const PADDLE_BASE = 54;
  const BALL_R = 3;

  const C = {
    ink: "#f4e6cf",
    dim: "#8ea3a8",
    amber: "#e8a33d",
    amberHi: "#ffd27a",
    teal: "#3dd6c3",
    tealHi: "#8ff5e8",
    danger: "#f45b8a",
  };

  const ROWS = [
    { color: "#f45b8a", dark: "#8a2c4a", light: "#ff9bb8", score: 30 },
    { color: "#f2994a", dark: "#8a4a1e", light: "#ffc07a", score: 25 },
    { color: "#f2c14e", dark: "#8a6a1e", light: "#ffe08a", score: 20 },
    { color: "#3dd6c3", dark: "#1e7a70", light: "#8ff5e8", score: 15 },
    { color: "#6ee7b7", dark: "#2e7a5a", light: "#a7f3d0", score: 10 },
  ];

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const fx = new OK.Fx();
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#080b12");
  bgGrad.addColorStop(0.55, "#0a0d10");
  bgGrad.addColorStop(1, "#060709");

  let score = 0;
  let best = 0;
  let lives = 3;
  let level = 1;
  let combo = 0;
  let paddleX = W / 2;
  let targetX = W / 2;
  let wideTimer = 0;
  let serveTimer = 0.9;
  let levelSpeed = 110;
  let bannerTimer = 0;
  let bannerText = "";
  let running = false;
  let over = false;
  let bricks = [];
  let balls = [];
  let powerups = [];

  const keys = { left: false, right: false };

  function paddleWidth() {
    return PADDLE_BASE + (wideTimer > 0 ? 22 : 0);
  }

  function buildLevel(nextLevel) {
    bricks = [];
    const gap = 4;
    const bw = 40;
    const bh = 10;
    const left = 6;
    const top = 38;
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        if (nextLevel > 2 && (r * 8 + c + nextLevel * 3) % 11 === 0) continue;
        bricks.push({
          x: left + c * (bw + gap),
          y: top + r * (bh + gap),
          w: bw,
          h: bh,
          row: r,
          alive: true,
          color: ROWS[r].color,
          dark: ROWS[r].dark,
          light: ROWS[r].light,
          points: ROWS[r].score,
        });
      }
    }
    levelSpeed = 108 + (nextLevel - 1) * 8;
  }

  function resetBall() {
    paddleX = OK.clamp(paddleX, paddleWidth() / 2 + WALL, W - paddleWidth() / 2 - WALL);
    targetX = paddleX;
    balls = [
      {
        x: paddleX,
        y: PADDLE_Y - 9,
        vx: 0,
        vy: 0,
        r: BALL_R,
        stuck: true,
        trail: [],
        dead: false,
      },
    ];
    serveTimer = 0.9;
    combo = 0;
  }

  function resetGame() {
    score = 0;
    lives = 3;
    level = 1;
    combo = 0;
    wideTimer = 0;
    paddleX = W / 2;
    targetX = W / 2;
    bannerTimer = 0;
    bannerText = "";
    over = false;
    bricks = [];
    balls = [];
    powerups = [];
    fx.clear();
    buildLevel(1);
    resetBall();
    best = OK.getBest();
  }

  function startGame() {
    resetGame();
    running = true;
    bannerText = "BÖLÜM 1";
    bannerTimer = 1.1;
  }

  function rankFor(value) {
    if (value >= 3000) return "TUĞLA EFSANESİ";
    if (value >= 1600) return "USTA KIRICI";
    if (value >= 800) return "SAĞLAM BİLEK";
    if (value >= 300) return "ISINDI";
    return "ÇIRAK";
  }

  function endGame() {
    if (over) return;
    over = true;
    running = false;
    fx.addShake(8);
    fx.addFlash(0.5, "#d94b3a");
    OK.audio.noise(0.45, 0.14, 900);
    OK.audio.tone(160, 0.5, "sawtooth", 0.05, 45);
    OK.showOver(score, rankFor(score));
    best = OK.getBest();
  }

  function loseLife() {
    lives -= 1;
    combo = 0;
    wideTimer = 0;
    fx.addShake(7);
    fx.addFlash(0.38, "#d94b3a");
    OK.audio.noise(0.3, 0.12, 1000);
    OK.audio.tone(180, 0.3, "sawtooth", 0.05, 55);
    if (lives <= 0) {
      endGame();
      return;
    }
    bannerText = `CAN ${lives}`;
    bannerTimer = 0.75;
    resetBall();
  }

  function levelUp() {
    level += 1;
    score += 120;
    wideTimer = Math.max(wideTimer, 3);
    bannerText = `BÖLÜM ${level}`;
    bannerTimer = 1.1;
    fx.addFlash(0.24, "#6ee7b7");
    fx.addBurst(W / 2, 125, [C.teal, C.tealHi, C.amberHi], 26, 90);
    OK.audio.tone(440, 0.06, "square", 0.03, 660);
    OK.audio.tone(660, 0.06, "square", 0.03, 880);
    OK.audio.tone(990, 0.09, "square", 0.03, 1320);
    buildLevel(level);
    resetBall();
  }

  function launch() {
    const ball = balls.find((candidate) => candidate.stuck);
    if (!ball) return;
    const angle = OK.rand(-0.56, 0.56);
    ball.vx = Math.sin(angle) * levelSpeed;
    ball.vy = -Math.cos(angle) * levelSpeed;
    ball.stuck = false;
    serveTimer = 0;
    OK.audio.tone(280, 0.06, "square", 0.025, 620);
  }

  function spawnPowerup(x, y) {
    if (Math.random() > 0.16) return;
    powerups.push({
      x,
      y,
      type: Math.random() < 0.62 ? "wide" : "multi",
      vy: 42,
      t: 0,
    });
  }

  function applyPowerup(powerup) {
    if (powerup.type === "wide") {
      wideTimer = 10;
      fx.addFloater(paddleX, PADDLE_Y - 18, "GENİŞ", C.amberHi, 7);
      OK.audio.tone(520, 0.06, "square", 0.03, 780);
      OK.audio.tone(780, 0.08, "square", 0.025, 1040);
    } else {
      const source = balls.find((ball) => !ball.stuck && !ball.dead) || balls[0];
      if (source) {
        for (let i = 0; i < 2; i += 1) {
          const angle = OK.rand(-0.85, 0.85);
          const speed = Math.max(levelSpeed, Math.hypot(source.vx, source.vy));
          balls.push({
            x: source.x,
            y: source.y,
            vx: Math.sin(angle) * speed,
            vy: -Math.abs(Math.cos(angle) * speed),
            r: BALL_R,
            stuck: false,
            trail: [],
            dead: false,
          });
        }
      }
      fx.addFloater(paddleX, PADDLE_Y - 18, "ÜÇ TOP", C.tealHi, 7);
      OK.audio.tone(440, 0.05, "square", 0.03, 660);
      OK.audio.tone(660, 0.05, "square", 0.03, 880);
      OK.audio.tone(880, 0.07, "square", 0.03, 1100);
    }
  }

  function hitBrick(brick, ball) {
    brick.alive = false;
    combo += 1;
    const multiplier = 1 + Math.min(3, Math.floor((combo - 1) / 4));
    const points = brick.points * multiplier;
    score += points;
    const cx = brick.x + brick.w / 2;
    const cy = brick.y + brick.h / 2;

    fx.addBurst(cx, cy, [brick.color, brick.light, "#fff0d0"], 8, 58);
    fx.addFloater(cx, cy, `+${points}`, multiplier > 1 ? C.tealHi : C.amberHi, 7);
    fx.addShake(1.5 + Math.min(2.5, multiplier));
    OK.audio.tone(340 + brick.row * 55, 0.035, "square", 0.022, 520 + brick.row * 70);

    spawnPowerup(cx, cy);

    const dx = ball.x - OK.clamp(ball.x, brick.x, brick.x + brick.w);
    const dy = ball.y - OK.clamp(ball.y, brick.y, brick.y + brick.h);
    if (Math.abs(dx) > Math.abs(dy)) {
      ball.vx = dx >= 0 ? Math.abs(ball.vx) : -Math.abs(ball.vx);
      ball.x = dx >= 0 ? brick.x + brick.w + ball.r : brick.x - ball.r;
    } else if (dy !== 0) {
      ball.vy = dy >= 0 ? Math.abs(ball.vy) : -Math.abs(ball.vy);
      ball.y = dy >= 0 ? brick.y + brick.h + ball.r : brick.y - ball.r;
    } else {
      ball.vy *= -1;
    }
  }

  function bouncePaddle(ball) {
    const pw = paddleWidth();
    const rel = OK.clamp((ball.x - paddleX) / (pw / 2), -1, 1);
    const angle = rel * 1.02;
    const speed = Math.min(230, Math.max(levelSpeed, Math.hypot(ball.vx, ball.vy) * 1.015));
    ball.vx = Math.sin(angle) * speed;
    ball.vy = -Math.abs(Math.cos(angle) * speed);
    ball.y = PADDLE_Y - ball.r - 1;
    combo = 0;
    fx.addBurst(ball.x, PADDLE_Y, [C.amber, C.amberHi], 5, 30);
    fx.addShake(1.2);
    OK.audio.tone(190 + Math.abs(rel) * 80, 0.035, "square", 0.02, 290);
  }

  function updateBall(ball, dt) {
    if (ball.stuck) {
      ball.x = paddleX;
      ball.y = PADDLE_Y - 9;
      ball.trail.length = 0;
      return;
    }

    const speed = Math.hypot(ball.vx, ball.vy) || levelSpeed;
    const steps = Math.max(1, Math.min(5, Math.ceil((speed * dt) / 5)));
    const step = dt / steps;

    for (let s = 0; s < steps; s += 1) {
      ball.x += ball.vx * step;
      ball.y += ball.vy * step;

      if (ball.x - ball.r < WALL) {
        ball.x = WALL + ball.r;
        ball.vx = Math.abs(ball.vx);
      } else if (ball.x + ball.r > W - WALL) {
        ball.x = W - WALL - ball.r;
        ball.vx = -Math.abs(ball.vx);
      }

      if (ball.y - ball.r < TOP) {
        ball.y = TOP + ball.r;
        ball.vy = Math.abs(ball.vy);
      }

      if (ball.vy > 0) {
        const pw = paddleWidth();
        if (
          ball.y + ball.r >= PADDLE_Y &&
          ball.y - ball.r <= PADDLE_Y + PADDLE_H + 2 &&
          ball.x + ball.r >= paddleX - pw / 2 &&
          ball.x - ball.r <= paddleX + pw / 2
        ) {
          bouncePaddle(ball);
        }
      }

      for (const brick of bricks) {
        if (!brick.alive) continue;
        const nx = OK.clamp(ball.x, brick.x, brick.x + brick.w);
        const ny = OK.clamp(ball.y, brick.y, brick.y + brick.h);
        const dx = ball.x - nx;
        const dy = ball.y - ny;
        if (dx * dx + dy * dy <= ball.r * ball.r) {
          hitBrick(brick, ball);
          break;
        }
      }

      if (ball.y - ball.r > H) {
        ball.dead = true;
        break;
      }
    }

    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 7) ball.trail.shift();
  }

  function update(dt) {
    fx.update(dt);
    if (!running) return;

    if (wideTimer > 0) wideTimer = Math.max(0, wideTimer - dt);
    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);

    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir !== 0) targetX += dir * 280 * dt;

    const pw = paddleWidth();
    targetX = OK.clamp(targetX, pw / 2 + WALL, W - pw / 2 - WALL);
    paddleX = OK.lerp(paddleX, targetX, 1 - Math.pow(0.0005, dt));
    paddleX = OK.clamp(paddleX, pw / 2 + WALL, W - pw / 2 - WALL);

    if (balls.length === 1 && balls[0].stuck) {
      serveTimer -= dt;
      if (serveTimer <= 0) launch();
    }

    for (const ball of balls) updateBall(ball, dt);
    balls = balls.filter((ball) => !ball.dead);

    if (balls.length === 0) {
      loseLife();
      return;
    }

    for (let i = powerups.length - 1; i >= 0; i -= 1) {
      const powerup = powerups[i];
      powerup.y += powerup.vy * dt;
      powerup.t += dt;
      const pwNow = paddleWidth();
      if (
        powerup.y + 5 >= PADDLE_Y &&
        powerup.y - 5 <= PADDLE_Y + PADDLE_H + 2 &&
        powerup.x >= paddleX - pwNow / 2 - 6 &&
        powerup.x <= paddleX + pwNow / 2 + 6
      ) {
        applyPowerup(powerup);
        powerups.splice(i, 1);
        continue;
      }
      if (powerup.y > H + 10) powerups.splice(i, 1);
    }

    if (bricks.every((brick) => !brick.alive)) {
      levelUp();
    }
  }

  function drawBackground() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(61,214,195,0.07)";
    ctx.lineWidth = 1;
    for (let x = 18; x < W; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, TOP);
      ctx.lineTo(x + 0.5, H);
      ctx.stroke();
    }
    for (let y = TOP; y < H; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }

    for (let i = 0; i < 40; i += 1) {
      const x = (i * 89 + 11) % W;
      const y = (i * 47 + 13) % H;
      ctx.globalAlpha = 0.06 + ((i * 3) % 8) / 100;
      OK.px(ctx, x, y, 1, 1, "#8ff5e8");
    }
    ctx.globalAlpha = 1;

    OK.px(ctx, 0, TOP - 1, W, 1, "rgba(61,214,195,0.22)");
  }

  function drawHud() {
    OK.text(ctx, "SKOR", 10, 8, { size: 6, color: C.dim });
    OK.text(ctx, OK.pad(score, 6), 10, 16, { size: 9, color: C.ink });

    OK.text(ctx, `BÖLÜM ${level}`, W / 2, 8, { size: 6, color: C.dim, align: "center" });
    for (let i = 0; i < 3; i += 1) {
      const x = W / 2 - 21 + i * 15;
      OK.roundRect(ctx, x, 18, 10, 3, 1.5);
      ctx.fillStyle = i < lives ? C.amber : "rgba(255,210,122,0.18)";
      ctx.fill();
    }

    OK.text(ctx, "REKOR", W - 86, 8, { size: 6, color: C.dim, align: "right" });
    OK.text(ctx, OK.pad(best, 6), W - 86, 16, { size: 9, color: C.amberHi, align: "right" });

    if (combo > 1) {
      OK.text(ctx, `KOMBO x${combo}`, 10, 24, { size: 6, color: C.tealHi });
    } else if (wideTimer > 0) {
      OK.text(ctx, "GENİŞ", 10, 24, { size: 6, color: C.amberHi });
    }
  }

  function drawBricks() {
    for (const brick of bricks) {
      if (!brick.alive) continue;
      OK.px(ctx, brick.x, brick.y, brick.w, brick.h, brick.dark);
      OK.px(ctx, brick.x + 1, brick.y + 1, brick.w - 2, brick.h - 2, brick.color);
      OK.px(ctx, brick.x + 2, brick.y + 2, brick.w - 4, 1, brick.light);
      OK.px(ctx, brick.x + 2, brick.y + brick.h - 2, brick.w - 4, 1, "rgba(0,0,0,0.28)");
    }
  }

  function drawPowerups() {
    for (const powerup of powerups) {
      const color = powerup.type === "wide" ? C.amber : C.teal;
      const letter = powerup.type === "wide" ? "G" : "3";
      const pulse = 0.75 + Math.sin(powerup.t * 10) * 0.25;
      ctx.globalAlpha = pulse;
      OK.roundRect(ctx, powerup.x - 7, powerup.y - 5, 14, 10, 3);
      ctx.fillStyle = "rgba(8,11,18,0.9)";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();
      OK.text(ctx, letter, powerup.x, powerup.y + 1, {
        size: 6,
        color,
        align: "center",
        baseline: "middle",
        shadow: false,
      });
      ctx.globalAlpha = 1;
    }
  }

  function drawPaddle() {
    const pw = paddleWidth();
    const x = paddleX - pw / 2;

    ctx.globalAlpha = 0.16;
    OK.roundRect(ctx, x - 5, PADDLE_Y - 4, pw + 10, 16, 5);
    ctx.fillStyle = C.amber;
    ctx.fill();
    ctx.globalAlpha = 1;

    OK.roundRect(ctx, x, PADDLE_Y, pw, PADDLE_H, 3);
    ctx.fillStyle = C.amber;
    ctx.fill();
    ctx.strokeStyle = C.amberHi;
    ctx.lineWidth = 1;
    ctx.stroke();
    OK.px(ctx, x + 4, PADDLE_Y + 2, pw - 8, 1, "#fff0d0");
    OK.px(ctx, x + 4, PADDLE_Y + PADDLE_H - 2, pw - 8, 1, "#8a5a1e");
    OK.px(ctx, x + pw / 2 - 2, PADDLE_Y + 2, 4, 3, "#1a120a");
  }

  function drawBalls() {
    for (const ball of balls) {
      for (let i = 0; i < ball.trail.length; i += 1) {
        const point = ball.trail[i];
        const alpha = ((i + 1) / ball.trail.length) * 0.25;
        ctx.globalAlpha = alpha;
        OK.px(ctx, point.x - 1, point.y - 1, 2, 2, C.amber);
      }
      ctx.globalAlpha = 1;

      OK.px(ctx, ball.x - 3, ball.y - 1, 6, 2, C.amber);
      OK.px(ctx, ball.x - 1, ball.y - 3, 2, 6, C.amber);
      OK.px(ctx, ball.x - 2, ball.y - 2, 4, 4, "#fff0d0");
      OK.px(ctx, ball.x - 2, ball.y - 2, 1, 1, "#ffffff");
    }
  }

  function drawBanner() {
    if (bannerTimer <= 0) return;
    const alpha = Math.min(1, bannerTimer * 2.2);
    ctx.globalAlpha = alpha;
    OK.text(ctx, bannerText, W / 2, 150, {
      size: 14,
      color: C.amberHi,
      align: "center",
      baseline: "middle",
    });
    ctx.globalAlpha = 1;
  }

  function draw() {
    const shifted = fx.begin(ctx);
    drawBackground();
    drawHud();
    drawBricks();
    drawPowerups();
    drawPaddle();
    drawBalls();
    drawBanner();
    fx.draw(ctx);
    fx.end(ctx, shifted);
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") {
      keys.left = true;
      event.preventDefault();
    } else if (key === "arrowright" || key === "d") {
      keys.right = true;
      event.preventDefault();
    } else if (key === " " || key === "arrowup" || key === "w") {
      event.preventDefault();
      if (serveTimer > 0.05) serveTimer = 0.05;
    }
  });

  window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") keys.left = false;
    if (key === "arrowright" || key === "d") keys.right = false;
  });

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !running) return;
    targetX = OK.canvasPoint(canvas, event).x;
  });

  OK.bindPointer(canvas, {
    onDown(point) {
      if (!running) return;
      targetX = point.x;
      if (serveTimer > 0.05) serveTimer = 0.05;
    },
    onMove(point) {
      if (!running) return;
      targetX = point.x;
    },
  });

  resetGame();

  OK.init({
    slug: "tugla-kir",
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
      get balls() {
        return balls.map((ball) => ({
          x: Math.round(ball.x),
          y: Math.round(ball.y),
          vx: Math.round(ball.vx),
          vy: Math.round(ball.vy),
          stuck: ball.stuck,
        }));
      },
      get bricksLeft() {
        return bricks.filter((brick) => brick.alive).length;
      },
      get level() {
        return level;
      },
      get lives() {
        return lives;
      },
      get combo() {
        return combo;
      },
      get paddleX() {
        return Math.round(paddleX);
      },
      get wideTimer() {
        return Number(wideTimer.toFixed(2));
      },
      launch,
      buildLevel,
      resetGame,
    },
  });

  best = OK.getBest();
  OK.loop((dt) => {
    update(dt);
    draw();
  });
})();
