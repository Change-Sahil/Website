-- ============================================================================
--  Uebergabe-Check: einheitliche Speicherfrist von sechs Monaten
--
--  NOCH NICHT AUSGEFUEHRT. Einspielen erst nach ausdruecklicher Freigabe.
--  Beim ersten Lauf von uc_purge_expired() werden alle Altdatensaetze, die
--  nach dieser Regel faellig sind, endgueltig geloescht. Das ist nicht
--  umkehrbar.
--
--  Regel
--    • Einzelcheck: sechs Monate nach Abschluss (uc_assessments.created_at).
--    • Perspektivvergleich: sechs Monate nach der letzten inhaltlichen
--      Aktivitaet. Das ist das juengste von: Anlage des Vergleichs, Anlage
--      einer Einladung, Einloesen einer Einladung, Eingang einer Einschaetzung.
--      Ein blosser Seitenaufruf verlaengert die Frist nicht, er wird nirgends
--      gespeichert.
--    • Durchlaeufe, die zu einem Vergleich gehoeren (auch der des Initiators),
--      werden zusammen mit dem Vergleich geloescht, nicht vorher.
--    • Kontaktdaten (uc_leads) und Beta-Feedback (uc_feedback) haengen per
--      ON DELETE CASCADE am Durchlauf und verschwinden mit ihm. Damit gilt
--      auch fuer Kontaktdaten hoechstens sechs Monate.
--    • Mit dem Loeschen werden alle zugehoerigen Ergebnis-, Verwaltungs- und
--      Einladungslinks ungueltig.
--
--  Statistik
--    Vor dem Loeschen fliesst jeder Durchlauf in uc_stats_quarterly ein: nur
--    Zaehlwerte je Quartal und Itemversion, ohne IDs, ohne Datum genauer als
--    das Quartal, ohne Freitexte, ohne Kontaktdaten, ohne Vergleichsbezug.
--    Ein Quartal mit weniger als fuenf Durchlaeufen wird nach seinem Ende in
--    das Folgequartal uebertragen, bis mindestens fuenf zusammenkommen. Die
--    Sicht uc_stats zeigt nur Gruppen mit mindestens fuenf Durchlaeufen.
--
--  Reihenfolge: nach uebergabe-check.sql, uebergabe-check-perspektivvergleich.sql,
--  uebergabe-check-loeschlogik.sql und uebergabe-check-loeschlogik-vergleich.sql.
--  Wiederholbar. Der bestehende Cron-Job "uc-purge-expired" ruft dieselbe
--  Funktion auf und muss nicht neu eingerichtet werden.
--
--  Vor dem Einspielen: Abschnitt "Vorschau" ganz unten ausfuehren.
-- ============================================================================

-- ── Aggregat ────────────────────────────────────────────────────────────────
create table if not exists public.uc_stats_quarterly (
  period        date    not null,            -- erster Tag des Quartals
  item_version  text    not null,
  n             integer not null default 0,  -- Anzahl Durchlaeufe
  -- Flache Zaehlwerte, Schluessel z. B.
  --   "role:owner", "item:1.1:4", "dim:1:observe", "flag:D2_I3_KEY_PERSON_RISK"
  counts        jsonb   not null default '{}'::jsonb,
  primary key (period, item_version)
);

alter table public.uc_stats_quarterly enable row level security;

comment on table public.uc_stats_quarterly is
  'Anonyme Zaehlwerte geloeschter Durchlaeufe je Quartal. Keine IDs, keine Freitexte, keine Kontaktdaten.';

-- Zaehlwerte zweier flacher JSON-Objekte addieren
create or replace function public.uc_counts_add(a jsonb, b jsonb)
returns jsonb
language sql
immutable
as $$
  select coalesce(jsonb_object_agg(k, s), '{}'::jsonb)
    from (
      select k, sum(v)::int as s
        from (
          select key as k, value::int as v from jsonb_each_text(coalesce(a, '{}'::jsonb))
          union all
          select key as k, value::int as v from jsonb_each_text(coalesce(b, '{}'::jsonb))
        ) x
       group by k
    ) y;
$$;

-- Zaehlwerte eines einzelnen Durchlaufs. Stufen wie in scoring.ts:
-- ab 75 stable, ab 50 observe, ab 25 develop, sonst critical.
create or replace function public.uc_assessment_counts(a public.uc_assessments)
returns jsonb
language sql
stable
as $$
  select public.uc_counts_add(
    public.uc_counts_add(
      jsonb_build_object('role:' || coalesce(a.respondent_role, 'unknown'), 1),
      coalesce((
        select jsonb_object_agg('item:' || key || ':' || value, 1)
          from jsonb_each_text(coalesce(a.answers, '{}'::jsonb))
      ), '{}'::jsonb)
    ),
    public.uc_counts_add(
      coalesce((
        select jsonb_object_agg(
                 'dim:' || key || ':' ||
                 case
                   when value::numeric >= 75 then 'stable'
                   when value::numeric >= 50 then 'observe'
                   when value::numeric >= 25 then 'develop'
                   else 'critical'
                 end, 1)
          from jsonb_each_text(coalesce(a.scores, '{}'::jsonb))
      ), '{}'::jsonb),
      coalesce((
        select jsonb_object_agg('flag:' || f, 1)
          from (select distinct jsonb_array_elements_text(coalesce(a.flags, '[]'::jsonb)) as f) ff
      ), '{}'::jsonb)
    )
  );
$$;

