// src/app/[locale]/interim-management/interim-client.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Reveal } from "@/components/Reveal";
import { Icon, type IconName } from "@/components/Icon";
import { blurDataURL } from "@/lib/blur";

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

type Liste   = { title?: string; items?: string[] };
type Schritt = { title: string; text: string };
type Station = { title: string; sector: string; text: string; facts?: string[] };
type Kennzahl = { value: string; label: string };

const LINKEDIN = "https://www.linkedin.com/in/seref-sahil-78304aa4/";

// Symbole in der Reihenfolge der Einträge (gleich in allen Sprachen)
const ANLASS_SYMBOLE: IconName[] = ["vakanz", "wachstum", "standort", "leistung", "wandel", "zusammenfuehren"];
const RAHMEN_SYMBOLE: IconName[] = ["dauer", "umfang", "welt", "sprache", "dokument"];

const HELL   = "rgb(248,247,243)";
const GRAU   = "rgb(237,236,231)";
const DUNKEL = "rgb(10,15,26)";
const TEXT   = "rgba(14,20,32,.78)";

function Ueberschrift({ children, hell = false }: { children: React.ReactNode; hell?: boolean }) {
  return (
    <h2
      className="text-[1.7rem] md:text-[2rem] font-[780] leading-[1.15] tracking-[-0.025em]"
      style={{ color: hell ? "rgba(255,255,255,.94)" : "rgba(14,20,32,.92)" }}
    >
      {children}
    </h2>
  );
}

function Symbol({ name, dunkel = false }: { name: IconName; dunkel?: boolean }) {
  return (
    <span
      className="inline-flex h-11 w-11 items-center justify-center rounded-full"
      style={{
        background: dunkel ? "rgba(0,168,165,.16)" : "rgba(0,168,165,.10)",
        color: "rgb(0,128,135)",
      }}
    >
      <Icon name={name} size={21} />
    </span>
  );
}

