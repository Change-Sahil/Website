// src/app/[locale]/speaking/speaking-client.tsx
//
// Vorträge & Lehre nach Entwurf A1 (Gestaltung C2).
// Aufbau: Titel mit Konferenzfoto auf versetzter Fläche, Konferenzbeitrag Bristol auf Hellgrau
// mit aufklappbarem Forschungsbeitrag, zwei Formate, mögliche Themen auf Hellgrau,
// Gesprächsanfrage.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import "./speaking.css";

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

type Offer = { title: string; text: string; audiences: string };
type Topic = { title: string; text: string };

export default function SpeakingClient() {
  const locale = useLocale();
  const t = useTranslations("speaking");
  const href = (path: string) => `/${locale}${path}`;

  const abstract = asArray<string>(t.raw("conference.abstract"));
  const offers = asArray<Offer>(t.raw("offers.items"));
  const topics = asArray<Topic>(t.raw("topics.items"));
  const contactTitle = asArray<string>(t.raw("contact.title"));

  return (
    <div className="pg-vortraege">
      {/* Titel links, Konferenzfoto rechts auf versetzter hellgrauer Fläche */}
      <section className="vl-hero" aria-labelledby="vl-title">
        <div className="vl-inner">
          <div className="vl-hero-copy">
            <h1 id="vl-title">
              {t("hero.title")} <span>{t("hero.titleHi")}</span>
            </h1>
            <p className="vl-lead">{t("hero.lead")}</p>
            <p className="vl-small">{t("hero.text")}</p>
            <a className="vl-textlink" href="#bristol">
              {t("hero.link")} <span aria-hidden="true">↓</span>
            </a>
          </div>
          <figure className="vl-hero-image">
            <Image
              src="/images/vortraege-bristol-konferenz.webp"
              alt={t("hero.photoAlt")}
              width={1200}
              height={1500}
              priority
              unoptimized
            />
            <figcaption>{t("hero.caption")}</figcaption>
          </figure>
        </div>
      </section>

      {/* Konferenzbeitrag Bristol */}
      <section className="vl-conference" id="bristol" aria-labelledby="vl-conference-title">
        <div className="vl-inner">
          <div className="vl-section-top">
            <h2 id="vl-conference-title">{t("conference.title")}</h2>
            <p>{t("conference.date")}</p>
          </div>
          <div className="vl-feature">
            <figure className="vl-photo">
              <Image
                src="/images/vortraege-bristol-universitaet.webp"
                alt={t("conference.photoAlt")}
                fill
                sizes="(max-width: 650px) 76vw, 33vw"
                unoptimized
              />
              <figcaption className="vl-place">{t("conference.place")}</figcaption>
            </figure>
            <article>
              <h3>{t("conference.heading")}</h3>
              <p className="vl-event">{t("conference.event")}</p>
              <p className="vl-track">{t("conference.track")}</p>
              <p className="vl-original" lang="en">
                {t("conference.originalTitle")}
              </p>
              <p className="vl-summary">{t("conference.summary")}</p>
              <details className="vl-details">
                <summary>
                  <span>{t("conference.more")}</span>
                  <span className="vl-sign" aria-hidden="true" />
                </summary>
                <div className="vl-abstract">
                  {abstract.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </details>
              <a className="vl-request" href="#kontakt">
                {t("conference.request")} <span aria-hidden="true">↗</span>
              </a>
              <p className="vl-status">{t("conference.status")}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Formate */}
      <section className="vl-offers" aria-labelledby="vl-offers-title">
        <div className="vl-inner">
          <div className="vl-offers-head">
            <h2 id="vl-offers-title">{t("offers.title")}</h2>
            <p>{t("offers.text")}</p>
          </div>
          <div className="vl-formats">
            {offers.map((o) => (
              <article className="vl-format" key={o.title}>
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                <p className="vl-audiences">{o.audiences}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Mögliche Themen */}
      <section className="vl-topics" aria-labelledby="vl-topics-title">
        <div className="vl-inner">
          <h2 id="vl-topics-title">{t("topics.title")}</h2>
          <div className="vl-topiclist">
            {topics.map((topic) => (
              <div className="vl-topic" key={topic.title}>
                <h3>{topic.title}</h3>
                <p>{topic.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gesprächsanfrage */}
      <section className="vl-contact" id="kontakt" aria-labelledby="vl-contact-title">
        <div className="vl-inner">
          <h2 id="vl-contact-title">
            {contactTitle.map((zeile, i) => (
              <span key={zeile}>
                {i > 0 && " "}
                {zeile}
              </span>
            ))}
          </h2>
          <div className="vl-action">
            <p>{t("contact.text")}</p>
            <Link href={href("/contact")} className="vl-cta">
              {t("contact.cta")} <span aria-hidden="true">↗</span>
            </Link>
            <Link className="vl-textlink" href={href("/about")}>
              {t("contact.linkAbout")} <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
