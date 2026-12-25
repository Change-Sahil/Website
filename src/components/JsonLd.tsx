// Strukturierte Daten (schema.org) direkt im ausgelieferten HTML.
// Bewusst kein next/script: KI-Crawler und Bing führen oft kein JavaScript aus.
export default function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
