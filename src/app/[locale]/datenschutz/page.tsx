// src/app/[locale]/datenschutz/page.tsx
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import DatenschutzDe from "./datenschutz-de";
import PrivacyDocument, { type PrivacySection } from "./privacy-document";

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


function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export default async function DatenschutzPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Die deutsche Fassung ist ausführlicher (Supabase im Detail, Datenarten,
  // getrennte Speicherfristen) und liegt deshalb außerhalb der
  // Message-Dateien. Der Schnellcheck ist ein deutschsprachiges Angebot und
  // verlinkt auf /de/datenschutz, damit ist diese Fassung die einschlägige.
  //
  // en/tr/es enthalten seit dem Perspektivvergleich einen eigenen Abschnitt
  // dazu, bleiben aber knapper. Alle vier Fassungen brauchen vor der
  // Veröffentlichung eine rechtliche Prüfung.
  if (locale === "de") return <DatenschutzDe />;

  const t = await getTranslations({ locale, namespace: "privacy" });
  const c = "transitionCheck.comparison";

  // Inhalte unverändert aus den Message-Dateien, nur in die gemeinsame
  // Abschnittsstruktur mit Inhaltsverzeichnis gebracht.
  const sections: PrivacySection[] = [
    { title: t("controller.title"), block: t("controller.text") },
    {
      title: t("purposes.title"),
      paragraphs: [t("purposes.p1")],
      list: asArray<string>(t.raw("purposes.list")),
      after: [t("purposes.legal")],
    },
    {
      title: t("hosting.title"),
      paragraphs: [t("hosting.p1"), t("hosting.p2"), t("hosting.legal")],
    },
    {
      title: t("contact.title"),
      paragraphs: [t("contact.p1"), t("contact.legal"), t("contact.retention")],
    },
    {
      title: t("transitionCheck.title"),
      paragraphs: [t("transitionCheck.p1"), t("transitionCheck.p2"), t("transitionCheck.p3")],
      sub: [
        {
          title: t(`${c}.title`),
          paragraphs: [t(`${c}.p1`), t(`${c}.p2`), t(`${c}.p3`), t(`${c}.p4`), t(`${c}.p5`)],
        },
      ],
      after: [
        t("transitionCheck.legal"),
        t("transitionCheck.retention"),
        t("transitionCheck.providers"),
      ],
    },
    {
      title: t("emailProvider.title"),
      paragraphs: [t("emailProvider.p1"), t("emailProvider.legal")],
    },
    {
      title: t("analytics.title"),
      paragraphs: [t("analytics.p1"), t("analytics.p2"), t("analytics.p3"), t("analytics.future")],
    },
    { title: t("transfers.title"), paragraphs: [t("transfers.p1")] },
    {
      title: t("rights.title"),
      paragraphs: [t("rights.p1")],
      list: asArray<string>(t.raw("rights.list")),
      after: [t("rights.p2")],
    },
    { title: t("security.title"), paragraphs: [t("security.p1")] },
    { title: t("changes.title"), paragraphs: [t("changes.p1"), t("changes.status")] },
  ];

  return (
    <PrivacyDocument
      lang={locale}
      title={t("title")}
      tocLabel={t("toc")}
      intro={[t("intro.p1"), t("intro.p2")]}
      sections={sections}
    />
  );
}
