// src/app/[locale]/contact/contact-client.tsx
//
// Kontakt nach Entwurf A1 (Gestaltung C2): dunkler Einstieg mit Direktkontakt,
// darunter Formular neben Terminbuchung. Formularversand über /api/contact und
// Terminlink über @/lib/booking wie bisher.
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { bookingUrl as getBookingUrl } from "@/lib/booking";

import "./contact.css";

export default function ContactPage() {
  const locale = useLocale();
  const t = useTranslations("contact");
  const f = useTranslations("contact.form");
  const d = useTranslations("contact.direct");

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
      phone: String(fd.get("phone") ?? ""),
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
        // Texte immer in der Sprache der Seite, der Server liefert nur einen Code.
        setErrorMsg(
          data?.code === "invalid" ? f("errorInvalid") : data?.code === "rate" ? f("errorRate") : f("errorSend"),
        );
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
      <section className="kt-hero">
        <div className="kt-inner">
          <div>
            <h1>{t("title")}</h1>
            <p className="kt-lead">{t("intro")}</p>
          </div>
          <div className="kt-direct">
            <p className="kt-label">{d("title")}</p>
            <a href={`mailto:${email}`}>{email}</a>
            <a href={`tel:${phoneHref}`}>{phoneRaw}</a>
            <p className="kt-reply">{t("reply")}</p>
          </div>
        </div>
      </section>

      <section className="kt-actions" id="kontakt">
        <div className="kt-inner">
          <article className="kt-write">
            <h2>{t("formTitle")}</h2>
            <p className="kt-intro">{t("formIntro")}</p>

            <form onSubmit={onSubmit}>
              <div className="kt-fields">
                <div className="kt-field">
                  <label htmlFor="kt-name">{f("name")}</label>
                  <input id="kt-name" name="name" required autoComplete="name" maxLength={200} />
                </div>
                <div className="kt-field">
                  <label htmlFor="kt-email">{f("email")}</label>
                  <input id="kt-email" name="email" type="email" required autoComplete="email" maxLength={320} />
                </div>
                <div className="kt-field">
                  <label htmlFor="kt-company">
                    {f("company")} <small>{f("optional")}</small>
                  </label>
                  <input id="kt-company" name="company" autoComplete="organization" maxLength={200} />
                </div>
                <div className="kt-field">
                  <label htmlFor="kt-phone">
                    {f("phone")} <small>{f("optional")}</small>
                  </label>
                  <input id="kt-phone" name="phone" type="tel" autoComplete="tel" maxLength={60} />
                </div>
                <div className="kt-field kt-full">
                  <label htmlFor="kt-details">{f("details")}</label>
                  <textarea
                    id="kt-details"
                    name="details"
                    required
                    maxLength={5000}
                    placeholder={f("detailsPlaceholder")}
                  />
                </div>
              </div>

              <p className="kt-privacy">
                {f.rich("privacyNotice", {
                  privacy: (chunks) => (
                    <Link href={`/${locale}/datenschutz`} target="_blank" rel="noopener">
                      {chunks}
                    </Link>
                  ),
                })}
              </p>

              <div className="kt-submit">
                <button type="submit" className="kt-cta" disabled={sending}>
                  {sending ? f("sending") : f("submit")} <span aria-hidden="true">↗</span>
                </button>
                <span className="kt-hint">{t("responseHint")}</span>
              </div>

              {status === "success" && (
                <p className="kt-status kt-ok" role="status">
                  {f("success")}
                </p>
              )}
              {status === "error" && (
                <p className="kt-status kt-err" role="alert">
                  {errorMsg}
                </p>
              )}
            </form>
          </article>

          <article className="kt-booking">
            <h2>{t("bookingTitle")}</h2>
            <p className="kt-intro">{t("bookingIntro")}</p>
            <a className="kt-cta" href={bookingUrl} target="_blank" rel="noopener noreferrer">
              {t("bookingButton")} <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>
      </section>
    </div>
  );
}
