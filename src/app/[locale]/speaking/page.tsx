import type { Metadata } from "next";
import { Suspense } from "react";
import SpeakingClient from "./speaking-client";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const title: Record<string, string> = {
    de: "Vorträge & Lehre zu Führung, Operational Excellence und M&A | Change-Werkstatt Sahil",
    en: "Speaking & Teaching on Leadership, Operational Excellence and M&A | Change-Werkstatt Sahil",
  };

  const description: Record<string, string> = {
    de: "Vorträge und Lehre von Seref Sahil: betriebliche Fragestellungen aus der Industrie, verbunden mit Forschung zu Kultur und Identität bei M&A. Aktueller Konferenzbeitrag beim European M&A Institute in Bristol.",
    en: "Talks and teaching by Seref Sahil: operational questions from industry, connected with research on culture and identity in M&A. Latest conference paper at the European M&A Institute in Bristol.",
  };

  const ogLocale: Record<string, string> = {
    de: "de_DE",
    en: "en_US",
    es: "es_ES",
    tr: "tr_TR",
  };

  const url = `${BASE_URL}/${locale}/speaking`;

  return {
    title: title[locale] ?? title.de,
    description: description[locale] ?? description.de,
    alternates: {
      canonical: url,
      languages: {
        de: `${BASE_URL}/de/speaking`,
        en: `${BASE_URL}/en/speaking`,
      },
    },
    openGraph: {
      title: title[locale] ?? title.de,
      description: description[locale] ?? description.de,
      url,
      siteName: "Change-Werkstatt Sahil",
      type: "website",
      locale: ogLocale[locale] ?? "de_DE",
      images: [{ url: `${BASE_URL}/seref-sahil-change-werkstatt.jpg`, width: 1200, height: 1600, alt: "Seref Sahil – Change-Werkstatt Sahil" }],
    },
    twitter: {
      card: "summary_large_image",
      title: title[locale] ?? title.de,
      description: description[locale] ?? description.de,
      images: [`${BASE_URL}/seref-sahil-change-werkstatt.jpg`],
    },
  };
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SpeakingClient />
    </Suspense>
  );
}