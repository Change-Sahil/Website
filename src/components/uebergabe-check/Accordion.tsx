// src/components/uebergabe-check/Accordion.tsx
//
// Aufklappbare Abschnitte für Ergebnis und Perspektivvergleich (Entwurf A2).
//
// Bewusst ohne <details>: Der Inhalt steht immer im Dokument und wird nur am
// Bildschirm ausgeblendet (uebergabe-check.css, @media screen). Im Ausdruck und
// im PDF erscheinen dadurch alle Abschnitte vollständig, auch die eingeklappten.
//
// Links mit data-ck-open="<id>" irgendwo auf der Seite öffnen den passenden
// Abschnitt und scrollen dorthin. So kann die Werteliste oberhalb ein
// Serverbaustein bleiben.

"use client";

import { useCallback, useEffect, useId, useState, type ReactNode } from "react";

export type AccordionItem = {
  id: string;
  head: ReactNode;
  body: ReactNode;
  /** CSS-Variable --tone für Status und Wert im Kopf. */
  tone?: string;
};

export default function Accordion({
  items,
  defaultOpen = [],
  title,
  intro,
  toggleAll = true,
}: {
  items: AccordionItem[];
  defaultOpen?: string[];
  /** Überschrift der Gruppe, steht in einer Zeile mit „Alle öffnen“. */
  title?: ReactNode;
  intro?: ReactNode;
  toggleAll?: boolean;
}) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(defaultOpen));
  const baseId = useId();
  const allOpen = items.length > 0 && items.every((item) => open.has(item.id));

  const reveal = useCallback((id: string) => {
    setOpen((previous) => new Set(previous).add(id));
    window.requestAnimationFrame(() => {
      const element = document.getElementById(id);
      if (!element) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      element.querySelector<HTMLButtonElement>(".ck-acc-toggle")?.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    const ids = new Set(items.map((item) => item.id));
    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-ck-open]");
      const id = link?.dataset.ckOpen;
      if (!id || !ids.has(id)) return;
      event.preventDefault();
      reveal(id);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [items, reveal]);

  function toggle(id: string) {
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div>
      {(title || toggleAll) && (
        <div className="ck-acc-head">
          {title}
          {toggleAll && items.length > 1 && (
            <button
              type="button"
              className="ck-textlink"
              onClick={() =>
                setOpen(allOpen ? new Set() : new Set(items.map((item) => item.id)))
              }
            >
              {allOpen ? "Alle Details schließen" : "Alle Details öffnen"}
            </button>
          )}
        </div>
      )}
      {intro}
      <div className="ck-acc-list">
        {items.map((item) => {
          const isOpen = open.has(item.id);
          const bodyId = `${baseId}-${item.id}`;
          return (
            <section
              key={item.id}
              id={item.id}
              className={`ck-acc${isOpen ? " is-open" : ""}`}
              style={item.tone ? ({ "--tone": item.tone } as React.CSSProperties) : undefined}
            >
              <h3 className="ck-acc-h">
                <button
                  type="button"
                  className="ck-acc-toggle"
                  aria-expanded={isOpen}
                  aria-controls={bodyId}
                  onClick={() => toggle(item.id)}
                >
                  {item.head}
                </button>
              </h3>
              <div id={bodyId} className="ck-acc-body">
                {item.body}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Weitere Einzelhinweise einer Dimension: am Bildschirm auf Wunsch, im
 * Ausdruck immer sichtbar.
 */
export function MoreBlock({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ck-more" data-open={open}>
      <button
        type="button"
        className="ck-textlink"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Weitere Auffälligkeiten ausblenden" : label}
      </button>
      <div className="ck-more-body">{children}</div>
    </div>
  );
}
