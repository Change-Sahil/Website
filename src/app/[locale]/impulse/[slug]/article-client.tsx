// src/app/[locale]/impulse/[slug]/article-client.tsx
//
// Einzelner Beitrag (Impulse/Insights) in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel mit Angaben, Lesetext in Lesebreite, weiterführende Beiträge, Gesprächsanfrage.
"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { getLocalizedArticle, type LocalizedArticle as Article } from "@/lib/article-i18n";
import ImpulseContact from "../impulse-contact";

interface Props {
  article: Article;
  locale: string;
}

export default function ArticleClient({ article, locale }: Props) {
  const t = useTranslations("impulse");
  const related = (article.relatedSlugs ?? [])
    .map((slug) => getLocalizedArticle(locale, slug))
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
        <div
          className="article-body ar-body"
          lang={locale === "en" ? "en-GB" : "de"}
          dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
        />
      </section>

      {/* Weiterführende Impulse */}
      {related.length > 0 && (
        <section className="s grey tight">
          <span className="kicker">{t("relatedKicker")}</span>
          <ul className="ip-list ar-related">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/${locale}/impulse/${r.slug}`}>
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
      <ImpulseContact white={related.length > 0} />
    </div>
  );
}
