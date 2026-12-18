// src/app/[locale]/impulse/impulse-client.tsx
//
// Impulse in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel, neuester Beitrag als Leitbeitrag, übrige Beiträge als Verzeichnis
// (Linien statt Kacheln), Gesprächsanfrage.
"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ARTICLES } from "@/lib/articles";

const nr = (i: number) => String(i + 1).padStart(2, "0");

export default function ImpulseClient() {
  const locale = useLocale();
  const t = useTranslations("impulse");
  const nav = useTranslations("nav");

  const isGerman = locale === "de";
  const href = (slug: string) => (isGerman ? `/${locale}/impulse/${slug}` : `/de/impulse/${slug}`);
  const [lead, ...rest] = ARTICLES;

  return (
    <div className="pg-impulse">
      {/* Titel */}
      <section className="s ip-head">
        <span className="kicker">{t("eyebrow")}</span>
        <h1>{t("title")}</h1>
        <p className="lead ap-lead">{t("intro")}</p>
      </section>

      {/* Leitbeitrag */}
      {lead && (
        <section className="s dark ip-lead">
          <Link href={href(lead.slug)} className="ip-lead-link">
            <span className="ip-meta">
              {nr(0)} · {lead.readingTime}
            </span>
            <span className="ip-lead-title">{lead.title}</span>
            <span className="ip-lead-grid">
              <span className="ip-lead-sub">{lead.subtitle}</span>
              <span className="ip-lead-teaser">{lead.teaser}</span>
            </span>
            <span className="ip-more">{isGerman ? `${t("readMore")} →` : t("germanOnlyShort")}</span>
          </Link>
        </section>
      )}

      {/* Verzeichnis */}
      <section className="s">
        <ol className="ip-list">
          {rest.map((a, i) => (
            <li key={a.slug}>
              <Link href={href(a.slug)}>
                <span className="ip-n">{nr(i + 1)}</span>
                <span className="ip-titles">
                  <span className="ip-title">{a.title}</span>
                  <span className="ip-sub">{a.subtitle}</span>
                </span>
                <span className="ip-time">
                  {isGerman ? a.readingTime : t("germanOnlyShort")}
                  <span aria-hidden className="ip-arrow">
                    →
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Gesprächsanfrage */}
      <section className="s grey">
        <div className="split end">
          <h2 className="small">{t("ctaTitle")}</h2>
          <div>
            <p className="text">{t("ctaText")}</p>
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
