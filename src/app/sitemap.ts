// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { getArticles, translateArticleSlug } from "@/lib/article-i18n";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://change-werkstatt-sahil.de";

const locales = ["de", "en"] as const;

const staticPages = [
  "",
  "/services",
  "/interim-management",
  "/about",
  "/contact",
  "/speaking",
  "/impulse",
  "/werkstattgespraech",
] as const;

function buildAlternates(path: string) {
  const languages: Record<string, string> = {};
  for (const l of locales) {
    languages[l] = `${BASE_URL}/${l}${path}`;
  }
  languages["x-default"] = `${BASE_URL}/de${path}`;
  return { languages };
}

/**
 * Seiten, die es nur auf Deutsch gibt. Sie stehen bewusst NICHT in
 * staticPages: Dort würde für jede Locale eine URL samt hreflang-Alternative
 * erzeugt, obwohl /en, /es und /tr auf /de umleiten. Das wären drei
 * Weiterleitungs-URLs pro Seite in der Sitemap.
 */
const germanOnlyPages = ["/uebergabe-check"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const page of germanOnlyPages) {
    entries.push({
      url: `${BASE_URL}/de${page}`,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // Static pages – all locales
  for (const page of staticPages) {
    for (const locale of locales) {
      entries.push({
        url: `${BASE_URL}/${locale}${page}`,
        changeFrequency: page === "" ? "weekly" : "monthly",
        priority:        page === "" ? 1.0 : 0.8,
        alternates:      buildAlternates(page),
      });
    }
  }

  // Article pages – each language under its own slug, linked via hreflang
  for (const locale of locales) {
    for (const article of getArticles(locale)) {
      const languages: Record<string, string> = {};
      for (const l of locales) {
        const slug = translateArticleSlug(article.slug, l);
        if (slug) languages[l] = `${BASE_URL}/${l}/impulse/${slug}`;
      }
      if (languages.de) languages["x-default"] = languages.de;
      entries.push({
        url:             `${BASE_URL}/${locale}/impulse/${article.slug}`,
        changeFrequency: "monthly",
        priority:        0.7,
        alternates:      { languages },
      });
    }
  }

  return entries;
}
