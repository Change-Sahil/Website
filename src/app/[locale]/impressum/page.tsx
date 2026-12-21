// src/app/[locale]/impressum/page.tsx
import { getTranslations } from "next-intl/server";

import "../rechtliches.css";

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
