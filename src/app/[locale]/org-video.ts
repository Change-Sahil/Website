// @ts-nocheck
// src/app/[locale]/org-video.ts
//
// Organisationsmodell („Wenn Sie gerade hier sind, weil …“) als vorab
// berechnete Blender/Cycles-Videos (Master 1920 × 1344, Archiv:
// change-werkstatt-medien/wuerfel-master).
//
// Je Szenario s (1–7) liegen unter /3d/wuerfel/<größe>/:
//   loop-s.mp4      nahtlose Kamerafahrt, 14,4 s (360 Bilder, 25 fps)
//   loop-s.jpg      Standbild (Bild 1 der Schleife)
//   aus-s-k.mp4     Szene → Grundformation, Abfahrt an Einstieg k (0–3), 23 Bilder
//   ein-s-j.mp4     Grundformation → Szene, Ankunft am Wendepunkt j (0–1), 21 Bilder
// Größe je Gerät: 720 (Handy), 1280, 1600 (große, hochauflösende Bildschirme).
//
// Ein Wechsel läuft: Schleife → (0,2 s Überblendung) aus-Film → ein-Film →
// Schleife am Wendepunkt. Text und Reiter wechseln sofort (home-scenes.ts).
// Bei „weniger Bewegung“ oder blockiertem Autoplay: nur Standbilder.
// Bis das erste Video bereit ist und bei Fehlern bleibt die 2D-Fassung sichtbar.

const FPS = 25, LOOP = 14.4, NR = 21, FADE = 0.2;
const ENTRY_U = [0.25, 0.75, 0, 0.5];          // Wendepunkte (Kamera steht) und Mittelstellungen
const REST_FRAME = [90, 270];                    // Schleifenbild der beiden Wendepunkte
const arrJ = k => (k < 2 ? k : 0);               // Ankunft immer über einen Wendepunkt
const frameT = n => (n + 0.5) / FPS;

