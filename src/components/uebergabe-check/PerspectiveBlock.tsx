// src/components/uebergabe-check/PerspectiveBlock.tsx
//
// „Wie sehen andere Ihr Unternehmen?“ mit echtem nächsten Schritt.
//
// Steht sowohl auf der kostenlosen Ergebnisseite als auch im persönlichen
// Bericht. Der Perspektivvergleich ist der logische nächste Erkenntnisschritt
// nach dem gerade gemachten Test, nicht ein weiteres Angebot.
//
// Zur E-Mail-Adresse: Sie wird hier nicht als Gegenleistung verlangt, sondern
// funktional gebraucht. Der Initiator wird über eingehende Einschätzungen
// informiert, und die Auswertung muss zustellbar sein. Das steht auch so unter
// dem Button. Wer den Bericht bereits angefordert hat, wird nicht erneut
// gefragt: dann legt der Klick den Vergleich sofort an.

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import LeadForm from "./LeadForm";
import { trackFunnel } from "@/lib/uebergabe-check/funnel";
import {
  PERSPECTIVE_CTA,
  PERSPECTIVE_CTA_HINT,
  PERSPECTIVE_EMAIL_NOTE,
  PERSPECTIVE_HOOK,
  PERSPECTIVE_INTRO,
  PERSPECTIVE_TITLE,
} from "@/lib/uebergabe-check/report-blocks";

/**
 * Legt den Vergleich an und führt auf dessen Verwaltungsseite.
 *
 * Nur für den Fall, dass bereits Kontaktdaten vorliegen. Ohne gespeichertes
 * Assessment geht es gar nicht: Der Vergleich braucht die Ausgangsperspektive.
 * Das passiert nur, wenn die Datenbank nicht erreichbar war, und wird dann
 * ehrlich benannt statt mit einem toten Button kaschiert.
 */
export function useStartComparison(assessmentId: string | null) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (!assessmentId) {
      setError(
        "Ihr Ergebnis konnte nicht gespeichert werden. Ohne gespeichertes Profil lässt sich kein Vergleich anlegen."
      );
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/uebergabe-check/vergleich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", assessmentId }),
      });
      const data = await response.json();
      if (!response.ok || !data?.manageToken) {
        setError(data?.error ?? "Der Vergleich konnte nicht angelegt werden.");
        setPending(false);
        return;
      }
      // Nur der Weg ohne Formular: Läuft der Einstieg über LeadForm, meldet
      // die Komponente das Ereignis selbst, sonst zählte es doppelt.
      trackFunnel("uc_comparison_started", { kontakt_bekannt: true });
      router.push(`/de/uebergabe-check/vergleich/${data.manageToken}`);
    } catch {
      setError("Der Vergleich konnte nicht angelegt werden. Bitte später erneut versuchen.");
      setPending(false);
    }
  }

  return { start, pending, error };
}

export default function PerspectiveBlock({
  assessmentId,
  contactKnown = false,
}: {
  assessmentId: string | null;
  /** Liegen bereits Name und E-Mail zu diesem Durchlauf vor? */
  contactKnown?: boolean;
}) {
  const direct = useStartComparison(assessmentId);
  const [formOpen, setFormOpen] = useState(false);

  return (
    <>
      <section className="ck-block uc-avoid-break">
        <div className="ck-wide ck-perspective">
          <h2 className="ck-h2">{PERSPECTIVE_TITLE}</h2>
          <p>{PERSPECTIVE_INTRO}</p>
          <p className="ck-strong">{PERSPECTIVE_HOOK}</p>

          <div className="uc-no-print">
            <div className="ck-actions">
              <button
                type="button"
                onClick={() => {
                  if (contactKnown) {
                    void direct.start();
                  } else {
                    setFormOpen(true);
                  }
                }}
                disabled={direct.pending}
                aria-busy={direct.pending}
                className="ck-btn"
              >
                {direct.pending ? "Wird angelegt …" : PERSPECTIVE_CTA}
              </button>
            </div>

            <p className="ck-notice">{PERSPECTIVE_CTA_HINT}</p>

            {/* Begründet die E-Mail-Adresse, bevor danach gefragt wird. Wer sie
                schon hinterlassen hat, braucht den Hinweis nicht mehr. */}
            {!contactKnown && <p className="ck-notice">{PERSPECTIVE_EMAIL_NOTE}</p>}

            {direct.error && (
              <p role="alert" className="ck-alert">
                {direct.error}
              </p>
            )}
          </div>

          {/* Im Ausdruck ist ein Button sinnlos, der Hinweis bleibt nützlich. */}
          <p className="uc-print-only">
            {PERSPECTIVE_CTA_HINT} Den Vergleich starten Sie über den Link zu
            Ihrem Ergebnis.
          </p>
        </div>
      </section>

      {!contactKnown && (
        <LeadForm
          assessmentId={assessmentId}
          open={formOpen}
          purpose="comparison"
        />
      )}
    </>
  );
}
