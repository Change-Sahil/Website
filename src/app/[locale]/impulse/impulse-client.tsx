// src/app/[locale]/impulse/impulse-client.tsx
//
// Impulse nach Entwurf A3 (Gestaltung C2). Alles unter .pg-impulse in impulse.css.
// Aufbau: Titel, Leitbeitrag mit Bild, weitere Beiträge mit Themenfilter
// (Beiträge mit Bild hervorgehoben, übrige thematisch gruppiert), Gesprächsanfrage.
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { getArticles, type LocalizedArticle as Article } from "@/lib/article-i18n";
import { ARTICLE_IMAGE, ARTICLE_TOPIC, TOPICS, type Topic } from "./impulse-topics";
import ImpulseContact from "./impulse-contact";
import "./impulse.css";

type Filter = "all" | Topic;

export default function ImpulseClient() {
  const locale = useLocale();
  const t = useTranslations("impulse");
  const o = useTranslations("impulse.overview");
  const [filter, setFilter] = useState<Filter>("all");

  const href = (slug: string) => `/${locale}/impulse/${slug}`;
  const topicOf = (a: Article): Topic => ARTICLE_TOPIC[a.slugDe] ?? "change";
  const image = (a: Article) => ARTICLE_IMAGE[a.slugDe];
  const alt = (a: Article) => (o.has(`alt.${a.slugDe}`) ? o(`alt.${a.slugDe}`) : "");
  const time = (a: Article) => a.readingTime;
  const more = t("readMore");

  const [lead, ...rest] = getArticles(locale);
  const visible = rest.filter((a) => filter === "all" || topicOf(a) === filter);
  const featured = visible.filter((a) => image(a));
  const listed = visible.filter((a) => !image(a));
  const groups = TOPICS.map((topic) => ({ topic, items: listed.filter((a) => topicOf(a) === topic) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <div className="pg-impulse">
      {/* Titel */}
      <section className="im-hero">
        <div className="im-inner">
          <h1>{o("title")}</h1>
          <p className="im-intro">
            {o("introLead")} <em>{o("introHi")}</em>
          </p>
        </div>
      </section>

      {/* Leitbeitrag */}
      {lead && (
        <section className="im-feature">
          <div className="im-inner">
            <Link href={href(lead.slug)} className="im-feature-image" aria-label={`${o("readAbout")} ${lead.title}`}>
              <Image
                src={image(lead)}
                alt={alt(lead)}
                fill
                priority
                sizes="(max-width: 650px) 100vw, 52vw"
                unoptimized
              />
            </Link>
            <article className="im-feature-copy">
              <p className="im-meta">
                {o(`topics.${topicOf(lead)}`)} · {time(lead)}
              </p>
              <h2>
                <Link href={href(lead.slug)}>{lead.title}.</Link>
              </h2>
              <p className="im-feature-sub">{lead.subtitle}</p>
              <p className="im-feature-teaser im-long">{lead.teaser}</p>
              {/* Handy: nur die ersten beiden Sätze */}
              <p className="im-feature-teaser im-short">
                {(lead.teaser.match(/[^.!?]+[.!?]+/g) ?? [lead.teaser]).slice(0, 2).join("").trim()}
              </p>
              <Link href={href(lead.slug)} className="im-read">
                {more} <span aria-hidden>→</span>
              </Link>
            </article>
          </div>
        </section>
      )}

      {/* Weitere Beiträge */}
      <section className="im-archive" id="beitraege">
        <div className="im-inner">
          <div className="im-archive-head">
            <h2>{o("moreTitle")}</h2>
            <nav className="im-filters" aria-label={o("filterLabel")}>
              {(["all", ...TOPICS] as Filter[]).map((f) => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f === "all" ? o("filterAll") : o(`topics.${f}`)}
                </button>
              ))}
            </nav>
          </div>

          {featured.length > 0 && (
            <div className="im-highlights">
              {featured.map((a) => (
                <article key={a.slug} className="im-highlight">
                  <Link href={href(a.slug)} className="im-highlight-image" aria-label={`${o("readAbout")} ${a.title}`}>
                    <Image src={image(a)} alt={alt(a)} fill sizes="(max-width: 650px) 100vw, 45vw" unoptimized />
                  </Link>
                  <p className="im-meta">
                    {o(`topics.${topicOf(a)}`)} · {time(a)}
                  </p>
                  <h3>
                    <Link href={href(a.slug)}>{a.title}</Link>
                  </h3>
                  <p className="im-highlight-sub">{a.subtitle}</p>
                  <Link href={href(a.slug)} className="im-read">
                    {more} <span aria-hidden>→</span>
                  </Link>
                </article>
              ))}
            </div>
          )}

          {groups.length > 0 && (
            <div className={groups.length === 1 ? "im-groups im-groups-single" : "im-groups"}>
              {groups.map((g) => (
                <div key={g.topic} className="im-group">
                  <h3 className="im-group-title">{o(`topics.${g.topic}`)}</h3>
                  <ul className="im-group-items">
                    {g.items.map((a) => (
                      <li key={a.slug}>
                        <Link href={href(a.slug)} className="im-item">
                          <span className="im-item-title">{a.title}</span>
                          <span className="im-item-sub">{a.subtitle}</span>
                          <span className="im-item-time">
                            {time(a)} <span aria-hidden>→</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {visible.length === 0 && <p className="im-empty">{o("empty")}</p>}
          <p className="im-sr" aria-live="polite">
            {o("count", { count: visible.length })}
          </p>
        </div>
      </section>

      {/* Gesprächsanfrage */}
      <ImpulseContact />
    </div>
  );
}
