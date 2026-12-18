// src/app/[locale]/speaking/speaking-client.tsx
//
// Vorträge & Lehre in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: dunkler Titel über dem Bühnenfoto, Themen zum Aufklappen, Formate auf Graphit,
// Verweis auf die Impulse, Gesprächsanfrage.
"use client";

import Link from "next/link";
import Image from "next/image";
import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

type Topic = { title: string; subtitle: string; description: string };

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

const nr = (i: number) => String(i + 1).padStart(2, "0");

export default function SpeakingClient() {
  const locale = useLocale();
  const t = useTranslations("speaking");
  const nav = useTranslations("nav");

  const topics = asArray<Topic>(t.raw("topics"));
  const formats = asArray<string>(t.raw("formats"));
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const intro = t("intro").split("\n\n");

  return (
    <div className="pg-speaking">
      {/* Titel über dem Bühnenfoto */}
      <section className="sp-head">
        <Image
          src="/images/speaking-hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "72% 30%" }}
          aria-hidden
        />
        <div className="sp-head-copy">
          <span className="kicker">{t("eyebrow")}</span>
          <h1>{t("title")}</h1>
        </div>
      </section>

      {/* Einleitung */}
      <section className="s sp-intro">
        <p className="statement">{intro[0]}</p>
        <div className="text">
          {intro.slice(1).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {/* Themen zum Aufklappen */}
      <section className="s sp-topics">
        <div className="split">
          <div className="sticky">
            <h2>{t("topicsTitle")}</h2>
            <p className="small muted sp-hint">{t("topicsHint")}</p>
          </div>
          <div className="sp-acc">
            {topics.map((topic, i) => {
              const open = openIndex === i;
              return (
                <div key={i} className={`sp-item${open ? " open" : ""}`}>
                  <button
                    type="button"
                    id={`accordion-trigger-${i}`}
                    aria-expanded={open}
                    aria-controls={`accordion-panel-${i}`}
                    onClick={() => setOpenIndex(open ? null : i)}
                  >
                    <span className="sp-n">{nr(i)}</span>
                    <span className="sp-titles">
                      <span className="sp-title">{topic.title}</span>
                      <span className="sp-sub">{topic.subtitle}</span>
                    </span>
                    <span aria-hidden className="sp-plus">
                      +
                    </span>
                  </button>
                  <div
                    id={`accordion-panel-${i}`}
                    role="region"
                    aria-labelledby={`accordion-trigger-${i}`}
                    hidden={!open}
                    className="sp-panel"
                  >
                    <p>{topic.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Formate */}
      <section className="s dark">
        <div className="split">
          <div>
            <h2>{t("formatsTitle")}</h2>
            {t("formatsSubtitle", { defaultValue: "" }) && (
              <p className="lead sp-fsub">{t("formatsSubtitle")}</p>
            )}
          </div>
          <ul className="terms">
            {formats.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Weiterführende Fachbeiträge */}
      <section className="s grey tight">
        <div className="split mid">
          <div>
            <span className="kicker">Weiterführende Fachbeiträge</span>
            <p className="text">Einige der Vortragsthemen finden Sie auch als ausführliche Fachbeiträge.</p>
          </div>
          <div>
            <Link className="link" href={`/${locale}/impulse`}>
              Zu den Impulsen →
            </Link>
          </div>
        </div>
      </section>

      {/* Gesprächsanfrage */}
      <section className="s">
        <div className="split end">
          <h2>{t("cta.kicker")}</h2>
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
