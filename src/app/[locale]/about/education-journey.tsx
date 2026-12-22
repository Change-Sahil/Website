// src/app/[locale]/about/education-journey.tsx
//
// Bildungsweg als geschwungener Zeitstrahl nach dem Vorbild der Startseiten-Welle:
// ein leichtes Band aus grauen Haarlinien mit petrolfarbener Leitlinie, das sich
// zwischen 2010 und 2015 einmal ruhig verdreht.
// Auswahl färbt die Leitlinie vom Anfang bis zur Station in Kupfer und zeigt die Details;
// ein Klick an beliebiger Stelle der Seite oder Escape schließt sie wieder.
"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export type Station = {
  year: string;
  text: string;
  meta: string[];
  thesisLabel?: string;
  thesis?: string;
};

// Koordinaten im Entwurfsraster 800 × 340; die Breite wird an die Bühne angepasst
const HOEHE = 340;
const PUNKTE: [number, number][] = [
  [-50, 155],
  [70, 136],
  [275, 181],
  [450, 122],
  [690, 164],
  [850, 149],
];
const STATIONEN = [
  { p: 1, seite: "up", rand: "start" },
  { p: 2, seite: "down", rand: "" },
  { p: 3, seite: "up", rand: "" },
  { p: 4, seite: "down", rand: "end" },
] as const;
const SCHRITTE = 48; // Abtastpunkte je Abschnitt
const STRAENGE = 7; // Haarlinien im Band, die mittlere ist die Leitlinie
const BAND = 24; // halbe Bandbreite

function grundlinie(): { x: number; y: number; u: number }[] {
  const out: { x: number; y: number; u: number }[] = [];
  const P = PUNKTE;
  for (let s = 0; s < P.length - 1; s++) {
    const p0 = P[Math.max(0, s - 1)], p1 = P[s], p2 = P[s + 1], p3 = P[Math.min(P.length - 1, s + 2)];
    for (let j = 0; j < SCHRITTE; j++) {
      const t = j / SCHRITTE, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      // u zählt die Knoten: an den Stationen ganzzahlig, an den Enden halb
      const u = s === 0 ? 0.5 + 0.5 * t : s === P.length - 2 ? s + 0.5 * t : s + t;
      out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]), u });
    }
  }
  const last = P[P.length - 1];
  out.push({ x: last[0], y: last[1], u: P.length - 1.5 });
  return out;
}

function Details({ s }: { s: Station }) {
  return (
    <>
      <p className="ab-edu-meta">{s.meta.join(" · ")}</p>
      {s.thesis && (
        <>
          <p className="ab-edu-thesis-label">{s.thesisLabel}</p>
          <p className="ab-edu-thesis">{s.thesis}</p>
        </>
      )}
    </>
  );
}

