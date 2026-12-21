// src/components/MainShell.tsx
//
// Inhaltsrahmen aller Seiten. Die Startseite ist randlos gestaltet und bringt
// Kopf- und Fußbereich selbst mit. Die in C2 überarbeiteten Unterseiten sind ebenfalls
// randlos (Bausteine in seiten.css); die übrigen Seiten behalten vorerst den alten Rahmen.
"use client";

import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";

const C2_SEITEN = ["/services", "/interim-management", "/about", "/speaking", "/impulse", "/contact", "/impressum", "/datenschutz", "/uebergabe-check"];

export default function MainShell({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const pathname = usePathname() ?? "";
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;
  if (isHome) return <>{children}</>;

  const rest = pathname.replace(new RegExp(`^/${locale}`), "");
  if (C2_SEITEN.some((p) => rest === p || rest.startsWith(p + "/"))) {
    return (
      <main id="main-content" className="cw-page">
        {children}
      </main>
    );
  }

  return (
    <main id="main-content" className="page-wrap pt-10 pb-10 sm:pt-12 sm:pb-12">
      <div className="page-stack">{children}</div>
    </main>
  );
}
