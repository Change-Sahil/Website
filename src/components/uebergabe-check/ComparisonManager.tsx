// src/components/uebergabe-check/ComparisonManager.tsx
//
// Verwaltung eines Perspektivvergleichs: benennen, Teilnehmer einladen,
// Einladungslinks kopieren.
//
// Bewusst über kopierbare Links statt über E-Mail-Versand. Würde der Initiator
// hier die Adressen seiner Führungskräfte eintragen, verarbeiteten wir
// personenbezogene Daten Dritter, die nie eingewilligt haben. Das braucht
// vorher eine Ergänzung der Datenschutzerklärung. Der Link erfüllt denselben
// Zweck und lässt die Weitergabe bei dem, der die Beziehung hat.

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  RESPONDENT_ROLES,
  SMALL_GROUP_NOTE,
  roleMeta,
  type RespondentRole,
} from "@/lib/uebergabe-check/comparison";

export type ManagedInvite = {
  id: string;
  token: string;
  respondent_role: RespondentRole;
  note: string | null;
  used_at: string | null;
};

function InviteRow({
  invite,
  origin,
  manageToken,
  onChanged,
}: {
  invite: ManagedInvite;
  origin: string;
  manageToken: string;
  onChanged: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const url = `${origin}/de/uebergabe-check/teilnehmen/${invite.token}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Zwischenablage gesperrt: das Feld ist markierbar, das genügt.
    }
  }

  async function revoke() {
    setBusy(true);
    await fetch("/api/uebergabe-check/vergleich", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revoke", manageToken, inviteId: invite.id }),
    });
    setBusy(false);
    onChanged();
  }

  return (
    <div className="ck-invite">
      <div>
        <strong>{roleMeta(invite.respondent_role).singular}</strong>
        {invite.note && <span>{invite.note}</span>}
      </div>
      {invite.used_at ? (
        <span className="ck-status">Beantwortet</span>
      ) : (
        <span className="ck-status is-open">Offen</span>
      )}

      {!invite.used_at && (
        <div className="ck-copy-row">
          <input
            readOnly
            value={url}
            aria-label={`Einladungslink ${roleMeta(invite.respondent_role).singular}`}
            onFocus={(event) => event.currentTarget.select()}
          />
          <button type="button" onClick={copy} className="ck-btn">
            {copied ? "Kopiert" : "Link kopieren"}
          </button>
          <button
            type="button"
            onClick={revoke}
            disabled={busy}
            className="ck-textlink"
          >
            Einladung zurückziehen
          </button>
          <span className="ck-sr" aria-live="polite">
            {copied ? "Link in die Zwischenablage kopiert" : ""}
          </span>
        </div>
      )}
    </div>
  );
}

export default function ComparisonManager({
  manageToken,
  label,
  invites,
  origin,
}: {
  manageToken: string;
  label: string | null;
  invites: ManagedInvite[];
  origin: string;
}) {
  const router = useRouter();
  const [role, setRole] = useState<RespondentRole>("leader");
  const [note, setNote] = useState("");
  const [name, setName] = useState(label ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function post(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/uebergabe-check/vergleich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, manageToken }),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? "Das hat nicht geklappt. Bitte erneut versuchen.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Das hat nicht geklappt. Bitte erneut versuchen.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ck-block ck-subtle" id="einladen">
      <div className="ck-wide">
        <h2 className="ck-h2">Teilnehmer einladen und verwalten</h2>

        {/* ── Bezeichnung ──────────────────────────────────────────────── */}
        <div className="ck-invite-head">
          <label className="ck-field">
            Bezeichnung
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="z. B. Übergabe-Check Muster GmbH"
              maxLength={120}
            />
          </label>
          <button
            type="button"
            onClick={() => name.trim() && post({ action: "rename", label: name.trim() })}
            disabled={busy || !name.trim()}
            className="ck-btn is-secondary"
          >
            Speichern
          </button>
        </div>
        <p className="ck-notice">
          Nur für Ihre eigene Orientierung, etwa wenn Sie mehrere Vergleiche
          führen. Eingeladene Personen sehen sie ebenfalls.
        </p>

        {/* ── Einladen ─────────────────────────────────────────────────── */}
        <p className="ck-gap">
          Legen Sie je Person einen eigenen Link an und geben Sie ihn weiter.
          Jeder Link gilt für genau eine Teilnahme. Die Aussagen sind auf die
          jeweilige Rolle zugeschnitten, gemessen wird bei allen dasselbe.
        </p>

        <form
          className="ck-inv-form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            const done = await post({ action: "invite", role, note: note || undefined });
            if (done) setNote("");
          }}
        >
          <label className="ck-field">
            Rolle
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as RespondentRole)}
            >
              {RESPONDENT_ROLES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.singular}
                </option>
              ))}
            </select>
          </label>

          <label className="ck-field">
            Notiz (optional)
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="z. B. Fertigung"
              maxLength={120}
              aria-describedby="ck-inv-note-hint"
            />
          </label>

          <button type="submit" disabled={busy} aria-busy={busy} className="ck-btn">
            Link erzeugen
          </button>
        </form>
        <p id="ck-inv-note-hint" className="ck-inv-note">
          Bitte tragen Sie hier keine Namen ein, sondern eine Rolle oder einen
          Bereich, etwa „Fertigung“ oder „Vertrieb“. Die Notiz dient nur Ihrer
          Übersicht.
        </p>

        {error && (
          <p role="alert" className="ck-alert">
            {error}
          </p>
        )}

        {invites.length > 0 && (
          <div className="ck-invite-list">
            {invites.map((invite) => (
              <InviteRow
                key={invite.id}
                invite={invite}
                origin={origin}
                manageToken={manageToken}
                onChanged={() => router.refresh()}
              />
            ))}
          </div>
        )}

        <div className="ck-hint">
          <strong>Bitte beachten</strong>
          <p>{SMALL_GROUP_NOTE}</p>
        </div>
      </div>
    </section>
  );
}
