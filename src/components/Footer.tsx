// src/components/Footer.tsx
// Fußbereich aller Unterseiten (Gestaltung C2, siehe SiteChrome.tsx).
// Die Startseite bringt ihren Fußbereich selbst mit (home-client.tsx).
"use client";

import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { SiteFooter } from "./SiteChrome";

export default function Footer() {
  const locale = useLocale();
  const pathname = usePathname();
  if (pathname === `/${locale}` || pathname === `/${locale}/`) return null;
  return <SiteFooter />;
}
