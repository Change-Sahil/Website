# Gestaltungsregeln Change-Werkstatt Sahil

Verbindliche Grundlage ist die freigegebene Startseite in der Variante **C2** (Freigabe am 18.12.2026).
Alle Werte unten sind aus dem umgesetzten Stand abgeleitet, nicht neu festgelegt. Die Startseite ist
gestalterisch eingefroren. Unterseiten werden einzeln nach diesen Regeln überarbeitet und freigegeben.

Umsetzung im Code:
- `src/app/[locale]/home.css` und `home-ergaenzungen.css`: Aufbau, Abstände, Grafiken, Videos
- `src/app/[locale]/home-design.css`: Farben, Schriften und Schriftgrößen der Variante C2
- Die Startseite rendert `HomeClient` mit `variant="c"` und `className="cw-v-c2"`.

## 1. Farben

Nur diese Farben verwenden. Keine Beige-, Creme-, Salbei-, Pastell- oder Erdtöne, keine dekorativen Farbverläufe.

| Rolle | Wert | Einsatz |
|---|---|---|
| Weiß | `#FFFFFF` | Hauptflächen, Kopfzeile, Vorstellung, Umsetzung, Gesprächsanfrage, Fragebogen |
| Hellgrau | `#E5E5E5` | sekundäre helle Flächen; Fließtext auf Graphit |
| Graphit | `#171717` | Text auf hellen Flächen; dunkle Flächen (Titelbild, Beratung/Interim, Übergabe-Check, Fußbereich); Knopf „Gesprächsanfrage“ |
| Grau, gedämpft | `#4F4F4F` | Nebentexte, z. B. Sprachauswahl, Beschriftung „Beispielfrage“ |
| Trennlinie | `#D6D6D6` | feine Linien auf Weiß (Kopfzeile beim Scrollen, Antwortzeilen, Menü) |
| Petrol für helle Flächen | `#005D63` | Links, aktiver Reiter, Höhenlinien, Knopf zum Schnellcheck |
| Petrol für dunkle Flächen | `#329FA3` | Hauptwellenlinie bei Beratung/Interim, Trennlinie über dem Fußbereich |
| Petrol hell für dunkle Flächen | `#72C5C6` | Kennzahlen im Übergabe-Check |
| Kupfer | `#B56B39` | Erfahrungszahl „25+“; Material des Kupferwürfels in den Videos |
| Würfelabschnitt | `#EAEBEC` | nur der Abschnitt „Wenn Sie gerade hier sind, weil …“. Die Videos sind exakt auf diesen Ton zusammengesetzt. Ändern nur zusammen mit neuem Compositing aller Videos (`composite.mjs`, `CW_BG`). |

Petrol hat bewusst zwei Helligkeiten: `#005D63` auf hellen Flächen, `#329FA3` bzw. `#72C5C6` auf Graphit.
`#005D63` nie auf Graphit verwenden, dort ist der Kontrast zu gering (2,3 : 1).

Kontraste (WCAG): `#005D63` auf Weiß 7,7 : 1, auf `#E4E6DF` 6,1 : 1; Weiß auf `#005D63` 7,7 : 1;
`#329FA3` auf Graphit 5,7 : 1; `#72C5C6` auf Graphit 9,0 : 1.

## 2. Typografie

- **Überschriften:** Serifenschrift Georgia, Gewicht 400, enge Laufweite (letter-spacing etwa −0,035 bis −0,06 em).
  Dazu gehören Titel, Abschnittsüberschriften, die Erfahrungszahl, die Wörter „Beratung“ und „Interim Management“,
  die Szenarioaussagen und die Kennzahlen im Check.
- **Fließtext, Navigation, Bedienelemente:** Inter, lokal eingebunden über `next/font` (keine Abfragen an Google).
- Keine dünnen Schriftgewichte. Hervorhebungen in Inter mit 600, Knöpfe 600, Kontaktlink 700.

Schriftgrößen (Desktop / Handy bis 850 px):

| Element | Desktop | Handy |
|---|---|---|
| Fließtext | 17–18 px, Zeilenhöhe 1,65 | 16 px |
| Hauptnavigation | 15 px | Menü 15 px |
| Szenarioreiter | 15 px | 15 px |
| Kleine Angaben (Kennzahlbeschriftung, Fußbereich, Pfeilsteuerung) | 14–15 px | 14 px |
| Titel im Titelbild | `clamp(44px, 6.6vw, 112px)`, Zeilenhöhe 0,99 | `clamp(42px, 8.5vw, 75px)` |
| Abschnittsüberschrift (h2) | `clamp(36px, 4.7vw, 76px)`, Zeilenhöhe 1,04 | entsprechend kleiner über clamp |
| Große Leitüberschrift „Umsetzung statt Konzeptlast“ | `clamp(50px, 8.5vw, 142px)` | `clamp(42px, 9vw, 76px)` |
| Erfahrungszahl | `clamp(90px, 12vw, 190px)` | `clamp(85px, 20vw, 140px)` |
| „Beratung“ / „Interim Management“ | `clamp(48px, 7vw, 112px)` | `clamp(38px, 9vw, 76px)` |

