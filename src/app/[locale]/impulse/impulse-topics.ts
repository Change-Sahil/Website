// Themen und Bilder der Impulse-Übersicht.
// Neuer Beitrag: Slug hier einem Thema zuordnen. Optional ein Bild hinterlegen,
// dann erscheint der Beitrag als hervorgehobener Beitrag mit Bild.
// Neues Thema: Schlüssel in TOPICS ergänzen und Bezeichnung in
// impulse.overview.topics (de.json/en.json) eintragen.

export const TOPICS = ["change", "leadership", "ma"] as const;
export type Topic = (typeof TOPICS)[number];

export const ARTICLE_TOPIC: Record<string, Topic> = {
  umsetzungsluecke: "change",
  "fuehrung-meeting-bremsen": "leadership",
  "informelle-macht": "leadership",
  "kommunikation-alibi": "leadership",
  "entscheidung-vs-verhalten": "change",
  "abwarten-thema-verschwindet": "change",
  "sandwichposition-mittleres-management": "leadership",
  "zielkonflikte-operative-umsetzung": "change",
  "gewohnheiten-schlagen-strategien": "change",
  "integration-nach-uebernahmen": "ma",
};

export const ARTICLE_IMAGE: Record<string, string> = {
  umsetzungsluecke: "/images/impulse-umsetzungsluecke.webp",
  "fuehrung-meeting-bremsen": "/images/impulse-widerstand.webp",
  "integration-nach-uebernahmen": "/images/impulse-integration.webp",
};
