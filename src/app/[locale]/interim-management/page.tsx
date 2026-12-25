import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { ORG_ID, SCHEMA_BASE } from "@/lib/schema";
import InterimClient from "./interim-client";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

/**
 * Interim-Manager-Profile in beiden Sprachen. Ein Download-Link erscheint
 * nur, wenn die jeweilige Datei unter diesem Namen in public/ liegt.
 */
const PROFIL_DATEIEN = {
  de: "interim-manager-profil-seref-sahil.pdf",
  en: "interim-manager-profile-seref-sahil-en.pdf",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const title: Record<string, string> = {
    de: "Interim Management für Produktion und Operations | Change-Werkstatt Sahil",
    en: "Interim Management for Production and Operations | Change-Werkstatt Sahil",
  };

  const description: Record<string, string> = {
    de: "Interim Management für Produktion und Operations. Übernahme operativer Führungsverantwortung, Leitung von Verbesserungsprojekten, Transformation und Post-Merger-Integration.",
    en: "Interim management for production and operations, including operational leadership, operational excellence, transformation and post-merger integration.",
  };

  const ogLocale: Record<string, string> = {
    de: "de_DE",
    en: "en_US",
    es: "es_ES",
    tr: "tr_TR",
  };

  const url = `${BASE_URL}/${locale}/interim-management`;

  return {
    title: title[locale] ?? title.de,
    description: description[locale] ?? description.de,
    alternates: {
      canonical: url,
      languages: {
        de: `${BASE_URL}/de/interim-management`,
        en: `${BASE_URL}/en/interim-management`,
      },
    },
    openGraph: {
      title: title[locale] ?? title.de,
      description: description[locale] ?? description.de,
      url,
      siteName: "Change-Werkstatt Sahil",
      type: "website",
      locale: ogLocale[locale] ?? "de_DE",
      images: [{ url: `${BASE_URL}/seref-sahil-change-werkstatt.jpg`, width: 1200, height: 1600, alt: "Seref Sahil, Change-Werkstatt Sahil" }],
    },
    twitter: {
      card: "summary_large_image",
      title: title[locale] ?? title.de,
      description: description[locale] ?? description.de,
      images: [`${BASE_URL}/seref-sahil-change-werkstatt.jpg`],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const vorhanden = (datei: string) => fs.existsSync(path.join(process.cwd(), "public", datei));
  const profile = {
    de: vorhanden(PROFIL_DATEIEN.de) ? `/${PROFIL_DATEIEN.de}` : null,
    en: vorhanden(PROFIL_DATEIEN.en) ? `/${PROFIL_DATEIEN.en}` : null,
  };
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": `${SCHEMA_BASE}/${en ? "en" : "de"}/interim-management#service`,
          name: en ? "Interim management for production and operations" : "Interim Management für Produktion und Operations",
          serviceType: "Interim Management",
          description: en
            ? "Interim management for production and operations, including operational leadership, operational excellence, transformation and post-merger integration."
            : "Interim Management für Produktion und Operations. Übernahme operativer Führungsverantwortung, Leitung von Verbesserungsprojekten, Transformation und Post-Merger-Integration.",
          url: `${SCHEMA_BASE}/${en ? "en" : "de"}/interim-management`,
          provider: { "@id": ORG_ID },
          areaServed: { "@type": "Country", name: en ? "Germany" : "Deutschland" },
          inLanguage: en ? "en" : "de",
        }}
      />
      <InterimClient profile={profile} />
    </>
  );
}
