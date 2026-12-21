// src/components/uebergabe-check/ResultCtas.tsx
//
// Abschluss der Ergebnisseite: das Angebot, das Ergebnis gemeinsam
// einzuordnen. Bewusst nachgeordnet. Bericht und Perspektivvergleich stehen
// vorher im Abschnitt „Wie möchten Sie weiterarbeiten?“ (check-client.tsx);
// hier bleibt nur der Gesprächsweg und, im persönlichen Bericht, das Sichern
// als PDF.

"use client";

import { BOOKING_URL_DE } from "@/lib/booking";

export default function ResultCtas({
  variant = "live",
}: {
  variant?: "live" | "report";
}) {
  return (
    <section className="ck-dark uc-no-print">
      <div className="ck-wide">
        <h2 className="ck-h2">Was bedeutet das für Ihre konkrete Nachfolge?</h2>
        <p>
          Der Schnellcheck zeigt, wo sich eine genauere Betrachtung lohnt.
          Welche Punkte für Ihre konkrete Übergabesituation tatsächlich relevant
          sind, hängt unter anderem von Nachfolgeform, Zeithorizont und der
          zukünftigen Rolle des heutigen Inhabers ab.
        </p>

        <div className="ck-actions">
          <a
            href={BOOKING_URL_DE}
            target="_blank"
            rel="noopener noreferrer"
            className="ck-btn is-light"
          >
            Ergebnis gemeinsam einordnen ↗
          </a>
          {variant === "report" && (
            <button
              type="button"
              onClick={() => window.print()}
              className="ck-btn is-ghost"
            >
              Als PDF sichern
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
