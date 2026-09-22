// src/lib/uebergabe-check/funnel.ts
//
// Anonyme Trichtermessung für den Übergabe-Check über das bereits
// eingebundene Vercel Analytics.
//
// Warum überhaupt: Ein Datensatz entsteht erst beim Absenden der 24. Antwort.
// Wer bei Aussage sieben abbricht, ist für uns von jemandem, der nie da war,
// nicht zu unterscheiden. Ohne diese Ereignisse lässt sich nicht sagen, ob der
// Einstieg nicht überzeugt, der Fragebogen zu lang ist oder die mobile
// Darstellung stört. Das sind drei völlig verschiedene Konsequenzen.
//
// ═══════════════════════════════════════════════════════════════════════════
//  KEINE PERSONENBEZOGENEN DATEN
//
//  Hier werden ausschließlich Zählwerte übergeben: eine Dimensionsnummer, ein
//  Modus, ein Ja/Nein. Keine Antworten, keine Punktwerte, keine IDs, keine
//  Kontaktdaten. Wer diese Datei erweitert, muss das beibehalten: Sobald ein
//  Wert eine Person oder einen einzelnen Durchlauf identifizierbar macht,
//  stimmt die Datenschutzerklärung nicht mehr.
// ═══════════════════════════════════════════════════════════════════════════

import { track } from "@vercel/analytics/react";

/** Einzelcheck oder Teilnahme an einem Perspektivvergleich. */
export type FunnelMode = "einzel" | "teilnahme";

export type FunnelEvent =
  /** Startknopf gedrückt, der Fragebogen beginnt. */
  | "uc_start"
  /** Eine Dimension erreicht. Eigenschaft: dimension 1 bis 6. */
  | "uc_step"
  /** Alle 24 Aussagen beantwortet, Ergebnis wird angezeigt. */
  | "uc_complete"
  /** Ergebnis- und Arbeitsbericht angefordert. */
  | "uc_report_requested"
  /** Perspektivvergleich angelegt. */
  | "uc_comparison_started"
  /** Von vorn begonnen. Zeigt Abbrüche, die nicht die Seite verlassen. */
  | "uc_restart";

/**
 * Sendet ein Ereignis. Schlägt das fehl, passiert nichts weiter.
 *
 * Die Messung ist nie wichtiger als der Check selbst: Ein blockierter
 * Werbeblocker, eine fehlende Analytics-Einbindung oder ein Tarif ohne
 * benutzerdefinierte Ereignisse dürfen den Nutzer nicht betreffen.
 */
export function trackFunnel(
  event: FunnelEvent,
  properties?: Record<string, string | number | boolean>
): void {
  try {
    track(event, properties);
  } catch {
    /* bewusst still */
  }
}
