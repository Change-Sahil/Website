// src/app/[locale]/about/education-journey.tsx
//
// Bildungsweg als Band aus Haarlinien nach dem Vorbild der Startseiten-Welle:
// Das Band verdreht sich und zieht sich an jedem Abschluss zu einem Knoten zusammen.
// Eine kupferne Linie läuft bis zur gewählten Station; darunter stehen Ort und Arbeit.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type Station = {
  year: string;
  text: string;
  detail?: string;
  place: string;
  topic?: string;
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
// Lage der Stationen (Index in PUNKTE) und ihre Beschriftungsseite
const STATIONEN = [
  { p: 1, seite: "up", rand: "start" },
  { p: 2, seite: "down", rand: "" },
  { p: 3, seite: "up", rand: "" },
  { p: 4, seite: "down", rand: "end" },
] as const;
const SCHRITTE = 48; // Abtastpunkte je Abschnitt
const STRAENGE = 27; // Haarlinien im Band, die mittlere ist die Leitlinie
const BAND = 26; // halbe Bandbreite zwischen zwei Knoten

// Catmull-Rom durch alle Punkte, als Punktfolge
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

export default function EducationJourney({
  stations,
  label,
  detailLabel,
}: {
  stations: Station[];
  label: string;
  detailLabel: (s: Station) => string;
}) {
  const [aktiv, setAktiv] = useState(2);
  const [breite, setBreite] = useState(800);
  const buehne = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = buehne.current;
    if (!el) return;
    const obs = new ResizeObserver(() => setBreite(Math.max(1, el.getBoundingClientRect().width)));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const basis = useMemo(grundlinie, []);

  // Pfade für die aktuelle Breite; Anteil der Leitlinie bis zu jeder Station
  const { straenge, leit, anteile } = useMemo(() => {
    const sx = breite / 800;
    const pts = basis.map((b) => ({ x: b.x * sx, y: b.y, u: b.u }));
    const pfad = (k: number) => {
      const v = k / ((STRAENGE - 1) / 2); // -1 … 1
      return pts
        .map((p, i) => {
          // sin(πu) wechselt an jedem Knoten das Vorzeichen: das Band verdreht sich dort
          const y = p.y + v * (BAND * Math.sin(Math.PI * p.u) + 4);
          return `${i ? "L" : "M"}${p.x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join("");
    };
    const mitte = (STRAENGE - 1) / 2;
    const liste = Array.from({ length: STRAENGE }, (_, i) => i - mitte)
      .filter((k) => k !== 0)
      .map((k) => ({ k, d: pfad(k), alpha: 0.1 + 0.3 * Math.sin((Math.PI * (k + mitte)) / (STRAENGE - 1)) }));
    // Längen entlang der Leitlinie
    const lang = [0];
    for (let i = 1; i < pts.length; i++) lang.push(lang[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const gesamt = lang[lang.length - 1];
    const anteile = STATIONEN.map((s) => {
      const idx = pts.findIndex((p) => Math.abs(p.u - (s.p as number)) < 1e-6);
      return (lang[idx] / gesamt) * 100;
    });
    return { straenge: liste, leit: pfad(0), anteile };
  }, [basis, breite]);

  const waehle = (i: number) => setAktiv((a) => (a === i ? -1 : i));
  const s = aktiv >= 0 ? stations[aktiv] : null;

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
            className="ab-progress"
            pathLength={100}
            style={{ strokeDashoffset: aktiv < 0 ? 100 : 100 - anteile[aktiv] }}
          />
        </svg>
        {STATIONEN.map((pos, i) => {
          const st = stations[i];
          if (!st) return null;
          const [x, y] = PUNKTE[pos.p];
          return (
            <div
              key={st.year}
              className={`ab-station ${pos.seite} ${pos.rand} ${i === aktiv ? "active" : ""}`}
              style={{ ["--x" as string]: `${(x / 800) * 100}%`, ["--y" as string]: `${(y / HOEHE) * 100}%` }}
            >
              <button type="button" aria-pressed={i === aktiv} aria-label={detailLabel(st)} onClick={() => waehle(i)} />
              <div className="ab-station-label" onClick={() => waehle(i)}>
                <span className="ab-year">{st.year}</span>
                <span className="ab-degree">{st.text}</span>
                {st.detail && <span className="ab-focus">{st.detail}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="ab-edu-detail" aria-live="polite">
        {s && (
          <>
            <span className="ab-edu-caption">{s.year}</span>
            <div className="ab-edu-copy">
              <p className="ab-edu-place">{s.place}</p>
              {s.topic && <p className="ab-edu-topic">{s.topic}</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
