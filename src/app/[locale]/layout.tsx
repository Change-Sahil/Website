// src/app/[locale]/layout.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import { Inter } from "next/font/google";
import AnalyticsRedacted from "@/components/AnalyticsRedacted";

// latin-ext deckt türkische Sonderzeichen (ğ, ı, ş, ü …) ab.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MainShell from "@/components/MainShell";

import { locales, isLocale, type Locale } from "@/i18n/config";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

// Vor Launch: false/false lassen (zum Launch auf true/true stellen)
const INDEX = true;
const FOLLOW = true;

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const titles: Record<string, string> = {
    de: "Unternehmensberatung & Interim Management | Seref Sahil · Change-Werkstatt",
    en: "Management Consulting & Interim Management | Seref Sahil · Change-Werkstatt",
    es: "Consultoría de cambio operativo en planta | Pymes industriales",
    tr: "Operasyonel Değişim Danışmanlığı & Saha Uygulaması | Üretim KOBİ'leri",
  };

  const descriptions: Record<string, string> = {
    de: "Beratung und Interim Management für den Mittelstand: Organisation weiterentwickeln, betriebliche Leistungsfähigkeit verbessern, Veränderungen umsetzen. Über 25 Jahre Industrie- und Managementerfahrung.",
    en: "Consulting and interim management for SMEs: developing organisations, improving operational performance and implementing change. More than 25 years of industry and management experience.",
    es: "La integración post-fusión no avanza. La reestructuración no aterriza. Seref Sahil acompaña a directivos en planta cuando la ejecución no funciona — pymes industriales.",
    tr: "Birleşme sonrası entegrasyon durdu. Yeniden yapılanma sonuç vermiyor. Seref Sahil, üretim KOBİ'lerinde uygulama işe yaramadığında doğrudan sahada yöneticilere eşlik ediyor.",
  };

  const ogLocale: Record<string, string> = {
    de: "de_DE",
    en: "en_US",
    es: "es_ES",
    tr: "tr_TR",
  };

  const url = `${BASE_URL}/${locale}`;

  return {
    title: titles[locale] ?? titles.de,
    description: descriptions[locale] ?? descriptions.de,

    robots: {
      index: INDEX,
      follow: FOLLOW,
    },

    alternates: {
      canonical: url,
      languages: {
        de: `${BASE_URL}/de`,
        en: `${BASE_URL}/en`,
      },
    },

    openGraph: {
      title: titles[locale] ?? titles.de,
      description: descriptions[locale] ?? descriptions.de,
      url,
      siteName: "Change-Werkstatt Sahil",
      type: "website",
      locale: ogLocale[locale] ?? "de_DE",
      images: [
        {
          url: `${BASE_URL}/seref-sahil-change-werkstatt.jpg`,
          width: 1200,
          height: 1600,
          alt: "Seref Sahil, Change-Werkstatt Sahil",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: titles[locale] ?? titles.de,
      description: descriptions[locale] ?? descriptions.de,
      images: [`${BASE_URL}/seref-sahil-change-werkstatt.jpg`],
    },
  };
}

// sorgt dafür, dass /de /en /tr /es wirklich als Routen existieren
export function generateStaticParams() {
  return (locales as readonly Locale[]).map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const messages = await getMessages({ locale });

  return (
    <html lang={locale} className={inter.variable}>
    <body>
    <NextIntlClientProvider locale={locale} messages={messages}>
      {/* Schema.org (unsichtbar) */}
      <JsonLd
        data={{
            "@context": "https://schema.org",
            "@graph": [
              // ── Person ──────────────────────────────────────────────
              {
                "@type": "Person",
                "@id": `${BASE_URL}/#person`,
                name: "Seref Sahil",
                url: `${BASE_URL}/${locale === "en" ? "en" : "de"}/about`,
                image: `${BASE_URL}/seref-sahil-change-werkstatt.jpg`,
                jobTitle: "Unternehmensberater und Interim Manager",
                description: "Unternehmensberater und Interim Manager mit über 25 Jahren Industrie- und Managementerfahrung. Beratung zu Entscheidungen, Organisation und Umsetzung sowie operative Führung auf Zeit, mit Schwerpunkt Unternehmensnachfolge und M&A im Mittelstand.",
                worksFor: { "@id": `${BASE_URL}/#organization` },
                alumniOf: [
                  { "@type": "EducationalOrganization", name: "Technische Schule Aalen" },
                  { "@type": "CollegeOrUniversity", name: "Hochschule Aalen" },
                  { "@type": "CollegeOrUniversity", name: "FOM Hochschule für Oekonomie & Management" },
                ],
                affiliation: { "@type": "CollegeOrUniversity", name: "Middlesex University London" },
                knowsAbout: [
                  "Transformationsberatung",
                  "Interim Management",
                  "Operations Management",
                  "M&A-Integration",
                  "Restrukturierung",
                  "Führungsentwicklung",
                  "Operational Excellence",
                  "Lean Management",
                  "Post-Merger-Integration",
                  "Organisationsentwicklung",
                  "Unternehmenskultur",
                  "Change Management",
                  "Produzierender Mittelstand",
                  "Shopfloor Management",
                ],
                knowsLanguage: ["de", "en", "tr", "es", "ar"],
                sameAs: [
                  "https://www.linkedin.com/in/seref-sahil-78304aa4/",
                ],
              },
              // ── Organization / ProfessionalService ──────────────────
              {
                "@type": ["Organization", "ProfessionalService", "LocalBusiness"],
                "@id": `${BASE_URL}/#organization`,
                name: "Change-Werkstatt Sahil",
                alternateName: "Change-Werkstatt",
                url: BASE_URL,
                logo: `${BASE_URL}/apple-touch-icon.png`,
                image: `${BASE_URL}/seref-sahil-change-werkstatt.jpg`,
                founder: { "@id": `${BASE_URL}/#person` },
                email: "seref.sahil@change-werkstatt-sahil.com",
                telephone: "+4917684076507",
                memberOf: { "@type": "Organization", name: "Der Mittelstand. BVMW" },
                description: "Unternehmensberatung und Interim Management für den Mittelstand: Entscheidungen, Organisation und Umsetzung sowie operative Führung auf Zeit in Werk-, Produktions- und Operations-Leitung.",
                slogan: "Effizienz und Kultur im Einklang",
                areaServed: [
                  { "@type": "Country", name: "Deutschland" },
                  { "@type": "Country", name: "Österreich" },
                  { "@type": "Country", name: "Schweiz" },
                  { "@type": "Continent", name: "Europe" },
                ],
                serviceType: [
                  "Unternehmensberatung",
                  "Interim Management",
                ],
                knowsAbout: [
                  "Prozesse und Leistung",
                  "Wachstum und Strukturen",
                  "Organisation und Strategie",
                  "Führung und Zusammenarbeit",
                  "Transformation und M&A",
                  "Operational Excellence",
                  "Lean Management",
                  "Unternehmensnachfolge",
                ],
                address: {
                  "@type": "PostalAddress",
                  streetAddress: "Wiesendorfstraße 6",
                  addressLocality: "Aalen",
                  postalCode: "73433",
                  addressRegion: "Baden-Württemberg",
                  addressCountry: "DE",
                },
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: 48.8374,
                  longitude: 10.0931,
                },
                sameAs: [
                  "https://www.linkedin.com/in/seref-sahil-78304aa4/",
                ],
              },
              // ── WebSite ──────────────────────────────────────────────
              {
                "@type": "WebSite",
                "@id": `${BASE_URL}/#website`,
                url: BASE_URL,
                name: "Change-Werkstatt Sahil",
                publisher: { "@id": `${BASE_URL}/#organization` },
                inLanguage: ["de", "en"],
              },
            ],
        }}
      />

      <Header />
      <MainShell>{children}</MainShell>
      <Footer />
    </NextIntlClientProvider>
    <AnalyticsRedacted />
    </body>
    </html>
  );
}