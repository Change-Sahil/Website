// src/app/[locale]/home-client.tsx
//
// Startseite nach der abgestimmten Vorlage change-werkstatt-startseite-final.html.
// Gestaltung, Texte und Animationen sind 1:1 übernommen. Kopf- und Fußbereich
// gehören hier zur Seite selbst; die globalen Komponenten Header/Footer blenden
// sich auf der Startseite aus (siehe Header.tsx, Footer.tsx, MainShell.tsx).
"use client";

import "./home.css";
import "./home-ergaenzungen.css";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import { DIMENSIONS } from "@/lib/uebergabe-check/content";
import { ITEMS, LIKERT_SCALE } from "@/lib/uebergabe-check/items";
import { initHome } from "./home-scenes";
import { initPracticeField } from "./practice-field";

/** Beispielfrage aus dem echten Schnellcheck, Wortlaut unverändert aus items.ts. */
const SAMPLE_ITEM = ITEMS.find((item) => item.id === "1.3")!;

type Point = { title: string; text: string };

/**
 * variant: Gestaltungsvariante. Die Startseite nutzt "c" mit className "cw-v-c2"
 * (freigegebene Gestaltung, siehe DESIGN.md und home-design.css). Ohne Angabe
 * erscheint der frühere Stand vor der Farbüberarbeitung.
 */
