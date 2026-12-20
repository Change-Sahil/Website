// src/app/[locale]/about/about-client.tsx
//
// Über mich nach Entwurf A2 (Gestaltung C2): persönliche Vorstellung statt Lebenslauf.
// Aufbau: Porträt mit versetzter Fläche und Name, Werdegang mit 25+, Ausbildung und
// Forschung auf Hellgrau, Stimmen auf Graphit, Gesprächsanfrage mit zwei Querverweisen.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import "./about.css";

const LINKEDIN = "https://www.linkedin.com/in/seref-sahil-78304aa4/";

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

type Voice = { quote: string; role: string; context: string };
type EducationItem = { year: string; text: string; detail?: string };

export default function AboutClient() {
  const locale = useLocale();
  const t = useTranslations("about");
  const href = (path: string) => `/${locale}${path}`;

  const backgroundTitle = asArray<string>(t.raw("background.title"));
  const backgroundTexts = asArray<string>(t.raw("background.texts"));
  const education = asArray<EducationItem>(t.raw("education.items"));
  const voices = asArray<Voice>(t.raw("voices.items"));

  return (
    <div className="pg-about">
      {/* Porträt links auf versetzter hellgrauer Fläche, Name und Haltung rechts */}
      <section className="ab-hero" aria-labelledby="ab-title">
        <div className="ab-inner">
          <div className="ab-portrait">
            <Image
              src="/images/seref-ueber-mich.webp"
              alt={t("photoAlt")}
              width={684}
              height={855}
              priority
              unoptimized
            />
          </div>
          <div className="ab-hero-copy">
            <h1 id="ab-title">{t("hero.name")}</h1>
            <p className="ab-statement">
              {t("hero.statement")} <em>{t("hero.statementHi")}</em>
            </p>
            <p className="ab-hero-text">{t("hero.text")}</p>
          </div>
        </div>
      </section>

      {/* Werdegang ohne Stationenliste */}
      <section className="ab-background" aria-labelledby="ab-background-title">
        <div className="ab-inner">
          <div className="ab-background-head">
            <h2 id="ab-background-title">
              {backgroundTitle.map((zeile, i) => (
                <span key={zeile}>
                  {i > 0 && " "}
                  {zeile}
                </span>
              ))}
            </h2>
            <p className="ab-experience">
              <strong>{t("background.number")}</strong> <span>{t("background.numberText")}</span>
            </p>
          </div>
          <div className="ab-story">
            <p className="ab-lead">{t("background.lead")}</p>
            {backgroundTexts.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <a className="ab-textlink" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              {t("background.linkedIn")} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* Ausbildung links, laufende Forschung rechts */}
      <section className="ab-education" aria-labelledby="ab-education-title">
        <div className="ab-inner">
          <div className="ab-education-main">
            <h2 id="ab-education-title">{t("education.title")}</h2>
            <ul className="ab-education-list">
              {education.map((item) => (
                <li key={item.year}>
                  <span>{item.year}</span>
                  <div>
                    <p>{item.text}</p>
                    {item.detail && <p className="ab-education-detail">{item.detail}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <aside className="ab-research" aria-labelledby="ab-research-title">
            <h3 id="ab-research-title">{t("education.researchTitle")}</h3>
            <p className="ab-degree">{t("education.degree")}</p>
            <p>{t("education.university")}</p>
            <p>{t("education.research")}</p>
            <Link className="ab-textlink" href={href("/speaking")}>
              {t("education.speaking")} <span aria-hidden="true">↗</span>
            </Link>
          </aside>
          <p className="ab-languages">
            <span className="sr-only">{t("education.languagesLabel")}: </span>
            {t("education.languages")}
          </p>
        </div>
      </section>

      {/* Stimmen auf Graphit */}
      <section className="ab-voices" aria-labelledby="ab-voices-title">
        <div className="ab-inner">
          <h2 id="ab-voices-title">{t("voices.title")}</h2>
          <div className="ab-quotes">
            {voices.map((v) => (
              <figure key={v.quote}>
                <blockquote>
                  <p>{v.quote}</p>
                </blockquote>
                <figcaption>
                  {v.role} · {v.context}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Gesprächsanfrage mit Querverweisen auf beide Angebote */}
      <section className="ab-contact" id="kontakt" aria-labelledby="ab-contact-title">
        <div className="ab-inner">
          <h2 id="ab-contact-title">{t("contact.title")}</h2>
          <div className="ab-action">
            <p>{t("contact.text")}</p>
            <Link href={href("/contact")} className="ab-cta">
              {t("contact.cta")} <span aria-hidden="true">↗</span>
            </Link>
            <p className="ab-crosslinks">
              <Link href={href("/services")}>
                {t("contact.linkServices")} <span aria-hidden="true">↗</span>
              </Link>
              <Link href={href("/interim-management")}>
                {t("contact.linkInterim")} <span aria-hidden="true">↗</span>
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
