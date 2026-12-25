// Gemeinsame Kennungen für die strukturierten Daten. Person und Unternehmen
// sind im Layout beschrieben, die Unterseiten verweisen nur per @id darauf.
export const SCHEMA_BASE =
  process.env.NEXT_PUBLIC_SITE_URL || "https://change-werkstatt-sahil.de";

export const PERSON_ID = `${SCHEMA_BASE}/#person`;
export const ORG_ID = `${SCHEMA_BASE}/#organization`;
export const WEBSITE_ID = `${SCHEMA_BASE}/#website`;
