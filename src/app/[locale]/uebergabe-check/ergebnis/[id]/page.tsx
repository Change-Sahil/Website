// src/app/[locale]/uebergabe-check/ergebnis/[id]/page.tsx
//
// Permanente Ergebnisseite. Der Link wird in der Ergebnis-Mail verschickt und
// ist über die zufällige UUID erreichbar – nicht öffentlich auffindbar und
// grundsätzlich nicht indexierbar.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import PersonalReportExtras, {
  ReportContentsNote,
} from "@/components/uebergabe-check/PersonalReportExtras";
import {
  PrintClosing,
  PrintCover,
  PrintHeader,
} from "@/components/uebergabe-check/PrintFrame";
import Report from "@/components/uebergabe-check/Report";
import ResultCtas from "@/components/uebergabe-check/ResultCtas";
import { METHOD_NOTE } from "@/lib/uebergabe-check/content";
import { getAssessment, hasLead } from "@/lib/uebergabe-check/db";
import { computeScores } from "@/lib/uebergabe-check/scoring";
import "../../uebergabe-check.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ihr Ergebnis | Schnellcheck Übergabefähigkeit",
  robots: { index: false, follow: false, nocache: true },
};

const DATE_FORMAT = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (locale !== "de") redirect(`/de/uebergabe-check/ergebnis/${id}`);

  const assessment = await getAssessment(id);
  if (!assessment) notFound();

  // In aller Regel true, denn diese Seite erreicht man über den Link aus der
  // Ergebnismail. Trotzdem abgefragt statt angenommen: Der Link lässt sich
  // weitergeben, und dann stimmte die Annahme nicht mehr.
  const contactKnown = await hasLead(id);
  const scores = computeScores(assessment.answers);
  const created = DATE_FORMAT.format(new Date(assessment.created_at));

  return (
    <div className="pg-uc">
      <PrintCover scores={scores} date={created} />
      <PrintHeader date={created} />

      <section className="ck-band uc-no-print">
        <div className="ck-wide">
          <span className="ck-eyebrow">Ergebnis vom {created}</span>
          <h1>Ihr persönlicher Ergebnis- und Arbeitsbericht.</h1>
          <p className="ck-lead">
            Ihr Übergabeprofil über sechs Dimensionen, als Arbeitsgrundlage für
            die weitere Nachfolgevorbereitung.
          </p>
          <ReportContentsNote scores={scores} answers={assessment.answers} />
        </div>
      </section>

      <Report scores={scores} answers={assessment.answers} />
      <PersonalReportExtras
        scores={scores}
        answers={assessment.answers}
        assessmentId={assessment.id}
        contactKnown={contactKnown}
      />
      <ResultCtas variant="report" />

      {/* Der einzige methodische Vorbehalt am Bildschirm. Im Ausdruck steht er
          am Fuß der Schlussseite, siehe PrintClosing. */}
      <section className="ck-block uc-no-print">
        <div className="ck-wide">
          <p className="ck-muted">{METHOD_NOTE}</p>
          <p className="ck-muted ck-gap-s">
            Dieser Link ist persönlich und nicht öffentlich auffindbar. Sie
            können den{" "}
            <Link href="/de/uebergabe-check" className="ck-textlink">
              Check erneut durchführen
            </Link>{" "}
            oder die Löschung Ihrer Daten jederzeit formlos verlangen.
          </p>
        </div>
      </section>

      <PrintClosing />
    </div>
  );
}
