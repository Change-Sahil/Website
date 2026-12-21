// src/components/uebergabe-check/ComparisonReport.tsx
//
// Auswertung des Perspektivvergleichs.
// Quelle: Fachliche Spezifikation Perspektivvergleich, Abschnitt 12.
//
// Reihenfolge:
//   1. Ihr Übergabeprofil im Perspektivvergleich  (Spiderweb, Rollenprofile)
//   2. Wo Sie ein ähnliches Bild haben
//   3. Wo Ihre Perspektiven auseinanderliegen
//   4. Was hinter den Unterschieden steckt        (Itemabweichungen)
//   5. Fragen für Ihr gemeinsames Gespräch
//   6. Was bedeutet das für Ihre Übergabe?        (CTA)
//
// Was hier NICHT stehen darf: welche Perspektive zutrifft, wer etwas über- oder
// unterschätzt, eine Ursache für eine Abweichung, oder ein Gesamtscore.

import Accordion, { type AccordionItem } from "./Accordion";
import PrintButton from "./PrintButton";
import SpiderWeb, { SERIES_COLORS } from "./SpiderWeb";
import WriteLines from "./WriteLines";
import { BOOKING_URL_DE } from "@/lib/booking";
import {
  COMPARISON_WORKSHEET_FIELDS,
  COMPARISON_WORKSHEET_INTRO,
  COMPARISON_WORKSHEET_TITLE,
} from "@/lib/uebergabe-check/report-blocks";
import {
  CLARIFICATION_INTRO,
  HEURISTIC_DISCLOSURE,
  INVERSE_ITEM_NOTE,
  scaleLabel,
  SMALL_GROUP_NOTE,
  SPREAD_BANDS,
  formatMean,
  type ComparisonResult,
  type DimensionComparison,
} from "@/lib/uebergabe-check/comparison";
import { METHOD_NOTE, dimensionContent } from "@/lib/uebergabe-check/content";
import { formatScore } from "@/lib/uebergabe-check/scoring";

const PETROL = "#005D63";

/**
 * Werte je Rolle als waagerechte Balken. Dieselben Zahlen wie im Netzdiagramm,
 * aber auch im Druck und auf dem Telefon ohne Diagramm lesbar.
 */
function RoleValues({ entry }: { entry: DimensionComparison }) {
  return (
    <div className="ck-series">
      {entry.values.map((value, index) => {
        const color = SERIES_COLORS[index % SERIES_COLORS.length];
        return (
          <div
            key={value.role}
            className="ck-series-line"
            style={{ "--tone": color } as React.CSSProperties}
          >
            <span>{value.label}</span>
            <span className="ck-meter" aria-hidden>
              <i style={{ width: `${value.score}%` }} />
            </span>
            <b>{formatScore(value.score)}</b>
          </div>
        );
      })}
    </div>
  );
}

