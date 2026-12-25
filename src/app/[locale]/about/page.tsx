import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { PERSON_ID, SCHEMA_BASE } from "@/lib/schema";
import { Suspense } from "react";
import AboutClient from "./about-client";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const title: Record<string, string> = {
    de: "Seref Sahil | Berater und Interim Manager aus der Industrie",
    en: "Seref Sahil | Consultant and Interim Manager with an Industrial Background",
  };

  const description: Record<string, string> = {
    de: "Seref Sahil: über 25 Jahre Industrie- und Managementerfahrung, vom Industriemechaniker bis zur standortübergreifenden Produktionsleitung. Heute Berater und Interim Manager für den Mittelstand.",
    en: "Seref Sahil: more than 25 years of industrial and management experience, from industrial mechanic to cross-site head of production. Today a consultant and interim manager for mid-sized companies.",
  };

  const ogLocale: Record<string, string> = {
    de: "de_DE",
    en: "en_US",
    es: "es_ES",
    tr: "tr_TR",
  };

  const url = `${BASE_URL}/${locale}/about`;

  return {
    title: title[locale] ?? title.de,
    description: description[locale] ?? description.de,
    alternates: {
      canonical: url,
      languages: {
        de: `${BASE_URL}/de/about`,
        en: `${BASE_URL}/en/about`,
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
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: `${SCHEMA_BASE}/${en ? "en" : "de"}/about`,
          inLanguage: en ? "en" : "de",
          mainEntity: { "@id": PERSON_ID },
        }}
      />
      <Suspense fallback={null}>
        <AboutClient />
      </Suspense>
    </>
  );
}