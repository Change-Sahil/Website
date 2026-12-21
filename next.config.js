// next.config.js
const withNextIntl = require("next-intl/plugin")("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // Die Seite „Vorgehen“ ist entfallen; alte Adressen dauerhaft auf die Beratungsseite
      { source: "/:locale(de|en)/approach", destination: "/:locale/services", permanent: true },
      { source: "/approach", destination: "/de/services", permanent: true },
      // Frühere englische Artikeladressen (deutsche Slugs) auf die englischen Fassungen
      { source: "/en/impulse/umsetzungsluecke", destination: "/en/impulse/the-implementation-gap", permanent: true },
      { source: "/en/impulse/fuehrung-meeting-bremsen", destination: "/en/impulse/invisible-resistance", permanent: true },
      { source: "/en/impulse/informelle-macht", destination: "/en/impulse/the-role-of-informal-power", permanent: true },
      { source: "/en/impulse/kommunikation-alibi", destination: "/en/impulse/why-communication-is-rarely-the-real-problem", permanent: true },
      { source: "/en/impulse/entscheidung-vs-verhalten", destination: "/en/impulse/decisions-versus-behavioural-change", permanent: true },
      { source: "/en/impulse/abwarten-thema-verschwindet", destination: "/en/impulse/why-employees-wait-for-initiatives-to-fade", permanent: true },
      { source: "/en/impulse/sandwichposition-mittleres-management", destination: "/en/impulse/middle-management-caught-in-the-middle", permanent: true },
      { source: "/en/impulse/zielkonflikte-operative-umsetzung", destination: "/en/impulse/when-objectives-collide", permanent: true },
      { source: "/en/impulse/gewohnheiten-schlagen-strategien", destination: "/en/impulse/habits-beat-strategies", permanent: true },
      { source: "/en/impulse/integration-nach-uebernahmen", destination: "/en/impulse/why-post-merger-integration-fails", permanent: true },
      // Den Übergabe-Check gibt es nur auf Deutsch
      { source: "/en/uebergabe-check/:path*", destination: "/de/uebergabe-check/:path*", permanent: false },
      // .com -> englische Startseite auf .de
      {
        source: "/",
        has: [{ type: "host", value: "change-werkstatt-sahil.com" }],
        destination: "https://change-werkstatt-sahil.de/en",
        permanent: true, // 308
      },
      // optional: www.com -> englische Startseite auf .de
      {
        source: "/",
        has: [{ type: "host", value: "www.change-werkstatt-sahil.com" }],
        destination: "https://change-werkstatt-sahil.de/en",
        permanent: true, // 308
      },
      // optional: alle Unterpfade auf .com ebenfalls nach .de spiegeln (empfohlen)
      {
        source: "/:path*",
        has: [{ type: "host", value: "change-werkstatt-sahil.com" }],
        destination: "https://change-werkstatt-sahil.de/en/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.change-werkstatt-sahil.com" }],
        destination: "https://change-werkstatt-sahil.de/en/:path*",
        permanent: true,
      },
    ];
  },
};

module.exports = withNextIntl(nextConfig);