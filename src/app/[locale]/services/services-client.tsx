// src/app/[locale]/services/services-client.tsx
//
// Beratung nach dem abgestimmten Entwurf B11b (Gestaltung C2). Styles in beratung.css.
// Aufbau: Titel mit fünf Begriffen über dem Foto, drei Perspektiven auf Graphit,
// „So arbeite ich“ mit Würfelstandbild auf Hellgrau, Beratungsschwerpunkte als
// typografische Auswahl auf Graphit, Gesprächsanfrage.
// Übergang Graphit → Hellgrau: Fläche, Überschrift und Bild bewegen sich beim Scrollen
// leicht unterschiedlich schnell (weich nachgeführt, bei reduzierter Bewegung aus).
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import "./beratung.css";

type Item = { title: string; text: string };
type Field = { a: string; b: string; h1: string; p1: string; h2: string; p2: string };

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

/** Pfeiltasten, Pos1 und Ende für eine Gruppe von Auswahlknöpfen. */
function keyNav(e: KeyboardEvent, i: number, n: number, horizontal: boolean): number | undefined {
  const next = horizontal ? ["ArrowDown", "ArrowRight"] : ["ArrowDown"];
  const prev = horizontal ? ["ArrowUp", "ArrowLeft"] : ["ArrowUp"];
  if (next.includes(e.key)) return (i + 1) % n;
  if (prev.includes(e.key)) return (i + n - 1) % n;
  if (e.key === "Home") return 0;
  if (e.key === "End") return n - 1;
  return undefined;
}

/** Scrollabhängiger Übergang: setzt --bt-k von 1 (Abschnitt tritt unten ins Bild) bis 0 (Ruhelage). */
function useSectionDrift() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cur = -1;
    let raf = 0;
    const target = () => {
      const top = el.getBoundingClientRect().top;
      const vh = window.innerHeight || 1;
      return Math.min(1, Math.max(0, (top - vh * 0.35) / (vh * 0.65)));
    };
    const apply = (k: number) => el.style.setProperty("--bt-k", k.toFixed(4));
    const step = () => {
      raf = 0;
      if (reduce.matches) { apply(0); return; }
      const t = target();
      if (cur < 0) cur = t;                       // erster Aufruf: ohne Anlauf in die richtige Lage
      cur += (t - cur) * 0.12;                    // weich nachführen, auch bei gerastertem Mausrad
      if (Math.abs(t - cur) < 0.0008) cur = t;
      apply(cur);
      if (cur !== t) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    reduce.addEventListener("change", wake);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      reduce.removeEventListener("change", wake);
    };
  }, []);
  return ref;
}