export default function ComparisonReport({
  result,
  beforeClosing,
}: {
  result: ComparisonResult;
  /** Steht vor dem Abschluss, auf der Vergleichsseite die Teilnehmerverwaltung. */
  beforeClosing?: React.ReactNode;
}) {
  const { profiles, aligned, divergent, items, fallback } = result;

  const itemSections: AccordionItem[] = items.map((item) => ({
    id: `aussage-${item.itemId}`,
    tone: PETROL,
    head: (
      <>
        <span>
          <span className="ck-acc-title">{item.topic}</span>
          <span className="ck-acc-status">
            Unterschiedliche Wahrnehmung bei · {dimensionContent(item.dimension).title}
          </span>
        </span>
        <span />
      </>
    ),
    body: (
      <>
        <p>{item.statement}</p>

        {/* Zahl UND Skalenbeschriftung. „5,0 / 5“ allein liest sich
            intuitiv als „besser“, was bei invers gepolten Items das
            Gegenteil der Aussage wäre. */}
        <div className="ck-means">
          {item.values.map((value, index) => {
            const scale = scaleLabel(value.value);
            return (
              <div
                key={value.role}
                className="ck-mean"
                style={{ "--tone": SERIES_COLORS[index % SERIES_COLORS.length] } as React.CSSProperties}
              >
                <span>{value.label}</span>
                <span>
                  <b>
                    {scale.approximate ? "≈ " : ""}
                    {scale.text}
                  </b>{" "}
                  <span className="ck-muted">{formatMean(value.value)} / 5</span>
                </span>
              </div>
            );
          })}
        </div>

        {item.polarity === "inverse" && (
          <p className="ck-notice">
            <em>{INVERSE_ITEM_NOTE}</em>
          </p>
        )}

        <div className="ck-flag">
          <span className="ck-label">Für das gemeinsame Gespräch</span>
          <b>{item.question}</b>
        </div>
      </>
    ),
  }));

  return (
    <div className="uc-report">
      {/* ── 1. Rollenprofile ─────────────────────────────────────────────── */}
      <section className="ck-block" id="auswertung">
        <div className="ck-wide">
          <h2 className="ck-h2">Ihr Übergabeprofil im Perspektivvergleich</h2>
          <p>
            Jede Linie zeigt, wie eine Rolle dieselben sechs Dimensionen
            einschätzt. Ein Gesamtwert wird auch hier nicht gebildet.
          </p>

          <div className="ck-result-grid uc-avoid-break">
            <div className="ck-radar">
              <SpiderWeb
                series={profiles.map((profile, index) => ({
                  id: profile.role,
                  // Die Gruppengröße steckt bereits in roleLabel().
                  label: profile.label,
                  scores: profile.scores,
                  color: SERIES_COLORS[index % SERIES_COLORS.length],
                }))}
              />
            </div>
            <div>
              <h3 className="ck-h3">Beteiligte Perspektiven</h3>
              <ul className="ck-roles">
                {profiles.map((profile, index) => (
                  <li
                    key={profile.role}
                    style={{ "--tone": SERIES_COLORS[index % SERIES_COLORS.length] } as React.CSSProperties}
                  >
                    <span>{profile.label}</span>
                    <b>
                      {profile.participants === 1
                        ? "1 Einschätzung"
                        : `${profile.participants} Einschätzungen`}
                    </b>
                  </li>
                ))}
              </ul>
              <p className="ck-notice uc-no-print">
                <a className="ck-textlink" href="#unterschiede">
                  Unterschiede im Detail ansehen
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Übereinstimmungen ─────────────────────────────────────────── */}
      <section className="ck-block">
        <div className="ck-wide">
          <h2 className="ck-h2">Wo Sie ein ähnliches Bild haben</h2>
          {aligned.length > 0 ? (
            <>
              <p>{SPREAD_BANDS.aligned.text}</p>
              <div className="ck-compare">
                {aligned.map((entry) => (
                  <div key={entry.dimension} className="ck-compare-row uc-avoid-break">
                    <h3>{dimensionContent(entry.dimension).title}</h3>
                    <RoleValues entry={entry} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p>
              In keiner der sechs Dimensionen liegen die Einschätzungen eng
              beieinander. Das ist kein Befund über das Unternehmen, sondern
              zunächst nur über die Perspektiven darauf.
            </p>
          )}
        </div>
      </section>

      {/* ── 3. Unterschiede ──────────────────────────────────────────────── */}
      <section className="ck-block" id="unterschiede">
        <div className="ck-wide">
          <h2 className="ck-h2">Wo Ihre Perspektiven auseinanderliegen</h2>
          {divergent.length > 0 ? (
            <div className="ck-compare">
              {divergent.map((entry) => {
                const band = SPREAD_BANDS[entry.band];
                return (
                  <div key={entry.dimension} className="ck-compare-row uc-avoid-break">
                    <h3>{dimensionContent(entry.dimension).title}</h3>
                    <span className="ck-tag">{band.label}</span>
                    <RoleValues entry={entry} />
                    <p>{band.text}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p>
              In allen sechs Dimensionen liegen die Einschätzungen nah
              beieinander. Für die Vorbereitung einer Übergabe bedeutet das,
              dass zwischen den beteiligten Perspektiven zunächst kein
              zusätzlicher Klärungsbedarf sichtbar wird.
            </p>
          )}
        </div>
      </section>

      {/* ── 4. und 5. Itemabweichungen mit ihrer Klärungsfrage ───────────── */}
      {/* Bewusst ein Abschnitt statt zwei: Eine separate Fragenliste würde
          jede Frage ein zweites Mal wörtlich wiederholen. Die Frage steht
          dort, wo der Befund steht, mit dem sie zu tun hat. */}
      {(items.length > 0 || fallback.length > 0) && (
        <section className="ck-block ck-paper">
          <div className="ck-wide">
            {items.length > 0 ? (
              <Accordion
                items={itemSections}
                defaultOpen={[itemSections[0].id]}
                title={<h2 className="ck-h2">Was hinter den Unterschieden steckt</h2>}
                intro={
                  <>
                    <p>
                      Die einzelnen Aussagen, bei denen die Einschätzungen am
                      weitesten auseinanderliegen. Angegeben ist jeweils der
                      Mittelwert der Antworten auf der fünfstufigen Skala.
                    </p>
                    {/* Steht einmal für den ganzen Abschnitt, nicht bei jeder Frage. */}
                    <p className="ck-notice">{CLARIFICATION_INTRO}</p>
                  </>
                }
              />
            ) : (
              <>
                <h2 className="ck-h2">Was hinter den Unterschieden steckt</h2>
                <p>
                  Die einzelnen Aussagen, bei denen die Einschätzungen am
                  weitesten auseinanderliegen. Angegeben ist jeweils der
                  Mittelwert der Antworten auf der fünfstufigen Skala.
                </p>
                <p className="ck-notice">{CLARIFICATION_INTRO}</p>
              </>
            )}

            {/* Nur wenn keine einzelne Aussage die Schwelle erreicht hat. */}
            {fallback.map((question) => (
              <div key={question} className="ck-flag uc-avoid-break">
                <span className="ck-label">Für das gemeinsame Gespräch</span>
                <b>{question}</b>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── 6. Arbeitsseite für das gemeinsame Gespräch ──────────────────── */}
      {/* Eigene Felder statt der Arbeitsseite des Einzelberichts: Der
          Vergleich ist ein Gesprächsdokument, nicht eine persönliche
          Arbeitsunterlage. Deshalb die Wir-Form. Linien zum Ausfüllen auf
          Papier, bewusst keine Eingabefelder, die Text speichern würden. */}
      <section className="ck-block">
        <div className="ck-wide">
          <div className="panel uc-avoid-break uc-worksheet">
            <h2 className="text-xl font-bold text-slate-900">
              {COMPARISON_WORKSHEET_TITLE}
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-7 muted">
              {COMPARISON_WORKSHEET_INTRO}
            </p>

            <div className="mt-6 space-y-7">
              {COMPARISON_WORKSHEET_FIELDS.map((field) => (
                <div key={field.label} className="uc-avoid-break">
                  <div className="text-[15px] font-semibold text-slate-800">
                    {field.label}
                  </div>
                  <WriteLines count={field.lines} numbered={field.numbered} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {beforeClosing}

      {/* ── 7. Abschluss und CTA ─────────────────────────────────────────── */}
      {/* Im Ausdruck übernimmt das Schlussblatt. Ein dunkler Block auf Papier
          kostet nur Toner. */}
      <section className="ck-dark uc-no-print">
        <div className="ck-wide">
          <h2 className="ck-h2">Was bedeutet das für Ihre Übergabe?</h2>
          <p>
            Unterschiedliche Einschätzungen sind weder ungewöhnlich noch
            automatisch problematisch. Relevant wird eine Wahrnehmungslücke
            dann, wenn sie einen Bereich betrifft, der für die geplante Übergabe
            eine wichtige Rolle spielt. Welche Unterschiede zuerst geklärt
            werden sollten, hängt deshalb von Ihrer konkreten
            Nachfolgekonstellation ab.
          </p>
          {/* Zwei Wege, ohne weitere Hürde: Das Arbeitsergebnis ist kostenlos,
              die gemeinsame Einordnung ist die Leistung. */}
          <div className="ck-actions">
            <a
              href={BOOKING_URL_DE}
              target="_blank"
              rel="noopener noreferrer"
              className="ck-btn is-light"
            >
              Perspektivvergleich gemeinsam einordnen ↗
            </a>
            <PrintButton
              label="Perspektivvergleich als PDF herunterladen"
              className="ck-btn is-ghost"
            />
          </div>
        </div>
      </section>

      <section className="ck-block">
        <div className="ck-wide ck-small-notes">
          <p>{HEURISTIC_DISCLOSURE}</p>
          <p>{SMALL_GROUP_NOTE}</p>
          <p>{METHOD_NOTE}</p>
        </div>
      </section>
    </div>
  );
}
