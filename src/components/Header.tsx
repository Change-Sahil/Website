// src/components/Header.tsx
// Kopfzeile aller Unterseiten (Gestaltung C2, siehe SiteChrome.tsx).
// Die Startseite bringt ihre Kopfzeile selbst mit (home-client.tsx).
"use client";

import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { SiteHeader } from "./SiteChrome";

export default function Header() {
  const locale = useLocale();
  const pathname = usePathname();
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;
  if (isHome) return null;
  return <SiteHeader />;
}
