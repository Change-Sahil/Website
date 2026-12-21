// src/components/uebergabe-check/Report.tsx
//
// Der Ergebnisbericht. Reine Darstellungskomponente ohne State, wird sowohl
// direkt nach dem Ausfüllen (Client) als auch auf der permanenten
// Ergebnisseite (Server) gerendert.
//
// Informationshierarchie: Diagramm und Werte zuerst, Erläuterung danach. Der
// Nutzer soll in wenigen Sekunden sehen, wo er ungefähr steht, bevor Methodik
// erklärt wird.
//
// Zwei Ergebnisebenen, die bewusst getrennt bleiben:
//  1. Der Dimensionsscore mit einer non-kausalen Einordnung. Er sagt, wie hoch
//     das Niveau insgesamt liegt, nie warum.
//  2. „Auffällig in Ihren Antworten“: einzelne Antworten, die konkret benannt
//     werden dürfen, weil sie direkt aus einem Item stammen. Sie verändern den
//     Score nicht und stehen unmittelbar bei ihrer Dimension.
//
// Darstellung nach Entwurf A2: Profil und Werteliste oben, darunter die sechs
// Dimensionen einzeln aufklappbar (Dimension 1 offen). Die Werteliste öffnet
// per Klick den passenden Abschnitt. Im Ausdruck sind alle Abschnitte offen.

import Accordion, { MoreBlock, type AccordionItem } from "./Accordion";
import SpiderWeb, { SERIES_COLORS } from "./SpiderWeb";
import {
  FLAGS_SECTION_HINT,
  FLAGS_SECTION_TITLE,
  LEVEL_META,
  PROFILE_READING_TEXT,
  PROFILE_READING_TITLE,
  dimensionContent,
} from "@/lib/uebergabe-check/content";
import type { Answers } from "@/lib/uebergabe-check/items";
import {
  computeFlags,
  flagsForDimension,
  formatScore,
  type DimensionScore,
  type FlagDefinition,
  type MaturityLevel,
} from "@/lib/uebergabe-check/scoring";

const LEVEL_ORDER: MaturityLevel[] = ["stable", "observe", "develop", "elevated"];

/**
 * Bis zu so vielen Item-Hinweisen wird alles direkt gezeigt. Darüber liest sich
 * die Liste als Mängelliste statt als Orientierung, deshalb bleibt dann je
 * Dimension nur der wichtigste Hinweis offen und der Rest klappt auf Wunsch aus.
 * Sechs entspricht genau einem Hinweis pro Dimension.
 */
const VISIBLE_FLAG_LIMIT = 6;

/**
 * Entscheidet, welche Hinweise sofort sichtbar sind.
 *
 * Wichtig ist, dass jede Dimension mit Hinweisen auch einen sichtbaren Hinweis
 * behält. Eine Überschrift, unter der nur ein Aufklapp-Link steht, wirkt wie
 * ein Fehler.
 */
function selectPrimaryFlags(flags: FlagDefinition[]): Set<string> {
  if (flags.length <= VISIBLE_FLAG_LIMIT) {
    return new Set(flags.map((flag) => flag.id));
  }

  const seen = new Set<number>();
  const primary = new Set<string>();
  // flags ist bereits nach interner Einstufung sortiert, der erste Treffer je
  // Dimension ist damit der wichtigste.
  for (const flag of flags) {
    if (seen.has(flag.dimension)) continue;
    seen.add(flag.dimension);
    primary.add(flag.id);
  }
  return primary;
}

function FlagCard({ flag }: { flag: FlagDefinition }) {
  return (
    <div className="ck-flag uc-avoid-break">
      {/* Befund */}
      <b>{flag.heading}</b>
      <p>{flag.text}</p>

      {/* Deutlich abgesetzt: nichts davon ist eine Diagnose. */}
      <div className="ck-flag-grid">
        <div>
          <span className="ck-label">Prüfimpuls</span>
          <p>{flag.check}</p>
        </div>
        <div>
          <span className="ck-label">Möglicher nächster Schritt</span>
          <p>{flag.approach}</p>
        </div>
      </div>
    </div>
  );
}

function hintCount(count: number): string {
  return count === 1 ? "1 Hinweis" : `${count} Hinweise`;
}

