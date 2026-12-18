// src/app/[locale]/approach/approach-client.tsx
//
// Vorgehen in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel mit Bildausschnitt, drei Schritte als Kapitel (der mittlere auf Graphit),
// Gesprächsanfrage. Inhalte wie bisher: Titel, Einleitung, drei Schritte, Abschluss.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

type Step = { phase: string; title: string; intro: string; items: string[]; note: string };

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

const nr = (i: number) => String(i + 1).padStart(2, "0");

export default function ApproachClient() {
  const locale = useLocale();
  const t = useTranslations("approach");
  const nav = useTranslations("nav");
  const tHome = useTranslations("home");

  const steps = asArray<Step>(t.raw("how.steps"));

  return (
    <div className="pg-approach">
      {/* Titel: großes Wort links, Einleitung rechts, darunter Bildausschnitt */}
      <section className="s ap-head">
        <h1>{t("title")}</h1>
        <p className="lead pre ap-lead">{t("intro")}</p>
        <ol className="ap-index" aria-hidden>
          {steps.map((s, i) => (
            <li key={i}>
              <span>{nr(i)}</span>
              {s.title}
            </li>
          ))}
        </ol>
      </section>

      <div className="band ap-band">
        <Image
          src="/images/approach-01.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: "50% 30%", filter: "grayscale(1) contrast(1.05)" }}
          aria-hidden
        />
      </div>

      {/* Drei Schritte als Kapitel */}
      {steps.map((s, i) => (
        <section key={i} className={`s ap-step${i === 1 ? " dark" : ""}`}>
          <div className="ap-step-grid">
            <header className="ap-step-head">
              <span className="ap-num">{nr(i)}</span>
              <span className="kicker">{s.phase}</span>
              <h2 className="small">{s.title}</h2>
              <p className="text pre ap-intro">{s.intro}</p>
            </header>
            <div>
              <ul className="rows plain ap-items">
                {asArray<string>(s.items).map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
              <p className="ap-note">{s.note}</p>
            </div>
          </div>
        </section>
      ))}

      {/* Gesprächsanfrage */}
      <section className="s grey ap-cta">
        <div className="split end">
          <p className="statement">{tHome("externalReason")}</p>
          <div>
            <p className="text">{t("cta.text")}</p>
            <div className="actions">
              <Link className="btn" href={`/${locale}/contact`}>
                {nav("cta")} ↗
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
