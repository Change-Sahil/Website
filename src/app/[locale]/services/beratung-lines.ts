// src/app/[locale]/services/beratung-lines.ts
//
// Feine Höhenlinien auf der hellgrauen Fläche der Beratungsseite („So arbeite ich.“ und
// „Meine Beratungsfelder.“). Verwandt mit den Linien der Startseite (practice-field.ts):
//   – glatte, nahezu parallele Linien mit langsam wechselnden Abständen,
//   – vom rechten Rand neben den Würfeln durch den Freiraum nach links unten,
//   – der Mauszeiger zieht die Linien in seiner Nähe weich an (wie auf der Startseite).
// Über Textblöcken werden die Linien stark ausgeblendet; die Blöcke werden direkt aus der
// Seite gemessen. Ohne Maus (Touch) und bei „weniger Bewegung“ bleibt das Bild ruhig stehen.

const VB_W = 1440;
const VB_H = 1100;

/** Leitkurve im viewBox: beginnt außerhalb rechts, läuft unter den Würfeln hindurch nach links unten hinaus */
const CTRL: [number, number][] = [
  [1640, 300], [1440, 450], [1220, 525], [960, 560], [700, 560],
  [450, 600], [250, 720], [110, 930], [-140, 1190],
];
/** Abstände zwischen den Linien (viewBox), bewusst ungleich */
const GAPS = [15, 21, 12, 27, 17, 11, 24, 19, 30, 14, 22, 33];
const ACCENT = 5; // eine Linie in leisem Petrol

type Line = Float32Array;

function catmull(pts: [number, number][], n: number): [number, number][] {
  const p = [pts[0], ...pts, pts[pts.length - 1]];
  const out: [number, number][] = [];
  for (let i = 1; i < p.length - 2; i++) {
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const a = p[i - 1], b = p[i], c = p[i + 1], d = p[i + 2];
      const f = (j: 0 | 1) =>
        0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function buildLines(): Line[] {
  const base = catmull(CTRL, 40);
  const N = base.length;
  const offs = [0];
  for (const g of GAPS) offs.push(offs[offs.length - 1] + g);
  const mid = offs.reduce((s, v) => s + v, 0) / offs.length;
  return offs.map((o0, li) => {
    const o = o0 - mid;
    const ph = li * 0.7;
    const line = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const a = base[Math.max(i - 1, 0)], b = base[Math.min(i + 1, N - 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l;
      const s = i / (N - 1);
      // eng im Freiraum, weiter an den Enden; dazu eine sehr langsame Schwingung je Linie
      const spread = 0.55 + 0.9 * Math.pow(Math.abs(s - 0.38) / 0.62, 1.3);
      const drift = Math.sin(s * 2.4 + ph) * (2 + Math.abs(o) * 0.05);
      const d = o * spread + drift;
      line[i * 2] = base[i][0] + nx * d;
      line[i * 2 + 1] = base[i][1] + ny * d;
    }
    return line;
  });
}

export function initBeratungLines(area: HTMLElement, canvas: HTMLCanvasElement): () => void {
  let dead = false;
  let raf = 0;
  let W = 0, H = 0;
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const lines = buildLines();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, force: 0, target: 0 };
  let last = 0;

  // Textblöcke, über denen die Linien zurücktreten
  const quiet = () =>
    [...area.querySelectorAll<HTMLElement>(".bt-work-copy, .bt-fields-head, .bt-choice > span:first-child, .bt-item[data-open=true] .bt-panel")];

  function draw(t: number) {
    raf = 0;
    if (dead || !W) return;
    const dt = last ? Math.min(50, t - last) : 16;
    last = t;
    const k = 1 - Math.exp(-dt / 160);
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    mouse.force += (mouse.target - mouse.force) * (1 - Math.exp(-dt / 300));

    const sx = W / VB_W, sy = H / VB_H;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.lineJoin = "round";
    const R = 240; // Wirkradius in Bildschirmpixeln
    for (let li = 0; li < lines.length; li++) {
      const p = lines[li];
      ctx.beginPath();
      for (let i = 0; i < p.length; i += 2) {
        let x = p[i] * sx, y = p[i + 1] * sy;
        if (mouse.force > 0.01) {
          const mx = x - mouse.x, my = y - mouse.y, md = Math.hypot(mx, my);
          if (md < R && md > 0.001) {
            // Anziehung höchstens bis kurz vor den Zeiger, damit sich nichts überkreuzt
            const f = Math.min(md * 0.55, Math.pow(1 - md / R, 1.6) * 46) * mouse.force;
            x -= (mx / md) * f;
            y -= (my / md) * f;
          }
        }
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = li === ACCENT ? "rgba(0,93,99,.32)" : "rgba(96,104,106,.34)";
      ctx.stroke();
    }
    // Text freistellen: weich ausradierte Flächen (Schatten statt Filter, läuft in allen Browsern)
    const box = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    ctx.shadowColor = "rgba(0,0,0,.88)";
    ctx.shadowBlur = 34;
    ctx.shadowOffsetX = 20000;
    for (const el of quiet()) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      ctx.fillRect(r.left - box.left - 22 - 20000, r.top - box.top - 14, r.width + 44, r.height + 28);
    }
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.globalCompositeOperation = "source-over";

    const moving = Math.abs(mouse.force - mouse.target) > 0.005 || Math.hypot(mouse.tx - mouse.x, mouse.ty - mouse.y) > 0.3;
    if (moving && !reduced.matches) raf = requestAnimationFrame(draw);
  }

  const wake = () => {
    if (!raf && !dead) {
      last = 0;
      raf = requestAnimationFrame(draw);
    }
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const d = Math.min(devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    wake();
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    const r = canvas.getBoundingClientRect();
    mouse.tx = e.clientX - r.left;
    mouse.ty = e.clientY - r.top;
    if (mouse.target === 0) {
      mouse.x = mouse.tx;
      mouse.y = mouse.ty;
    }
    mouse.target = 1;
    wake();
  };
  const onLeave = () => {
    mouse.target = 0;
    wake();
  };

  // Größenänderungen der Fläche (auch beim Auf- und Zuklappen der Felder) zeichnen neu
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const mo = new MutationObserver(wake);
  mo.observe(area, { subtree: true, attributes: true, attributeFilter: ["data-open"] });
  area.addEventListener("pointermove", onMove);
  area.addEventListener("pointerleave", onLeave);
  area.addEventListener("transitionend", wake);
  reduced.addEventListener("change", wake);
  // nach dem Laden der Schriften verschieben sich die Textblöcke noch einmal
  document.fonts?.ready.then(wake);

  return () => {
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    mo.disconnect();
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    area.removeEventListener("transitionend", wake);
    reduced.removeEventListener("change", wake);
  };
}
