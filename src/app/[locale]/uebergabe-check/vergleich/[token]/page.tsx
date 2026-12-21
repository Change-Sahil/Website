// src/app/[locale]/uebergabe-check/vergleich/[token]/page.tsx
//
// Verwaltungs- und Auswertungsseite des Perspektivvergleichs.
//
// Erreichbar nur über das Verwaltungstoken im Link. Der Token steht in keiner
// Datenbank im Klartext beim Nutzer, sondern nur in dessen Adresszeile: die
// Seite ist deshalb noindex und der Initiator wird aufgefordert, sie zu
// speichern.

import type { Metadata } from "next";
import { headers } from "next/headers";

import VergleichView from "@/components/uebergabe-check/VergleichView";
import {
  getComparisonByManageToken,
  listInvites,
  listParticipations,
} from "@/lib/uebergabe-check/comparison-db";
import "../../uebergabe-check.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Perspektivvergleich",
  robots: { index: false, follow: false, nocache: true },
};

async function currentOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const list = await headers();
  const host = list.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
}

export default async function VergleichPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const comparison = await getComparisonByManageToken(token);

  if (!comparison) {
    return (
      <div className="pg-uc">
        <section className="ck-band">
          <div className="ck-narrow">
            <span className="ck-eyebrow">Perspektivvergleich</span>
            <h1>Dieser Verwaltungslink ist nicht gültig.</h1>
          </div>
        </section>
        <section className="ck-block">
          <div className="ck-narrow">
            <p>
              Bitte prüfen Sie, ob der Link vollständig kopiert wurde. Wenn Sie
              ihn verloren haben, legen Sie den Vergleich bitte neu an. Aus
              Sicherheitsgründen lässt er sich nicht wiederherstellen.
            </p>
          </div>
        </section>
      </div>
    );
  }

  const [invites, participations, origin] = await Promise.all([
    listInvites(comparison.id),
    listParticipations(comparison.id),
    currentOrigin(),
  ]);

  return (
    <VergleichView
      token={token}
      comparison={comparison}
      invites={invites}
      participations={participations.map((entry) => ({
        id: entry.id,
        role: entry.respondent_role,
        answers: entry.answers,
      }))}
      origin={origin}
    />
  );
}
