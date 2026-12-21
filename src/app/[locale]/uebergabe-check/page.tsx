// src/app/[locale]/uebergabe-check/page.tsx

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import CheckClient from "./check-client";
import "./uebergabe-check.css";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

/**
 * Seit Version 1.0 öffentlich: indexierbar, in der Sitemap und in der
 * deutschen Navigation.
 *
 * Nur die deutsche Fassung wird indexiert. Der Check ist ein
 * deutschsprachiges Angebot, andere Locales leiten auf /de um. Deshalb steht
 * er in der Sitemap ohne hreflang-Alternativen.
 */
const INDEXABLE = true;

export async function generateMetadata(): Promise<Metadata> {
  const url = `${BASE_URL}/de/uebergabe-check`;

  return {
    title: "Schnellcheck Übergabefähigkeit | Change-Werkstatt Sahil",
    description:
      "In fünf Minuten sichtbar machen, wie stark Ihr Unternehmen an einzelnen Personen hängt: 24 Aussagen, sechs Dimensionen, sofortiges Ergebnis als Netzdiagramm. Kostenlos und ohne Registrierung.",
    robots: INDEXABLE
      ? { index: true, follow: true }
      : { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: {
      title: "Wie übergabefähig ist Ihr Unternehmen?",
      description:
        "24 Aussagen, sechs Dimensionen, sofortiges Ergebnis. Der kostenlose Schnellcheck zur organisationalen Übergabefähigkeit im Mittelstand.",
      url,
      siteName: "Change-Werkstatt Sahil",
      type: "website",
      locale: "de_DE",
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Der Check ist in Beta v1.0 bewusst nur auf Deutsch verfügbar: die Items
  // sind noch nicht validiert, eine Übersetzung würde die Trennschärfe der
  // Formulierungen verändern.
  if (locale !== "de") redirect("/de/uebergabe-check");

  return (
    <div className="pg-uc">
      <CheckClient />
    </div>
  );
}
