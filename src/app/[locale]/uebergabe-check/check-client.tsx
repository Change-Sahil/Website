// src/app/[locale]/uebergabe-check/check-client.tsx
//
// Ablauf des Schnellchecks: Einstieg → sechs Schritte à vier Items → Ergebnis.
// Gestaltung nach Gesamtentwurf A2 (C2). Nach dem Ergebnis öffnen Bericht und
// Perspektivvergleich je eine eigene Ansicht; das Ergebnis bleibt dabei im
// Hintergrund erhalten und ist mit einem Klick wieder an derselben Stelle.
// Die Auswertung wird sofort im Browser berechnet, damit kein Ladebalken
// zwischen letzter Antwort und Diagramm steht. Parallel geht der Datensatz
// anonym an die API; der serverseitig neu berechnete Score ist der verbindliche.

"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import BetaFeedback from "@/components/uebergabe-check/BetaFeedback";
import LeadForm from "@/components/uebergabe-check/LeadForm";
import LikertScale from "@/components/uebergabe-check/LikertScale";
import { useStartComparison } from "@/components/uebergabe-check/PerspectiveBlock";
import {
  PrintClosing,
  PrintCover,
  PrintHeader,
} from "@/components/uebergabe-check/PrintFrame";
import Report from "@/components/uebergabe-check/Report";
import ResultCtas from "@/components/uebergabe-check/ResultCtas";
import { DIMENSIONS, METHOD_NOTE } from "@/lib/uebergabe-check/content";
import {
  PARTICIPANT_INTRO,
  PARTICIPANT_INTRO_DETAIL,
  PARTICIPANT_TRANSPARENCY,
  PARTICIPANT_TRANSPARENCY_TITLE,
  roleMeta,
  type RespondentRole,
} from "@/lib/uebergabe-check/comparison";
import {
  ITEMS,
  ITEM_VERSION,
  itemText,
  itemsForDimension,
  type Answers,
  type LikertValue,
} from "@/lib/uebergabe-check/items";
import { trackFunnel, type FunnelMode } from "@/lib/uebergabe-check/funnel";
import { PERSPECTIVE_EMAIL_NOTE } from "@/lib/uebergabe-check/report-blocks";
import {
  answeredCount,
  computeScores,
  isComplete,
} from "@/lib/uebergabe-check/scoring";

const TOTAL_STEPS = DIMENSIONS.length;

type Stage = "intro" | "questions" | "result";

/** Ansicht nach dem Ergebnis: das Ergebnis selbst oder eines der Formulare. */
type View = "result" | "report" | "comparison";

/** Der für den Perspektivvergleich verbindlich vorgegebene Erklärtext. */
const COMPARISON_TEXT =
  "Laden Sie ausgewählte Führungskräfte oder Schlüsselpersonen zu einer eigenen Einschätzung ein. Die Ergebnisse werden automatisch gegenübergestellt und zeigen Ihnen, wo die Perspektiven übereinstimmen, wo sie auseinanderliegen und welche Unterschiede vor einer Übergabe gemeinsam geklärt werden sollten.";

