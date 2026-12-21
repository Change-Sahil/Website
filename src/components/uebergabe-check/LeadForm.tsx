// src/components/uebergabe-check/LeadForm.tsx
//
// Erfassung der Kontaktdaten, für zwei Zwecke:
//
//   purpose="report"      Zusendung des Ergebnis- und Arbeitsberichts.
//   purpose="comparison"  Anlage eines Perspektivvergleichs. Die Adresse wird
//                         dort funktional gebraucht: Der Initiator wird über
//                         eingehende Einschätzungen informiert und bekommt die
//                         Auswertung zugestellt. Der Bericht kommt mit.
//
// Wichtig für den zweiten Fall: Das ist kein vorgeschaltetes E-Mail-Gate. Das
// individuelle Ergebnis ist zu diesem Zeitpunkt vollständig sichtbar, und die
// Adresse wird für den Vergleich tatsächlich benötigt.
//
// Datenschutz: Das Assessment liegt anonym in der Datenbank. Erst mit dem
// Absenden dieses Formulars wird eine E-Mail-Adresse damit verknüpft. Die
// Einwilligung zur Zusendung (Pflicht) und die Einwilligung zu späterer
// Kommunikation (freiwillig) sind bewusst getrennt.

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { trackFunnel } from "@/lib/uebergabe-check/funnel";

type Status = "idle" | "sending" | "sent" | "error";

export type LeadPurpose = "report" | "comparison";

const COPY: Record<
  LeadPurpose,
  {
    eyebrow: string;
    title: string;
    intro: string;
    consent: string;
    submit: string;
    pending: string;
  }
> = {
  report: {
    eyebrow: "Optional",
    title: "Ihr persönlicher Ergebnis- und Arbeitsbericht",
    intro:
      "Sie erhalten Ihr Übergabeprofil als Arbeitsgrundlage für die weitere Nachfolgevorbereitung. Der Bericht enthält zusätzlich Fragen für die interne Diskussion und eine Seite zum Ausfüllen, damit Sie das Ergebnis mit Ihrer Führungsebene besprechen können.",
    consent:
      "Ich möchte den Ergebnis- und Arbeitsbericht per E-Mail erhalten. Meine Angaben werden dafür mit meinem Testdurchlauf verknüpft, der bislang nur unter einer technischen Kennung gespeichert ist.",
    submit: "Ergebnis- und Arbeitsbericht anfordern",
    pending: "Wird gesendet …",
  },
  comparison: {
    eyebrow: "Perspektivvergleich",
    title: "Perspektivvergleich anlegen",
    intro:
      "Damit wir die einzelnen Einschätzungen Ihrem Vergleich zuordnen und Sie informieren können, sobald weitere Perspektiven vorliegen, benötigen wir Ihre E-Mail-Adresse. Sie erhalten außerdem Ihren persönlichen Ergebnis- und Arbeitsbericht.",
    consent:
      "Ich möchte den Perspektivvergleich anlegen und den Ergebnis- und Arbeitsbericht per E-Mail erhalten. Meine Angaben werden dafür mit meinem Testdurchlauf verknüpft, der bislang nur unter einer technischen Kennung gespeichert ist.",
    submit: "Perspektivvergleich anlegen",
    pending: "Wird angelegt …",
  },
};

