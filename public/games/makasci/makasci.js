/* Makasçı — OyunKöşe için özgün retro ray-makas oyunu.
 * Tek dosya, harici görsel yok. Tüm piksel sanatı canvas ile çizilir.
 */
(() => {
  "use strict";

  // ---------------------------------------------------------------- sabitler
  const W = 360;
  const H = 225;
  const LANES = [90, 180, 270];
  const TRAIN_TOP = 150;
  const BASE_SPEED = 84;
  const MAX_SPEED = 210;
  const ACCEL = 6.5;
  const COMBO_TIME = 5;
  const BEST_KEY = "oyunkose:best:makasci";
  const MUTE_KEY = "oyunkose:makasci:muted";

  const C = {
    amber: "#e8a33d",
    amberHi: "#ffd27a",
    amberDim: "#8a5a1e",
    text: "#fff0d0",
    dim: "#b7a488",
    makas: "#6ee7b7",
    signal: "#d94b3a",
    coal: "#8b949c",
    coalHi: "#d7dde3",
    gold: "#f2c14e",
    goldHi: "#fff0b0",
    smoke: "#4a443c",
  };

  // ---------------------------------------------------------------- dom
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const el = (id) => document.getElementById(id);
  const overlayIds = ["menu", "over", "pause"];

  // ---------------------------------------------------------------- durum
  let state = "menu"; // menu | playing | paused | over
  let time = 0;
  let last = performance.now();

  let elapsed = 0;
  let speed = BASE_SPEED;
  let scroll = 0;
  let score = 0;
  let combo = 0;
  let comboTimer = 0;
  let best = readNumber(BEST_KEY);
  let muted = readBool(MUTE_KEY);

  let trainX = LANES[1];
  let targetLane = 1;

  let spawnTimer = 0.9;
  let smokeTimer = 0;
  let chugTimer = 0;
  let shake = 0;
  let flash = 0;
  let overTimer = 0;
  let overlayShown = false;
  let newRecord = false;
  let lastFinal = 0;
  let submitted = false;

  let obstacles = [];
  let pickups = [];
  let particles = [];
  let floaters = [];
  let switchFx = [];
  let props = [];
  let speckles = [];

  // ---------------------------------------------------------------- yardımcı
  function readNumber(key) {
    try {
      const raw = window.localStorage.getItem(key);
      const value = Number(raw ?? "0");
      return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    } catch {
      return 0;
    }
  }

  function readBool(key) {
    try {
      return window.localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  }

  function writeLocal(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      /* localStorage kapalı olabilir */
    }
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function pad(value, length = 6) {
    return String(Math.max(0, Math.floor(value))).padStart(length, "0").slice(-length);
  }

  function multiplier() {
    return 1 + Math.min(4, Math.floor(combo / 4));
  }

  function px(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function shadowText(text, x, y, color, align = "left", size = 8) {
    ctx.font = `${size}px "Press Start 2P", ui-monospace, monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  // ---------------------------------------------------------------- ses
  let ac = null;

  function ensureAudio() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ac = new AC();
      }
      if (ac && ac.state === "suspended") ac.resume().catch(() => {});
    } catch {
      ac = null;
    }
  }

  function tone(freq, dur, type, gain, slide) {
    if (muted || !ac) return;
    try {
      const t0 = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, t0);
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      /* ses çalınamadı */
    }
  }

  function noiseBurst(dur, gain, cutoff) {
    if (muted || !ac) return;
    try {
      const len = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, len, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      }
      const src = ac.createBufferSource();
      src.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = cutoff || 900;
      const g = ac.createGain();
      g.gain.value = gain;
      src.connect(filter);
      filter.connect(g);
      g.connect(ac.destination);
      src.start();
    } catch {
      /* ses çalınamadı */
    }
  }

  const sfx = {
    switch: () => tone(480, 0.05, "square", 0.035, 240),
    bump: () => tone(170, 0.04, "square", 0.018, 120),
    coal: () => {
      tone(760, 0.05, "square", 0.03);
      tone(1040, 0.05, "square", 0.022);
    },
    gold: () => {
      tone(660, 0.06, "square", 0.03);
      tone(880, 0.06, "square", 0.028);
      tone(1320, 0.09, "square", 0.026);
    },
    makas: () => {
      tone(900, 0.1, "triangle", 0.04, 1600);
      tone(1400, 0.06, "square", 0.02);
    },
    chug: () => tone(82, 0.05, "sine", 0.022, 70),
    crash: () => {
      noiseBurst(0.4, 0.14, 1100);
      tone(170, 0.45, "sawtooth", 0.06, 45);
    },
  };

  // ---------------------------------------------------------------- arka plan
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#0b0910");
  bgGrad.addColorStop(0.36, "#120d0b");
  bgGrad.addColorStop(1, "#080605");

  const topFade = ctx.createLinearGradient(0, 0, 0, 46);
  topFade.addColorStop(0, "rgba(10,7,5,0.96)");
  topFade.addColorStop(0.7, "rgba(10,7,5,0.55)");
  topFade.addColorStop(1, "rgba(10,7,5,0)");

  const botFade = ctx.createLinearGradient(0, H - 30, 0, H);
  botFade.addColorStop(0, "rgba(7,5,4,0)");
  botFade.addColorStop(1, "rgba(7,5,4,0.9)");

  function initScenery() {
    speckles = [];
    for (let i = 0; i < 70; i += 1) {
      speckles.push({ x: rand(0, W), y: rand(0, H), a: rand(0.05, 0.2) });
    }
    props = [];
    for (let i = 0; i < 8; i += 1) {
      props.push(newProp(rand(-20, H)));
    }
  }

  function newProp(y) {
    const left = Math.random() < 0.5;
    return {
      x: left ? rand(16, 48) : rand(W - 48, W - 16),
      y,
      type: pick(["lamp", "barrel", "crate", "signal"]),
      phase: rand(0, Math.PI * 2),
    };
  }

  function updateProps(dt, spd) {
    for (const p of props) {
      p.y += spd * 0.9 * dt;
      if (p.y > H + 34) {
        const fresh = newProp(-30 - rand(0, 90));
        p.x = fresh.x;
        p.type = fresh.type;
        p.phase = fresh.phase;
        p.y = fresh.y;
      }
    }
  }

  function drawProps() {
    for (const p of props) {
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      if (p.type === "lamp") {
        px(x - 1, y, 2, 18, "#2a2318");
        px(x - 4, y - 6, 8, 5, "#2a2318");
        const on = Math.sin(time * 3 + p.phase) > -0.4;
        if (on) {
          px(x - 8, y - 12, 16, 16, "rgba(232,163,61,0.06)");
          px(x - 5, y - 9, 10, 10, "rgba(232,163,61,0.12)");
          px(x - 3, y - 7, 6, 6, "#ffd27a");
          px(x - 2, y - 6, 4, 4, "#fff4c8");
        }
      } else if (p.type === "barrel") {
        px(x - 5, y - 2, 10, 13, "#4a3320");
        px(x - 5, y - 2, 10, 2, "#664628");
        px(x - 5, y + 3, 10, 2, "#2e2012");
        px(x - 5, y + 8, 10, 2, "#2e2012");
      } else if (p.type === "crate") {
        px(x - 6, y - 4, 12, 12, "#3a2c1d");
        px(x - 6, y - 4, 12, 2, "#4d3a25");
        px(x - 6, y + 4, 12, 2, "#291f14");
        px(x - 1, y - 4, 2, 12, "#291f14");
      } else {
        px(x - 1, y - 2, 2, 20, "#2a2318");
        px(x - 4, y - 10, 8, 8, "#3a2c1d");
        if (Math.sin(time * 4 + p.phase) > 0) {
          px(x - 2, y - 8, 4, 4, C.signal);
        } else {
          px(x - 2, y - 8, 4, 4, "#5a241c");
        }
      }
    }
  }

  function drawBackground() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    for (const s of speckles) {
      const y = (s.y + scroll * 0.55) % (H + 10);
      ctx.fillStyle = `rgba(120,96,62,${s.a})`;
      ctx.fillRect(s.x | 0, y | 0, 1, 1);
    }

    ctx.fillStyle = "rgba(0,0,0,0.26)";
    ctx.fillRect(0, 0, 20, H);
    ctx.fillRect(W - 20, 0, 20, H);
  }

  function drawRails() {
    const tieGap = 14;
    const offset = ((scroll % tieGap) + tieGap) % tieGap;

    for (let i = 0; i < LANES.length; i += 1) {
      const cx = LANES[i];
      px(cx - 30, 0, 60, H, "#17120b");
      px(cx - 30, 0, 2, H, "#0f0b07");
      px(cx + 28, 0, 2, H, "#0f0b07");

      for (let y = -tieGap + offset; y < H + tieGap; y += tieGap) {
        px(cx - 23, y, 46, 3, "#3a2c1d");
        px(cx - 23, y, 46, 1, "#4a3a26");
        px(cx - 23, y + 3, 46, 1, "#241a10");
      }

      px(cx - 18, 0, 2, H, "#6f5f42");
      px(cx + 16, 0, 2, H, "#6f5f42");
      px(cx - 18, 0, 1, H, "#a8946a");
      px(cx + 16, 0, 1, H, "#a8946a");
    }
  }

  // ---------------------------------------------------------------- nesneler
  function newSpawnInterval() {
    return Math.max(0.7, 1.32 - elapsed * 0.018);
  }

  function spawnRow() {
    const order = [0, 1, 2];
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    const two = elapsed > 8 && Math.random() < 0.46;
    const count = two ? 2 : 1;
    const obstacleLanes = order.slice(0, count);
    const freeLanes = order.slice(count);
    const y = -32;

    for (const lane of obstacleLanes) {
      const roll = Math.random();
      const type = roll < 0.5 ? "crate" : roll < 0.82 ? "rock" : "barrier";
      obstacles.push({
        lane,
        x: LANES[lane],
        y: y - rand(0, 8),
        w: 28,
        h: 22,
        type,
        makas: false,
      });
    }

    if (freeLanes.length && Math.random() < 0.86) {
      const lane = pick(freeLanes);
      const gold = Math.random() < 0.12;
      pickups.push({
        lane,
        x: LANES[lane],
        y: y + 4,
        type: gold ? "gold" : "coal",
        phase: rand(0, Math.PI * 2),
      });
    }

    if (freeLanes.length > 1 && Math.random() < 0.28) {
      const lane = freeLanes[1];
      pickups.push({
        lane,
        x: LANES[lane],
        y: y + 4,
        type: "coal",
        phase: rand(0, Math.PI * 2),
      });
    }
  }

  function checkCollisions() {
    const front = TRAIN_TOP + 8;
    const back = TRAIN_TOP + 52;

    for (let i = obstacles.length - 1; i >= 0; i -= 1) {
      const o = obstacles[i];
      if (o.lane === targetLane && o.y + o.h > front && o.y < back) {
        crash(o);
        return;
      }
      if (o.y > H + 30) obstacles.splice(i, 1);
    }

    for (let i = pickups.length - 1; i >= 0; i -= 1) {
      const p = pickups[i];
      if (p.lane === targetLane && p.y + 12 > front && p.y < back) {
        collect(p);
        pickups.splice(i, 1);
        continue;
      }
      if (p.y > H + 24) pickups.splice(i, 1);
    }
  }

  function collect(p) {
    const base = p.type === "gold" ? 50 : 10;
    combo += 1;
    comboTimer = COMBO_TIME;
    const gained = base * multiplier();
    score += gained;
    const color = p.type === "gold" ? C.goldHi : C.coalHi;
    addFloater(p.x, p.y - 8, `+${gained}`, color);
    for (let i = 0; i < 9; i += 1) spawnSpark(p.x, p.y + 6, color, 70);
    if (p.type === "gold") sfx.gold();
    else sfx.coal();
  }

  function checkMakas(oldLane, newLane) {
    for (const o of obstacles) {
      if (o.lane !== oldLane || o.makas) continue;
      if (o.y > TRAIN_TOP - 52 && o.y < TRAIN_TOP + 12) {
        o.makas = true;
        combo += 1;
        comboTimer = COMBO_TIME;
        const bonus = 25 * multiplier();
        score += bonus;
        addFloater((LANES[oldLane] + LANES[newLane]) / 2, TRAIN_TOP + 2, `MAKAS! +${bonus}`, C.makas);
        flash = Math.max(flash, 0.32);
        shake = Math.max(shake, 2.4);
        sfx.makas();
        break;
      }
    }
  }

  function crash(o) {
    if (state !== "playing") return;
    state = "over";
    overTimer = 0.9;
    overlayShown = false;
    shake = 8;
    flash = 0.5;
    burst(trainX, TRAIN_TOP + 22, 36);
    addFloater(trainX, TRAIN_TOP - 6, "ÇARPTI!", C.signal);
    sfx.crash();

    const final = Math.floor(score);
    const previousBest = best;
    lastFinal = final;
    if (final > best) {
      best = final;
      writeLocal(BEST_KEY, best);
    }
    newRecord = final > 0 && final > previousBest;
    if (!submitted) {
      submitted = true;
      submitScore(final);
    }
    void o;
  }

  function submitScore(value) {
    try {
      const origin =
        window.location.origin && window.location.origin !== "null" ? window.location.origin : "*";
      window.parent.postMessage({ type: "oyunkose:score", value: Math.max(0, Math.floor(value)) }, origin);
    } catch {
      /* üst pencere yoksa sorun değil */
    }
  }

  function rankFor(value) {
    if (value < 150) return "ÇIRAK MAKASÇI";
    if (value < 300) return "TECRÜBELİ MAKASÇI";
    if (value < 500) return "USTA MAKASÇI";
    if (value < 800) return "DEMİRYOLU ŞEFİ";
    return "HAT EFSANESİ";
  }

  // ---------------------------------------------------------------- parçacıklar
  function spawnSmoke() {
    const x = trainX + rand(-2, 2);
    const y = TRAIN_TOP + 8;
    particles.push({
      type: "smoke",
      x,
      y,
      vx: rand(-6, 6),
      vy: rand(14, 30),
      life: 0,
      max: rand(0.8, 1.5),
      size: rand(2, 4),
      color: C.smoke,
      alpha: 0.5,
      front: false,
    });
  }

  function spawnSpark(x, y, color, power) {
    const angle = rand(0, Math.PI * 2);
    const sp = rand(power * 0.3, power);
    particles.push({
      type: "spark",
      x,
      y,
      vx: Math.cos(angle) * sp,
      vy: Math.sin(angle) * sp - 20,
      gravity: 150,
      life: 0,
      max: rand(0.25, 0.6),
      size: 1 + (Math.random() < 0.4 ? 1 : 0),
      color,
      alpha: 1,
      front: true,
    });
  }

  function burst(x, y, count) {
    const colors = ["#e8a33d", "#ffd27a", "#7a4a12", "#c9b28a", "#3a2c1d", "#d94b3a"];
    for (let i = 0; i < count; i += 1) {
      const angle = rand(0, Math.PI * 2);
      const sp = rand(35, 145);
      particles.push({
        type: "debris",
        x,
        y,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp - 50,
        gravity: 190,
        life: 0,
        max: rand(0.45, 1.15),
        size: 2 + (Math.random() < 0.5 ? 1 : 0),
        color: pick(colors),
        alpha: 1,
        front: true,
      });
    }
    for (let i = 0; i < Math.floor(count / 2); i += 1) {
      particles.push({
        type: "smoke",
        x: x + rand(-10, 10),
        y: y + rand(-8, 8),
        vx: rand(-24, 24),
        vy: rand(-30, 10),
        life: 0,
        max: rand(0.7, 1.4),
        size: rand(3, 6),
        color: "#3a342e",
        alpha: 0.55,
        front: false,
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.max) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
    }
  }

  function drawParticles(front) {
    for (const p of particles) {
      if (Boolean(p.front) !== front) continue;
      const k = 1 - p.life / p.max;
      ctx.globalAlpha = Math.max(0, k) * (p.alpha ?? 1);
      if (p.type === "smoke") {
        const s = p.size + p.life * 5;
        px(p.x - s / 2, p.y - s / 2, s, s, p.color);
      } else {
        px(p.x, p.y, p.size, p.size, p.color);
      }
    }
    ctx.globalAlpha = 1;
  }

  function addFloater(x, y, text, color) {
    floaters.push({ x, y, text, color, life: 0, max: 0.9 });
  }

  function updateFloaters(dt) {
    for (let i = floaters.length - 1; i >= 0; i -= 1) {
      const f = floaters[i];
      f.life += dt;
      f.y -= 24 * dt;
      if (f.life >= f.max) floaters.splice(i, 1);
    }
  }

  function drawFloaters() {
    for (const f of floaters) {
      const k = 1 - f.life / f.max;
      ctx.globalAlpha = Math.max(0, k);
      shadowText(f.text, f.x, f.y, f.color, "center", 8);
    }
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- çizim
  function drawSwitchFx() {
    for (const s of switchFx) {
      const k = s.life / s.max;
      const x1 = LANES[s.from];
      const x2 = LANES[s.to];
      ctx.globalAlpha = Math.max(0, k) * 0.85;
      for (let i = 0; i <= 7; i += 1) {
        const u = i / 7;
        px(x1 + (x2 - x1) * u - 9, TRAIN_TOP + 14 + u * 38, 18, 2, C.amber);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawPickups() {
    for (const p of pickups) {
      const bob = Math.sin(time * 5 + p.phase) * 1.6;
      const x = p.x;
      const y = p.y + bob;
      if (p.type === "gold") {
        px(x - 12, y + 1, 24, 12, "rgba(242,193,78,0.08)");
        px(x - 7, y + 4, 14, 7, C.gold);
        px(x - 5, y + 2, 10, 2, C.goldHi);
        px(x - 3, y + 6, 6, 2, "#b8862a");
        px(x + 7, y, 2, 2, C.goldHi);
      } else {
        px(x - 8, y + 1, 16, 10, "rgba(139,148,156,0.08)");
        px(x - 6, y + 2, 12, 9, "#2b3238");
        px(x - 4, y, 8, 3, C.coal);
        px(x - 2, y + 3, 3, 2, C.coalHi);
        px(x + 5, y - 1, 2, 2, C.coalHi);
      }
    }
  }

  function drawObstacles() {
    for (const o of obstacles) {
      const x = o.x;
      const y = o.y;

      if (o.type === "crate") {
        px(x - 14, y, 28, 22, "#6b4423");
        px(x - 14, y, 28, 2, "#8a5a2a");
        px(x - 12, y + 3, 24, 16, "#7a4e26");
        px(x - 12, y + 3, 2, 16, "#4a2f16");
        px(x + 10, y + 3, 2, 16, "#4a2f16");
        px(x - 12, y + 10, 24, 2, "#4a2f16");
        px(x - 3, y - 4, 6, 3, Math.sin(time * 9 + x) > 0 ? C.signal : "#5a241c");
      } else if (o.type === "rock") {
        px(x - 13, y + 5, 26, 15, "#4a453f");
        px(x - 10, y + 1, 20, 7, "#5d5750");
        px(x - 5, y + 2, 9, 4, "#7b746a");
        px(x - 13, y + 17, 26, 3, "#332f2a");
        px(x - 2, y - 3, 5, 3, Math.sin(time * 9 + x) > 0 ? C.signal : "#5a241c");
      } else {
        px(x - 15, y + 4, 30, 5, "#c9b28a");
        px(x - 15, y + 4, 8, 5, C.signal);
        px(x - 1, y + 4, 8, 5, C.signal);
        px(x + 7, y + 4, 8, 5, "#c9b28a");
        px(x - 11, y + 9, 3, 12, "#3a2c1d");
        px(x + 8, y + 9, 3, 12, "#3a2c1d");
        px(x - 1, y - 4, 5, 3, Math.sin(time * 9 + x) > 0 ? C.signal : "#5a241c");
      }
    }
  }

  function drawTrain() {
    const x = Math.round(trainX);
    const bob = state === "playing" ? Math.round(Math.sin(time * 16) * 1) : 0;
    const top = TRAIN_TOP + bob;

    // fener huzmesi
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = C.amberHi;
    ctx.beginPath();
    ctx.moveTo(x - 7, top);
    ctx.lineTo(x - 26, top - 54);
    ctx.lineTo(x + 26, top - 54);
    ctx.lineTo(x + 7, top);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // gölge
    px(x - 17, top + 54, 34, 5, "rgba(0,0,0,0.4)");

    // vagon / kömür
    px(x - 13, top + 36, 26, 20, "#241a12");
    px(x - 11, top + 38, 22, 8, "#0f0c09");
    px(x - 9, top + 39, 5, 3, "#2b3238");
    px(x - 1, top + 40, 6, 3, "#2b3238");
    px(x + 5, top + 38, 4, 4, C.coal);
    px(x - 13, top + 36, 26, 2, "#3a2c1d");

    // kazan / gövde
    px(x - 14, top + 8, 28, 28, "#2c2118");
    px(x - 11, top + 10, 22, 24, "#3a2a1c");
    px(x - 11, top + 16, 22, 2, C.amberDim);
    px(x - 11, top + 24, 22, 2, C.amberDim);
    px(x - 5, top + 12, 10, 6, "#c98a2a");
    px(x - 3, top + 13, 6, 3, "#e8b25a");

    // kabin
    px(x - 15, top + 28, 30, 9, "#241a12");
    px(x - 12, top + 29, 8, 5, "#ffd27a");
    px(x + 4, top + 29, 8, 5, "#ffd27a");
    px(x - 12, top + 34, 24, 2, "#1a120c");

    // ön tampon / cowcatcher
    px(x - 12, top + 2, 24, 7, "#1a120c");
    px(x - 9, top + 0, 18, 3, "#2c2118");
    px(x - 7, top - 2, 14, 3, "#1a120c");

    // far
    px(x - 3, top + 4, 6, 4, "#ffe6a8");
    px(x - 1, top + 5, 2, 2, "#ffffff");

    // baca
    px(x - 5, top + 7, 10, 5, "#141010");
    px(x - 3, top + 8, 6, 2, "#4a443c");

    // yan tekerler
    px(x - 16, top + 20, 4, 9, "#0f0c09");
    px(x + 12, top + 20, 4, 9, "#0f0c09");
    px(x - 16, top + 39, 4, 7, "#0f0c09");
    px(x + 12, top + 39, 4, 7, "#0f0c09");
    px(x - 16, top + 18, 2, 2, C.amber);
    px(x + 14, top + 18, 2, 2, C.amber);
  }

  function drawHUD() {
    if (state === "menu") return;

    shadowText("SKOR", 8, 8, C.amber);
    shadowText(pad(score), 8, 19, C.text);

    if (combo > 0) {
      const mult = multiplier();
      shadowText(`KOMBO x${combo}`, 8, 34, mult > 1 ? C.amberHi : C.makas);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(8, 45, 64, 4);
      ctx.fillStyle = C.makas;
      ctx.fillRect(8, 45, Math.round(64 * clamp(comboTimer / COMBO_TIME, 0, 1)), 4);
      if (mult > 1) shadowText(`x${mult}`, 78, 34, C.amber);
    }
  }

  function drawVignette() {
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = botFade;
    ctx.fillRect(0, H - 30, W, 30);
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save();
    if (shake > 0.3) {
      const sx = Math.round((Math.random() - 0.5) * shake);
      const sy = Math.round((Math.random() - 0.5) * shake);
      ctx.translate(sx, sy);
    }

    drawBackground();
    drawProps();
    drawRails();
    drawSwitchFx();
    drawParticles(false);
    drawPickups();
    drawObstacles();
    drawTrain();
    drawParticles(true);
    drawFloaters();

    ctx.restore();

    drawVignette();
    drawHUD();

    if (flash > 0) {
      ctx.fillStyle = `rgba(255,210,122,${Math.min(0.5, flash * 0.5)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---------------------------------------------------------------- döngü
  function updateFx(dt) {
    if (shake > 0) shake = Math.max(0, shake - dt * 26);
    if (flash > 0) flash = Math.max(0, flash - dt * 2.4);
    for (let i = switchFx.length - 1; i >= 0; i -= 1) {
      switchFx[i].life -= dt;
      if (switchFx[i].life <= 0) switchFx.splice(i, 1);
    }
  }

  function updatePlaying(dt) {
    elapsed += dt;
    speed = Math.min(MAX_SPEED, BASE_SPEED + elapsed * ACCEL);
    scroll += speed * dt;
    score += speed * dt * 0.08;

    if (combo > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 0;
        comboTimer = 0;
      }
    }

    const tx = LANES[targetLane];
    trainX += (tx - trainX) * Math.min(1, dt * 22);
    if (Math.abs(tx - trainX) < 0.35) trainX = tx;

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnRow();
      spawnTimer = newSpawnInterval();
    }

    for (const o of obstacles) o.y += speed * dt;
    for (const p of pickups) p.y += speed * dt;

    smokeTimer -= dt;
    if (smokeTimer <= 0) {
      spawnSmoke();
      smokeTimer = 0.07 + Math.random() * 0.04;
    }

    chugTimer -= dt;
    if (chugTimer <= 0) {
      sfx.chug();
      chugTimer = Math.max(0.15, 0.42 - speed / 900);
    }

    checkCollisions();
    updateProps(dt, speed);
  }

  function updateMenu(dt) {
    scroll += 26 * dt;
    smokeTimer -= dt;
    if (smokeTimer <= 0) {
      spawnSmoke();
      smokeTimer = 0.2;
    }
    trainX += (LANES[1] - trainX) * Math.min(1, dt * 5);
    updateProps(dt, 26);
  }

  function updateOver(dt) {
    overTimer -= dt;
    if (overTimer <= 0 && !overlayShown) {
      overlayShown = true;
      showOver();
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += dt;

    if (state === "playing") {
      updatePlaying(dt);
      updateParticles(dt);
      updateFloaters(dt);
      updateFx(dt);
    } else if (state === "menu") {
      updateMenu(dt);
      updateParticles(dt);
      updateFloaters(dt);
      updateFx(dt);
    } else if (state === "over") {
      updateOver(dt);
      updateParticles(dt);
      updateFloaters(dt);
      updateFx(dt);
    }

    render();
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- durum geçişi
  function hideAllOverlays() {
    for (const id of overlayIds) el(id).classList.add("hidden");
  }

  function showOnly(id) {
    hideAllOverlays();
    el(id).classList.remove("hidden");
  }

  function resetGame() {
    elapsed = 0;
    speed = BASE_SPEED;
    score = 0;
    combo = 0;
    comboTimer = 0;
    trainX = LANES[1];
    targetLane = 1;
    spawnTimer = 0.95;
    smokeTimer = 0;
    chugTimer = 0.2;
    shake = 0;
    flash = 0;
    overTimer = 0;
    overlayShown = false;
    newRecord = false;
    submitted = false;
    obstacles = [];
    pickups = [];
    particles = [];
    floaters = [];
    switchFx = [];
  }

  function startGame() {
    ensureAudio();
    resetGame();
    state = "playing";
    hideAllOverlays();
    addFloater(LANES[1], TRAIN_TOP - 26, "BAŞLA!", C.amberHi);
    last = performance.now();
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused";
    showOnly("pause");
    el("pauseBtn").textContent = ">";
  }

  function resumeGame() {
    if (state !== "paused") return;
    state = "playing";
    hideAllOverlays();
    el("pauseBtn").textContent = "II";
    last = performance.now();
  }

  function toMenu() {
    resetGame();
    state = "menu";
    showOnly("menu");
    el("pauseBtn").textContent = "II";
  }

  function showOver() {
    el("finalScore").textContent = String(lastFinal);
    el("finalBest").textContent = String(best);
    const rank = rankFor(lastFinal);
    const line = el("rankLine");
    line.textContent = newRecord ? `YENİ REKOR! · ${rank}` : rank;
    line.classList.toggle("record", newRecord);
    showOnly("over");
    el("pauseBtn").textContent = "II";
  }

  function move(dir) {
    if (state !== "playing") return;
    const old = targetLane;
    const next = clamp(old + dir, 0, 2);
    if (next === old) {
      sfx.bump();
      return;
    }
    targetLane = next;
    checkMakas(old, next);
    switchFx.push({ from: old, to: next, life: 0.34, max: 0.34 });
    for (let i = 0; i < 6; i += 1) {
      spawnSpark(LANES[next] + rand(-10, 10), TRAIN_TOP + 34 + rand(0, 10), C.amberHi, 60);
    }
    sfx.switch();
  }

  function togglePause() {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }

  function toggleMute() {
    muted = !muted;
    writeLocal(MUTE_KEY, muted ? "1" : "0");
    const btn = el("muteBtn");
    btn.classList.toggle("off", muted);
    btn.textContent = muted ? "SES×" : "SES";
    btn.setAttribute("aria-label", muted ? "Sesi aç" : "Sesi kapat");
    if (!muted) {
      ensureAudio();
      sfx.switch();
    }
  }

  // ---------------------------------------------------------------- olaylar
  function bindEvents() {
    el("startBtn").addEventListener("click", startGame);
    el("againBtn").addEventListener("click", startGame);
    el("resumeBtn").addEventListener("click", resumeGame);
    el("quitBtn").addEventListener("click", toMenu);
    el("pauseBtn").addEventListener("click", togglePause);
    el("muteBtn").addEventListener("click", toggleMute);

    const left = el("leftBtn");
    const right = el("rightBtn");
    left.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      move(-1);
    });
    right.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      move(1);
    });

    document.addEventListener("keydown", (e) => {
      const key = e.key;
      if (key === " " || key.startsWith("Arrow")) e.preventDefault();

      if (state === "playing") {
        if (key === "ArrowLeft" || key === "a" || key === "A") move(-1);
        else if (key === "ArrowRight" || key === "d" || key === "D") move(1);
        else if (key === "p" || key === "P" || key === "Escape") pauseGame();
        else if (key === "m" || key === "M") toggleMute();
      } else if (state === "paused") {
        if (key === "p" || key === "P" || key === "Escape" || key === " ") resumeGame();
        else if (key === "m" || key === "M") toggleMute();
      } else if (state === "menu" || state === "over") {
        if (key === " " || key === "Enter") startGame();
        else if (key === "m" || key === "M") toggleMute();
      }
    });

    let downX = null;
    canvas.addEventListener("pointerdown", (e) => {
      if (state !== "playing") return;
      downX = e.clientX;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* yoksay */
      }
    });
    canvas.addEventListener("pointerup", (e) => {
      if (state !== "playing" || downX === null) {
        downX = null;
        return;
      }
      const dx = e.clientX - downX;
      if (Math.abs(dx) > 18) {
        move(dx < 0 ? -1 : 1);
      } else {
        const rect = canvas.getBoundingClientRect();
        move(e.clientX - rect.left < rect.width / 2 ? -1 : 1);
      }
      downX = null;
    });
    canvas.addEventListener("pointercancel", () => {
      downX = null;
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state === "playing") pauseGame();
    });

    window.addEventListener("blur", () => {
      if (state === "playing") pauseGame();
    });
  }

  // ---------------------------------------------------------------- başlat
  function init() {
    initScenery();
    bindEvents();

    if (
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0
    ) {
      document.body.classList.add("touch");
    }

    el("muteBtn").classList.toggle("off", muted);
    el("muteBtn").textContent = muted ? "SES×" : "SES";

    resetGame();
    state = "menu";
    showOnly("menu");

    // QA: yalnızca ?debug=1 ile açılan salt-okunur durum köprüsü.
    try {
      if (new URLSearchParams(window.location.search).has("debug")) {
        window.__makasci = {
          get state() {
            return state;
          },
          get score() {
            return Math.floor(score);
          },
          get lane() {
            return targetLane;
          },
          get combo() {
            return combo;
          },
          get elapsed() {
            return elapsed;
          },
          get speed() {
            return speed;
          },
          get best() {
            return best;
          },
          get entities() {
            return {
              obstacles: obstacles.map((o) => ({ lane: o.lane, y: Math.round(o.y), type: o.type })),
              pickups: pickups.map((p) => ({ lane: p.lane, y: Math.round(p.y), type: p.type })),
            };
          },
        };
      }
    } catch {
      /* debug köprüsü kurulamadı */
    }

    requestAnimationFrame(frame);
  }

  init();
})();