/** Index der ersten Dimension mit unbeantworteter Aussage, sonst die letzte. */
function firstOpenStep(answers: Answers): number {
  const index = DIMENSIONS.findIndex((dimension) =>
    itemsForDimension(dimension.id).some((item) => answers[item.id] === undefined)
  );
  return index === -1 ? TOTAL_STEPS - 1 : index;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Gesetzt, wenn der Check über einen Einladungslink läuft. Rolle und
 * Zugehörigkeit bestimmt ausschließlich der Server anhand des Tokens; hier
 * dienen sie nur der Anzeige und der Wahl der Itemformulierung.
 */
export type InviteContext = {
  token: string;
  role: RespondentRole;
  label: string | null;
};

/**
 * Steuert die fünf Rückmeldefragen zum Instrument am Ende der Ergebnisseite.
 *
 * Aktuell aus. Komponente, API-Route und Tabelle uc_feedback bleiben bestehen:
 * für die begleitete Pilotphase genügt es, hier wieder auf true zu setzen.
 */
const BETA_MODE = false;

export default function CheckClient({ invite }: { invite?: InviteContext }) {
  const role: RespondentRole = invite?.role ?? "owner";
  // Eigener Zwischenstand je Einladung: sonst überschreibt die Teilnahme am
  // fremden Rechner den eigenen angefangenen Check und umgekehrt.
  const storageKey = invite
    ? `uc-answers-${ITEM_VERSION}-${invite.token.slice(0, 12)}`
    : `uc-answers-${ITEM_VERSION}`;

  const [stage, setStage] = useState<Stage>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  /** Schutz vor versehentlichem Verwerfen des Zwischenstands. */
  const [confirmReset, setConfirmReset] = useState(false);
  const [view, setView] = useState<View>("result");
  /**
   * Sobald Kontaktdaten vorliegen, fragt der Einstieg in den
   * Perspektivvergleich nicht erneut danach.
   */
  const [contactKnown, setContactKnown] = useState(false);

  /** Unterscheidet Einzelcheck und Teilnahme in allen Trichter-Ereignissen. */
  const modus: FunnelMode = invite ? "teilnahme" : "einzel";

  const titleRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  /** Nur ein bewusster Wechsel (Start, Weiter, Zurück) positioniert neu. */
  const pendingScroll = useRef<"title" | "top" | null>(null);
  /** Scrollposition im Ergebnis, bevor ein Formular geöffnet wurde. */
  const resultScroll = useRef(0);

  const direct = useStartComparison(assessmentId);

  // ── Zwischenstand wiederherstellen ────────────────────────────────────────
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (!stored) return;
      const parsed = JSON.parse(stored) as Answers;
      if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
        setAnswers(parsed);
      }
    } catch {
      // Beschädigter Zwischenstand ist kein Fehlerfall, einfach neu beginnen.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (Object.keys(answers).length === 0) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      // Privater Modus o. Ä.: der Check funktioniert auch ohne Speicherung.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  // ── Positionierung nach einem bewussten Wechsel ───────────────────────────
  useEffect(() => {
    const target = pendingScroll.current;
    if (!target) return;
    pendingScroll.current = null;
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
    if (target === "title" && titleRef.current) {
      titleRef.current.scrollIntoView({ behavior, block: "start" });
      titleRef.current.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [stage, step]);

  // Zurück aus einem Formular: dieselbe Stelle im Ergebnis wie vorher.
  useLayoutEffect(() => {
    if (stage === "result" && view === "result" && resultScroll.current) {
      window.scrollTo({ top: resultScroll.current, behavior: "auto" });
      resultScroll.current = 0;
    }
  }, [stage, view]);

  const stepItems = useMemo(
    () => itemsForDimension(DIMENSIONS[step].id),
    [step]
  );
  const stepAnswered = stepItems.filter((item) => answers[item.id] !== undefined).length;
  const stepComplete = stepAnswered === stepItems.length;
  const progress = answeredCount(answers);

  function setAnswer(itemId: string, value: LikertValue) {
    setAnswers((previous) => ({ ...previous, [itemId]: value }));
  }

  /** Markiert fehlende Aussagen und führt zur ersten davon. */
  const revealMissing = useCallback(() => {
    setShowMissing(true);
    window.requestAnimationFrame(() => {
      const first = listRef.current?.querySelector<HTMLElement>(".ck-item.is-missing");
      if (!first) return;
      first.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "center",
      });
      first.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
    });
  }, []);

  function startQuestions(atStep: number) {
    trackFunnel("uc_start", { modus });
    trackFunnel("uc_step", { dimension: atStep + 1, modus });
    setShowMissing(false);
    setConfirmReset(false);
    setStep(atStep);
    pendingScroll.current = "title";
    setStage("questions");
  }

  function goBack() {
    setShowMissing(false);
    if (step === 0) {
      pendingScroll.current = "top";
      setStage("intro");
    } else {
      pendingScroll.current = "title";
      setStep((current) => current - 1);
    }
  }

  async function goForward() {
    if (!stepComplete) {
      revealMissing();
      return;
    }
    setShowMissing(false);
    if (step < TOTAL_STEPS - 1) {
      // Beim Erreichen der nächsten Dimension zählen, nicht beim Verlassen
      // der alten: So entspricht die höchste gemeldete Nummer genau dem, was
      // der Nutzer zuletzt gesehen hat.
      trackFunnel("uc_step", { dimension: step + 2, modus });
      pendingScroll.current = "title";
      setStep((current) => current + 1);
      return;
    }
    await finish();
  }

  async function finish() {
    if (!isComplete(answers)) {
      // Kann nur nach einem beschädigten Zwischenstand auftreten.
      pendingScroll.current = "title";
      setStep(firstOpenStep(answers));
      setShowMissing(true);
      return;
    }
    if (submitting) return;
    setSubmitting(true);

    // Das Ergebnis wird unabhängig vom Speicherergebnis angezeigt: Ein
    // Ausfall der Datenbank darf den Nutzer nicht um seine Auswertung bringen.
    try {
      const params = new URLSearchParams(window.location.search);
      // Vom Referrer nur die Domain, nie die vollständige Adresse.
      let referrerHost = "";
      try {
        referrerHost = document.referrer ? new URL(document.referrer).hostname : "";
      } catch {
        referrerHost = "";
      }
      const source = params.get("utm_source") ?? params.get("src") ?? referrerHost;

      const response = await fetch("/api/uebergabe-check/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          source: source.slice(0, 120) || undefined,
          inviteToken: invite?.token,
        }),
      });
      const data = await response.json();
      if (data?.id) setAssessmentId(data.id as string);
      trackFunnel("uc_complete", {
        modus,
        gespeichert: Boolean(data?.persisted),
      });
    } catch {
      // Bewusst still: siehe oben.
      trackFunnel("uc_complete", { modus, gespeichert: false });
    }

    setSubmitting(false);
    setView("result");
    pendingScroll.current = "top";
    setStage("result");
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* egal */
    }
  }

  /** Verwirft alle Antworten. Danach geht es mit leerem Fragebogen weiter. */
  function restart(thenStart: boolean) {
    // Zeigt Abbrüche, die die Seite gar nicht verlassen.
    trackFunnel("uc_restart", { modus, beantwortet: answeredCount(answers) });
    setAnswers({});
    setAssessmentId(null);
    setView("result");
    setContactKnown(false);
    setConfirmReset(false);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* egal */
    }
    if (thenStart) {
      startQuestions(0);
    } else {
      setStep(0);
      pendingScroll.current = "top";
      setStage("intro");
    }
  }

  function openView(next: Exclude<View, "result">) {
    resultScroll.current = window.scrollY;
    setView(next);
  }

  /** Mit bekannten Kontaktdaten direkt anlegen, sonst erst das Formular. */
  function startComparison() {
    if (contactKnown) {
      void direct.start();
    } else {
      openView("comparison");
    }
  }

  // ── Zwischenstand: Fortsetzen oder bewusst neu beginnen ───────────────────
  const resume = progress > 0 && (
    <div className="ck-resume">
      <strong>Sie haben schon begonnen.</strong>
      <p>
        {progress} von {ITEMS.length} Aussagen beantwortet.
      </p>
      <div className="ck-actions">
        <button
          type="button"
          className="ck-btn"
          onClick={() => startQuestions(firstOpenStep(answers))}
        >
          Check fortsetzen
        </button>
        <button
          type="button"
          className="ck-btn is-secondary"
          aria-expanded={confirmReset}
          onClick={() => setConfirmReset(true)}
        >
          Neu beginnen
        </button>
      </div>
      {confirmReset && (
        <div className="ck-confirm" role="alertdialog" aria-label="Neu beginnen">
          <p>
            Ihre bisherigen {progress} Antworten werden dabei gelöscht.
          </p>
          <div className="ck-actions">
            <button type="button" className="ck-btn" onClick={() => restart(true)}>
              Ja, neu beginnen
            </button>
            <button
              type="button"
              className="ck-textlink"
              onClick={() => setConfirmReset(false)}
            >
              Abbrechen
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // ── Ergebnis nach einer Teilnahme am Perspektivvergleich ──────────────────
  //
  // Bewusst KEIN Einzelbericht: Einordnungen und Hinweise sind durchgehend an
  // den Inhaber adressiert („ein Nachfolger trifft bei Ihnen auf …“). Einer
  // Führungskraft diese Texte zu zeigen wäre die falsche Perspektive. Die
  // Auswertung entsteht ohnehin erst aus dem Vergleich.
  if (stage === "result" && invite) {
    return (
      <>
        <section className="ck-band">
          <div className="ck-narrow">
            <span className="ck-eyebrow">Vielen Dank</span>
            <h1>Ihre Einschätzung ist eingegangen.</h1>
          </div>
        </section>
        <section className="ck-block">
          <div className="ck-narrow ck-copy">
            <p>
              Ihre Antworten fließen in den Perspektivvergleich ein. Die
              gemeinsame Auswertung erhält die Person, die den Vergleich
              angelegt hat.
            </p>
            <p>
              Dargestellt werden dort die zusammengefassten Werte je Rolle,
              nicht einzelne Antworten. Sie können dieses Fenster jetzt
              schließen.
            </p>
          </div>
        </section>
      </>
    );
  }

  // ── Ergebnis ──────────────────────────────────────────────────────────────
  if (stage === "result") {
    const scores = computeScores(answers);
    return (
      <>
        {view !== "result" && (
          <LeadForm
            assessmentId={assessmentId}
            open
            purpose={view}
            onSuccess={() => setContactKnown(true)}
            onBack={() => setView("result")}
          />
        )}

        {/* Bleibt beim Formular im Dokument, damit aufgeklappte Abschnitte
            und die Scrollposition beim Zurückkehren erhalten sind. */}
        <div hidden={view !== "result"}>
          {/* Auch wer die Live-Ansicht über Strg+P druckt, soll ein gebrandetes
              Dokument bekommen. */}
          <PrintCover scores={scores} />
          <PrintHeader />

          <section className="ck-band uc-no-print">
            <div className="ck-wide">
              <span className="ck-eyebrow">Ihr Ergebnis · Übergabe-Check</span>
              <h1>Ihr Übergabeprofil.</h1>
              <p className="ck-lead">
                Sechs Dimensionen, jeweils auf einer Skala von 0 bis 100. Zu
                jeder Dimension finden Sie eine Einordnung, einen Prüfimpuls und,
                wo vorhanden, konkrete Hinweise aus Ihren einzelnen Antworten.
              </p>
              <div className="ck-actions">
                <button type="button" className="ck-btn" onClick={() => openView("report")}>
                  Ergebnis- und Arbeitsbericht anfordern
                </button>
                <button
                  type="button"
                  className="ck-btn is-secondary"
                  disabled={direct.pending}
                  onClick={startComparison}
                >
                  Perspektivvergleich starten
                </button>
              </div>
            </div>
          </section>

          <Report scores={scores} answers={answers} />

          {/* Beide Wege optional und klar getrennt. Das Gespräch folgt danach
              als nachgeordnete Möglichkeit. */}
          <section className="ck-block uc-no-print" id="weiterarbeiten">
            <div className="ck-wide">
              <h2 className="ck-h2">Wie möchten Sie weiterarbeiten?</h2>
              <div className="ck-options">
                <div>
                  <h3>Ergebnis- und Arbeitsbericht</h3>
                  <p>
                    Erhalten Sie Ihr Profil per E-Mail mit zusätzlichen Fragen
                    für die interne Diskussion und einer Seite zum Ausfüllen.
                  </p>
                  <button type="button" className="ck-btn" onClick={() => openView("report")}>
                    Bericht anfordern
                  </button>
                </div>
                <div>
                  <h3>Perspektivvergleich</h3>
                  <p>{COMPARISON_TEXT}</p>
                  <button
                    type="button"
                    className="ck-btn is-secondary"
                    disabled={direct.pending}
                    aria-busy={direct.pending}
                    onClick={startComparison}
                  >
                    {direct.pending ? "Wird angelegt …" : "Perspektivvergleich starten"}
                  </button>
                  {!contactKnown && <p className="ck-notice">{PERSPECTIVE_EMAIL_NOTE}</p>}
                  {direct.error && (
                    <p role="alert" className="ck-alert">
                      {direct.error}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          <ResultCtas />
          {BETA_MODE && <BetaFeedback assessmentId={assessmentId} />}

          {/* Der einzige methodische Vorbehalt, klein und am Ende. */}
          <section className="ck-block uc-no-print">
            <div className="ck-wide">
              <p className="ck-muted">{METHOD_NOTE}</p>
              <div className="ck-actions">
                <button type="button" onClick={() => restart(false)} className="ck-textlink">
                  Check erneut durchführen
                </button>
              </div>
            </div>
          </section>

          <PrintClosing />
        </div>
      </>
    );
  }

  // ── Einstieg für eingeladene Teilnehmer ───────────────────────────────────
  //
  // Eigener Einstieg statt der Verkaufsseite: Die eingeladene Person hat sich
  // den Check nicht ausgesucht. Der Text macht ausdrücklich klar, dass es nicht
  // darum geht, die Sicht des Inhabers zu bestätigen. Ohne diesen Hinweis
  // liefert der Vergleich angepasste Antworten statt einer eigenen Perspektive.
  if (stage === "intro" && invite) {
    return (
      <>
        <section className="ck-band">
          <div className="ck-narrow">
            <span className="ck-eyebrow">
              Perspektivvergleich{invite.label ? ` · ${invite.label}` : ""}
            </span>
            <h1>Wie sehen Sie das Unternehmen?</h1>
            <p className="ck-lead">{PARTICIPANT_INTRO}</p>
          </div>
        </section>

        <section className="ck-block">
          <div className="ck-narrow">
            <p>{PARTICIPANT_INTRO_DETAIL}</p>

            <h2 className="ck-h2 ck-gap">Ihre Perspektive</h2>
            <p className="ck-role">{roleMeta(role).singular}</p>
            <p>{roleMeta(role).description}</p>

            <ul className="ck-list">
              {[
                "24 alltagsnahe Aussagen auf einer fünfstufigen Skala, etwa fünf Minuten.",
                "Die Auswertung fasst die Einschätzungen je Rolle zusammen, einzelne Antworten werden nicht namentlich ausgewiesen.",
                "Sie sehen die Vergleichsauswertung nicht selbst; sie geht an den Initiator.",
              ].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>

            {/* Vor der Teilnahme, nicht danach, und bewusst deutlicher gesetzt
                als ein Fußnotenhinweis: Wer 24 Aussagen beantwortet, soll vorher
                wissen, wer die Auswertung bekommt und dass eine Zuordnung zur
                eigenen Person möglich sein kann. */}
            <div className="ck-hint">
              <strong>{PARTICIPANT_TRANSPARENCY_TITLE}</strong>
              <p>{PARTICIPANT_TRANSPARENCY}</p>
            </div>
            <p className="ck-notice">
              <Link href="/de/datenschutz" target="_blank" rel="noopener" className="ck-textlink">
                Datenschutzhinweise
              </Link>
            </p>

            {progress > 0 ? (
              resume
            ) : (
              <div className="ck-actions">
                <button type="button" onClick={() => startQuestions(0)} className="ck-btn">
                  Einschätzung abgeben
                </button>
              </div>
            )}
          </div>
        </section>
      </>
    );
  }

  // ── Einstieg ──────────────────────────────────────────────────────────────
  if (stage === "intro") {
    return (
      <>
        <section className="ck-hero">
          <div className="ck-wrap">
            <div>
              <span className="ck-eyebrow">Übergabe-Check</span>
              <h1>
                Wie übergabefähig ist Ihr Unternehmen <em>wirklich?</em>
              </h1>
            </div>
            <div className="ck-intro">
              <p className="ck-lead">
                Ein übergabefähiges Unternehmen muss nicht frei von
                Abhängigkeiten sein. Entscheidend ist, dass sie bekannt, bewusst
                und beherrschbar sind.
              </p>
              <p>
                Dieser Schnellcheck zeigt Ihnen, wie gut Ihre Organisation heute
                auf einen Eigentümer- oder Führungswechsel vorbereitet ist und wo
                Abhängigkeiten von einzelnen Personen, Wissen oder gewachsenen
                Strukturen die Übergabe erschweren könnten.
              </p>
            </div>
          </div>
        </section>

        <section className="ck-facts" aria-label="Umfang und Dauer">
          <div className="ck-wrap">
            {[
              { value: "24", label: "Aussagen", hint: "je vier pro Dimension" },
              { value: "6", label: "Dimensionen", hint: "der Übergabefähigkeit" },
              { value: "5", label: "Minuten", hint: "ohne Vorbereitung" },
            ].map((fact) => (
              <div key={fact.label} className="ck-fact">
                <strong>{fact.value}</strong>
                <div>
                  <b>{fact.label}</b>
                  <span>{fact.hint}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ck-details">
          <div className="ck-wrap">
            <div>
              <h2>Was Sie erwartet.</h2>
              <div className="ck-copy">
                <p>
                  Sie bewerten 24 alltagsnahe Aussagen auf einer fünfstufigen
                  Skala. Direkt im Anschluss sehen Sie Ihr Profil über sechs
                  Dimensionen der Übergabefähigkeit.
                </p>
                <p>
                  Zu jeder Dimension erhalten Sie eine Einordnung und einen
                  konkreten nächsten Schritt. Auf einen Gesamtscore wird bewusst
                  verzichtet, weil er relevante Abhängigkeiten verdecken könnte.
                </p>
              </div>
            </div>

            <div className="ck-start">
              <h3>Kostenlos und ohne Registrierung.</h3>
              {/* Betont die Freiheit von der Datenangabe, nicht deren spätere
                  Erhebung. */}
              <p>
                Ihr vollständiges Ergebnis sehen Sie direkt im Anschluss. Name
                und E-Mail-Adresse werden nur benötigt, wenn Sie zusätzlich
                Ihren persönlichen Ergebnis- und Arbeitsbericht erhalten oder
                Führungskräfte und Schlüsselpersonen zu einem Perspektivvergleich
                einladen möchten. Beides ist kostenlos.
              </p>
              {progress > 0 ? (
                resume
              ) : (
                <button type="button" onClick={() => startQuestions(0)} className="ck-btn">
                  Übergabefähigkeit prüfen <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </>
    );
  }

  // ── Fragebogen ────────────────────────────────────────────────────────────
  const dimension = DIMENSIONS[step];
  const isLast = step === TOTAL_STEPS - 1;
  const missingCount = stepItems.length - stepAnswered;

  return (
    <section className="ck-question">
      <div className="ck-narrow">
        <div className="ck-progress">
          <strong>
            Schritt {step + 1} von {TOTAL_STEPS}
          </strong>
          <span aria-live="polite">
            {progress} / {ITEMS.length} beantwortet
          </span>
        </div>
        {/* Sechs Segmente statt eines Balkens: der Fortschritt bildet damit
            die Struktur des Fragebogens ab, nicht nur eine Prozentzahl. */}
        <div
          className="ck-steps"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={ITEMS.length}
          aria-valuenow={progress}
          aria-label="Fortschritt"
        >
          {DIMENSIONS.map((entry, index) => {
            const items = itemsForDimension(entry.id);
            const done = items.filter((item) => answers[item.id] !== undefined).length;
            return (
              <span key={entry.id} className={index === step ? "is-active" : undefined}>
                <i style={{ width: `${(done / items.length) * 100}%` }} />
              </span>
            );
          })}
        </div>

        <span className="ck-eyebrow">Dimension {dimension.id}</span>
        <h1 ref={titleRef} tabIndex={-1} className="ck-dimtitle">
          {dimension.title}
        </h1>
        <p className="ck-lead">{dimension.focus}</p>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void goForward();
          }}
        >
          <div className="ck-qlist" ref={listRef}>
            {stepItems.map((item, index) => {
              const missing = showMissing && answers[item.id] === undefined;
              return (
                <fieldset
                  key={item.id}
                  className={missing ? "ck-item is-missing" : "ck-item"}
                  aria-invalid={missing || undefined}
                >
                  <legend>
                    <span>{index + 1}.</span>
                    {itemText(item, role)}
                  </legend>
                  <LikertScale
                    name={`item-${item.id}`}
                    value={answers[item.id]}
                    onChange={(value) => setAnswer(item.id, value)}
                  />
                </fieldset>
              );
            })}
          </div>

          {showMissing && !stepComplete && (
            <p role="alert" className="ck-alert">
              Bitte beantworten Sie alle vier Aussagen dieser Dimension. Eine
              Teilauswertung wäre nicht aussagekräftig.{" "}
              {missingCount === 1
                ? "Eine Aussage ist noch offen."
                : `${missingCount} Aussagen sind noch offen.`}
            </p>
          )}

          <div className="ck-qbottom">
            <button type="button" onClick={goBack} className="ck-btn is-secondary">
              Zurück
            </button>
            <span className="ck-muted" aria-live="polite">
              {stepAnswered} von {stepItems.length} in dieser Dimension
            </span>
            <button type="submit" disabled={submitting} aria-busy={submitting} className="ck-btn">
              {!isLast
                ? "Weiter"
                : submitting
                  ? "Wird ausgewertet …"
                  : "Auswertung anzeigen"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
