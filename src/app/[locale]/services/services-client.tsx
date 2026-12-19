// src/app/[locale]/services/services-client.tsx
//
// Beratung nach dem abgestimmten Entwurf B11b (Gestaltung C2). Styles in beratung.css.
// Aufbau: Titel mit fünf Begriffen über dem Foto, drei Perspektiven auf Graphit,
// „So arbeite ich“ mit Würfelstandbild auf Hellgrau, Beratungsschwerpunkte als
// typografische Auswahl auf Graphit, Gesprächsanfrage.
// „So arbeite ich“: Auswahl, Text und rechts ein ruhiges Stillleben aus vier Würfeln.
// „Beratungsschwerpunkte“ steht in Kupfer über den großen Begriffen;
// dort öffnet sich die Erklärung direkt unter dem gewählten Begriff.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import "./beratung.css";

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

/** Schwerpunkte: einmal pro Seitenaufruf öffnet sich der erste Begriff von selbst, wenn die
 * Begriffe etwa 1,5 Sekunden ruhig im Blick sind (Scrollen startet die Wartezeit neu).
 * Eine eigene Auswahl hat immer Vorrang und beendet die Automatik. */
function useAutoOpen(open: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const visible = () => {
      const first = el.firstElementChild?.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      return !!first && first.top < vh * 0.72 && first.bottom > vh * 0.08;
    };
    const arm = () => {
      window.clearTimeout(timer);
      if (done.current) return;
      if (visible()) timer = window.setTimeout(() => {
        if (!done.current && visible()) { done.current = true; openRef.current(); }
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
  return { ref, stop: () => { done.current = true; } };
}

export default function ServicesClient() {
  const locale = useLocale();
  const t = useTranslations("services.page");

  const hero = asArray<string>(t.raw("hero"));
  const perspectives = asArray<Item>(t.raw("perspectives.items"));
  const work = asArray<Item>(t.raw("work.items"));
  const fields = asArray<Field>(t.raw("fields.items"));

  const [workIdx, setWorkIdx] = useState(0);
  const [fieldIdx, setFieldIdx] = useState<number | null>(null);
  const workBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const fieldBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const auto = useAutoOpen(() => setFieldIdx((v) => (v === null ? 0 : v)));
  const chooseField = (i: number) => { auto.stop(); setFieldIdx((v) => (v === i ? null : i)); };

  const onWorkKey = (e: KeyboardEvent, i: number) => {
    const n = keyNav(e, i, work.length, false);
    if (n === undefined) return;
    e.preventDefault(); setWorkIdx(n); workBtns.current[n]?.focus();
  };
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

      {/* So arbeite ich: Auswahl links, erklärender Text daneben, Würfel klein rechts unten; nur der Text wechselt */}
      <section className="bt-work" id="arbeitsweise" aria-labelledby="bt-work-title">
        <div className="bt-work-inner">
          <h2 id="bt-work-title" className="bt-work-title">{t("work.title")}</h2>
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

      {/* Beratungsschwerpunkte als typografische Auswahl */}
      <section className="bt-fields" id="schwerpunkte" aria-labelledby="bt-fields-title">
        <div className="bt-fields-inner">
          <h2 className="bt-fields-lead" id="bt-fields-title">{t("fields.title")}</h2>
          <div className="bt-poster" role="group" aria-labelledby="bt-fields-title" ref={auto.ref}>
            {fields.map((f, i) => {
              const open = fieldIdx === i;
              return (
                <div key={i} className="bt-item" data-open={open}>
                  <div className="bt-row">
                    <button
                      ref={(b) => { fieldBtns.current[i] = b; }}
                      type="button"
                      className="bt-choice"
                      id={`bt-field-tab-${i}`}
                      aria-expanded={open}
                      aria-controls={`bt-field-panel-${i}`}
                      onClick={() => chooseField(i)}
                      onKeyDown={(e) => onFieldKey(e, i)}
                    >
                      <span>{f.a} <i>&amp;</i> {f.b}</span>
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
