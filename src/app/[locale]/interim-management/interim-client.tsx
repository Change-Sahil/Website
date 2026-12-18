// src/app/[locale]/interim-management/interim-client.tsx
//
// Interim Management in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel auf Graphit mit Kennzahlen, Bildband, Anlässe, Einsatzfelder, Vergleich,
// Ablauf, Erfahrung, Rahmen, Gesprächsanfrage mit optionalem Profil-Download.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

const LINKEDIN = "https://www.linkedin.com/in/seref-sahil-78304aa4/";

type Step = { title: string; text: string };
type Experience = { title: string; sector: string; text: string; facts?: string[] };
type Fact = { value: string; label: string };

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

const nr = (i: number) => String(i + 1).padStart(2, "0");

export default function InterimClient({ profilUrl }: { profilUrl: string | null }) {
  const locale = useLocale();
  const t = useTranslations("interim");
  const nav = useTranslations("nav");

  const occasions = asArray<string>(t.raw("occasions.items"));
  const roles = asArray<string>(t.raw("fields.roles.items"));
  const mandates = asArray<string>(t.raw("fields.mandates.items"));
  const columns = asArray<string>(t.raw("comparison.columns"));
  const rows = asArray<string[]>(t.raw("comparison.rows"));
  const steps = asArray<Step>(t.raw("process.steps"));
  const experience = asArray<Experience>(t.raw("experience.items"));
  const conditions = asArray<string>(t.raw("conditions.items"));
  const facts = asArray<Fact>(t.has("facts") ? t.raw("facts") : []);

  return (
    <div className="pg-interim">
      {/* Titel auf Graphit mit Kennzahlen */}
      <section className="s dark im-head">
        <span className="kicker">{t("eyebrow")}</span>
        <h1>{t("title")}</h1>
        <p className="lead im-intro">{t("intro")}</p>
        {facts.length > 0 && (
          <ul className="facts im-facts">
            {facts.map((f, i) => (
              <li key={i}>
                <b className={i === 0 ? "copper" : undefined}>{f.value}</b>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="band im-band">
        <Image
          src="/images/home-01.jpg"
          alt="Produktionshalle"
          fill
          sizes="100vw"
          style={{ objectPosition: "center 55%" }}
        />
      </div>

      {/* Anlässe */}
      <section className="s">
        <div className="split">
          <h2 className="sticky">{t("occasions.title")}</h2>
          <ol className="rows im-occ">
            {occasions.map((item, i) => (
              <li key={i}>
                <span className="n">{nr(i)}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Einsatzfelder */}
      <section className="s grey">
        <h2 className="head-gap">{t("fields.title")}</h2>
        <div className="im-fields">
          <div>
            <h3 className="im-sub">{t("fields.roles.title")}</h3>
            <ul className="terms">
              {roles.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="im-sub">{t("fields.mandates.title")}</h3>
            <ul className="terms">
              {mandates.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Vergleich */}
      <section className="s dark">
        <h2 className="small head-gap im-cmp-title">{t("comparison.title")}</h2>
        <table className="compare">
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={i} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <th scope="row">{row[0]}</th>
                {row.slice(1).map((cell, j) => (
                  <td key={j} data-col={columns[j + 1]}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="statement im-common">{t("comparison.common")}</p>
      </section>

      {/* Ablauf */}
      <section className="s">
        <h2 className="head-gap">{t("process.title")}</h2>
        <ol className="steps" style={{ ["--steps" as string]: steps.length }}>
          {steps.map((s, i) => (
            <li key={i}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Erfahrung */}
      <section className="s">
        <div className="head-gap">
          <h2 className="im-exp-title">{t("experience.title")}</h2>
          <p className="text muted im-linkedin">
            {t("experience.linkedInText")}{" "}
            <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              {t("experience.linkedInLabel")} ↗
            </a>
          </p>
        </div>
        <div className="im-exp-list">
          {experience.map((e, i) => (
            <article key={i} className="im-exp">
              <div>
                <span className="im-sector">{e.sector}</span>
                <h3>{e.title}</h3>
                <ul className="im-exp-facts">
                  {asArray<string>(e.facts).map((f, j) => (
                    <li key={j}>{f}</li>
                  ))}
                </ul>
              </div>
              <p className="text">{e.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Rahmen */}
      <section className="s grey tight">
        <div className="split">
          <h2 className="small">{t("conditions.title")}</h2>
          <ul className="rows plain">
            {conditions.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Gesprächsanfrage */}
      <section className="s dark im-cta">
        <p className="statement">{t("cta.text")}</p>
        <div className="actions">
          <Link className="btn petrol" href={`/${locale}/contact`}>
            {nav("cta")} ↗
          </Link>
          {profilUrl && (
            <a className="link" href={profilUrl} download>
              {t("cta.profile")}
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
