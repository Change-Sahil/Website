// src/app/[locale]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import HomeClient from "./home-client";
import "./home-design.css";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const title: Record<string, string> = {
    de: "Unternehmensberatung & Interim Management | Seref Sahil · Change-Werkstatt",
    en: "Management Consulting & Interim Management | Seref Sahil · Change-Werkstatt",
    es: "Consultoría de cambio operativo en planta | Pymes industriales",
    tr: "Operasyonel Değişim Danışmanlığı & Saha Uygulaması | Üretim KOBİ'leri",
  };

  const description: Record<string, string> = {
    de: "Beratung und Interim Management für den Mittelstand: Organisation weiterentwickeln, betriebliche Leistungsfähigkeit verbessern, Veränderungen umsetzen. Über 25 Jahre Industrie- und Managementerfahrung.",
    en: "Consulting and interim management for SMEs: developing organisations, improving operational performance and implementing change. More than 25 years of industry and management experience.",
    es: "Cuando la ejecución no avanza: trabajo directamente con líderes y equipos en planta – gestión del cambio operativo, integración post-fusión y lean para pymes industriales.",
    tr: "Uygulama durduğunda: Liderlik ve ekiplerle doğrudan sahada çalışıyorum – üretim KOBİ'leri için operasyonel değişim yönetimi, birleşme sonrası entegrasyon ve lean uygulaması.",
  };

  const ogLocale: Record<string, string> = {
    de: "de_DE",
    en: "en_US",
    es: "es_ES",
    tr: "tr_TR",
  };

  const url = `${BASE_URL}/${locale}`;

  return {
    title: title[locale] ?? title.de,
    description: description[locale] ?? description.de,
    alternates: {
      canonical: url,
      languages: {
        de: `${BASE_URL}/de`,
        en: `${BASE_URL}/en`,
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

export default function Page() {
  return (
    <Suspense fallback={null}>
      {/* Freigegebene Gestaltung C2 (DESIGN.md) */}
      <HomeClient variant="c" className="cw-v-c2" />
    </Suspense>
  );
}