export default function InterimClient({ profilUrl }: { profilUrl: string | null }) {
  const locale = useLocale();
  const t   = useTranslations("interim");
  const nav = useTranslations("nav");

  const kennzahlen = asArray<Kennzahl>(t.has("facts") ? t.raw("facts") : []);
  const anlaesse   = asArray<string>((t.raw("occasions") as Liste)?.items);
  const rollen     = t.raw("fields.roles") as Liste;
  const mandate    = t.raw("fields.mandates") as Liste;
  const spalten    = asArray<string>(t.raw("comparison.columns"));
  const zeilen     = asArray<string[]>(t.raw("comparison.rows"));
  const schritte   = asArray<Schritt>(t.raw("process.steps"));
  const stationen  = asArray<Station>(t.raw("experience.items"));
  const rahmen     = asArray<string>((t.raw("conditions") as Liste)?.items);

  return (
    <div>

      {/* ── HERO ── */}
      <section className="hero-bleed relative flex flex-col" style={{ marginTop: "-6rem", minHeight: "calc(52vh + 6rem)" }}>
        <Image
          src="/images/home-01.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          placeholder="blur"
          blurDataURL={blurDataURL}
          className="object-cover"
          style={{ objectPosition: "50% 58%" }}
          aria-hidden
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(10,15,26,0.92) 0%, rgba(10,15,26,0.80) 55%, rgba(10,15,26,0.60) 100%)",
          }}
          aria-hidden
        />
        <div className="relative z-10 page-wrap flex flex-col flex-1 pt-28 pb-14 md:pt-32 md:pb-16">
          <div className="flex-1 flex flex-col justify-center max-w-3xl">
            <p
              className="text-[11px] tracking-[0.28em] uppercase font-[700] mb-5"
              style={{ color: "rgba(0,200,196,.90)" }}
            >
              {t("eyebrow")}
            </p>
            <h1
              style={{
                fontSize: "clamp(2.2rem, 4.4vw, 3.8rem)",
                fontWeight: 840,
                lineHeight: 1.08,
                letterSpacing: "-0.034em",
                color: "rgba(255,255,255,.96)",
              }}
            >
              {t("title")}
            </h1>
            <p
              className="mt-6 text-[16.5px] leading-[1.75] max-w-xl"
              style={{ color: "rgba(255,255,255,.78)" }}
            >
              {t("intro")}
            </p>
          </div>
        </div>
      </section>


      {/* ── KENNZAHLEN ── */}
      {kennzahlen.length > 0 && (
        <Reveal>
          <section className="hero-bleed py-10 md:py-12" style={{ background: HELL, borderBottom: "1px solid rgba(14,20,32,.08)" }}>
            <div className="page-wrap">
              <dl className="grid grid-cols-2 gap-y-8 gap-x-6 lg:grid-cols-4">
                {kennzahlen.map((k, i) => (
                  <div key={i} className={`lg:px-6 ${i > 0 ? "lg:border-l border-[rgba(14,20,32,.10)]" : ""}`}>
                    <dt className="sr-only">{k.label}</dt>
                    <dd>
                      <span
                        className="block font-[820] leading-none tracking-[-0.03em]"
                        style={{ fontSize: "clamp(2rem, 3.6vw, 2.9rem)", color: "rgb(0,128,135)" }}
                      >
                        {k.value}
                      </span>
                      <span className="mt-2.5 block text-[14px] leading-[1.45]" style={{ color: TEXT }}>
                        {k.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </Reveal>
      )}


      {/* ── ANLÄSSE ── */}
      <Reveal>
        <section className="py-16 md:py-20">
          <Ueberschrift>{t("occasions.title")}</Ueberschrift>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {anlaesse.map((text, i) => (
              <div
                key={i}
                className="rounded-[14px] p-6"
                style={{ background: "#fff", border: "1px solid rgba(14,20,32,.08)" }}
              >
                <Symbol name={ANLASS_SYMBOLE[i] ?? "leistung"} />
                <p className="mt-4 text-[15.5px] leading-[1.65]" style={{ color: TEXT }}>{text}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>


      {/* ── EINSATZFELDER ── */}
      <Reveal>
        <section className="hero-bleed py-16 md:py-20" style={{ background: GRAU }}>
          <div className="page-wrap">
            <Ueberschrift>{t("fields.title")}</Ueberschrift>
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {[rollen, mandate].map((gruppe, g) => (
                <div key={g} className="rounded-[14px] p-7 sm:p-8" style={{ background: "#fff", border: "1px solid rgba(14,20,32,.07)" }}>
                  <h3 className="text-[1.15rem] font-[760] tracking-[-0.015em]" style={{ color: "rgba(14,20,32,.90)" }}>
                    {gruppe?.title}
                  </h3>
                  <ul className="mt-5 flex flex-wrap gap-2.5">
                    {asArray<string>(gruppe?.items).map((item, i) => (
                      <li
                        key={i}
                        className="rounded-full px-4 py-2 text-[14.5px] font-[560] leading-[1.3]"
                        style={{ background: "rgba(0,168,165,.09)", color: "rgb(0,92,100)", border: "1px solid rgba(0,168,165,.22)" }}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>


      {/* ── BERATUNG UND INTERIM IM VERGLEICH ── */}
      <Reveal>
        <section className="py-16 md:py-20">
          <Ueberschrift>{t("comparison.title")}</Ueberschrift>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {[1, 2].map((spalte) => {
              const dunkel = spalte === 2;
              return (
                <div
                  key={spalte}
                  className="rounded-[14px] p-7 sm:p-8"
                  style={{
                    background: dunkel ? DUNKEL : "#fff",
                    border: dunkel ? "none" : "1px solid rgba(14,20,32,.08)",
                  }}
                >
                  <h3
                    className="text-[1.25rem] font-[780] tracking-[-0.018em]"
                    style={{ color: dunkel ? "rgba(255,255,255,.95)" : "rgba(14,20,32,.92)" }}
                  >
                    {spalten[spalte]}
                  </h3>
                  <dl className="mt-6 space-y-5">
                    {zeilen.map((zeile, i) => (
                      <div key={i} className={i > 0 ? "pt-5 border-t" : ""} style={{ borderColor: dunkel ? "rgba(255,255,255,.10)" : "rgba(14,20,32,.08)" }}>
                        <dt className="text-[11px] tracking-[0.18em] uppercase font-[700]" style={{ color: dunkel ? "rgba(0,200,196,.90)" : "rgb(0,128,135)" }}>
                          {zeile[0]}
                        </dt>
                        <dd className="mt-1.5 text-[15.5px] leading-[1.6]" style={{ color: dunkel ? "rgba(255,255,255,.82)" : TEXT }}>
                          {zeile[spalte]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>
          <p className="mt-8 text-center text-[16px] font-[650] leading-[1.6]" style={{ color: "rgba(14,20,32,.85)" }}>
            {t("comparison.common")}
          </p>
        </section>
      </Reveal>


      {/* ── ABLAUF: Zeitstrahl ── */}
      <Reveal>
        <section className="hero-bleed py-16 md:py-20" style={{ background: GRAU }}>
          <div className="page-wrap">
            <Ueberschrift>{t("process.title")}</Ueberschrift>
            <ol className="relative mt-12 grid gap-8 lg:grid-cols-5 lg:gap-6">
              {/* Verbindungslinie: am Desktop waagerecht, auf dem Handy senkrecht */}
              <span aria-hidden className="absolute hidden lg:block left-[22px] right-[22px] top-[21px] h-px" style={{ background: "rgba(0,128,135,.35)" }} />
              <span aria-hidden className="absolute lg:hidden left-[21px] top-[22px] bottom-[22px] w-px" style={{ background: "rgba(0,128,135,.35)" }} />
              {schritte.map((s, i) => (
                <li key={i} className="relative flex gap-5 lg:block">
                  <span
                    className="relative z-10 flex h-11 w-11 flex-none items-center justify-center rounded-full text-[14px] font-[780] tabular-nums"
                    style={{ background: "rgb(0,128,135)", color: "#fff", boxShadow: `0 0 0 6px ${GRAU}` }}
                  >
                    {i + 1}
                  </span>
                  <div className="lg:mt-5">
                    <h3 className="text-[1.02rem] font-[740] leading-[1.3]" style={{ color: "rgba(14,20,32,.92)" }}>
                      {s.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.6]" style={{ color: TEXT }}>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Reveal>


      {/* ── ERFAHRUNG: drei Karten ── */}
      <Reveal>
        <section className="py-16 md:py-20">
          <Ueberschrift>{t("experience.title")}</Ueberschrift>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {stationen.map((st, i) => (
              <article
                key={i}
                className="flex flex-col rounded-[14px] p-7"
                style={{ background: "#fff", border: "1px solid rgba(14,20,32,.08)" }}
              >
                <p className="text-[11px] tracking-[0.16em] uppercase font-[700] leading-[1.5]" style={{ color: "rgb(0,128,135)" }}>
                  {st.sector}
                </p>
                <h3 className="mt-2 text-[1.2rem] font-[780] leading-[1.25] tracking-[-0.018em]" style={{ color: "rgba(14,20,32,.92)" }}>
                  {st.title}
                </h3>
                {asArray<string>(st.facts).length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {asArray<string>(st.facts).map((f, j) => (
                      <li
                        key={j}
                        className="rounded-[6px] px-3 py-1.5 text-[13px] font-[650]"
                        style={{ background: DUNKEL, color: "rgba(255,255,255,.90)" }}
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-5 text-[14.5px] leading-[1.72]" style={{ color: TEXT }}>{st.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-[15px]" style={{ color: TEXT }}>
            {t("experience.linkedInText")}{" "}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              className="font-[680] underline underline-offset-2"
              style={{ color: "rgb(0,128,135)" }}
            >
              {t("experience.linkedInLabel")}
            </a>
          </p>
        </section>
      </Reveal>


      {/* ── RAHMEN ── */}
      <Reveal>
        <section className="hero-bleed py-16 md:py-20" style={{ background: GRAU }}>
          <div className="page-wrap">
            <Ueberschrift>{t("conditions.title")}</Ueberschrift>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {rahmen.map((text, i) => (
                <li key={i} className="rounded-[14px] p-5" style={{ background: "#fff", border: "1px solid rgba(14,20,32,.07)" }}>
                  <Symbol name={RAHMEN_SYMBOLE[i] ?? "dokument"} />
                  <p className="mt-3.5 text-[14.5px] leading-[1.55]" style={{ color: TEXT }}>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Reveal>


      {/* ── ABSCHLUSS ── */}
      <Reveal>
        <section className="hero-bleed py-14 md:py-20" style={{ background: DUNKEL }}>
          <div className="page-wrap">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p
                  className="text-[1.3rem] font-[700] leading-[1.5] tracking-[-0.015em]"
                  style={{ color: "rgba(255,255,255,.92)" }}
                >
                  {t("cta.text")}
                </p>
              </div>
              <div className="lg:col-span-5 lg:flex lg:justify-end">
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/${locale}/contact`}
                    className="inline-flex items-center justify-center font-semibold px-5 py-3"
                    style={{
                      borderRadius: "5px",
                      background: "rgba(255,255,255,.96)",
                      color: DUNKEL,
                      boxShadow: "0 2px 10px rgba(0,0,0,.15)",
                    }}
                  >
                    {nav("cta")}
                  </Link>
                  {profilUrl && (
                    <a
                      href={profilUrl}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center justify-center font-semibold px-5 py-3"
                      style={{
                        borderRadius: "5px",
                        color: "rgba(255,255,255,.85)",
                        border: "1px solid rgba(255,255,255,.32)",
                      }}
                    >
                      {t("cta.profile")}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

    </div>
  );
}