export default function EducationJourney({ stations, label }: { stations: Station[]; label: string }) {
  const [aktiv, setAktiv] = useState(-1);
  const [breite, setBreite] = useState(800);
  const buehne = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = buehne.current;
    if (!el) return;
    const obs = new ResizeObserver(() => setBreite(Math.max(1, el.getBoundingClientRect().width)));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Schließen: Klick irgendwo außerhalb der Stationen oder Escape
  useEffect(() => {
    if (aktiv < 0) return;
    const klick = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".ab-station")) setAktiv(-1);
    };
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAktiv(-1);
    };
    document.addEventListener("pointerdown", klick);
    document.addEventListener("keydown", taste);
    return () => {
      document.removeEventListener("pointerdown", klick);
      document.removeEventListener("keydown", taste);
    };
  }, [aktiv]);

  // Handy: senkrechte Linie, Kupfer vom Anfang bis zum Punkt der gewählten Station
  const [senkrecht, setSenkrecht] = useState(0);
  useLayoutEffect(() => {
    const el = buehne.current;
    const st = aktiv >= 0 ? (el?.querySelectorAll<HTMLElement>(".ab-station")[aktiv] ?? null) : null;
    setSenkrecht(st ? Math.max(0, st.offsetTop + 15 - 24) : 0);
  }, [aktiv, breite]);

  const basis = useMemo(grundlinie, []);

  const { straenge, leit, anteile } = useMemo(() => {
    const sx = breite / 800;
    const pts = basis.map((b) => ({ x: b.x * sx, y: b.y, u: b.u }));
    const mitte = (STRAENGE - 1) / 2;
    const pfad = (k: number) =>
      pts
        .map((p, i) => {
          const v = k / mitte; // -1 … 1
          // eine einzige ruhige Verdrehung über die ganze Länge, Mitte zwischen 2010 und 2015
          const x = (p.u - 0.5) / 4;
          const y = p.y + v * BAND * Math.cos(Math.PI * x) * (0.85 + 0.15 * Math.sin(2 * Math.PI * x));
          return `${i ? "L" : "M"}${p.x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join("");
    const liste = Array.from({ length: STRAENGE }, (_, i) => i - mitte)
      .filter((k) => k !== 0)
      .map((k) => ({ k, d: pfad(k), alpha: 0.16 + 0.24 * Math.sin((Math.PI * (k + mitte)) / (STRAENGE - 1)) }));
    const lang = [0];
    for (let i = 1; i < pts.length; i++) lang.push(lang[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const gesamt = lang[lang.length - 1];
    const anteile = STATIONEN.map((s) => {
      const idx = pts.findIndex((p) => Math.abs(p.u - (s.p as number)) < 1e-6);
      return (lang[idx] / gesamt) * 100;
    });
    return { straenge: liste, leit: pfad(0), anteile };
  }, [basis, breite]);

  // Kupferabschnitt: vom Anfang der Leitlinie bis zur gewählten Station
  const von = 0;
  const bis = aktiv >= 0 ? anteile[aktiv] : 0;
  const waehle = (i: number) => setAktiv((a) => (a === i ? -1 : i));

  return (
    <div className="ab-journey">
      <div className="ab-stage" ref={buehne} role="group" aria-label={label}>
        <svg className="ab-wave" viewBox={`0 0 ${breite} ${HOEHE}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {straenge.map((st) => (
            <path key={st.k} d={st.d} className="ab-strand" style={{ opacity: st.alpha }} />
          ))}
          <path d={leit} className="ab-strand ab-leit" />
          <path
            d={leit}
            className={`ab-progress${aktiv >= 0 ? " on" : ""}`}
            pathLength={100}
            style={{ strokeDasharray: `${Math.max(0, bis - von)} 200`, strokeDashoffset: -von }}
          />
        </svg>
        <span className={`ab-vprogress${aktiv >= 0 ? " on" : ""}`} style={{ height: senkrecht }} aria-hidden="true" />
        {STATIONEN.map((pos, i) => {
          const st = stations[i];
          if (!st) return null;
          const [x, y] = PUNKTE[pos.p];
          const an = i === aktiv;
          return (
            <div
              key={st.year}
              className={`ab-station ${pos.seite} ${pos.rand} ${an ? "active" : ""}`}
              style={{ ["--x" as string]: `${(x / 800) * 100}%`, ["--y" as string]: `${(y / HOEHE) * 100}%` }}
            >
              <button type="button" aria-expanded={an} onClick={() => waehle(i)}>
                <span className="ab-dot" aria-hidden="true" />
                <span className="ab-station-label">
                  <span className="ab-year">{st.year}</span>
                  <span className="ab-degree">{st.text}</span>
                </span>
              </button>
              {/* Handy: Details direkt bei der gewählten Station */}
              {an && (
                <div className="ab-edu-inline" aria-live="polite">
                  <Details s={st} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* Desktop: Details unter dem Zeitstrahl; alle gestapelt, damit die Höhe beim Wechsel gleich bleibt */}
      {aktiv >= 0 && (
        <div className="ab-edu-detail" aria-live="polite">
          {stations.map((st, i) => (
            <div key={st.year} className={`ab-edu-panel${i === aktiv ? " on" : ""}`} aria-hidden={i !== aktiv}>
              <span className="ab-edu-caption">{st.year}</span>
              <div className="ab-edu-copy">
                <Details s={st} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
