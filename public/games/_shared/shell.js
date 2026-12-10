/* OyunKöşe ortak oyun yardımcıları.
 * Oyunlar aynı menü, skor köprüsü, ses ve dokunmatik davranışı paylaşır.
 * Harici kütüphane yoktur.
 */
(() => {
  "use strict";

  const W = 360;
  const H = 225;
  const el = (id) => document.getElementById(id);
  const overlayIds = ["menu", "over", "pause"];

  let cfg = {};
  let phase = "menu";
  let slug = "game";
  let muted = false;
  let best = 0;
  let bound = false;
  let ac = null;

  function storageGet(key, fallback) {
    try {
      return window.localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      /* localStorage kapalı olabilir */
    }
  }

  function getNumber(key, fallback = 0) {
    const value = Number(storageGet(key, fallback));
    return Number.isFinite(value) ? value : fallback;
  }

  function getBool(key, fallback = false) {
    return storageGet(key, fallback ? "1" : "0") === "1";
  }

  function setBool(key, value) {
    storageSet(key, value ? "1" : "0");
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

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function pad(value, length = 6) {
    return String(Math.max(0, Math.floor(value))).padStart(length, "0").slice(-length);
  }

  function format(value) {
    try {
      return Math.max(0, Math.floor(value)).toLocaleString("tr-TR");
    } catch {
      return String(Math.max(0, Math.floor(value)));
    }
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.max(1, Math.round(w)),
      Math.max(1, Math.round(h)),
    );
  }

  function roundRect(ctx, x, y, w, h, radius) {
    const r = Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function text(ctx, value, x, y, options = {}) {
    const {
      color = "#f4e6cf",
      size = 8,
      align = "left",
      baseline = "top",
      shadow = true,
    } = options;
    ctx.font = `${size}px "Press Start 2P", ui-monospace, monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (shadow) {
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillText(String(value), x + 1, y + 1);
    }
    ctx.fillStyle = color;
    ctx.fillText(String(value), x, y);
  }

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * W,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * H,
    };
  }

  function isTouch() {
    return (navigator.maxTouchPoints || 0) > 0 || window.matchMedia("(pointer: coarse)").matches;
  }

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

  function tone(freq, dur, type = "square", gain = 0.03, slide) {
    if (muted || !ac) return;
    try {
      const t0 = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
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

  function noise(dur = 0.3, gain = 0.12, cutoff = 900) {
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
      filter.frequency.value = cutoff;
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

  function updateMuteButton() {
    const button = el("muteBtn");
    if (!button) return;
    button.textContent = "SES";
    button.classList.toggle("off", muted);
    button.setAttribute("aria-pressed", String(muted));
    button.setAttribute("aria-label", muted ? "Sesi aç" : "Sesi kapat");
  }

  const audio = {
    unlock: ensureAudio,
    tone,
    noise,
    get muted() {
      return muted;
    },
    setMuted(value) {
      muted = Boolean(value);
      setBool(`oyunkose:${slug}:muted`, muted);
      updateMuteButton();
    },
    toggle() {
      muted = !muted;
      setBool(`oyunkose:${slug}:muted`, muted);
      updateMuteButton();
      if (!muted) {
        ensureAudio();
        tone(660, 0.05, "square", 0.02);
      }
    },
  };

  class Fx {
    constructor() {
      this.particles = [];
      this.floaters = [];
      this.shake = 0;
      this.flash = 0;
      this.flashColor = "#ffd27a";
    }

    clear() {
      this.particles.length = 0;
      this.floaters.length = 0;
      this.shake = 0;
      this.flash = 0;
    }

    addBurst(x, y, colors, count = 10, power = 60) {
      const palette = Array.isArray(colors) ? colors : [colors];
      for (let i = 0; i < count; i += 1) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(power * 0.35, power);
        const life = rand(0.28, 0.7);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0, power * 0.35),
          gravity: rand(90, 180),
          size: rand(1, 3),
          color: pick(palette),
          life,
          maxLife: life,
        });
      }
    }

    addFloater(x, y, value, color = "#ffd27a", size = 8) {
      this.floaters.push({
        x,
        y,
        value: String(value),
        color,
        size,
        life: 0.85,
        maxLife: 0.85,
      });
    }

    addShake(amount) {
      this.shake = Math.max(this.shake, amount);
    }

    addFlash(amount, color = "#ffd27a") {
      this.flash = Math.max(this.flash, amount);
      this.flashColor = color;
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.floaters.length - 1; i >= 0; i -= 1) {
        const f = this.floaters[i];
        f.y -= 22 * dt;
        f.life -= dt;
        if (f.life <= 0) this.floaters.splice(i, 1);
      }
      this.shake = Math.max(0, this.shake - 34 * dt);
      this.flash = Math.max(0, this.flash - 2.6 * dt);
    }

    draw(ctx) {
      for (const p of this.particles) {
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        px(ctx, p.x, p.y, p.size, p.size, p.color);
      }
      ctx.globalAlpha = 1;

      for (const f of this.floaters) {
        const alpha = clamp(f.life / f.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        text(ctx, f.value, f.x, f.y, {
          color: f.color,
          size: f.size,
          align: "center",
          baseline: "middle",
        });
      }
      ctx.globalAlpha = 1;
    }

    begin(ctx) {
      if (this.shake > 0.1) {
        const x = rand(-this.shake, this.shake);
        const y = rand(-this.shake, this.shake);
        ctx.save();
        ctx.translate(x, y);
        return true;
      }
      return false;
    }

    end(ctx, shifted) {
      if (shifted) ctx.restore();
      if (this.flash > 0.01) {
        ctx.globalAlpha = clamp(this.flash, 0, 0.8);
        ctx.fillStyle = this.flashColor;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    }
  }

  function show(id) {
    const node = el(id);
    if (node) node.classList.remove("hidden");
  }

  function hideOverlays() {
    for (const id of overlayIds) {
      const node = el(id);
      if (node) node.classList.add("hidden");
    }
  }

  function setPhase(next) {
    phase = next;
    const button = el("pauseBtn");
    if (button) {
      button.disabled = next !== "playing";
      button.classList.toggle("on", next === "paused");
    }
  }

  function updateBestDisplay() {
    const node = el("menuBest");
    if (node) node.textContent = format(best);
    const top = el("menuBestTop");
    if (top) top.textContent = format(best);
  }

  function setBest(value) {
    const next = Math.max(0, Math.min(1_000_000_000, Math.floor(Number(value) || 0)));
    if (next > best) {
      best = next;
      storageSet(`oyunkose:best:${slug}`, best);
      updateBestDisplay();
    }
    return best;
  }

  function submitScore(value) {
    const next = Math.max(0, Math.min(1_000_000_000, Math.floor(Number(value) || 0)));
    const previous = best;
    setBest(next);
    try {
      window.parent.postMessage({ type: "oyunkose:score", value: next }, window.location.origin);
    } catch {
      /* iframe dışında olabilir */
    }
    try {
      window.dispatchEvent(new CustomEvent("oyunkose:score", { detail: { value: next } }));
    } catch {
      /* eski tarayıcı */
    }
    return next > previous;
  }

  function showOver(score, rank, options = {}) {
    const value = Math.max(0, Math.min(1_000_000_000, Math.floor(Number(score) || 0)));
    const previous = best;
    setBest(value);

    const scoreNode = el("finalScore");
    if (scoreNode) scoreNode.textContent = format(value);
    const bestNode = el("finalBest");
    if (bestNode) bestNode.textContent = format(best);

    const rankNode = el("rankLine");
    if (rankNode) {
      rankNode.textContent = rank || "TUR BİTTİ";
      rankNode.classList.toggle("record", value > previous);
    }

    show("over");
    setPhase("over");
    cfg.onOver?.();
    if (options.submit !== false) submitScore(value);
    return { value, best, record: value > previous };
  }

  function start() {
    hideOverlays();
    setPhase("playing");
    ensureAudio();
    cfg.onStart?.();
  }

  function restart() {
    hideOverlays();
    setPhase("playing");
    ensureAudio();
    (cfg.onRestart || cfg.onStart)?.();
  }

  function pause() {
    if (phase !== "playing") return;
    show("pause");
    setPhase("paused");
    cfg.onPause?.();
  }

  function resume() {
    if (phase !== "paused") return;
    hideOverlays();
    setPhase("playing");
    cfg.onResume?.();
  }

  function showMenu() {
    hideOverlays();
    show("menu");
    setPhase("menu");
    cfg.onQuit?.();
  }

  function bindButtons() {
    if (bound) return;
    bound = true;

    el("startBtn")?.addEventListener("click", start);
    el("againBtn")?.addEventListener("click", restart);
    el("resumeBtn")?.addEventListener("click", resume);
    el("quitBtn")?.addEventListener("click", showMenu);
    el("pauseBtn")?.addEventListener("click", pause);
    el("muteBtn")?.addEventListener("click", () => audio.toggle());
  }

  function onKey(handler, keys) {
    const allowed = new Set(keys);
    window.addEventListener("keydown", (event) => {
      if (!allowed.has(event.key)) return;
      event.preventDefault();
      handler(event);
    });
  }

  function bindSwipe(element, handlers = {}) {
    let active = false;
    let sx = 0;
    let sy = 0;
    let pointerId = null;

    element.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      active = true;
      sx = event.clientX;
      sy = event.clientY;
      pointerId = event.pointerId;
      try {
        element.setPointerCapture(pointerId);
      } catch {
        /* bazı tarayıcılar desteklemez */
      }
      event.preventDefault();
    });

    element.addEventListener("pointermove", (event) => {
      if (!active) return;
      handlers.onMove?.(event, event.clientX - sx, event.clientY - sy);
    });

    const finish = (event, cancelled) => {
      if (!active) return;
      active = false;
      const dx = event.clientX - sx;
      const dy = event.clientY - sy;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (!cancelled && Math.max(ax, ay) >= 18) {
        if (ax > ay) {
          if (dx > 0) handlers.onRight?.(event);
          else handlers.onLeft?.(event);
        } else if (dy > 0) {
          handlers.onDown?.(event);
        } else {
          handlers.onUp?.(event);
        }
      } else if (!cancelled) {
        handlers.onTap?.(event);
      }
      try {
        element.releasePointerCapture(pointerId);
      } catch {
        /* zaten bırakılmış olabilir */
      }
    };

    element.addEventListener("pointerup", (event) => finish(event, false));
    element.addEventListener("pointercancel", (event) => finish(event, true));
  }

  function bindPointer(element, handlers = {}) {
    let active = false;

    element.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      active = true;
      const point = canvasPoint(element, event);
      handlers.onDown?.(point, event);
      event.preventDefault();
    });

    window.addEventListener("pointermove", (event) => {
      if (!active) return;
      const point = canvasPoint(element, event);
      handlers.onMove?.(point, event);
    });

    window.addEventListener("pointerup", (event) => {
      if (!active) return;
      active = false;
      const point = canvasPoint(element, event);
      handlers.onUp?.(point, event);
    });

    window.addEventListener("pointercancel", () => {
      active = false;
    });
  }

  function loop(update) {
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      update(dt, now);
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  function init(config = {}) {
    cfg = config;
    slug = config.slug || "game";
    muted = getBool(`oyunkose:${slug}:muted`, false);
    best = Math.max(0, Math.floor(getNumber(`oyunkose:best:${slug}`, 0)));
    updateMuteButton();
    updateBestDisplay();
    document.body.classList.toggle("touch", isTouch());
    bindButtons();
    hideOverlays();
    show("menu");
    setPhase("menu");

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
    });

    window.addEventListener("pointerdown", ensureAudio, { once: true, passive: true });
    window.addEventListener("keydown", ensureAudio, { once: true });

    if (new URLSearchParams(window.location.search).has("debug")) {
      const debug = {
        get phase() {
          return phase;
        },
        get best() {
          return best;
        },
        get muted() {
          return muted;
        },
        get score() {
          return Math.floor(cfg.getScore?.() ?? 0);
        },
        start,
        restart,
        pause,
        resume,
        showMenu,
        showOver,
        submitScore,
      };
      Object.defineProperties(debug, Object.getOwnPropertyDescriptors(cfg.debug || {}));
      window.__ok = debug;
    }

    config.onReady?.();
    return api;
  }

  const api = {
    W,
    H,
    init,
    start,
    restart,
    pause,
    resume,
    showMenu,
    showOver,
    hideOverlays,
    setPhase,
    getPhase: () => phase,
    isPlaying: () => phase === "playing",
    getBest: () => best,
    setBest,
    submitScore,
    format,
    storageGet,
    storageSet,
    getNumber,
    getBool,
    setBool,
    clamp,
    rand,
    pick,
    lerp,
    easeOut,
    easeOutBack,
    pad,
    px,
    roundRect,
    text,
    canvasPoint,
    isTouch,
    onKey,
    bindSwipe,
    bindPointer,
    loop,
    audio,
    Fx,
  };

  window.OK = api;
})();
