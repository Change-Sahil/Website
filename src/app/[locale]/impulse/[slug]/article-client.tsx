// src/app/[locale]/impulse/[slug]/article-client.tsx
//
// Einzelner Impuls in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel mit Angaben, Lesetext in Lesebreite, weiterführende Beiträge, Gesprächsanfrage.
"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ARTICLES, type Article } from "@/lib/articles";

interface Props {
  article: Article;
  locale: string;
}

export default function ArticleClient({ article, locale }: Props) {
  const t = useTranslations("impulse");
  const nav = useTranslations("nav");
  const isGerman = locale === "de";
  const related = (article.relatedSlugs ?? [])
    .map((slug) => ARTICLES.find((a) => a.slug === slug))
    .filter((a): a is Article => !!a);

  return (
    <div className="pg-article">
      {/* Titel */}
      <section className="s ar-head">
        <Link href={`/${locale}/impulse`} className="ar-back">
          ← {t("back")}
        </Link>
        <h1 className="mid">{article.title}</h1>
        <div className="ar-head-foot">
          <p className="lead">{article.subtitle}</p>
          <p className="ar-meta">
            <span>{t("by")}</span>
            <span>{article.date}</span>
            <span>{article.readingTime}</span>
          </p>
        </div>
      </section>

      {/* Lesetext */}
      <section className="s ar-body-wrap">
        {isGerman ? (
          <div className="article-body ar-body" dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />
        ) : (
          <div className="ar-body ar-de-only">
            <p>{t("germanOnly")}</p>
            <Link className="link" href={`/de/impulse/${article.slug}`}>
              Zum deutschen Artikel →
            </Link>
          </div>
        )}
      </section>

      {/* Weiterführende Impulse */}
      {related.length > 0 && (
        <section className="s grey tight">
          <span className="kicker">Weiterführende Impulse</span>
          <ul className="ip-list ar-related">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={isGerman ? `/${locale}/impulse/${r.slug}` : `/de/impulse/${r.slug}`}>
                  <span className="ip-titles">
                    <span className="ip-title">{r.title}</span>
                    <span className="ip-sub">{r.subtitle}</span>
                  </span>
                  <span className="ip-time">
                    {r.readingTime}
                    <span aria-hidden className="ip-arrow">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Gesprächsanfrage */}
      <section className="s dark">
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