export function initOrgVideo(root, canvas2d) {
  const host = canvas2d.parentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 760px)").matches;
  const need = host.clientWidth * (devicePixelRatio || 1);
  const SIZE = small ? 720 : need > 1300 ? 1600 : 1280;
  const base = `/3d/wuerfel/${SIZE}/`;
  const url = n => base + n;

  const wrap = document.createElement("div");
  wrap.className = "org-vid";
  wrap.setAttribute("aria-hidden", "true");
  host.appendChild(wrap);

  let dead = false, visible = true;
  const cleanups = [];
  const on = (t, ev, f, o) => { t.addEventListener(ev, f, o); cleanups.push(() => t.removeEventListener(ev, f, o)); };
  const cur = () => +(root.dataset.orgMode || 0) + 1;

  function reveal() {
    if (dead) return;
    requestAnimationFrame(() => wrap.classList.add("on"));
    setTimeout(() => { if (!dead) canvas2d.dataset.gl = "on"; }, 650);
  }

  /* ── Standbilder (weniger Bewegung, Autoplay blockiert) ─────────────────── */
  let stills = null;
  function toStills() {
    if (dead || stills) return;
    els.forEach(v => { v.pause(); v.style.opacity = 0; });
    st = pin = ploop = null;
    const imgs = [0, 1].map(() => { const i = document.createElement("img"); i.alt = ""; i.decoding = "async"; wrap.appendChild(i); return i; });
    let front = 0;
    for (let s = 1; s <= 7; s++) new Image().src = url(`loop-${s}.jpg`);   // alle Standbilder vorab (je ca. 20–65 KB)
    stills = s => {
      const next = imgs[1 - front], prev = imgs[front];
      next.onload = () => { if (dead) return; next.style.opacity = 1; prev.style.opacity = 0; front = 1 - front; reveal(); };
      next.src = url(`loop-${s}.jpg`);
    };
    stills(cur());
  }

  /* ── Videoelemente ────────────────────────────────────────────────────────── */
  const els = reduced ? [] : Array.from({ length: 5 }, () => {
    const v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("playsinline", "");
    v.preload = "auto"; v.disablePictureInPicture = true;
    wrap.appendChild(v); return v;
  });
  let top = null, st = null, pin = null, ploop = null;
  const busy = new Set();
  function free() {
    const used = e => e === top || e === (st && st.v) || e === (pin && pin.v) || e === (ploop && ploop.v);
    return els.find(e => !used(e) && !busy.has(e)) || els.find(e => !used(e));
  }
  function play(v) {
    const p = v.play();
    if (p && p.catch) p.catch(err => { if (err && err.name === "NotAllowedError") toStills(); });
  }
  function show(v, fade) {
    const prev = top; top = v;
    els.forEach(e => (e.style.zIndex = e === v ? 3 : e === prev ? 2 : 1));
    v.style.transition = "none"; v.style.opacity = fade ? 0 : 1;
    if (fade) { v.getBoundingClientRect(); v.style.transition = `opacity ${FADE}s linear`; v.style.opacity = 1; }
    if (prev && prev !== v) {
      busy.add(prev);
      setTimeout(() => { busy.delete(prev); if (top !== prev) { prev.pause(); prev.style.opacity = 0; } }, fade ? FADE * 1000 + 30 : 80);
    }
  }
  function load(v, name, t) {
    return new Promise((res, rej) => {
      const s = url(`${name}.mp4`);
      if (v.dataset.src !== s) { v.dataset.src = s; v.src = s; }
      v.loop = name.startsWith("loop-");
      const fail = () => rej(new Error(s));
      v.addEventListener("error", fail, { once: true });
      const done = () => { v.removeEventListener("error", fail); res(v); };
      const go = () => {
        if (Math.abs(v.currentTime - t) < 0.005 && v.readyState >= 2) return done();
        v.addEventListener("seeked", done, { once: true }); v.currentTime = t;
      };
      v.readyState >= 1 ? go() : v.addEventListener("loadedmetadata", go, { once: true });
    });
  }
  const broken = () => { if (!dead) toStills(); };

  // loop: Szene läuft | out: Szene → Grundformation | in: Grundformation → Ziel
  function prepare(T, j) {
    if (!pin || pin.T !== T || pin.j !== j) {
      const v = pin && pin.v !== top ? pin.v : free(); busy.add(v);
      pin = { T, j, v, ready: load(v, `ein-${T}-${j}`, 0) };
      pin.ready.catch(broken);
    }
    if (!ploop || ploop.T !== T || ploop.j !== j) {
      const v = ploop && ploop.v !== top ? ploop.v : free(); busy.add(v);
      ploop = { T, j, v, ready: load(v, `loop-${T}`, frameT(REST_FRAME[j])) };
      ploop.ready.catch(broken);
    }
  }
  async function playOut(S, k, T, frame, fade) {
    const v = free(); busy.add(v);
    st = { phase: "out", S, k, T, v };
    prepare(T, arrJ(k));
    try { await load(v, `aus-${S}-${k}`, frame ? frameT(frame) : 0); } catch { return broken(); }
    if (!st || st.v !== v) { busy.delete(v); return; }
    busy.delete(v); show(v, fade); play(v);
    v.onended = () => { if (st && st.v === v) playIn(); };
  }
  async function playIn(frame = 0) {
    const p = pin; if (!p) return; pin = null;
    st = { phase: "in", T: p.T, j: p.j, v: p.v };
    try { await p.ready; if (frame) await load(p.v, `ein-${p.T}-${p.j}`, frameT(frame)); } catch { return; }
    if (!st || st.v !== p.v) return;
    busy.delete(p.v); show(p.v, false); play(p.v);
    p.v.onended = () => { if (st && st.v === p.v) playLoop(); };
  }
  async function playLoop() {
    const p = ploop; if (!p) return; ploop = null;
    st = { phase: "loop", S: p.T, v: p.v };
    try { await p.ready; } catch { return; }
    if (!st || st.v !== p.v) return;
    busy.delete(p.v); show(p.v, false);
    if (visible) play(p.v);
  }
  function select(T) {
    if (stills) return stills(T);
    if (!st) return;
    if (st.phase === "loop") {
      if (T === st.S) return;
      const u = (st.v.currentTime % LOOP) / LOOP, s2 = Math.sin(2 * Math.PI * u), c2 = Math.cos(2 * Math.PI * u);
      let k = 0, best = 9;
      ENTRY_U.forEach((e, i) => {
        const d = Math.abs(s2 - Math.sin(2 * Math.PI * e)) + 0.15 * Math.abs(c2 - Math.cos(2 * Math.PI * e));
        if (d < best) { best = d; k = i; }
      });
      playOut(st.S, k, T, 0, true);
    } else if (st.phase === "out") {
      const n = Math.floor(st.v.currentTime * FPS);
      if (T === st.S && st.k < 2 && n >= 1 && n <= NR) { st.T = T; prepare(T, st.k); playIn(NR - n); return; }
      st.T = T; prepare(T, arrJ(st.k));
    } else if (st.phase === "in") {
      if (T === st.T) return;
      const i = Math.floor(st.v.currentTime * FPS);
      playOut(st.T, st.j, T, Math.max(0, Math.min(22, NR - i)), false);
    }
  }

  on(root, "cw-org", e => select(e.detail + 1));
  // Vorladen, sobald ein Reiter angesteuert wird
  const preload = e => {
    const b = e.target.closest && e.target.closest("[data-scene]");
    if (!b || stills || !st || st.phase !== "loop") return;
    const s = +b.dataset.scene + 1;
    if (s !== st.S) prepare(s, 0);
  };
  on(root, "pointerover", preload);
  on(root, "focusin", preload);

  // Außerhalb des sichtbaren Bereichs anhalten
  const io = new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (!st || st.phase !== "loop" || stills) return;
    visible ? play(st.v) : st.v.pause();
  });
  io.observe(host);
  cleanups.push(() => io.disconnect());

  if (reduced) toStills();
  else {
    const v = free(), S = cur();
    load(v, `loop-${S}`, 0).then(() => {
      if (dead || stills) return;
      v.loop = true; show(v, false); st = { phase: "loop", S, v };
      if (visible) play(v);
      reveal();
      if (cur() !== S) select(cur());   // während des Ladens gewählt
    }, broken);
  }

  return () => {
    dead = true;
    cleanups.forEach(f => f());
    els.forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
    wrap.remove();
    canvas2d.dataset.gl = "";
    root.dispatchEvent(new CustomEvent("cw-org-2d"));
  };
}
