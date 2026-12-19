// src/app/[locale]/services/beratung-lines.ts
//
// Linienband auf der hellgrauen Fläche der Beratungsseite („So arbeite ich.“ und
// „Meine Beratungsfelder.“), verwandt mit der Welle der Startseite (home-scenes.ts):
//   – viele gleichmäßige Haarlinien bilden zusammen ein Band, das sich räumlich verdreht
//     (die Linien laufen an der Drehstelle zusammen und fächern wieder auf),
//   – eine einzige Leitlinie in Petrol, alle übrigen leise grau,
//   – Verlauf von rechts neben den Würfeln durch den Freiraum nach links unten,
//   – das Band schwingt sehr langsam, der Mauszeiger zieht die Linien weich an.
// Über Textblöcken tritt das Band zurück; die Blöcke werden direkt aus der Seite gemessen.
// Bei „weniger Bewegung“ steht ein ruhiges Standbild, auf Touchgeräten ohne Mausreaktion.

const VB_W = 1440;
const VB_H = 1100;

/** Leitkurve im viewBox: von rechts außen unter den Würfeln hindurch nach links unten hinaus */
const CTRL: [number, number][] = [
  [1660, 330], [1440, 455], [1220, 525], [960, 560], [700, 565],
  [450, 610], [250, 735], [100, 940], [-160, 1200],
];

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

/** Leitkurve mit Normalen, einmal berechnet */
const BASE = (() => {
  const pts = catmull(CTRL, 22);
  const N = pts.length;
  const xs = new Float32Array(N), ys = new Float32Array(N), nx = new Float32Array(N), ny = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, N - 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    xs[i] = pts[i][0]; ys[i] = pts[i][1]; nx[i] = -dy / l; ny[i] = dx / l;
  }
  return { N, xs, ys, nx, ny };
})();

export function initBeratungLines(area: HTMLElement, canvas: HTMLCanvasElement): () => void {
  let dead = false;
  let raf = 0;
  let visible = false;
  let W = 0, H = 0;
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, force: 0, target: 0 };
  let last = 0;

  // Textblöcke, über denen das Band zurücktritt
  const quiet = () =>
    [...area.querySelectorAll<HTMLElement>(".bt-work-copy, .bt-fields-head, .bt-choice > span:first-child, .bt-item[data-open=true] .bt-panel")];

  function draw(t: number) {
    raf = 0;
    if (dead || !W) return;
    const still = reduced.matches;
    const dt = last ? Math.min(50, t - last) : 16;
    last = t;
    const k = 1 - Math.exp(-dt / 160);
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    mouse.force += (mouse.target - mouse.force) * (1 - Math.exp(-dt / 300));

    const sx = W / VB_W, sy = H / VB_H;
    const lines = W < 700 ? 30 : 46;
    const accent = Math.round(lines * 0.3);
    // sehr langsames Schwingen: Drehstelle und Bandbiegung wandern kaum merklich
    const ph = still ? 0 : t * 0.00016;
    const R = 230; // Wirkradius der Maus in Bildschirmpixeln
    const { N, xs, ys, nx, ny } = BASE;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = "round";
    for (let j = 0; j < lines; j++) {
      const u = j / (lines - 1) - 0.5;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1);
        // Bandbreite mit Vorzeichen: geht durch null -> das Band verdreht sich
        const w = 150 * Math.sin(Math.PI * 1.35 * s + 0.35 + Math.sin(ph) * 0.18) + 18 * Math.sin(Math.PI * 3.1 * s + 1.2);
        const bend = 22 * Math.sin(Math.PI * 2 * s * 0.9 + 0.6 + Math.sin(ph * 0.7) * 0.4);
        const d = u * w + bend;
        let x = (xs[i] + nx[i] * d) * sx;
        let y = (ys[i] + ny[i] * d) * sy;
        if (mouse.force > 0.01) {
          const mx = x - mouse.x, my = y - mouse.y, md = Math.hypot(mx, my);
          if (md < R && md > 0.001) {
            // Anziehung höchstens bis kurz vor den Zeiger, damit sich nichts überkreuzt
            const f = Math.min(md * 0.5, Math.pow(1 - md / R, 1.6) * 40) * mouse.force;
            x -= (mx / md) * f;
            y -= (my / md) * f;
          }
        }
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      if (j === accent) {
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "rgba(0,93,99,.72)";
      } else {
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = "rgba(58,66,68,.2)";
      }
      ctx.stroke();
    }

    // Text freistellen: weich ausradierte Flächen (Schatten statt Filter, läuft in allen Browsern)
    const box = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    ctx.shadowColor = "rgba(0,0,0,.9)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetX = 20000;
    for (const el of quiet()) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      ctx.fillRect(r.left - box.left - 24 - 20000, r.top - box.top - 16, r.width + 48, r.height + 32);
    }
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.globalCompositeOperation = "source-over";

    if (visible && !still) raf = requestAnimationFrame(draw);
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

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  // nur zeichnen, solange die Fläche zu sehen ist
  const io = new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    if (visible) wake();
  });
  io.observe(canvas);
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
    io.disconnect();
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    area.removeEventListener("transitionend", wake);
    reduced.removeEventListener("change", wake);
  };
}
