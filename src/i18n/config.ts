// src/i18n/config.ts
// Spanisch und Türkisch sind vorerst abgeschaltet (Texte liegen weiter in
// src/messages/es.json und tr.json); /es und /tr leiten auf /en um.
export const locales = ["de", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "de";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
