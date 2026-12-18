import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { defaultLocale, isLocale } from "./config";

export default getRequestConfig(async ({ locale }) => {
  const resolved = (locale ?? defaultLocale) as string;
  if (!isLocale(resolved)) notFound();

  const own = (await import(`../messages/${resolved}.json`)).default;
  // Bereiche, die in einer Sprache noch fehlen (z. B. die neue Startseite vor
  // der Übersetzung), fallen auf Deutsch zurück, statt die Seite zu brechen.
  const messages =
    resolved === defaultLocale
      ? own
      : { ...(await import("../messages/de.json")).default, ...own };

  return {
    locale: resolved,
    messages
  };
});
