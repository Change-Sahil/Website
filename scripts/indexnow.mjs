// Meldet alle Adressen aus der Sitemap per IndexNow an Bing, Yandex, Seznam und Naver.
// Aufruf nach einer Veröffentlichung:  node scripts/indexnow.mjs
// Optional nur einzelne Adressen:      node scripts/indexnow.mjs https://change-werkstatt-sahil.de/de/services
// Der Schlüssel ist öffentlich (liegt als Datei im public-Ordner), das ist bei IndexNow so vorgesehen.
const HOST = "change-werkstatt-sahil.de";
const KEY = "8693614e9fe58d06c76174602d8b41f4";
const BASE = `https://${HOST}`;

let urls = process.argv.slice(2);
if (!urls.length) {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  urls = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))];
}
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${urls.length} Adressen gemeldet, Antwort ${res.status} ${res.statusText}`);
if (res.status >= 400) console.log(await res.text());
