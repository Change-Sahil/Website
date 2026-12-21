// src/components/uebergabe-check/VergleichView.tsx
//
// Darstellung der Verwaltungs- und Auswertungsseite des Perspektivvergleichs.
// Die Seite selbst lädt die Daten; hier wird nur gerechnet und dargestellt.

import ComparisonManager, { type ManagedInvite } from "./ComparisonManager";
import ComparisonReport from "./ComparisonReport";
import {
  PrintComparisonClosing,
  PrintComparisonCover,
  PrintHeader,
} from "./PrintFrame";
import { buildComparison, type Participation } from "@/lib/uebergabe-check/comparison";

const DATE_FORMAT = new Intl.DateTimeFormat("de-DE", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function VergleichView({
  token,
  comparison,
  invites,
  participations,
  origin,
}: {
  token: string;
  comparison: { label: string | null; created_at: string };
  invites: ManagedInvite[];
  participations: Participation[];
  origin: string;
}) {
  const result = buildComparison(participations);

  const open = invites.filter((invite) => !invite.used_at).length;
  const answered = invites.length - open;
  const created = DATE_FORMAT.format(new Date(comparison.created_at));

  // Einladungsverwaltung gehört nicht in den ausgedruckten Bericht.
  const manager = (
    <div className="uc-no-print">
      <ComparisonManager
        manageToken={token}
        label={comparison.label}
        invites={invites}
        origin={origin}
      />
    </div>
  );

  return (
    <div className="pg-uc">
      {result.ready && (
        <>
          <PrintComparisonCover
            roles={result.profiles.map((profile) => ({
              label: profile.label,
              participants: profile.participants,
            }))}
            label={comparison.label}
            date={created}
          />
          <PrintHeader date={created} title="Ihr Perspektivvergleich" />
        </>
      )}

      {/* Bildschirmteile: im Ausdruck ersetzt sie das Deckblatt. */}
      <section className="ck-band uc-no-print">
        <div className="ck-wide">
          <span className="ck-eyebrow">Perspektivvergleich</span>
          <h1>{comparison.label ?? "Wie sehen andere Ihr Unternehmen?"}</h1>
          <p className="ck-lead">
            Laden Sie Führungskräfte oder Schlüsselpersonen zu einer eigenen
            Einschätzung ein. Sobald weitere Einschätzungen vorliegen, sehen Sie
            hier, wo die Perspektiven übereinstimmen und bei welchen Themen sich
            eine gemeinsame Klärung lohnt.
          </p>
          <p className="ck-counts">
            {result.totalParticipants === 1
              ? "1 Einschätzung liegt vor"
              : `${result.totalParticipants} Einschätzungen liegen vor`}
            {invites.length > 0 &&
              ` · ${answered} von ${invites.length} ${invites.length === 1 ? "Einladung" : "Einladungen"} beantwortet`}
          </p>
          <div className="ck-actions">
            <a className="ck-btn" href="#einladen">
              Teilnehmer einladen
            </a>
            {result.ready && (
              <a className="ck-btn is-secondary" href="#auswertung">
                Zur Auswertung
              </a>
            )}
          </div>

          {/* Ohne diesen Hinweis ist der Zugang beim Schließen des Tabs weg. */}
          <div className="ck-hint">
            <strong>Diese Seite als Lesezeichen speichern.</strong>
            <p>
              Der Link in Ihrer Adresszeile ist der einzige Zugang zu diesem
              Vergleich. Wir können ihn nicht wiederherstellen.
            </p>
          </div>
        </div>
      </section>

      {result.ready ? (
        <>
          <ComparisonReport result={result} beforeClosing={manager} />
          <PrintComparisonClosing />
        </>
      ) : (
        <>
          <section className="ck-block" id="auswertung">
            <div className="ck-wide">
              <h2 className="ck-h2">
                Die Auswertung erscheint, sobald eine weitere Perspektive vorliegt.
              </h2>
              <p>
                Bisher liegt {result.totalParticipants === 1
                  ? "nur Ihre eigene Einschätzung"
                  : `${result.totalParticipants} Einschätzungen aus einer Rolle`}{" "}
                vor.
                {open > 0
                  ? ` ${open === 1 ? "Eine Einladung ist" : `${open} Einladungen sind`} noch offen.`
                  : " Legen Sie unten einen Einladungslink an und geben Sie ihn weiter."}
              </p>
            </div>
          </section>
          {manager}
        </>
      )}
    </div>
  );
}
