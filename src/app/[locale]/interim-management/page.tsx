import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import InterimClient from "./interim-client";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

/**
 * Das Interim-Manager-Profil wird separat erstellt. Der Download-Link
 * erscheint erst, wenn die Datei unter diesem Namen in public/ liegt.
 */
const PROFIL_DATEI = "interim-manager-profil-seref-sahil.pdf";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const title: Record<string, string> = {
    de: "Interim Management für Produktion, Technik & Operations | Change-Werkstatt Sahil",
    en: "Interim Management for Production, Engineering & Operations | Change-Werkstatt Sahil",
  };

  const description: Record<string, string> = {
    de: "Interim Management für den Mittelstand. Operative Führungsverantwortung in Produktion, Technik und Operations bei Vakanzen, Wachstum und Transformation.",
    en: "Interim management for mid-sized companies. Operational leadership responsibility in production, engineering and operations during vacancies, growth and transformation.",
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
  const profilVorhanden = fs.existsSync(path.join(process.cwd(), "public", PROFIL_DATEI));
  return <InterimClient profilUrl={profilVorhanden ? `/${PROFIL_DATEI}` : null} />;
}
