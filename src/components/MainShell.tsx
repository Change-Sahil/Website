// src/components/MainShell.tsx
//
// Inhaltsrahmen aller Seiten. Die Startseite ist randlos gestaltet und bringt
// Kopf- und Fußbereich selbst mit; dort entfallen Innenabstände und Breite.
"use client";

import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";

export default function MainShell({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const pathname = usePathname();
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;

  if (isHome) return <>{children}</>;

  return (
    <main id="main-content" className="page-wrap pt-24 pb-10 sm:pt-24 sm:pb-12">
      <div className="page-stack">{children}</div>
    </main>
  );
}