-- ── Letzte inhaltliche Aktivitaet je Vergleich (unveraendert uebernommen) ──
create or replace view public.uc_comparison_activity as
select
  c.id,
  c.created_at,
  greatest(
    c.created_at,
    coalesce((select max(i.created_at) from public.uc_comparison_invites i
               where i.comparison_id = c.id), c.created_at),
    coalesce((select max(i.used_at) from public.uc_comparison_invites i
               where i.comparison_id = c.id), c.created_at),
    coalesce((select max(a.created_at) from public.uc_assessments a
               where a.comparison_id = c.id), c.created_at)
  ) as last_activity
from public.uc_comparisons c;

-- ── Aufraeumfunktion ────────────────────────────────────────────────────────
drop function if exists public.uc_purge_expired();

create or replace function public.uc_purge_expired()
returns table (
  deleted_assessments integer,
  deleted_comparisons integer,
  merged_small_periods integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cutoff      timestamptz := now() - interval '6 months';
  v_assessments integer := 0;
  v_comparisons integer := 0;
  v_merged      integer := 0;
  v_current     date := date_trunc('quarter', now())::date;
  r             record;
begin
  -- Faellige Vergleiche merken
  create temporary table if not exists _uc_due_comparisons (id uuid primary key) on commit drop;
  truncate _uc_due_comparisons;
  insert into _uc_due_comparisons
    select act.id from public.uc_comparison_activity act
     where act.last_activity < v_cutoff;

  -- Faellige Durchlaeufe: ohne Vergleich nach sechs Monaten ab Abschluss,
  -- mit Vergleich zusammen mit dem faelligen Vergleich.
  create temporary table if not exists _uc_due_assessments (id uuid primary key) on commit drop;
  truncate _uc_due_assessments;
  insert into _uc_due_assessments
    select a.id from public.uc_assessments a
     where (a.comparison_id is null and a.created_at < v_cutoff)
        or a.comparison_id in (select id from _uc_due_comparisons);

  -- 1) In das Quartalsaggregat uebertragen
  for r in
    select date_trunc('quarter', a.created_at)::date as period,
           a.item_version,
           public.uc_assessment_counts(a) as counts
      from public.uc_assessments a
     where a.id in (select id from _uc_due_assessments)
  loop
    insert into public.uc_stats_quarterly as s (period, item_version, n, counts)
    values (r.period, r.item_version, 1, r.counts)
    on conflict (period, item_version) do update
      set n = s.n + 1,
          counts = public.uc_counts_add(s.counts, excluded.counts);
  end loop;

  -- 2) Vergleiche loeschen. Einladungen per CASCADE.
  delete from public.uc_comparisons c
   where c.id in (select id from _uc_due_comparisons);
  get diagnostics v_comparisons = row_count;

  -- 3) Durchlaeufe loeschen. Kontaktdaten und Feedback per CASCADE.
  delete from public.uc_assessments a
   where a.id in (select id from _uc_due_assessments);
  get diagnostics v_assessments = row_count;

  -- 4) Abgeschlossene Quartale mit weniger als fuenf Durchlaeufen in das
  --    Folgequartal uebertragen. Aelteste zuerst, damit Ketten aufgehen.
  loop
    select period, item_version, n, counts into r
      from public.uc_stats_quarterly
     where n < 5 and period < v_current
     order by period
     limit 1;
    exit when not found;
    insert into public.uc_stats_quarterly as s (period, item_version, n, counts)
    values ((r.period + interval '3 months')::date, r.item_version, r.n, r.counts)
    on conflict (period, item_version) do update
      set n = s.n + excluded.n,
          counts = public.uc_counts_add(s.counts, excluded.counts);
    delete from public.uc_stats_quarterly
     where period = r.period and item_version = r.item_version;
    v_merged := v_merged + 1;
  end loop;

  return query select v_assessments, v_comparisons, v_merged;
end;
$$;

-- Nur fuer den Server (Service-Rolle) und den Cron-Job, nicht ueber den
-- oeffentlichen Schluessel aufrufbar.
revoke execute on function public.uc_purge_expired() from public, anon, authenticated;

comment on function public.uc_purge_expired() is
  'Speicherfrist sechs Monate: Einzelcheck ab Abschluss, Perspektivvergleich ab letzter inhaltlicher Aktivitaet. Vor dem Loeschen anonyme Quartalszaehlwerte.';

-- ── Auswertbare Statistik, nur Gruppen ab fuenf Durchlaeufen ────────────────
create or replace view public.uc_stats as
select period, item_version, n, counts
  from public.uc_stats_quarterly
 where n >= 5;

-- Sicht nur mit den Rechten des Aufrufers, kein Lesezugriff ueber den
-- oeffentlichen Schluessel.
alter view public.uc_stats set (security_invoker = on);
revoke all on public.uc_stats from anon, authenticated;

-- ── Vorschau, VOR dem Einspielen ausfuehren (liest nur) ─────────────────────
--
--   select
--     (select count(*) from public.uc_assessments
--       where comparison_id is null and created_at < now() - interval '6 months')
--       as einzelchecks_faellig,
--     (select count(*) from public.uc_comparison_activity
--       where last_activity < now() - interval '6 months')
--       as vergleiche_faellig,
--     (select count(*) from public.uc_assessments a
--       join public.uc_comparison_activity act on act.id = a.comparison_id
--       where act.last_activity < now() - interval '6 months')
--       as vergleichsdurchlaeufe_faellig,
--     (select count(*) from public.uc_leads l
--       join public.uc_assessments a on a.id = l.assessment_id
--       left join public.uc_comparison_activity act on act.id = a.comparison_id
--       where (a.comparison_id is null and a.created_at < now() - interval '6 months')
--          or act.last_activity < now() - interval '6 months')
--       as kontaktdaten_faellig;
--
-- Erster Lauf von Hand, danach taeglich per Cron:
--
--   select * from public.uc_purge_expired();
-- ============================================================================
