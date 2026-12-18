// src/app/[locale]/services/services-client.tsx
//
// Beratung in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel mit Porträt, Themen auf Graphit, drei Formate als redaktionelle Folge,
// Einstieg über das Werkstattgespräch, Verweis auf Interim Management, Gesprächsanfrage.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import type { ServiceFormat, ServiceCta, ServiceAlternative } from "@/types/i18n";

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

const nr = (i: number) => String(i + 1).padStart(2, "0");

export default function ServicesClient() {
  const locale = useLocale();
  const t = useTranslations("services");
  const nav = useTranslations("nav");

  const formats = asArray<ServiceFormat>(t.raw("formats"));
  const cta = t.raw("cta") as ServiceCta;
  const topics = t.raw("topics") as { title?: string; items?: string[] } | undefined;
  const topicItems = asArray<string>(topics?.items);
  const hasInterimHint = t.has("interimHint.text");
  const href = (path: string) => (path.startsWith("#") ? path : `/${locale}${path}`);

  return (
    <div className="pg-services">
      {/* Titel: große Aussage links, Porträt und Einleitung rechts versetzt */}
      <section className="s sv-head">
        <h1 className="mid">{t("title")}</h1>
        <div className="sv-head-grid">
          <div className="portrait sv-photo">
            <Image
              src="/images/seref-beratung.png"
              alt="Seref Sahil im Gespräch"
              fill
              priority
              sizes="(max-width: 850px) 88vw, 34vw"
              style={{ objectPosition: "45% 30%" }}
            />
          </div>
          <p className="lead pre">{t("intro")}</p>
        </div>
      </section>

      {/* Themen auf Graphit */}
      {topicItems.length > 0 && (
        <section className="s dark">
          <div className="split">
            <h2>{topics?.title}</h2>
            <ol className="rows big">
              {topicItems.map((item, i) => (
                <li key={i}>
                  <span className="n">{nr(i)}</span>
                  <span className="t">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Die drei Formate */}
      <section className="s sv-formats">
        <div className="split end head-gap">
          <h2>{t("sectionBridge.eyebrow")}</h2>
          <p className="lead muted">{t("sectionBridge.subtitle")}</p>
        </div>

        {formats.map((f, i) => (
          <article key={i} id={`format-${i + 1}`} className="sv-format">
            <div className="sv-format-side">
              <span className="sv-num">{nr(i)}</span>
              <h3 className="sv-name">{f.name}</h3>
            </div>
            <div>
              <p className="statement">{f.trigger}</p>
              <p className="text pre sv-desc">{f.description}</p>
              <div className="sv-lists">
                <div>
                  <h4 className="sv-label">{t("labels.when")}</h4>
                  <ul className="sv-list">
                    {asArray<string>(f.when).map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="sv-label muted">{t("labels.notWhen")}</h4>
                  <ul className="sv-list other">
                    {asArray<string | ServiceAlternative>(f.notWhen).map((item, j) =>
                      typeof item === "string" ? (
                        <li key={j}>{item}</li>
                      ) : (
                        <li key={j}>
                          {item.text}:{" "}
                          <Link className="link" href={href(item.href)}>
                            {item.target}
                          </Link>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Einstieg: Werkstattgespräch */}
      <section className="s grey tight">
        <div className="split mid">
          <div>
            <span className="kicker">{t("werkstattHint.eyebrow")}</span>
            <h2 className="small">{t("werkstattHint.text")}</h2>
          </div>
          <div>
            <p className="text">{t("werkstattHint.subtext")}</p>
            <p className="small muted sv-meta">{t("werkstattHint.meta")}</p>
            <div className="actions">
              <Link className="link" href={href("/werkstattgespraech")}>
                {t("werkstattHint.cta")} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Verweis auf Interim Management */}
      {hasInterimHint && (
        <section className="s dark tight sv-interim">
          <p className="statement">{t("interimHint.text")}</p>
          <Link className="link" href={href("/interim-management")}>
            {t("interimHint.cta")} →
          </Link>
        </section>
      )}

      {/* Gesprächsanfrage */}
      <section className="s sv-cta">
        <div className="split end">
          <h2>{cta.kicker}</h2>
          <div>
            <p className="text">{cta.text}</p>
            <div className="actions">
              <Link className="btn" href={href("/contact")}>
                {nav("cta")} ↗
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
