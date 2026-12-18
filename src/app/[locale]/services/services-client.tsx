// src/app/[locale]/services/services-client.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Reveal } from "@/components/Reveal";
import { Icon, type IconName } from "@/components/Icon";

// Symbole der Themen in der Reihenfolge der Einträge (gleich in allen Sprachen)
const THEMEN_SYMBOLE: IconName[] = ["ziel", "ebenen", "kennzahlen", "zusammenfuehren"];
import type { ServiceFormat, ServiceCta } from "@/types/i18n";

function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export default function ServicesClient() {
  const locale = useLocale();
  const t   = useTranslations("services");
  const nav = useTranslations("nav");

  const formats = asArray<ServiceFormat>(t.raw("formats"));
  const cta     = t.raw("cta") as ServiceCta;
  const topics  = t.raw("topics") as { title?: string; items?: string[] } | undefined;
  const topicItems = asArray<string>(topics?.items);
  const hasInterimHint = t.has("interimHint.text");

  return (
    <div>

      {/* ── HERO — geteilt: dunkle Fläche links, Foto rechts ── */}
      <section className="hero-bleed relative" style={{ marginTop: "-6rem" }}>
        <div className="grid lg:grid-cols-2" style={{ minHeight: "calc(60vh + 6rem)" }}>
          <div
            className="flex flex-col justify-center pt-28 pb-14 px-6 sm:px-10 lg:px-16 xl:px-20 md:pt-32 md:pb-16"
            style={{ background: "rgb(10,15,26)" }}
          >
            <h1
              style={{
                fontSize: "clamp(2rem, 3.6vw, 3.2rem)",
                fontWeight: 840,
                lineHeight: 1.1,
                letterSpacing: "-0.032em",
                color: "rgba(255,255,255,.95)",
              }}
            >
              {t("title")}
            </h1>
            <p
              className="mt-6 text-[16px] leading-[1.75] whitespace-pre-line max-w-xl"
              style={{ color: "rgba(255,255,255,.74)" }}
            >
              {t("intro")}
            </p>
          </div>
          <div className="relative overflow-hidden" style={{ minHeight: "360px" }}>
            <Image
              src="/images/seref-beratung.png"
              alt="Seref Sahil"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              style={{ objectPosition: "45% 30%" }}
            />
          </div>
        </div>
      </section>


      {/* ── THEMEN als Kacheln ── */}
      {topicItems.length > 0 && (
        <Reveal>
          <section className="py-16 md:py-20">
            <h2 className="text-[1.7rem] md:text-[2rem] font-[780] leading-[1.15] tracking-[-0.025em]" style={{ color: "rgba(14,20,32,.92)" }}>
              {topics?.title}
            </h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {topicItems.map((item, i) => (
                <li
                  key={i}
                  className="rounded-[14px] p-6"
                  style={{ background: "#fff", border: "1px solid rgba(14,20,32,.08)" }}
                >
                  <span
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                    style={{ background: "rgba(0,168,165,.10)", color: "rgb(0,128,135)" }}
                  >
                    <Icon name={THEMEN_SYMBOLE[i] ?? "ziel"} size={21} />
                  </span>
                  <p className="mt-4 text-[15.5px] leading-[1.6]" style={{ color: "rgba(14,20,32,.80)" }}>{item}</p>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      )}


      {/* ── WERKSTATTGESPRÄCH HINT ── */}
      <Reveal>
        <section className="hero-bleed py-12 md:py-16" style={{ background: "rgb(226,237,237)" }}>
          <div className="page-wrap">
            <div
              className="rounded-[14px] px-7 py-8 sm:px-10 sm:py-9"
              style={{
                background: "rgba(255,255,255,.75)",
                border: "1px solid rgba(0,112,125,.12)",
              }}
            >
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1">
                  <p
                    className="text-[10px] tracking-[0.28em] uppercase font-[700] mb-4"
                    style={{ color: "rgb(var(--accent))" }}
                  >
                    {t("werkstattHint.eyebrow")}
                  </p>
                  <h2
                    className="text-[1.2rem] font-[740] leading-[1.3] tracking-[-0.016em] mb-3"
                    style={{ color: "rgba(14,20,32,.86)" }}
                  >
                    {t("werkstattHint.text")}
                  </h2>
                  <p
                    className="text-[15px] leading-[1.65] max-w-lg"
                    style={{ color: "rgba(14,20,32,.70)" }}
                  >
                    {t("werkstattHint.subtext")}
                  </p>
                  <p
                    className="mt-4 text-[12px] font-[640] tracking-[0.01em]"
                    style={{ color: "rgba(14,20,32,.34)" }}
                  >
                    {t("werkstattHint.meta")}
                  </p>
                </div>
                <div className="shrink-0 sm:pb-0.5">
                  <Link
                    href={`/${locale}/werkstattgespraech`}
                    className="inline-flex items-center gap-2 text-[15.5px] font-[700] tracking-[-0.01em] transition-opacity hover:opacity-75"
                    style={{ color: "rgb(var(--accent))" }}
                  >
                    {t("werkstattHint.cta")} →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </Reveal>


      {/* ── BRIDGE: DIE DREI FORMATE ── */}
      <Reveal>
        <div className="hero-bleed py-10 md:py-12" style={{ background: "rgb(248,247,243)" }}>
          <div className="page-wrap">
            <div className="flex items-center gap-5 mb-4">
              <div className="h-px flex-1" style={{ background: "rgb(var(--accent))", opacity: 0.22 }} />
              <p
                className="text-[10.5px] tracking-[0.30em] uppercase font-[720] shrink-0"
                style={{ color: "rgb(var(--accent))" }}
              >
                {t("sectionBridge.eyebrow")}
              </p>
              <div className="h-px flex-1" style={{ background: "rgb(var(--accent))", opacity: 0.22 }} />
            </div>
            <p
              className="text-center text-[13px] leading-[1.7]"
              style={{ color: "rgba(var(--ink), .42)" }}
            >
              {t("sectionBridge.subtitle")}
            </p>
          </div>
        </div>
      </Reveal>


      {/* ── FORMAT-SEKTIONEN — Editorial Vollbreite ── */}
      <section className="hero-bleed">
        {formats.map((f, i) => {
          const isDark      = i % 2 === 1;
          const bg          = isDark ? "rgb(10,15,26)" : i === 0 ? "rgb(237,236,231)" : "rgb(248,247,243)";
          const textPrimary = isDark ? "rgba(255,255,255,.92)" : "rgba(14,20,32,.88)";
          const textMuted   = isDark ? "rgba(255,255,255,.72)" : "rgba(14,20,32,.72)";
          const borderCol   = isDark ? "rgba(255,255,255,.08)" : "rgba(14,20,32,.08)";
          const dotWhen     = "rgb(var(--accent))";
          // Verweise auf andere Formate: neutral statt rot, sie sortieren niemanden aus
          const dotNotWhen   = isDark ? "rgba(255,255,255,.30)" : "rgba(14,20,32,.28)";
          const labelNotWhen = isDark ? "rgba(255,255,255,.55)" : "rgba(14,20,32,.50)";
          const linkCol      = isDark ? "rgba(255,255,255,.85)" : "rgb(var(--accent))";
          const numLabel    = `${String(i + 1).padStart(2, "0")} / ${String(formats.length).padStart(2, "0")}`;

          return (
            <Reveal key={i}>
              <div id={`format-${i + 1}`} className="scroll-mt-24 py-20 md:py-28 px-4 sm:px-6 lg:px-8" style={{ background: bg }}>
                <div className="max-w-4xl mx-auto">

                  {/* Formatnummer */}
                  <p
                    className="mb-6 text-[11px] tracking-[0.22em] font-[600] tabular-nums"
                    style={{ color: isDark ? "rgba(255,255,255,.22)" : "rgba(var(--accent), .55)" }}
                  >
                    {numLabel}
                  </p>

                  {/* Mandatsauslöser */}
                  <p
                    className="italic"
                    style={{
                      fontSize: "clamp(1.7rem, 3.2vw, 2.8rem)",
                      fontWeight: 760,
                      lineHeight: 1.2,
                      letterSpacing: "-0.022em",
                      color: textPrimary,
                    }}
                  >
                    {f.trigger}
                  </p>

                  {/* Trennlinie + Format-Name */}
                  <div className="mt-8 flex items-center gap-5">
                    <div className="h-px flex-1" style={{ background: "rgb(var(--accent))", opacity: 0.35 }} />
                    <p
                      className="text-[15px] tracking-[0.32em] uppercase font-[780] shrink-0"
                      style={{ color: "rgb(var(--accent))" }}
                    >
                      {f.name}
                    </p>
                    <div className="h-px flex-1" style={{ background: "rgb(var(--accent))", opacity: 0.35 }} />
                  </div>

                  {/* Beschreibung */}
                  <p
                    className="mt-8 text-[16px] leading-[1.75] max-w-2xl"
                    style={{ color: textMuted }}
                  >
                    {f.description}
                  </p>

                  {/* Sinnvoll wenn / Nicht passend */}
                  <div
                    className="mt-10 pt-10 grid gap-10 sm:grid-cols-2"
                    style={{ borderTop: `1px solid ${borderCol}` }}
                  >
                    <div>
                      <p
                        className="text-[11.5px] tracking-[0.22em] uppercase font-[700] mb-5"
                        style={{ color: "rgb(var(--accent))" }}
                      >
                        {t("labels.when")}
                      </p>
                      <ul className="space-y-3">
                        {f.when.map((item, j) => (
                          <li
                            key={j}
                            className="flex gap-3 text-[15px] leading-[1.65]"
                            style={{ color: textMuted }}
                          >
                            <span
                              className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full shrink-0"
                              style={{ background: dotWhen }}
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p
                        className="text-[11.5px] tracking-[0.22em] uppercase font-[700] mb-5"
                        style={{ color: labelNotWhen }}
                      >
                        {t("labels.notWhen")}
                      </p>
                      <ul className="space-y-3">
                        {f.notWhen.map((item, j) => (
                          <li
                            key={j}
                            className="flex gap-3 text-[15px] leading-[1.65]"
                            style={{ color: textMuted }}
                          >
                            <span
                              className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full shrink-0"
                              style={{ background: dotNotWhen }}
                            />
                            {typeof item === "string" ? (
                              item
                            ) : (
                              <span>
                                {item.text}{" "}
                                <Link
                                  href={item.href.startsWith("#") ? item.href : `/${locale}${item.href}`}
                                  className="whitespace-nowrap font-[650] underline-offset-2 hover:underline"
                                  style={{ color: linkCol }}
                                >
                                  → {item.target}
                                </Link>
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>
              </div>
            </Reveal>
          );
        })}
      </section>


      {/* ── HINWEIS INTERIM MANAGEMENT ── */}
      {hasInterimHint && (
        <Reveal>
          <section className="py-10 md:py-12">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[14px] px-7 py-6 sm:px-10"
                 style={{ background: "rgb(237,236,231)", border: "1px solid rgba(14,20,32,.09)" }}>
              <p className="text-[1.1rem] font-[720] tracking-[-0.014em]" style={{ color: "rgba(14,20,32,.84)" }}>
                {t("interimHint.text")}
              </p>
              <Link
                href={`/${locale}/interim-management`}
                className="group inline-flex items-center gap-2 text-[15.5px] font-[700] tracking-[-0.01em]"
                style={{ color: "rgb(var(--accent))" }}
              >
                {t("interimHint.cta")}
                <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </section>
        </Reveal>
      )}


      {/* ── CTA ── */}
      <Reveal>
        <section className="hero-bleed py-14 md:py-20" style={{ background: "rgb(10,15,26)" }}>
          <div className="page-wrap">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <p
                  className="text-[1.35rem] font-[760] leading-[1.35] tracking-[-0.02em]"
                  style={{ color: "rgba(255,255,255,.92)" }}
                >
                  {cta?.kicker ?? ""}
                </p>
                <p
                  className="mt-4 max-w-lg text-[15.5px] leading-[1.75]"
                  style={{ color: "rgba(255,255,255,.74)" }}
                >
                  {cta?.text ?? ""}
                </p>
              </div>
              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <Link
                  href={`/${locale}/contact`}
                  className="inline-flex items-center justify-center font-semibold px-5 py-3"
                  style={{
                    borderRadius: "5px",
                    background: "rgba(255,255,255,.96)",
                    color: "rgb(10,15,26)",
                    boxShadow: "0 2px 10px rgba(0,0,0,.15)",
                  }}
                >
                  {nav("cta")}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

    </div>
  );
}
