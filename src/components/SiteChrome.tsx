// src/components/SiteChrome.tsx
//
// Kopf- und Fußzeile der Unterseiten in der freigegebenen Gestaltung C2 (DESIGN.md).
// Markup und Klassen entsprechen der Startseite (home-client.tsx), damit dieselben Regeln
// aus home.css, home-ergaenzungen.css und home-design.css greifen. Die Startseite bringt
// ihren Rahmen selbst mit und nutzt diese Komponenten nicht.
"use client";

import "@/app/[locale]/home.css";
import "@/app/[locale]/home-ergaenzungen.css";
import "@/app/[locale]/home-design.css";
import "@/app/[locale]/seiten.css";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { localizePath } from "@/lib/article-i18n";

const CHROME = "cw-home cw-v cw-v-c cw-v-c2 cw-chrome";

function useNav() {
  const locale = useLocale();
  const nav = useTranslations("nav");
  const href = (path: string) => `/${locale}${path}`;
  const items = [
    { path: "/services", label: nav("services") },
    { path: "/interim-management", label: nav("interim") },
    { path: "/about", label: nav("about") },
    { path: "/impulse", label: nav("impulse") },
    { path: "/speaking", label: nav("speaking") },
  ];
  return { locale, nav, href, items };
}

export function SiteHeader() {
  const t = useTranslations("start");
  const { locale, nav, href, items } = useNav();
  const pathname = usePathname() ?? "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Pfad ohne Sprachpräfix: der Sprachwechsel bleibt auf derselben Seite
  const rest = pathname.replace(/^\/(de|en)(?=\/|$)/, "");
  const active = (path: string) => rest === path || rest.startsWith(path + "/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Höhe der festen Kopfzeile an den Platzhalter weitergeben
  useEffect(() => {
    const root = rootRef.current;
    const head = root?.querySelector("header");
    if (!root || !head) return;
    const obs = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--cw-head", `${head.getBoundingClientRect().height}px`);
      root.style.setProperty("--cw-head", `${head.getBoundingClientRect().height}px`);
    });
    obs.observe(head);
    return () => obs.disconnect();
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const langSwitch = (
    <span className="lang">
      {(["de", "en"] as const).map((code, i) => (
        <span key={code}>
          {i > 0 && "· "}
          <Link
            href={`/${code}${localizePath(rest, code)}`}
            hrefLang={code}
            lang={code}
            aria-current={locale === code ? "true" : undefined}
            aria-label={code === "de" ? "Deutsch" : "English"}
          >
            {code.toUpperCase()}
          </Link>
        </span>
      ))}
    </span>
  );

  return (
    <div className={CHROME} ref={rootRef}>
      <a href="#main-content" className="skip-link">
        {t("skip")}
      </a>
      <header data-scrolled={scrolled ? "true" : "false"}>
        <Link href={href("")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={t("logoAlt")} src="/Change-Werkstatt_Vector.svg" width={794} height={178} />
        </Link>
        <nav aria-label={t("navLabel")}>
          {items.map((item) => (
            <Link key={item.path} href={href(item.path)} aria-current={active(item.path) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          {langSwitch}
          <Link className="cta" href={href("/contact")} aria-current={active("/contact") ? "page" : undefined}>
            {t("contact.cta")}
          </Link>
        </nav>
        <button
          type="button"
          className="menubtn"
          aria-expanded={menuOpen}
          aria-controls="cw-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? t("menuClose") : t("menu")}
        </button>
        <div id="cw-menu" className="menupanel" hidden={!menuOpen}>
          <Link href={href("")} onClick={() => setMenuOpen(false)}>
            {nav("home")}
          </Link>
          {items.map((item) => (
            <Link key={item.path} href={href(item.path)} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href={href("/contact")} onClick={() => setMenuOpen(false)}>
            {t("contact.cta")}
          </Link>
          {langSwitch}
        </div>
      </header>
      <div className="headspace" aria-hidden="true" />
    </div>
  );
}

export function SiteFooter() {
  const t = useTranslations("start");
  const footer = useTranslations("footer");
  const { locale, nav, href } = useNav();
  const footLines = t.raw("footer.lines") as string[];
  const year = new Date().getFullYear();

  return (
    <div className={CHROME}>
      <footer className="endfoot">
        <div>
          <strong>{t("footer.name")}</strong>
          <p>
            {footLines[0]}
            <br />
            {footLines[1]}
          </p>
        </div>
        <div>
          <Link href={href("")}>{nav("home")}</Link> ·{" "}
          <Link href={href("/services")}>{nav("services")}</Link> ·{" "}
          <Link href={href("/interim-management")}>{nav("interim")}</Link> ·{" "}
          <Link href={href("/about")}>{nav("about")}</Link>
          <p>
            <Link href={href("/speaking")}>{nav("speaking")}</Link> ·{" "}
            {/* Der Übergabe-Check ist ein rein deutschsprachiges Angebot. */}
            {locale === "de" && (
              <>
                <Link href="/de/uebergabe-check">{t("footer.check")}</Link> ·{" "}
              </>
            )}
            <Link href={href("/impressum")}>{footer("imprint")}</Link> ·{" "}
            <Link href={href("/datenschutz")}>{footer("privacy")}</Link>
          </p>
        </div>
        <div className="footseals">
          <a className="plate" href="https://www.bvmw.de" target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/bvmw-mitgliedsunternehmen.jpg" alt="Mitgliedsunternehmen Der Mittelstand. BVMW e.V." width={657} height={373} />
          </a>
          <a
            className="seal"
            href="https://beratungsnetzwerkmittelstand.de/berater/seref-sahil/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/Siegel Beratungsnetzwerk Mittelstand Weiss@2x.png"
              alt="Zertifizierter Berater für mittelständische Unternehmen, BVMW"
              width={641}
              height={641}
            />
          </a>
        </div>
        <div className="preview-note">
          © {year} Change-Werkstatt Sahil <a href="#">{t("footer.top")}</a>
        </div>
      </footer>
    </div>
  );
}
