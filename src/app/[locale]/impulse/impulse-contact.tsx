// Gesprächsanfrage der Impulse-Übersicht, auch unter den einzelnen Beiträgen genutzt.
"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import "./impulse.css";

export default function ImpulseContact({ white = false }: { white?: boolean }) {
  const locale = useLocale();
  const o = useTranslations("impulse.overview");
  const title = o.raw("ctaTitle") as string[];

  return (
    <div className="pg-impulse">
      <section className={white ? "im-contact im-contact-white" : "im-contact"} id="kontakt">
        <div className="im-inner">
          <h2>
            {title.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <div className="im-action">
            <p>{o("ctaText")}</p>
            <Link className="im-cta" href={`/${locale}/contact`}>
              {o("cta")} <span aria-hidden>↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
