// Typen für t.raw()-Aufrufe in Client-Komponenten

export interface HomeHero {
  kicker: string;
  title: string;
  intro: string;
}

export interface HomePillarItem {
  title: string;
  text: string;
  meta?: string;
}

export interface HomePillars {
  subtitle: string;
  title: string;
  items: HomePillarItem[];
}

export interface HomeAudience {
  subtitle: string;
  title: string;
  boxTitles: [string, string];
  targets: string[];
  triggers: string[];
  closing?: string;
}

export interface HomeTwoWays {
  title: string;
  items: { title: string; text: string; cta: string; path: string }[];
}

/** Verweis auf ein anderes Format: href ist ein Anker (#format-2) oder ein Pfad ohne Locale. */
export interface ServiceAlternative {
  text: string;
  target: string;
  href: string;
}

export interface ServiceFormat {
  trigger: string;
  name: string;
  description: string;
  when: string[];
  notWhen: (string | ServiceAlternative)[];
}

export interface ServiceCta {
  kicker: string;
  text: string;
}