export default function ServicesClient() {
  const locale = useLocale();
  const t = useTranslations("services.page");

  const hero = asArray<string>(t.raw("hero"));
  const perspectives = asArray<Item>(t.raw("perspectives.items"));
  const work = asArray<Item>(t.raw("work.items"));
  const fields = asArray<Field>(t.raw("fields.items"));

  const [workIdx, setWorkIdx] = useState(0);
  const [fieldIdx, setFieldIdx] = useState(0);
  const workBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const fieldBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const workRef = useSectionDrift();

  const onWorkKey = (e: KeyboardEvent, i: number) => {
    const n = keyNav(e, i, work.length, false);
    if (n === undefined) return;
    e.preventDefault(); setWorkIdx(n); workBtns.current[n]?.focus();
  };
  const onFieldKey = (e: KeyboardEvent, i: number) => {
    const n = keyNav(e, i, fields.length, true);
    if (n === undefined) return;
    e.preventDefault(); setFieldIdx(n); fieldBtns.current[n]?.focus();
  };

  return (
    <div className="pg-beratung">
      {/* Titel: fünf Begriffe mit Einrückungen über dem Foto */}
      <section className="bt-hero" aria-label={t("heroLabel")}>
        <div className="bt-composition">
          <div className="bt-portrait">
            <Image
              src="/images/seref-beratung.png"
              alt={t("photoAlt")}
              fill
              priority
              sizes="(max-width: 600px) 89vw, 65vw"
            />
          </div>
          <h1 className="bt-statement">
            {hero.map((w, i) => <span key={i}>{w}</span>)}
          </h1>
        </div>
      </section>

      {/* Drei Perspektiven auf Graphit */}
      <section className="bt-expertise" aria-labelledby="bt-expertise-title">
        <div className="bt-expertise-inner">
          <h2 id="bt-expertise-title">{t("perspectives.title")}</h2>
          {perspectives.map((p, i) => (
            <div key={i}><h3>{p.title}</h3><p>{p.text}</p></div>
          ))}
        </div>
      </section>

      {/* So arbeite ich: Auswahl links, Würfelstandbild rechts; nur der Text wechselt */}
      <section className="bt-work" id="arbeitsweise" aria-labelledby="bt-work-title" ref={workRef}>
        <div className="bt-work-inner">
          <h2 id="bt-work-title" className="bt-work-title">{t("work.title")}</h2>
          <div className="bt-work-controls">
            <div className="bt-work-tabs" role="group" aria-label={t("work.label")}>
              {work.map((w, i) => (
                <button
                  key={i}
                  ref={(b) => { workBtns.current[i] = b; }}
                  type="button"
                  className="bt-work-tab"
                  id={`bt-work-tab-${i}`}
                  aria-expanded={workIdx === i}
                  aria-controls={`bt-work-panel-${i}`}
                  onClick={() => setWorkIdx(i)}
                  onKeyDown={(e) => onWorkKey(e, i)}
                >
                  {w.title}
                </button>
              ))}
            </div>
            <div className="bt-work-context" aria-live="polite">
              {work.map((w, i) => (
                <p
                  key={i}
                  className="bt-work-panel"
                  id={`bt-work-panel-${i}`}
                  aria-labelledby={`bt-work-tab-${i}`}
                  data-active={workIdx === i}
                  aria-hidden={workIdx !== i}
                >
                  {w.text}
                </p>
              ))}
            </div>
          </div>
          <figure className="bt-work-visual">
            {/* Standbild auf exakt #EAEBEC gerechnet; bewusst ohne Bildoptimierung, damit kein Farbversatz zur Fläche entsteht */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/beratung-wuerfel.webp"
              alt={t("work.visualAlt")}
              width={1440}
              height={1008}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
      </section>

      {/* Beratungsschwerpunkte als typografische Auswahl */}
      <section className="bt-fields" id="schwerpunkte" aria-labelledby="bt-fields-title">
        <div className="bt-fields-inner">
          <h2 id="bt-fields-title">{t("fields.title")}</h2>
          <div className="bt-poster" role="group" aria-label={t("fields.label")}>
            {fields.map((f, i) => (
              <button
                key={i}
                ref={(b) => { fieldBtns.current[i] = b; }}
                type="button"
                className="bt-choice"
                id={`bt-field-tab-${i}`}
                aria-expanded={fieldIdx === i}
                aria-controls={`bt-field-panel-${i}`}
                onClick={() => setFieldIdx(i)}
                onKeyDown={(e) => onFieldKey(e, i)}
              >
                <span>{f.a} <i>&amp;</i> {f.b}</span>
                <span className="bt-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
          <div className="bt-detail" aria-live="polite">
            {fields.map((f, i) => (
              <div
                key={i}
                className="bt-panel"
                id={`bt-field-panel-${i}`}
                aria-labelledby={`bt-field-tab-${i}`}
                data-active={fieldIdx === i}
                aria-hidden={fieldIdx !== i}
              >
                <div><h3>{f.h1}</h3><p>{f.p1}</p></div>
                <div><h3>{f.h2}</h3><p>{f.p2}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gesprächsanfrage */}
      <section className="bt-contact" id="kontakt" aria-labelledby="bt-contact-title">
        <div className="bt-contact-inner">
          <h2 id="bt-contact-title" className="pre">{t("contact.title")}</h2>
          <div className="bt-contact-action">
            <p>{t("contact.text")}</p>
            <Link href={`/${locale}/contact`} className="bt-cta">
              {t("contact.cta")} <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