export default function Report({
  scores,
  answers,
}: {
  scores: DimensionScore[];
  answers: Answers;
}) {
  // Bereits nach interner Einstufung sortiert.
  const flags = computeFlags(answers);
  const primaryIds = selectPrimaryFlags(flags);

  const items: AccordionItem[] = scores.map((entry) => {
    const content = dimensionContent(entry.dimension);
    const text = content.levels[entry.level];
    const meta = LEVEL_META[entry.level];

    const dimensionFlags = flagsForDimension(flags, entry.dimension);
    const primary = dimensionFlags.filter((flag) => primaryIds.has(flag.id));
    const additional = dimensionFlags.filter((flag) => !primaryIds.has(flag.id));

    return {
      id: `dimension-${entry.dimension}`,
      tone: meta.color,
      head: (
        <>
          <span>
            <span className="ck-acc-title">{content.title}</span>
            <span className="ck-acc-status">
              Dimension {entry.dimension} · {meta.label}
              {dimensionFlags.length > 0 &&
                ` · ${hintCount(dimensionFlags.length)} aus Ihren Antworten`}
            </span>
          </span>
          <span className="ck-num" aria-label={`${formatScore(entry.score)} von 100`}>
            {formatScore(entry.score)}
          </span>
        </>
      ),
      body: (
        <>
          <p>{content.explanation}</p>

          {/* Bewusst umbrechbar: Dieser Block ist der längste im Bericht.
              Fließtext über einen Seitenwechsel zu lesen ist unproblematisch. */}
          <h4>Einordnung</h4>
          <p>{text.interpretation}</p>
          <h4>Handlungs- und Prüfimpuls</h4>
          <p>{text.impulse}</p>

          {/* Itembasierte Hinweise, direkt bei ihrer Dimension. Erscheinen
              auch dann, wenn der Score insgesamt gut ausfällt. Der Erklärtext
              steht bei jedem Block, weil die Abschnitte einzeln geöffnet werden. */}
          {dimensionFlags.length > 0 && (
            <div className="ck-flags">
              <h4>{FLAGS_SECTION_TITLE}</h4>
              <p className="ck-muted">{FLAGS_SECTION_HINT}</p>

              {primary.map((flag) => (
                <FlagCard key={flag.id} flag={flag} />
              ))}

              {additional.length > 0 && (
                <MoreBlock label={`Weitere Auffälligkeiten anzeigen (${additional.length})`}>
                  {additional.map((flag) => (
                    <FlagCard key={flag.id} flag={flag} />
                  ))}
                </MoreBlock>
              )}
            </div>
          )}
        </>
      ),
    };
  });

  return (
    <div className="uc-report">
      {/* Kein Disclaimer oberhalb des Diagramms. Der methodische Vorbehalt
          steht genau einmal, ganz am Ende (METHOD_NOTE). */}

      {/* ── Diagramm, Stufenlegende und die sechs Werte ─────────────────── */}
      <section className="ck-block">
        <div className="ck-wide">
          <h2 className="ck-h2">Ihr Profil im Überblick</h2>
          <div className="ck-result-grid uc-avoid-break">
            <div className="ck-radar">
              {/* Eine Serie. Der Perspektivvergleich reicht weitere nach. */}
              <SpiderWeb
                series={[
                  {
                    id: "self",
                    label: "Ihre Einschätzung",
                    scores,
                    color: SERIES_COLORS[0],
                  },
                ]}
              />
              <ul className="ck-legend" aria-label="Stufen">
                {LEVEL_ORDER.map((level) => {
                  const meta = LEVEL_META[level];
                  return (
                    <li
                      key={level}
                      style={{ "--tone": meta.color } as React.CSSProperties}
                      title={meta.meaning}
                    >
                      {meta.range} {meta.label}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="ck-scorelist">
              {scores.map((entry) => {
                const content = dimensionContent(entry.dimension);
                const meta = LEVEL_META[entry.level];
                const count = flagsForDimension(flags, entry.dimension).length;
                return (
                  <a
                    key={entry.dimension}
                    href={`#dimension-${entry.dimension}`}
                    data-ck-open={`dimension-${entry.dimension}`}
                    className="ck-score"
                    style={{ "--tone": meta.color } as React.CSSProperties}
                  >
                    <span className="ck-score-title">
                      {content.title}
                      <span className="ck-score-note">
                        {meta.label}
                        {count > 0 && ` · ${hintCount(count)}`}
                      </span>
                    </span>
                    <span className="ck-num">{formatScore(entry.score)}</span>
                    <span className="ck-meter" aria-hidden>
                      <i style={{ width: `${entry.score}%` }} />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Kurze Lesehilfe, dann direkt in die Dimensionen. */}
          <div className="ck-reading uc-avoid-break">
            <h3>{PROFILE_READING_TITLE}</h3>
            <p>{PROFILE_READING_TEXT}</p>
          </div>
        </div>
      </section>

      {/* ── Detailauswertung je Dimension ────────────────────────────────── */}
      <section className="ck-block ck-paper">
        <div className="ck-wide">
          <Accordion
            items={items}
            defaultOpen={["dimension-1"]}
            title={<h2 className="ck-h2">Einordnung und nächste Schritte</h2>}
            intro={
              <p className="ck-muted uc-no-print">
                Wählen Sie eine Dimension, um Einordnung, Prüfimpuls und, wo
                vorhanden, die Hinweise aus Ihren einzelnen Antworten zu lesen.
              </p>
            }
          />
        </div>
      </section>
    </div>
  );
}
