"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useLocale();
  const t =
    locale === "en"
      ? {
          eyebrow: "Error",
          title: "Something went wrong",
          text: "Please try again or return to the homepage.",
          retry: "Try again",
          home: "Back to homepage",
        }
      : {
          eyebrow: "Fehler",
          title: "Etwas ist schiefgelaufen",
          text: "Bitte versuchen Sie es erneut oder gehen Sie zurück zur Startseite.",
          retry: "Erneut versuchen",
          home: "Zur Startseite",
        };

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="section-eyebrow">
        <span className="dot" />
        <span>{t.eyebrow}</span>
      </div>
      <h1 className="title">{t.title}</h1>
      <p className="muted max-w-md">
        {t.text}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <button onClick={reset} className="btn-primary">
          {t.retry}
        </button>
        <Link href={`/${locale}`} className="btn-secondary">
          {t.home}
        </Link>
      </div>
    </div>
  );
}
