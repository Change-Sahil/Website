// src/app/[locale]/impressum/page.tsx
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import "../rechtliches.css";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const en = locale === "en";
  const title = en ? "Legal notice | Change-Werkstatt Sahil" : "Impressum | Change-Werkstatt Sahil";
  const description = en
    ? "Legal notice of Change-Werkstatt Sahil, Seref Sahil, Aalen, Germany: provider information, contact details, VAT identification number and person responsible for content."
    : "Impressum der Change-Werkstatt Sahil, Seref Sahil, Aalen: Angaben gemäß § 5 DDG, Kontakt, Umsatzsteuer-Identifikationsnummer und Verantwortlicher für den Inhalt.";
  const url = `${BASE_URL}/${en ? "en" : "de"}/impressum`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { de: `${BASE_URL}/de/impressum`, en: `${BASE_URL}/en/impressum` },
    },
    openGraph: { title, description, url, siteName: "Change-Werkstatt Sahil", type: "website", locale: en ? "en_US" : "de_DE" },
  };
}


export default async function ImpressumPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "imprint" });

  const phone = t("contact.phone");
  const email = t("contact.email");

  return (
    <div className="pg-legal">
      <div className="lg-inner">
        <h1>{t("title")}</h1>

        <div className="lg-facts">
          <section className="lg-fact">
            <h2 className="lg-label">{t("tmc.title")}</h2>
            <p className="lg-pre">{t("tmc.text")}</p>
          </section>

          <section className="lg-fact">
            <h2 className="lg-label">{t("contact.title")}</h2>
            <dl className="lg-contact">
              <dt>{t("contact.phoneLabel")}</dt>
              <dd>
                <a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
              </dd>
              <dt>{t("contact.emailLabel")}</dt>
              <dd>
                <a href={`mailto:${email}`}>{email}</a>
              </dd>
            </dl>
          </section>

          <section className="lg-fact">
            <h2 className="lg-label">{t("activity.title")}</h2>
            <p>{t("activity.text")}</p>
          </section>

          <section className="lg-fact">
            <h2 className="lg-label">{t("vat.title")}</h2>
            <p>{t("vat.text")}</p>
          </section>

          <section className="lg-fact">
            <h2 className="lg-label">{t("mstv.title")}</h2>
            <p className="lg-pre">{t("mstv.text")}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
