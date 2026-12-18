// src/app/[locale]/contact/contact-client.tsx
//
// Kontakt in der Gestaltung C2 (DESIGN.md, Bausteine in seiten.css).
// Aufbau: Titel mit großem Direktkontakt, Formular neben Terminbuchung,
// Ablauf der Zusammenarbeit. Formular und Terminlink unverändert in der Funktion.
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { bookingUrl as getBookingUrl } from "@/lib/booking";

export default function ContactPage() {
  const locale = useLocale();
  const t = useTranslations("contact");
  const f = useTranslations("contact.form");
  const d = useTranslations("contact.direct");

  const steps = (t.raw("steps") as string[]) ?? [];

  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setStatus("idle");
    setErrorMsg("");

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""),
      details: String(fd.get("details") ?? ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStatus("error");
        setErrorMsg(data?.error || f("errorSend"));
        return;
      }
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMsg(f("errorNetwork"));
    } finally {
      setSending(false);
    }
  }

  const email = String(d("email"));
  const phoneRaw = String(d("phone"));
  const phoneHref = phoneRaw.replace(/[^\d+]/g, "");

  // Zentral in @/lib/booking, damit die Links auf allen Seiten identisch bleiben.
  const bookingUrl = getBookingUrl(locale);

  return (
    <div className="pg-contact">
      {/* Titel und Direktkontakt */}
      <section className="s dark ct-head">
        <span className="kicker">{t("eyebrow")}</span>
        <h1>{t("title")}</h1>
        <div className="ct-head-grid">
          <p className="lead">{t("intro")}</p>
          <div className="ct-direct">
            <span className="ct-label">{d("title")}</span>
            <a href={`mailto:${email}`}>{email}</a>
            <a href={`tel:${phoneHref}`}>{phoneRaw}</a>
          </div>
        </div>
      </section>

      {/* Formular und Terminbuchung */}
      <section className="s ct-main">
        <div className="ct-grid">
          <div>
            <h2 className="small">{t("formEyebrow")}</h2>
            <p className="text muted ct-sub">{t("formIntro")}</p>

            <form onSubmit={onSubmit} className="ct-form">
              <div className="ct-two">
                <label className="field">
                  <span>{f("name")}</span>
                  <input name="name" required autoComplete="name" placeholder={f("namePlaceholder")} />
                </label>
                <label className="field">
                  <span>{f("email")}</span>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={f("emailPlaceholder")}
                  />
                </label>
              </div>
              <label className="field">
                <span>{f("company")}</span>
                <input name="company" autoComplete="organization" placeholder={f("companyPlaceholder")} />
              </label>
              <label className="field">
                <span>{f("details")}</span>
                <textarea name="details" required placeholder={f("detailsPlaceholder")} />
              </label>

              <label className="ct-consent">
                <input type="checkbox" required />
                <span>
                  {f.rich("consent", {
                    privacy: (chunks) => (
                      <Link href={`/${locale}/datenschutz`} className="ct-inline">
                        {chunks}
                      </Link>
                    ),
                  })}
                </span>
              </label>

              {status === "success" && (
                <p className="ct-status ok" role="status">
                  {f("success")}
                </p>
              )}
              {status === "error" && (
                <p className="ct-status err" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="actions ct-actions">
                <button type="submit" className="btn" disabled={sending}>
                  {sending ? f("sending") : f("submit")}
                </button>
                <span className="small muted">{t("responseHint")}</span>
              </div>
            </form>
          </div>

          <aside className="ct-book">
            <h2 className="small">{t("tabSchedule")}</h2>
            <p className="text">{t("scheduleHint")}</p>
            <div className="actions">
              <a className="btn petrol" href={bookingUrl} target="_blank" rel="noopener noreferrer">
                {t("scheduleButton")} ↗
              </a>
            </div>
            <p className="small ct-note">{t("scheduleNote")}</p>
          </aside>
        </div>
      </section>

      {/* So beginnt die Zusammenarbeit */}
      {steps.length > 0 && (
        <section className="s grey">
          <h2 className="small head-gap">{t("stepsTitle")}</h2>
          <ol className="steps" style={{ ["--steps" as string]: steps.length }}>
            {steps.map((step, i) => (
              <li key={i}>
                <h3>{step}</h3>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
