// src/app/[locale]/interim-management/interim-client.tsx
//
// Interim Management nach Entwurf A3 (Gestaltung C2). Styles in interim.css.
// Aufbau: Hero mit Schwarz-Weiß-Foto, Einsatzsituationen als Bildkomposition mit drei
// überlagerten Fotos und drei großen Begriffen, Mögliche Mandate auf Graphit, Gesprächsanfrage.
// Einsatzsituationen: Begriff oder Bild wählen; das gewählte Bild rückt nach vorn und wird größer,
// die beiden anderen ordnen sich neu; ein Klick auf das vordere Bild zeigt das nächste Thema
// (Übernehmen → Aufbauen → Verändern → Übernehmen). Mobil zusätzlich per Wischen. Kein automatischer Wechsel.
"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type MouseEvent, type TouchEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import "./interim.css";

/** Fotos der Einsatzsituationen in der Reihenfolge der Begriffe */
const BILDER = [
  { src: "/images/interim-uebernehmen.webp", w: 1024, h: 1536 },
  { src: "/images/interim-aufbauen.webp", w: 512, h: 1024 },
  { src: "/images/interim-veraendern.webp", w: 512, h: 1024 },
];

type Situation = { term: string; choose: string; title: string; text: string; proof: string };

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

type Profile = { de: string | null; en: string | null };

