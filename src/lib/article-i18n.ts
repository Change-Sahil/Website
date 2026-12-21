// src/lib/article-i18n.ts
// Sprachzuordnung der Fachbeiträge: deutsche Fassung in articles.ts,
// englische Fassung (Insights) in articles-en.ts, verbunden über slugDe.

import { ARTICLES, type Article } from "./articles"
import { ARTICLES_EN, type ArticleEn } from "./articles-en"

export type ArticleLocale = "de" | "en"

export type LocalizedArticle = Article & { slugDe: string; seoTitle?: string; metaDescription?: string }

const DE: LocalizedArticle[] = ARTICLES.map((a) => ({ ...a, slugDe: a.slug }))

export function getArticles(locale: string): LocalizedArticle[] {
  return locale === "en" ? ARTICLES_EN : DE
}

export function getLocalizedArticle(locale: string, slug: string): LocalizedArticle | undefined {
  return getArticles(locale).find((a) => a.slug === slug)
}

/** Slug eines Beitrags in der anderen Sprache, egal in welcher Sprache er übergeben wird. */
export function translateArticleSlug(slug: string, to: string): string | undefined {
  const en: ArticleEn | undefined = ARTICLES_EN.find((a) => a.slug === slug || a.slugDe === slug)
  if (en) return to === "en" ? en.slug : en.slugDe
  return ARTICLES.some((a) => a.slug === slug) && to === "de" ? slug : undefined
}

/** Pfad ohne Sprachpräfix in die Zielsprache übertragen (für den Sprachwechsel). */
export function localizePath(rest: string, to: string): string {
  const m = rest.match(/^\/impulse\/([^/?#]+)(.*)$/)
  if (!m) return rest
  const slug = translateArticleSlug(m[1], to)
  return slug ? `/impulse/${slug}${m[2]}` : "/impulse"
}
