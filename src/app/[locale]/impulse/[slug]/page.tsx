import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { ORG_ID, PERSON_ID, SCHEMA_BASE } from "@/lib/schema";
import { notFound, permanentRedirect } from "next/navigation";
import { getArticles, getLocalizedArticle, translateArticleSlug } from "@/lib/article-i18n";
import ArticleClient from "./article-client";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

const locales = ["de", "en"];

// Nur bekannte Artikel; unbekannte Adressen liefern echtes 404.
// Adressen in der jeweils anderen Sprache leitet next.config.js weiter.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => getArticles(locale).map((article) => ({ locale, slug: article.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = getLocalizedArticle(locale, slug);
  if (!article) return {};

  const url = `${BASE_URL}/${locale}/impulse/${slug}`;
  const deSlug = translateArticleSlug(slug, "de");
  const enSlug = translateArticleSlug(slug, "en");
  const languages: Record<string, string> = {};
  if (deSlug) languages.de = `${BASE_URL}/de/impulse/${deSlug}`;
  if (enSlug) languages.en = `${BASE_URL}/en/impulse/${enSlug}`;
  if (deSlug) languages["x-default"] = languages.de;

  const isEn = locale === "en";
  const title = isEn
    ? `${article.seoTitle ?? article.title} | Insights | Change-Werkstatt Sahil`
    : `${article.title} | Impulse | Change-Werkstatt Sahil`;
  const description = article.metaDescription ?? article.teaser;

  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      title: article.seoTitle ?? article.title,
      description,
      url,
      siteName: "Change-Werkstatt Sahil",
      type: "article",
      locale: isEn ? "en_GB" : "de_DE",
      images: [
        {
          url: `${BASE_URL}/seref-sahil-change-werkstatt.jpg`,
          width: 1200,
          height: 1600,
          alt: "Seref Sahil, Change-Werkstatt Sahil",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.seoTitle ?? article.title,
      description,
      images: [`${BASE_URL}/seref-sahil-change-werkstatt.jpg`],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const article = getLocalizedArticle(locale, slug);
  if (!article) {
    // Slug der anderen Sprache (z. B. alte Links /en/impulse/umsetzungsluecke) auf die passende Fassung leiten
    const other = translateArticleSlug(slug, locale);
    if (other && other !== slug) permanentRedirect(`/${locale}/impulse/${other}`);
    notFound();
  }

  const url = `${SCHEMA_BASE}/${locale}/impulse/${slug}`;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.seoTitle ?? article.title,
          alternativeHeadline: article.subtitle,
          description: article.metaDescription ?? article.teaser,
          url,
          mainEntityOfPage: url,
          inLanguage: locale === "en" ? "en" : "de",
          image: `${SCHEMA_BASE}/seref-sahil-change-werkstatt.jpg`,
          author: { "@type": "Person", "@id": PERSON_ID, name: "Seref Sahil" },
          publisher: { "@id": ORG_ID },
        }}
      />
      <ArticleClient article={article} locale={locale} />
    </>
  );
}
