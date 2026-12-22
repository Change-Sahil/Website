// src/app/[locale]/practice-field.ts
//
// Bewegte Höhenlinien im Bereich „Vorgehen“ der Startseite.
// Grundlage sind exakt die Linien aus der Vorlage (public/images/practice-field.svg).
// Sie werden auf ein Canvas gezeichnet und dabei
//   – von einer langsamen Welle von der Mitte nach außen durchlaufen („Atmen“),
//   – in der Nähe des Mauszeigers weich verdrängt.
// Das SVG-Bild bleibt als Standbild stehen, bis das Canvas bereit ist, und bei
// „weniger Bewegung“ wird nur einmal ruhig gezeichnet.

type Ring = { pts: Float32Array; color: string; alpha: number; r: number };

const VB_W = 1440;
const VB_H = 760;
const CX = 1070; // Mitte der Ringe im viewBox
const CY = 270;

/** Reaktion auf den Mauszeiger: "magnet" zieht die Linien an, "repel" lässt sie ausweichen. */
const POINTER_MODE: "magnet" | "repel" = "magnet";

function parseRings(svg: string): Ring[] {
  const rings: Ring[] = [];
  const re = /<path d="([^"]+)" stroke="([^"]+)" opacity="([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    const nums = m[1].match(/-?\d+(\.\d+)?/g)!.map(Number);
    const pts = new Float32Array(nums);
    let r = 0;
    for (let i = 0; i < pts.length; i += 2) r += Math.hypot(pts[i] - CX, pts[i + 1] - CY);
    rings.push({ pts, color: m[2], alpha: Number(m[3]), r: r / (pts.length / 2) });
  }
  return rings;
}

export function initPracticeField(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  onReady: () => void,
): () => void {
  let dead = false;
  let raf = 0;
  let visible = false;
  let rings: Ring[] = [];
  let W = 0;
  let H = 0;
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Gestaltungsvarianten können die Linienfarben über CSS-Variablen setzen; ohne Angabe gelten die Farben der Vorlage
  const css = getComputedStyle(section);
  const topo = css.getPropertyValue("--cw-topo").trim();
  const topoHi = css.getPropertyValue("--cw-topo-hi").trim();

  // Mausposition im viewBox, geglättet; force blendet die Verdrängung ein und aus
  const mouse = { x: CX, y: CY, tx: CX, ty: CY, force: 0, target: 0 };
  let last = 0;

  const map = () => {
    const s = Math.max(W / VB_W, H / VB_H);
    return { s, ox: (W - VB_W * s) / 2, oy: (H - VB_H * s) / 2 };
  };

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

    const { s, ox, oy } = map();
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    const R = POINTER_MODE === "magnet" ? 260 : 230; // Wirkradius des Mauszeigers im viewBox
    for (let ri = 0; ri < rings.length; ri++) {
      const ring = rings[ri];
      const p = ring.pts;
      // Welle läuft von innen nach außen; Ausschlag wächst mit dem Ringradius
      const breathe = still ? 0 : Math.sin(t * 0.0008 - ri * 0.32) * (1.4 + ring.r * 0.017);
      ctx.beginPath();
      for (let i = 0; i < p.length; i += 2) {
        let x = p[i];
        let y = p[i + 1];
        const dx = x - CX;
        const dy = y - CY;
        const d = Math.hypot(dx, dy) || 1;
        // Ränder der Linien leicht verwirbelt, damit die Welle nicht mechanisch wirkt
        const ripple = still ? 0 : Math.sin(t * 0.0005 + Math.atan2(dy, dx) * 3 + ri * 0.2) * 2;
        x += (dx / d) * (breathe + ripple);
        y += (dy / d) * (breathe + ripple);
        if (mouse.force > 0.01) {
          const mx = x - mouse.x;
          const my = y - mouse.y;
          const md = Math.hypot(mx, my);
          if (md < R && md > 0.001) {
            if (POINTER_MODE === "magnet") {
              // Anziehung, höchstens bis kurz vor den Zeiger, damit sich nichts überkreuzt
              const f = Math.min(md * 0.55, Math.pow(1 - md / R, 1.6) * 52) * mouse.force;
              x -= (mx / md) * f;
              y -= (my / md) * f;
            } else {
              const f = Math.pow(1 - md / R, 2) * 46 * mouse.force;
              x += (mx / md) * f;
              y += (my / md) * f;
            }
          }
        }
        const X = ox + x * s;
        const Y = oy + y * s;
        if (i) ctx.lineTo(X, Y);
        else ctx.moveTo(X, Y);
      }
      ctx.closePath();
      ctx.globalAlpha = ring.alpha;
      ctx.strokeStyle = ring.color === "#b9835e" ? topoHi || ring.color : topo || ring.color;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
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
    const { s, ox, oy } = map();
    mouse.tx = (e.clientX - r.left - ox) / s;
    mouse.ty = (e.clientY - r.top - oy) / s;
    if (mouse.target === 0) {
      mouse.x = mouse.tx;
      mouse.y = mouse.ty;
    }
    mouse.target = 1;
    wake();
  };
  // Ohne Maus (Handy, Tablet): Der Anziehungspunkt wandert beim Scrollen durch den sichtbaren
  // Bildausschnitt, Antippen setzt ihn für einen Moment an die Fingerstelle.
  const coarse = matchMedia("(hover: none)");
  let holdUntil = 0;
  const onScroll = () => {
    if (!coarse.matches || reduced.matches || !W || performance.now() < holdUntil) return;
    const r = canvas.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const t = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
    const { s, ox, oy } = map();
    const vx = -ox / s, vy = -oy / s, vw = W / s, vh = H / s;
    mouse.tx = vx + vw * (0.3 + 0.4 * Math.sin(t * Math.PI));
    mouse.ty = vy + vh * (0.12 + 0.76 * t);
    if (mouse.target === 0) {
      mouse.x = mouse.tx;
      mouse.y = mouse.ty;
    }
    mouse.target = 0.85;
    wake();
  };
  const onTap = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || reduced.matches) return;
    const r = canvas.getBoundingClientRect();
    const { s, ox, oy } = map();
    mouse.tx = (e.clientX - r.left - ox) / s;
    mouse.ty = (e.clientY - r.top - oy) / s;
    mouse.target = 1;
    holdUntil = performance.now() + 1400;
    wake();
  };
  const onLeave = () => {
    mouse.target = 0;
    wake();
  };

  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    if (visible) wake();
  });
  section.addEventListener("pointermove", onMove);
  section.addEventListener("pointerleave", onLeave);
  section.addEventListener("pointerdown", onTap);
  window.addEventListener("scroll", onScroll, { passive: true });
  reduced.addEventListener("change", wake);

  fetch("/images/practice-field.svg")
    .then((res) => res.text())
    .then((svg) => {
      if (dead) return;
      rings = parseRings(svg);
      if (!rings.length) return;
      ro.observe(canvas);
      io.observe(canvas);
      onReady();
    })
    .catch(() => {
      /* Standbild bleibt stehen */
    });

  return () => {
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    section.removeEventListener("pointermove", onMove);
    section.removeEventListener("pointerleave", onLeave);
    section.removeEventListener("pointerdown", onTap);
    window.removeEventListener("scroll", onScroll);
    reduced.removeEventListener("change", wake);
  };
}
