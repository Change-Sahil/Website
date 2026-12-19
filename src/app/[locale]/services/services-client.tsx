// src/app/[locale]/services/services-client.tsx
//
// Beratung nach Entwurf B12 (Gestaltung C2). Styles in beratung.css.
// Aufbau: Frage und fünf Ziele in drei Zeilen über dem Foto, drei Perspektiven auf Graphit,
// danach eine gemeinsame hellgraue Fläche: „So arbeite ich.“ als ruhige Komposition aus
// vier Begriffen und gestreuten Würfeln, „Meine Beratungsfelder.“ als typografische Auswahl.
// Die Felder öffnen sich nur auf Klick; der erste Plus dreht sich einmal als Hinweis.

"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import "./beratung.css";
import { initBeratungPfad } from "./beratung-pfad";

/** Pixelmaße des Würfelbilds */
const BILD = { w: 662, h: 545 };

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

/** Hinweis: Ist das erste Beratungsfeld etwa 1,5 Sekunden vollständig im Blick, leuchtet der
 * ganze Begriff kurz in Petrol auf und die Kupferlinie zieht sich darunter;
 * danach geht alles weich zurück. Einmal pro Seitenaufruf, nie bei reduzierter Bewegung,
 * und sofort beendet, sobald jemand selbst ein Feld wählt. Öffnet nichts. */
function useHint() {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const visible = () => {
      const first = el.firstElementChild?.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      return !!first && first.top >= 0 && first.bottom <= vh;
    };
    const arm = () => {
      window.clearTimeout(timer);
      if (done.current) return;
      if (visible()) timer = window.setTimeout(() => {
        if (!done.current && visible()) {
          done.current = true; setHint(true);
          timer = window.setTimeout(() => setHint(false), 2700);
        }
      }, 1500);
    };
    arm();
    window.addEventListener("scroll", arm, { passive: true });
    window.addEventListener("resize", arm);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", arm);
      window.removeEventListener("resize", arm);
    };
  }, []);
  return { ref, hint, stop: () => { done.current = true; setHint(false); } };
}

export default function ServicesClient() {
  const locale = useLocale();
  const t = useTranslations("services.page");

  const hero = asArray<string>(t.raw("hero"));
  const perspectives = asArray<Item>(t.raw("perspectives.items"));
  const work = asArray<Item>(t.raw("work.items"));
  const fields = asArray<Field>(t.raw("fields.items"));

  const [fieldIdx, setFieldIdx] = useState<number | null>(null);
  const fieldBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const fieldsTitle = t("fields.title");
  const cut = fieldsTitle.indexOf(" ");
  const hint = useHint();
  const bodyRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!bodyRef.current || !linesRef.current) return;
    return initBeratungPfad(bodyRef.current, linesRef.current);
  }, []);
  const chooseField = (i: number) => { hint.stop(); setFieldIdx((v) => (v === i ? null : i)); };

  const onFieldKey = (e: KeyboardEvent, i: number) => {
    const n = keyNav(e, i, fields.length, true);
    if (n === undefined) return;
    e.preventDefault(); fieldBtns.current[n]?.focus();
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
          {/* Frage klein und serifenlos, darunter die fünf Ziele in drei Zeilen */}
          <div className="bt-copy">
            <p className="bt-kicker"><span>{t("heroQuestion")}</span></p>
            <h1 className="bt-statement">
              {[hero.slice(0, 2), hero.slice(2, 4), hero.slice(4)].map((line, i) => (
                <span key={i}>{line.join(" ")}</span>
              ))}
            </h1>
          </div>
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

      {/* So arbeite ich und Beratungsfelder: eine gemeinsame hellgraue Fläche ohne Grenze */}
      <div className="bt-body" ref={bodyRef}>
        {/* eine feine Linie von den Würfeln zu den Beratungsfeldern; zeichnet sich beim Scrollen, rein dekorativ */}
        <svg className="bt-lines" ref={linesRef} aria-hidden="true" focusable="false">
          <path className="bt-path" />
          <circle className="bt-dot" r="4" />
        </svg>
        <section className="bt-work" id="arbeitsweise" aria-labelledby="bt-work-title">
          <div className="bt-work-inner">
            <div className="bt-work-copy">
              <h2 id="bt-work-title" className="bt-work-title">{t("work.title")}</h2>
              <ul className="bt-work-terms">
                {work.map((w, i) => <li key={i}>{w.title}</li>)}
              </ul>
            </div>
            <figure className="bt-work-visual">
              {/* Standbild exakt auf #EAEBEC gesetzt, verlustfrei; ohne Bildoptimierung, damit kein Farbversatz zur Fläche entsteht */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/beratung-wuerfel.webp"
                alt={t("work.visualAlt")}
                width={BILD.w}
                height={BILD.h}
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        {/* Beratungsfelder: Kupferüberschrift links, fünf große Begriffe rechts */}
        <section className="bt-fields" id="schwerpunkte" aria-labelledby="bt-fields-title">
          <div className="bt-fields-inner">
            <div className="bt-fields-head">
            <h2 className="bt-fields-lead" id="bt-fields-title">
              {cut > 0
                ? <><span>{fieldsTitle.slice(0, cut)}</span> <span>{fieldsTitle.slice(cut + 1)}</span></>
                : fieldsTitle}
            </h2>
            <p className="bt-fields-hint">{t("fields.hint")}</p>
            </div>
          <div className="bt-poster" role="group" aria-labelledby="bt-fields-title" ref={hint.ref}>
            {fields.map((f, i) => {
              const open = fieldIdx === i;
              return (
                <div key={i} className="bt-item" data-open={open}>
                  <div className="bt-row">
                    <button
                      data-hint={i === 0 && hint.hint ? "" : undefined}
                      ref={(b) => { fieldBtns.current[i] = b; }}
                      type="button"
                      className="bt-choice"
                      id={`bt-field-tab-${i}`}
                      aria-expanded={open}
                      aria-controls={`bt-field-panel-${i}`}
                      onClick={() => chooseField(i)}
                      onKeyDown={(e) => onFieldKey(e, i)}
                    >
                      <span><span className="bt-term">{f.a} <i>&amp;</i> {f.b}</span></span>
                      <span className="bt-toggle" aria-hidden="true" />
                    </button>
                  </div>
                  <div
                    className="bt-drawer"
                    id={`bt-field-panel-${i}`}
                    role="region"
                    aria-labelledby={`bt-field-tab-${i}`}
                    aria-hidden={!open}
                  >
                    <div className="bt-drawer-in">
                      <div className="bt-panel">
                        <div><h3>{f.h1}</h3><p>{f.p1}</p></div>
                        <div><h3>{f.h2}</h3><p>{f.p2}</p></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      </div>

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