export default function HomeClient({ variant, className }: { variant?: "a" | "b" | "c"; className?: string } = {}) {
  const locale = useLocale();
  const t = useTranslations("start");
  const nav = useTranslations("nav");
  const footer = useTranslations("footer");
  const rootRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const heroTitle = t.raw("hero.title") as string[];
  const interimTitle = t.raw("offers.interim.title") as string[];
  const sitTitle = t.raw("situations.title") as string[];
  const tabs = t.raw("situations.tabs") as string[];
  // In den Vorschauen enden die Szenariotexte mit Komma und führen in den anklickbaren Abschlusssatz
  const sitTexts = (t.raw("situations.texts") as string[]).map((text) =>
    variant ? text.replace(/\.$/, ",") : text,
  );
  const practiceTitle = t.raw("practice.title") as string[];
  const points = t.raw("practice.points") as Point[];
  const contactTitle = t.raw("contact.title") as string[];
  const contactTexts = t.raw("contact.texts") as string[];
  const footLines = t.raw("footer.lines") as string[];

  const href = (path: string) => `/${locale}${path}`;

  const navItems = [
    { path: "/services", label: nav("services") },
    { path: "/interim-management", label: nav("interim") },
    { path: "/about", label: nav("about") },
    { path: "/impulse", label: nav("impulse") },
    { path: "/speaking", label: nav("speaking") },
  ];

  const langSwitch = (
    <span className="lang">
      {(["de", "en"] as const).map((code, i) => (
        <span key={code}>
          {i > 0 && "· "}
          <Link
            href={`/${code}`}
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
  const year = new Date().getFullYear();

  // Trennlinie unter der mitlaufenden Kopfzeile, sobald gescrollt wurde
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bewegte Höhenlinien im Bereich „Vorgehen“
  const practiceRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const fieldImgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!practiceRef.current || !fieldRef.current) return;
    return initPracticeField(practiceRef.current, fieldRef.current, () => {
      fieldImgRef.current?.classList.add("is-off");
    });
  }, []);

  // Höhe der festen Kopfzeile an den Platzhalter weitergeben
  useEffect(() => {
    const root = rootRef.current;
    const head = root?.querySelector("header");
    if (!root || !head) return;
    const obs = new ResizeObserver(() => {
      root.style.setProperty("--cw-head", `${head.getBoundingClientRect().height}px`);
    });
    obs.observe(head);
    return () => obs.disconnect();
  }, []);

  // Menü mit Escape schließen
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    if (!rootRef.current) return;
    const root = rootRef.current;
    const stop2d = initHome(root, sitTexts);

    // Organisationsmodell als vorab berechnete Videos (org-video.ts): werden erst
    // geladen, wenn der Abschnitt in die Nähe des sichtbaren Bereichs kommt.
    // Bis dahin (und als Rückfall) läuft die 2D-Fassung aus home-scenes.ts.
    let stop3d: (() => void) | null = null;
    let cancelled = false;
    const canvas2d = root.querySelector<HTMLCanvasElement>("#orgcanvas");
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || !canvas2d) return;
        io.disconnect();
        import("./org-video")
          .then(({ initOrgVideo }) => {
            if (!cancelled) stop3d = initOrgVideo(root, canvas2d);
          })
          .catch(() => {
            /* 2D bleibt */
          });
      },
      { rootMargin: "600px 0px" },
    );
    if (canvas2d) io.observe(canvas2d);

    return () => {
      cancelled = true;
      io.disconnect();
      stop3d?.();
      stop2d();
    };
    // Die Texte ändern sich nur mit der Sprache; dann wird die Seite neu aufgebaut.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return (
    <div className={["cw-home", variant && `cw-v cw-v-${variant}`, className].filter(Boolean).join(" ")} ref={rootRef}>
      <a href="#main-content" className="skip-link">
        {t("skip")}
      </a>

      <header data-scrolled={scrolled ? "true" : "false"}>
        <Link href={href("")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={t("logoAlt")} src="/Change-Werkstatt_Vector.svg" width={794} height={178} />
        </Link>
        <nav aria-label={t("navLabel")}>
          {navItems.map((item) => (
            <Link key={item.path} href={href(item.path)}>
              {item.label}
            </Link>
          ))}
          {langSwitch}
          <Link className="cta" href={href("/contact")}>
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
          {navItems.map((item) => (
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

      <main id="main-content">
        <div className="sequence">
          <section className="hero">
            <div className="photo">
              <Image
                src="/images/services-hero.jpg"
                alt=""
                fill
                priority
                sizes="(max-width: 850px) 100vw, 65vw"
              />
            </div>
            <div className="shade" />
            <div className="copy">
              <p className="kicker">{t("hero.kicker")}</p>
              <h1>
                {heroTitle.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h1>
            </div>
            <div className="rail">
              <a href="#profil">{t("hero.next")}</a>
              <div className="track">
                <i />
              </div>
            </div>
            <div className="wipe" />
          </section>
        </div>

        <section className="intro" id="profil">
          <Image
            className="portrait"
            src="/Seref_home.png"
            alt={t("profile.portraitAlt")}
            width={1254}
            height={1254}
            sizes="(max-width: 850px) min(100vw, 520px), 45vw"
          />
          <div className="profile-copy">
            <div className="experience">
              <div className="number">{t("profile.number")}</div>
              <p>{t("profile.numberText")}</p>
            </div>
            <h2>{t("profile.title")}</h2>
            <p className="txt-long">{t("profile.text")}</p>
            <p className="txt-short">{t("profile.textShort")}</p>
          </div>
        </section>

        <section aria-label={t("offers.label")} className="services" id="leistungen">
          <div className="stage">
            <canvas aria-hidden="true" />
            <div className="choices">
              <article className="offer" id="beratung">
                <h3>
                  <Link className="choice active" data-mode="0" href={href("/services")}>
                    {t("offers.consulting.title")} <span aria-hidden="true">↘</span>
                  </Link>
                </h3>
                <p>{t("offers.consulting.text")}</p>
              </article>
              <article className="offer" id="interim">
                <h3>
                  <Link className="choice" data-mode="1" href={href("/interim-management")}>
                    {interimTitle[0]}
                    <br />
                    {interimTitle[1]} <span aria-hidden="true">↘</span>
                  </Link>
                </h3>
                <p>{t("offers.interim.text")}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="org" id="situationen">
          <div className="org-head">
            <h2>
              {sitTitle[0]}
              <br />
              {sitTitle[1]}
            </h2>
          </div>
          <div className="org-body">
            <div className="org-visual">
              <canvas id="orgcanvas" aria-hidden="true" />
            </div>
            <div className="org-copy">
              <div className="org-tabs" role="group" aria-label={t("situations.tabsLabel")}>
                {tabs.map((label, i) => (
                  <button key={label} data-scene={i} aria-pressed={i === 0 ? "true" : "false"}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="org-statement" aria-live="polite">
                <h3 id="orgtext">{sitTexts[0]}</h3>
                {variant ? (
                  <p>
                    <Link className="org-close" href={href("/contact")}>
                      {t("situations.closeLink")}
                    </Link>
                  </p>
                ) : (
                  <p>{t("situations.close")}</p>
                )}
              </div>
              <div className="org-controls">
                <button id="orgprev" aria-label={t("situations.prev")}>
                  ←
                </button>
                <span id="orgcount">01 / 07</span>
                <button id="orgnext" aria-label={t("situations.next")}>
                  →
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="ed practice practice11" id="vorgehen" ref={practiceRef}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={fieldImgRef} className="practice-field" src="/images/practice-field.svg" alt="" aria-hidden="true" />
          <canvas ref={fieldRef} className="practice-field" aria-hidden="true" />
          <div className="practice-lead">
            <h2>
              {practiceTitle[0]}
              <br />
              {practiceTitle[1]}
            </h2>
            <p>{t("practice.text")}</p>
          </div>
          <div className="practice-points">
            {points.map((point) => (
              <article key={point.title}>
                <h3>{point.title}</h3>
                <p className="txt-long">{point.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ed check check9" id="check">
          <div>
            <h2>{t("check.title")}</h2>
            <p className="txt-long">{t("check.text")}</p>
            <p className="txt-short">{t("check.textShort")}</p>
            <div className="checkfacts">
              <span>
                <b>{DIMENSIONS.length}</b> {t("check.dimensions")}
              </span>
              <span>
                <b>5</b> {t("check.minutes")}
              </span>
              <span>{t("check.free")}</span>
            </div>
          </div>
          <div className="checkdemo">
            <p className="demo-label">{t("check.demoLabel")}</p>
            <h3>{SAMPLE_ITEM.text}</h3>
            <fieldset>
              <legend className="sr-only">{t("check.legend")}</legend>
              {LIKERT_SCALE.map((option) => (
                <label key={option.value}>
                  <input type="radio" name="demo" value={option.value} /> {option.label}
                </label>
              ))}
            </fieldset>
            <Link className="checkgo" href="/de/uebergabe-check">
              {t("check.cta")}
            </Link>
          </div>
        </section>

        <section className="ed contact" id="kontakt">
          <h2>
            {contactTitle[0]}
            <br />
            {contactTitle[1]}
          </h2>
          {contactTexts.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <Link className="ed-link" href={href("/contact")}>
            {t("contact.cta")}
          </Link>
        </section>
      </main>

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
          <a
            className="plate"
            href="https://www.bvmw.de"
            target="_blank"
            rel="noopener noreferrer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/bvmw-mitgliedsunternehmen.jpg" alt={t("footer.sealMember")} width={657} height={373} />
          </a>
          <a
            className="seal"
            href="https://beratungsnetzwerkmittelstand.de/berater/seref-sahil/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/siegel-beratungsnetzwerk-mittelstand-weiss.png" alt={t("footer.sealCertified")} width={641} height={641} />
          </a>
        </div>
        <div className="preview-note">
          © {year} Change-Werkstatt Sahil <a href="#">{t("footer.top")}</a>
        </div>
      </footer>
    </div>
  );
}