export default function LeadForm({
  assessmentId,
  open,
  purpose = "report",
  onSuccess,
  onBack,
}: {
  assessmentId: string | null;
  /**
   * Das Formular ist eingeklappt, bis der Nutzer es ausdrücklich anfordert.
   * Ein dauerhaft sichtbares Kontaktformular unter dem fertigen Ergebnis wirkt
   * wie eine nachgereichte Hürde.
   */
  open: boolean;
  purpose?: LeadPurpose;
  /** Meldet, dass jetzt Kontaktdaten vorliegen. */
  onSuccess?: () => void;
  /**
   * Gesetzt, wenn das Formular als eigene Ansicht anstelle des Ergebnisses
   * erscheint. Dann führt ein Link zurück, und der Titel ist die Seitenüberschrift.
   */
  onBack?: () => void;
}) {
  const router = useRouter();
  const copy = COPY[purpose];
  const prefix = purpose === "comparison" ? "ucv" : "uc";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [consentReport, setConsentReport] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  /** Sperrt sofort, auch bevor der neue Status gezeichnet ist. */
  const sendingRef = useRef(false);

  // Beim Öffnen an den Anfang der Ansicht und den Fokus ins erste Feld, damit
  // der Klick auf den Button spürbar etwas bewirkt.
  useEffect(() => {
    if (!open || status === "sent") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    containerRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    const timer = window.setTimeout(
      () => nameRef.current?.focus({ preventScroll: true }),
      reduce ? 0 : 400
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Solange nichts angefordert wurde, bleibt nur der Sprunganker stehen.
  if (!open && status !== "sent") {
    return <div id={`${prefix}-formular`} />;
  }

  const Title = onBack ? "h1" : "h2";

  /** Kopf der Ansicht: Rückweg, Bezeichnung, Titel, Einleitung. */
  function frame(children: ReactNode, title: string = copy.title, intro?: string) {
    return (
      <div id={`${prefix}-formular`} ref={containerRef} className="ck-form uc-no-print">
        <section className="ck-band">
          <div className="ck-narrow">
            {onBack && (
              <button type="button" className="ck-textlink ck-back" onClick={onBack}>
                ← Zurück zu Ihrem Ergebnis
              </button>
            )}
            <span className="ck-eyebrow">{copy.eyebrow}</span>
            <Title>{title}</Title>
            {intro && <p className="ck-lead">{intro}</p>}
          </div>
        </section>
        <section className="ck-block">
          <div className="ck-narrow">{children}</div>
        </section>
      </div>
    );
  }

  if (!assessmentId) {
    return frame(
      <div className="ck-done">
        <p>
          Dieser Durchlauf konnte nicht gespeichert werden, deshalb lässt sich
          weder etwas zusenden noch ein Vergleich daran knüpfen. Ihr Ergebnis
          bleibt vollständig sichtbar. Sie können die Seite ausdrucken oder
          als PDF sichern.
        </p>
      </div>,
      purpose === "comparison"
        ? "Perspektivvergleich nicht möglich"
        : "Ergebnis per E-Mail"
    );
  }

  if (status === "sent") {
    return frame(
      <div className="ck-done" role="status">
        <h2>Bericht ist unterwegs</h2>
        <p>
          Wir haben Ihnen den vollständigen Bericht an <strong>{email}</strong>{" "}
          geschickt. Die Mail enthält einen dauerhaften Link zu diesem
          Ergebnis. Falls sie nicht ankommt, prüfen Sie bitte den Spam-Ordner.
        </p>
        {onBack && (
          <div className="ck-actions">
            <button type="button" className="ck-btn" onClick={onBack}>
              Zurück zu Ihrem Ergebnis
            </button>
          </div>
        )}
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    // Kein zweiter Versand, solange der erste läuft.
    if (sendingRef.current) return;
    sendingRef.current = true;
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/uebergabe-check/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId,
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          consentReport,
          consentMarketing,
          startComparison: purpose === "comparison",
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Der Versand hat nicht geklappt.");
        setStatus("error");
        sendingRef.current = false;
        return;
      }

      trackFunnel(
        purpose === "comparison" ? "uc_comparison_started" : "uc_report_requested",
        { marketing: consentMarketing }
      );
      onSuccess?.();

      // Beim Vergleich geht es direkt weiter zur Verwaltungsseite. Eine
      // Bestätigungsmeldung wäre hier eine Sackgasse: Einladen ist der
      // eigentliche nächste Schritt.
      if (purpose === "comparison" && data.manageToken) {
        router.push(`/de/uebergabe-check/vergleich/${data.manageToken}`);
        return;
      }
      setStatus("sent");
    } catch {
      setError("Verbindungsfehler. Bitte versuchen Sie es erneut.");
      setStatus("error");
      sendingRef.current = false;
    }
  }

  return frame(
    <form onSubmit={handleSubmit} noValidate>
      <div className="ck-fields">
        <label className="ck-field" htmlFor={`${prefix}-name`}>
          Name *
          <input
            id={`${prefix}-name`}
            ref={nameRef}
            type="text"
            required
            aria-required="true"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Vor- und Nachname"
          />
        </label>
        <label className="ck-field" htmlFor={`${prefix}-email`}>
          E-Mail *
          <input
            id={`${prefix}-email`}
            type="email"
            required
            aria-required="true"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@unternehmen.de"
          />
        </label>
        <label className="ck-field is-full" htmlFor={`${prefix}-company`}>
          Unternehmen (optional)
          <input
            id={`${prefix}-company`}
            type="text"
            autoComplete="organization"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="Unternehmen"
          />
        </label>
      </div>
      <p className="ck-muted">
        * Erforderlich für die gewählte Funktion. Ihr Ergebnis bleibt auch ohne
        diese Angaben sichtbar.
      </p>

      <label className="ck-check">
        <input
          type="checkbox"
          required
          checked={consentReport}
          onChange={(event) => setConsentReport(event.target.checked)}
        />
        <span>
          {/* Formulierung deckungsgleich mit der Datenschutzerklärung:
              „anonym“ wäre falsch, sobald die Verknüpfung erfolgt. */}
          {copy.consent}{" "}
          <Link href="/de/datenschutz" target="_blank" rel="noopener">
            Datenschutzhinweise
          </Link>
          <small>
            {purpose === "comparison"
              ? "Pflichtangabe für den Perspektivvergleich"
              : "Pflichtangabe für den Versand"}
          </small>
        </span>
      </label>

      <label className="ck-check">
        <input
          type="checkbox"
          checked={consentMarketing}
          onChange={(event) => setConsentMarketing(event.target.checked)}
        />
        <span>
          Ich bin damit einverstanden, gelegentlich fachliche Impulse zur
          Unternehmensnachfolge zu erhalten. Jederzeit widerrufbar.
          <small>Freiwillig</small>
        </span>
      </label>

      {status === "error" && (
        <p role="alert" className="ck-alert">
          {error}
        </p>
      )}

      <div className="ck-actions">
        <button
          type="submit"
          disabled={status === "sending" || !consentReport}
          aria-busy={status === "sending"}
          className="ck-btn"
        >
          {status === "sending" ? copy.pending : copy.submit}
        </button>
      </div>
    </form>,
    copy.title,
    copy.intro
  );
}
