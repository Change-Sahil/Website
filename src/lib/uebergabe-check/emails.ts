// src/lib/uebergabe-check/emails.ts
//
// Interne Benachrichtigung an Seref, sobald jemand seinen Ergebnisbericht
// anfordert. Die Mail an den Nutzer liegt in report-email.ts.
//
// Datensparsam: Die interne Mail enthält nur die Kontaktangaben und den
// Zeitpunkt der Anforderung. Werte, Hinweise, Einzelantworten und der
// Ergebnislink bleiben in der Datenbank und werden nicht per E-Mail verteilt.

// ── Interne Benachrichtigung ─────────────────────────────────────────────────

export function buildInternalNotification(options: {
  name: string;
  email: string;
  company: string;
  requestedAt: Date;
}): { subject: string; text: string } {
  const { name, email, company, requestedAt } = options;

  const zeitpunkt = new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Berlin",
  }).format(requestedAt);

  const text = [
    `Neue Anforderung des Ergebnis- und Arbeitsberichts (Übergabe-Check)`,
    ``,
    `Name:        ${name}`,
    `E-Mail:      ${email}`,
    `Unternehmen: ${company || "(keine Angabe)"}`,
    `Zeitpunkt:   ${zeitpunkt} Uhr`,
  ].join("\n");

  return {
    subject: `Übergabe-Check: Berichtsanforderung von ${name}${company ? ` (${company})` : ""}`,
    text,
  };
}
