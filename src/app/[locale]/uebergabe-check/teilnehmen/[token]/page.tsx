// src/app/[locale]/uebergabe-check/teilnehmen/[token]/page.tsx
//
// Einstieg für eine eingeladene Person. Der Token im Link bestimmt Rolle und
// Vergleich; beides wird serverseitig aufgelöst und nie vom Client übernommen.

import type { Metadata } from "next";

import CheckClient from "../../check-client";
import "../../uebergabe-check.css";
import { getInviteByToken } from "@/lib/uebergabe-check/comparison-db";
import type { RespondentRole } from "@/lib/uebergabe-check/comparison";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Perspektivvergleich | Ihre Einschätzung",
  robots: { index: false, follow: false, nocache: true },
};

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="pg-uc">
      <section className="ck-band">
        <div className="ck-narrow">
          <span className="ck-eyebrow">Perspektivvergleich</span>
          <h1>{title}</h1>
        </div>
      </section>
      <section className="ck-block">
        <div className="ck-narrow">
          <p>{text}</p>
        </div>
      </section>
    </div>
  );
}

export default async function TeilnehmenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const context = await getInviteByToken(token);

  if (!context) {
    return (
      <Notice
        title="Dieser Einladungslink ist nicht gültig."
        text="Möglicherweise wurde die Einladung zurückgezogen oder der Link ist unvollständig kopiert worden. Bitte wenden Sie sich an die Person, die Ihnen den Link geschickt hat."
      />
    );
  }

  if (context.invite.used_at) {
    return (
      <Notice
        title="Diese Einladung wurde bereits verwendet."
        text="Über diesen Link wurde schon eine Einschätzung abgegeben. Jeder Link gilt für genau eine Teilnahme, damit die Auswertung nicht doppelt zählt."
      />
    );
  }

  return (
    <div className="pg-uc">
      <CheckClient
        invite={{
          token,
          role: context.invite.respondent_role as RespondentRole,
          label: context.label,
        }}
      />
    </div>
  );
}
