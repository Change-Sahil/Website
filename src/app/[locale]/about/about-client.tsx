// src/app/[locale]/about/about-client.tsx
//
// Über mich in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel auf Graphit mit randabfallendem Porträt, Profil mit Fundament,
// Arbeitsweise, Praxiserfahrung, Stimmen auf Graphit, Gesprächsanfrage.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

const LINKEDIN = "https://www.linkedin.com/in/seref-sahil-78304aa4/";

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

type PracticeItem = { title?: string; text?: string };
type TestimonialItem = { quote?: string; role?: string; context?: string };

const nr = (i: number) => String(i + 1).padStart(2, "0");

export default function AboutClient() {
  const locale = useLocale();
  const t = useTranslations("about");
  const nav = useTranslations("nav");

  const bullets = asArray<string>(t.raw("bullets"));
  const intro = asArray<string>(t.raw("intro"));
  const practiceItems = asArray<PracticeItem>(t.raw("practiceItems"));
  const testimonials = asArray<TestimonialItem>(t.raw("testimonials"));
  const workStyle = asArray<string>(t.has("workStyle") ? t.raw("workStyle") : []);
  const profile = t("profileText").split("\n\n");

  const hasPractice = !!t("practiceTitle", { defaultValue: "" }) && practiceItems.length > 0;
  const hasTestimonials = !!t("testimonialsTitle", { defaultValue: "" }) && testimonials.length > 0;

  return (
    <div className="pg-about">
      {/* Titel: Graphit links, Porträt rechts bis zum Rand */}
      <section className="ab-head">
        <div className="ab-head-copy">
          <h1 className="mid">{t("heroTitle")}</h1>
          <div className="ab-intro">
            {intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
        <div className="ab-head-photo">
          <Image
            src="/Seref_about.png"
            alt="Seref Sahil"
            fill
            priority
            sizes="(max-width: 850px) 100vw, 50vw"
            style={{ objectPosition: "38% 30%" }}
          />
        </div>
      </section>

      {/* Profil und Fundament */}
      <section className="s">
        <div className="ab-profile">
          <div>
            <span className="kicker">Seref Sahil</span>
            <p className="statement">{profile[0]}</p>
            <div className="text ab-profile-text">
              {profile.slice(1).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="actions">
              <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                {t("linkedInLabel", { defaultValue: "LinkedIn-Profil ansehen" })} ↗
              </a>
            </div>
          </div>
          <aside className="ab-basis">
            <h2 className="ab-basis-title">{t("bulletsEyebrow")}</h2>
            <ul className="rows plain">
              {bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            {t.has("speakingLink") && (
              <div className="actions">
                <Link className="link" href={`/${locale}/speaking`}>
                  {t("speakingLink")} →
                </Link>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Wie ich arbeite */}
      {workStyle.length > 0 && (
        <section className="s grey">
          <div className="split">
            <h2 className="sticky">{t("workStyleTitle")}</h2>
            <ol className="rows ab-work">
              {workStyle.map((p, i) => (
                <li key={i}>
                  <span className="n">{nr(i)}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Erfahrung aus der Praxis */}
      {hasPractice && (
        <section className="s">
          <div className="split end head-gap">
            <h2>{t("practiceTitle")}</h2>
            {t("practiceIntro", { defaultValue: "" }) && (
              <p className="lead muted">{t("practiceIntro")}</p>
            )}
          </div>
          <div className="ab-practice">
            {practiceItems.map((item, i) => (
              <article key={i}>
                <span className="ab-practice-n">{nr(i)}</span>
                {item.title && <h3>{item.title}</h3>}
                {item.text && <p>{item.text}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Stimmen aus der Zusammenarbeit */}
      {hasTestimonials && (
        <section className="s dark">
          <h2 className="small head-gap">{t("testimonialsTitle")}</h2>
          <div className="ab-quotes">
            {testimonials.map((item, i) => (
              <figure key={i}>
                {item.quote && (
                  <blockquote>{item.quote}</blockquote>
                )}
                <figcaption>
                  {item.role && <b>{item.role}</b>}
                  {item.context && <span>{item.context}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Gesprächsanfrage */}
      <section className="s ab-cta">
        <div className="split end">
          <h2>{t("cta.kicker")}</h2>
          <div>
            <p className="text pre">{t("cta.text")}</p>
            <div className="actions">
              <Link className="btn" href={`/${locale}/contact`}>
                {nav("cta")} ↗
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