## 3. Abstände und Layout

- Seitenränder: 5 bis 7 vw auf großen Abschnitten, 12 vw in Textabschnitten; auf dem Handy 6 vw.
- Abschnittshöhe über Innenabstand: Textabschnitte `clamp(64px, 9vw, 150px)` oben und unten, Handy 60 px.
- Raster: zweispaltig und asymmetrisch (z. B. 0,95 : 1,05 oder 1 : 0,85); unter 850 px einspaltig.
- Textbreite: Fließtext höchstens etwa 480–580 px pro Zeile.
- Flächen wechseln zwischen Weiß und Graphit; dazwischen steht nur der Würfelabschnitt in `#EAEBEC`.
- Keine Kartenlandschaften, keine Bento-Raster, keine Schatten, keine abgerundeten Ecken.

## 4. Knöpfe und Links

- **Knöpfe:** rechteckig, ohne Rundung und Schatten, Text Inter 15 px, Gewicht 600, Innenabstand etwa 12 × 18 px.
  - Gesprächsanfrage in der Kopfzeile: Graphit mit weißer Schrift.
  - Schnellcheck: Petrol `#005D63` mit weißer Schrift.
- **Links im Text:** Petrol `#005D63`, nicht unterstrichen, sondern mit 2 px Linie darunter; beim Überfahren wird die Linie graphitfarben.
- **Kontaktlink:** 20 px, Gewicht 700, Petrol, 2 px Linie.
- **Fußbereich:** Graphit, Text `#E5E5E5` in 14 px, Links weiß und unterstrichen, oben eine 3 px Linie in `#329FA3`.
- Externe Ziele und weiterführende Links tragen den Pfeil ↗ (bzw. ↘ bei Sprüngen innerhalb der Seite).
- Fokus sichtbar: 2 px Umrandung in Graphit mit 4 px Abstand.

## 5. Liniengrafiken

- **Wellenlinien (Beratung/Interim):** 54 feine Linien in `#E5E5E5` mit geringer Deckkraft. Genau eine durchgehende
  Hauptlinie in `#329FA3`, Stärke 2,05 px. Keine Leuchteffekte, keine Verläufe, keine zusätzlichen Linien.
- **Höhenlinien (Umsetzung statt Konzeptlast):** präzise Linien in `#005D63` auf Weiß; leichtes Atmen und
  Anziehung zum Mauszeiger wie umgesetzt.
- **Würfelvideos:** vorab berechnete Blender-Filme (Glas, Kupfer), Archiv unter `change-werkstatt-medien/wuerfel-master`.
  Formationen, Material, Licht und Kamerafahrt sind eingefroren.
- Bei „weniger Bewegung“ in den Systemeinstellungen stehen alle Grafiken still bzw. zeigen Standbilder.

## 6. Bildmaterial

- Nur eigene Fotos (Porträts, Industriefotografie aus dem bestehenden Bestand). Keine neuen Stockfotos.
- Titelbild: bestehende Industriefotografie, Ausschnitt und diagonale Komposition beibehalten; Text darüber weiß
  auf einer graphitfarbenen Abdunklung von links.
- Porträt ohne Rahmen, ohne Schatten, ohne Rundung.
- Logo unverändert, in der Kopfzeile 300 px breit.

## 7. Responsive Regeln

- Ab 1260 px: alle Navigationspunkte nebeneinander. Darunter: Knopf „Menü“ mit Klappmenü.
- Bis 850 px: einspaltige Abschnitte, Fließtext 16 px, Ränder 6 vw.
- Kopfzeile bleibt beim Scrollen fixiert und bekommt dann eine feine Linie `#D6D6D6`.
- Würfelvideos: 720 px auf dem Handy, 1280 bzw. 1600 px am Desktop je nach Bildschirm.
  Darstellung 18 % vergrößert (Desktop) bzw. 24 % (bis 850 px, dort Fläche höchstens 330 px hoch und oben/unten weich auslaufend).

## 8. Sprache und Texte

- Freigegebene Texte stehen in `src/messages/de.json` und werden wörtlich übernommen.
- **Keine Gedankenstriche als Stilmittel.** Stattdessen vollständige Sätze mit klarer Satzstruktur.
  Grammatikalisch notwendige Bindestriche (z. B. „Change-Werkstatt“, „Interim-Mandat“) bleiben.
- Sachlich, ohne Werbeversprechen, ohne erfundene Referenzen.

## 9. Ausdrücklich vermeiden

Beige und Cremeweiß, Salbei und Pastell, dekorative Farbverläufe, Bento-Raster und Kartenlandschaften,
abgerundete Container und Pill-Knöpfe, dekorative Etiketten oder zusätzliche Werbeaussagen, neue Stockfotos,
nicht beauftragte Textänderungen, zusätzliche Animationseffekte, Austausch der individuellen Grafiken.
