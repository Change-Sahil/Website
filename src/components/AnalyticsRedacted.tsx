"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react";

// Ergebnis-IDs und Zugangstokens des Übergabe-Checks gelangen nicht in die
// Reichweitenmessung. Gemeldet wird nur, welche Art von Seite aufgerufen wurde.
const PRIVATE_PATH = /\/uebergabe-check\/(ergebnis|vergleich|teilnehmen)\/[^/?#]+/;

function redact(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const url = new URL(event.url);
    if (PRIVATE_PATH.test(url.pathname)) {
      url.pathname = url.pathname.replace(PRIVATE_PATH, "/uebergabe-check/$1/[link]");
      url.search = "";
      url.hash = "";
      return { ...event, url: url.toString() };
    }
  } catch {
    // Unlesbare Adresse: lieber nicht senden
    return null;
  }
  return event;
}

export default function AnalyticsRedacted() {
  return <Analytics beforeSend={redact} />;
}
