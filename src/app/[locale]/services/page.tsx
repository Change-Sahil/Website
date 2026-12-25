import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { ORG_ID, SCHEMA_BASE } from "@/lib/schema";
import ServicesClient from "./services-client";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const title: Record<string, string> = {
    de: "Beratung für Entscheidungen, Organisation und Umsetzung | Mittelstand",
    en: "Consulting for Decisions, Organisation and Implementation | SMEs",
    es: "Consultoría en planta & talleres | Ejecución operativa para pymes",
    tr: "Saha Danışmanlığı & Atölyeler | KOBİ'lerde Operasyonel Uygulama",
  };

  const description: Record<string, string> = {
    de: "Beratung für den Mittelstand aus Technik, Wirtschaft und Psychologie: Prozesse und Leistung, Wachstum, Organisation, Führung und Zusammenarbeit sowie Transformation und M&A.",
    en: "Consulting for SMEs combining engineering, business and psychology: processes and performance, growth, organisation, leadership and collaboration, transformation and M&A.",
    es: "Cuando la clarificación interna ya no basta: tres formatos desde la primera sesión hasta meses de acompañamiento en planta — para directivos de pymes industriales.",
    tr: "İç netleştirme artık yeterli olmadığında: ilk çalışma oturumundan aylarca süren saha ortaklığına kadar üç format — üretim KOBİ'lerindeki yöneticiler için.",
  };

  const ogLocale: Record<string, string> = {
    de: "de_DE",
    en: "en_US",
    es: "es_ES",
    tr: "tr_TR",
  };

  const url = `${BASE_URL}/${locale}/services`;

  return {
    title: title[locale] ?? title.de,
    description: description[locale] ?? description.de,
    alternates: {
      canonical: url,
      languages: {
        de: `${BASE_URL}/de/services`,
        en: `${BASE_URL}/en/services`,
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
          "@type": "Service",
          "@id": `${SCHEMA_BASE}/${en ? "en" : "de"}/services#service`,
          name: en ? "Management consulting for SMEs" : "Unternehmensberatung für den Mittelstand",
          serviceType: en ? "Management consulting" : "Unternehmensberatung",
          description: en
            ? "Consulting for SMEs combining engineering, business and psychology: processes and performance, growth, organisation, leadership and collaboration, transformation and M&A."
            : "Beratung für den Mittelstand aus Technik, Wirtschaft und Psychologie: Prozesse und Leistung, Wachstum, Organisation, Führung und Zusammenarbeit sowie Transformation und M&A.",
          url: `${SCHEMA_BASE}/${en ? "en" : "de"}/services`,
          provider: { "@id": ORG_ID },
          areaServed: { "@type": "Country", name: en ? "Germany" : "Deutschland" },
          inLanguage: en ? "en" : "de",
        }}
      />
      <ServicesClient />
    </>
  );
}