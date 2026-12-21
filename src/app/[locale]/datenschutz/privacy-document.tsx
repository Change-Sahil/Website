// src/app/[locale]/datenschutz/privacy-document.tsx
//
// Gemeinsame Darstellung der Datenschutzerklärung für alle Sprachen:
// Überschrift, Einleitung, aufklappbares Inhaltsverzeichnis mit Sprungmarken
// und die Abschnitte. Die Inhalte selbst liefern datenschutz-de.tsx bzw. die
// Message-Dateien.

import type { ReactNode } from "react";

import "../rechtliches.css";

export type PrivacySection = {
  title: string;
  /** Adressblock o. Ä., Zeilenumbrüche bleiben erhalten. */
  block?: string;
  paragraphs?: string[];
  list?: string[];
  /** Unterabschnitte, stehen nach der Liste. */
  sub?: { title: string; paragraphs: string[] }[];
  /** Absätze, die nach Liste und Unterabschnitten stehen. */
  after?: string[];
};

export function anchorId(title: string): string {
  return title
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** E-Mail-Adressen und Telefonnummern in Adressblöcken anklickbar machen. */
function linkify(line: string): ReactNode {
  const mail = line.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (mail) {
    const [before, after] = line.split(mail[0]);
    return (
      <>
        {before}
        <a href={`mailto:${mail[0]}`}>{mail[0]}</a>
        {after}
      </>
    );
  }
  const phone = line.match(/\+49[\d ]+\d/);
  if (phone) {
    const [before, after] = line.split(phone[0]);
    return (
      <>
        {before}
        <a href={`tel:${phone[0].replace(/\s/g, "")}`}>{phone[0]}</a>
        {after}
      </>
    );
  }
  return line;
}

export default function PrivacyDocument({
  lang,
  title,
  tocLabel,
  intro,
  sections,
}: {
  lang: string;
  title: string;
  tocLabel: string;
  intro: string[];
  sections: PrivacySection[];
}) {
  return (
    <div className="pg-legal" lang={lang}>
      <div className="lg-inner">
        <h1>{title}</h1>

        <div className="lg-intro">
          {intro.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>

        <details className="lg-toc">
          <summary>{tocLabel}</summary>
          <ol>
            {sections.map((section) => (
              <li key={section.title}>
                <a href={`#${anchorId(section.title)}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </details>

        {sections.map((section) => (
          <section
            key={section.title}
            id={anchorId(section.title)}
            className="lg-section"
          >
            <h2>{section.title}</h2>

            {section.block && (
              <p>
                {section.block.split("\n").map((line, i, all) => (
                  <span key={i}>
                    {linkify(line)}
                    {i < all.length - 1 && <br />}
                  </span>
                ))}
              </p>
            )}

            {section.paragraphs?.map((text) => (
              <p key={text}>{text}</p>
            ))}

            {section.list && (
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}

            {section.sub?.map((sub) => (
              <div key={sub.title}>
                <h3>{sub.title}</h3>
                {sub.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            ))}

            {section.after?.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
