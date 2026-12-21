// src/app/[locale]/datenschutz/page.tsx
import type { Metadata } from "next";

import DatenschutzDe from "./datenschutz-de";
import PrivacyEn from "./privacy-en";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const en = locale === "en";
  const title = en ? "Privacy policy | Change-Werkstatt Sahil" : "Datenschutzerklärung | Change-Werkstatt Sahil";
  const description = en
    ? "Privacy policy of Change-Werkstatt Sahil: which data is processed when you visit the website, use the contact form, book an appointment or take the Übergabe-Check."
    : "Datenschutzerklärung der Change-Werkstatt Sahil: welche Daten beim Besuch der Website, beim Kontaktformular, bei der Terminbuchung und beim Übergabe-Check verarbeitet werden.";
  const url = `${BASE_URL}/${en ? "en" : "de"}/datenschutz`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { de: `${BASE_URL}/de/datenschutz`, en: `${BASE_URL}/en/datenschutz` },
    },
    openGraph: { title, description, url, siteName: "Change-Werkstatt Sahil", type: "website", locale: en ? "en_US" : "de_DE" },
  };
}


export default async function DatenschutzPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Beide Fassungen liegen als eigene Dateien vor, die englische ist eine
  // inhaltsgleiche Übertragung der deutschen.
  return locale === "de" ? <DatenschutzDe /> : <PrivacyEn />;
}