export default function InterimClient({ profile }: { profile: Profile }) {
  const locale = useLocale();
  const t = useTranslations("interim");
  const title = asArray<string>(t.raw("title"));
  const items = asArray<Situation>(t.raw("situations.items"));
  const n = items.length || 1;
  const groups = asArray<{ label: string; roles: string }>(t.raw("mandates.groups"));
  // Die Fassung in der Seitensprache zuerst, die andere danach
  const reihenfolge: ("de" | "en")[] = locale === "en" ? ["en", "de"] : ["de", "en"];
  const profilLinks = reihenfolge
    .filter((lang) => profile[lang])
    .map((lang) => ({ lang, url: profile[lang] as string, text: t(`mandates.profile.${lang}`) }));

  const [sel, setSel] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const choose = (i: number) => setSel(((i % n) + n) % n);
  /** Platz eines Bildes in der Komposition: gewählt vorn, das nächste rechts, das übrige links */
  const place = (j: number) => (j === sel ? "front" : j === (sel + 1) % n ? "right" : "left");

  const onKey = (e: KeyboardEvent, i: number) => {
    let j: number | undefined;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i + n - 1) % n;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = n - 1;
    if (j === undefined) return;
    e.preventDefault();
    choose(j);
    tabs.current[j]?.focus();
  };

  // Wischen auf der Bildkomposition: nach links das nächste, nach rechts das vorige Thema
  const touch = useRef({ x: 0, y: 0, swiped: 0 });
  const onTouchStart = (e: TouchEvent) => {
    touch.current.x = e.changedTouches[0].clientX;
    touch.current.y = e.changedTouches[0].clientY;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      touch.current.swiped = Date.now();
      choose(sel + (dx < 0 ? 1 : -1));
    }
  };
  // ein Wischen löst nicht zusätzlich den Klick auf das Bild unter dem Finger aus
  const onStageClick = (e: MouseEvent) => {
    if (Date.now() - touch.current.swiped < 400) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div className="pg-interim">
      {/* Hero: Titel links, Foto rechts; das Foto ragt leicht in die folgende Sektion */}
      <section className="im-hero" aria-labelledby="im-title">
        <div className="im-hero-in">
          <div className="im-hero-copy">
            <p className="im-eyebrow">{t("eyebrow")}</p>
            <h1 id="im-title">
              {title.map((line, i) => <span key={i}>{line}</span>)}
            </h1>
            <p className="im-intro">{t("intro")}</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="im-hero-photo"
            src="/images/interim-hero.webp"
            alt={t("photoAlt")}
            width={1025}
            height={1534}
            fetchPriority="high"
          />
        </div>
      </section>

      {/* Einsatzsituationen: Begriffe, Bildkomposition, Beschreibung */}
      <section className="im-situations" aria-labelledby="im-situations-title">
        <div className="im-inner">
          <h2 className="im-section-title" id="im-situations-title">{t("situations.title")}</h2>
          <div className="im-tabs" role="tablist" aria-label={t("situations.label")}>
            {items.map((it, i) => (
              <button
                key={i}
                ref={(b) => { tabs.current[i] = b; }}
                className="im-tab"
                role="tab"
                id={`im-tab-${i}`}
                type="button"
                aria-selected={sel === i}
                aria-controls={`im-panel-${i}`}
                tabIndex={sel === i ? 0 : -1}
                onClick={() => choose(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {it.term}
              </button>
            ))}
          </div>

          <div className="im-content">
            <div
              className="im-stage"
              role="group"
              aria-label={t("situations.imagesLabel")}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
              onClickCapture={onStageClick}
            >
              {items.map((it, i) => (
                <button
                  key={i}
                  className="im-sheet"
                  data-place={place(i)}
                  type="button"
                  aria-label={it.choose}
                  aria-pressed={sel === i}
                  onClick={() => choose(i === sel ? sel + 1 : i)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={BILDER[i]?.src} alt="" width={BILDER[i]?.w} height={BILDER[i]?.h} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>

            {/* alle Texte liegen übereinander; der längste bestimmt die Höhe, nichts springt */}
            <div className="im-reading">
              {items.map((it, i) => (
                <article
                  key={i}
                  id={`im-panel-${i}`}
                  role="tabpanel"
                  aria-labelledby={`im-tab-${i}`}
                  aria-hidden={sel !== i}
                  data-active={sel === i}
                >
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                  <div className="im-proof">
                    <span>{t("situations.proofLabel")}</span>
                    <p>{it.proof}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mögliche Mandate: kompakt auf Graphit */}
      <section className="im-roles" aria-labelledby="im-roles-title">
        <div className="im-inner">
          <h2 id="im-roles-title">{t("mandates.title")}</h2>
          <div>
            <p className="im-roles-lead">
              {t("mandates.lead")} <span>{t("mandates.leadHi")}</span>
            </p>
            <dl className="im-roles-groups">
              {groups.map((g) => (
                <div key={g.label}>
                  <dt>{g.label}</dt>
                  <dd>{g.roles}</dd>
                </div>
              ))}
            </dl>
            {/* Profile in beiden Sprachen; die Fassung der Seitensprache steht vorn */}
            {profilLinks.length > 0 && (
              <div className="im-profile">
                <p className="im-profile-label">
                  <svg className="im-profile-icon" viewBox="0 0 16 20" width="14" height="18" aria-hidden="true" focusable="false">
                    <path d="M1.5 1.5h8l5 5v12h-13z M9.5 1.5v5h5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                    <path d="M8 9v6 M5.5 12.5 8 15l2.5-2.5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("mandates.profile.label")}
                </p>
                <p className="im-profile-links">
                  {profilLinks.map((p, i) => (
                    <span key={p.lang}>
                      {i > 0 && <span className="im-profile-sep" aria-hidden="true"> · </span>}
                      <a href={p.url} download hrefLang={p.lang} lang={p.lang} type="application/pdf">
                        {p.text}
                        <span className="im-profile-format">{t("mandates.profile.format")}</span>
                        <span className="im-profile-arrow" aria-hidden="true">↓</span>
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Gesprächsanfrage mit Querverweis auf die Beratung */}
      <section className="im-contact" id="kontakt" aria-labelledby="im-contact-title">
        <div className="im-inner">
          <h2 id="im-contact-title" className="pre">{t("contact.title")}</h2>
          <div className="im-action">
            <p>{t("contact.text")}</p>
            <Link href={`/${locale}/contact`} className="im-cta">
              {t("contact.cta")} <span aria-hidden="true">↗</span>
            </Link>
            <p className="im-alt">{t("contact.altText")}</p>
            <Link href={`/${locale}/services`} className="im-alt-link">
              {t("contact.altLink")} <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
