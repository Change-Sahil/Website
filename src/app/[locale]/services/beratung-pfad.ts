// src/app/[locale]/services/beratung-pfad.ts
//
// Eine einzige feine Linie auf der hellgrauen Fläche der Beratungsseite. Sie kommt unter den
// Würfeln hervor, schwingt durch den Freiraum und führt zu den Beratungsfeldern:
//   – nebeneinander (Desktop): bis kurz vor den ersten Begriff „Prozesse & Leistung“,
//   – untereinander (Tablet, Handy): bis über die Überschrift „Meine Beratungsfelder.“.
// Beim Scrollen zeichnet sie sich mit; ein kleiner Kupferpunkt bildet die Spitze.
// Die Form wird aus den tatsächlichen Positionen der Elemente berechnet.
// Bei „weniger Bewegung“ steht die Linie sofort vollständig da.

export function initBeratungPfad(area: HTMLElement, svg: SVGSVGElement): () => void {
  const path = svg.querySelector("path")!;
  const dot = svg.querySelector("circle")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let dead = false;
  let raf = 0;
  let len = 0;
  let shown = 0; // gezeichneter Anteil, weich nachgeführt
  let start = 0, end = 1; // Scrollbereich (Dokumentkoordinaten) für 0 → 1

  const layout = () => {
    const box = area.getBoundingClientRect();
    const vis = area.querySelector<HTMLElement>(".bt-work-visual img");
    const copy = area.querySelector<HTMLElement>(".bt-work-copy");
    const head = area.querySelector<HTMLElement>(".bt-fields-head");
    const first = area.querySelector<HTMLElement>(".bt-choice > span:first-child");
    if (!vis || !copy || !head || !first) return;
    const r = (el: HTMLElement) => {
      const b = el.getBoundingClientRect();
      return { l: b.left - box.left, t: b.top - box.top, r: b.right - box.left, b: b.bottom - box.top, w: b.width, h: b.height };
    };
    const v = r(vis), c = r(copy), h = r(head), f = r(first);
    const W = box.width, H = box.height;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    // Start: unter den Würfeln, leicht rechts der Bildmitte
    const sx = v.l + v.w * 0.62, sy = v.b - v.h * 0.06;
    const side = f.l > h.r; // Überschrift und Begriffe nebeneinander?
    // Ziel
    const ex = side ? f.l - 30 : h.l + 4;
    const ey = side ? f.t + f.h * 0.56 : h.t - 22;
    // Freiraum zwischen „So arbeite ich“ und den Feldern
    const gy = (Math.max(c.b, v.b - v.h * 0.1) + Math.min(h.t, f.t)) / 2;
    const gx = side ? W * 0.46 : W * 0.5;
    // zwei weiche Bögen: erst nach links durch den Freiraum, dann in einem Zug von oben ins Ziel (ohne Haken)
    const d = side
      ? `M${sx} ${sy} C${sx - v.w * 0.1} ${gy + 30}, ${gx + W * 0.16} ${gy + 4}, ${gx} ${gy}` +
        ` C${gx - (gx - ex) * 0.55} ${gy}, ${ex - 26} ${ey - (ey - gy) * 0.75}, ${ex} ${ey}`
      : `M${sx} ${sy} C${sx - v.w * 0.15} ${sy + 40}, ${gx + W * 0.2} ${gy}, ${gx} ${gy}` +
        ` S${ex + W * 0.12} ${ey - 2}, ${ex} ${ey}`;
    path.setAttribute("d", d);
    len = path.getTotalLength();
    path.style.strokeDasharray = `${len} ${len}`;

    // Zeichnen beginnt, wenn der Start ins untere Viertel kommt, und endet, wenn das Ziel etwa auf 60 % steht
    const top = box.top + scrollY;
    const vh = innerHeight || 1;
    start = top + sy - vh * 0.85;
    end = Math.max(start + 240, top + ey - vh * 0.6);
    paint(true);
  };

  const target = () => (reduced.matches ? 1 : Math.min(1, Math.max(0, (scrollY - start) / (end - start))));

  function paint(jump = false) {
    raf = 0;
    if (dead || !len) return;
    const t = target();
    shown = jump || reduced.matches ? t : shown + (t - shown) * 0.12;
    if (Math.abs(t - shown) < 0.001) shown = t;
    path.style.strokeDashoffset = String(len * (1 - shown));
    const p = path.getPointAtLength(len * shown);
    dot.setAttribute("cx", String(p.x));
    dot.setAttribute("cy", String(p.y));
    dot.style.opacity = shown > 0.01 ? "1" : "0";
    if (shown !== t) raf = requestAnimationFrame(() => paint());
  }

  const onScroll = () => {
    if (!raf && !dead) raf = requestAnimationFrame(() => paint());
  };

  // Erstes Bild ohne Nachführen: sonst zeichnet sich die Linie bei geladener Scrollposition sichtbar nach
  shown = 0;
  const ro = new ResizeObserver(layout);
  ro.observe(area);
  const img = area.querySelector<HTMLImageElement>(".bt-work-visual img");
  img?.addEventListener("load", layout);
  document.fonts?.ready.then(layout);
  addEventListener("scroll", onScroll, { passive: true });
  reduced.addEventListener("change", onScroll);

  return () => {
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    img?.removeEventListener("load", layout);
    removeEventListener("scroll", onScroll);
    reduced.removeEventListener("change", onScroll);
  };
}
