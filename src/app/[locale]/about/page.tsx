import type { Metadata } from "next";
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
    de: "Seref Sahil | Change-Berater mit Shopfloor- & M&A-Erfahrung",
    en: "Seref Sahil | Change Advisor with Shop Floor & M&A Experience",
    es: "Seref Sahil | Consultor de cambio con experiencia en planta y M&A",
    tr: "Seref Sahil | Saha & M&A Deneyimli Değişim Danışmanı",
  };

  // Die Beschreibung muss zum sichtbaren Lebenslauf auf der Seite passen.
  // Die frühere Fassung nannte „GF, Werksleiter“ und damit Positionen, die so
  // nie bekleidet wurden. Sichtbar war das nirgends, in den Suchergebnissen
  // und für KI-Zusammenfassungen aber schon.
  const description: Record<string, string> = {
    de: "Vom Hilfsarbeiter am Band bis zur standortübergreifenden Bereichsleitung: 25 Jahre operative Erfahrung im produzierenden Mittelstand. Seref Sahil berät, weil er selbst umgebaut hat — nicht weil er es aus Fallstudien kennt.",
    en: "From the assembly line to cross-site divisional management: 25 years of hands-on experience in manufacturing. Seref Sahil advises because he's rebuilt operations himself — not from case studies.",
    es: "Desde la línea de montaje hasta la dirección de área multiplanta: 25 años de experiencia operativa en la industria. Seref Sahil asesora porque él mismo ha liderado transformaciones, no desde casos de estudio.",
    tr: "Bantta işçilikten çok tesisli bölüm yöneticiliğine: üretimde 25 yıl operasyonel deneyim. Seref Sahil danışmanlık yapıyor çünkü dönüşümleri kendisi yönetti — vaka çalışmalarından değil.",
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
        es: `${BASE_URL}/es/about`,
        tr: `${BASE_URL}/tr/about`,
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
      <AboutClient />
    </Suspense>
  );
}