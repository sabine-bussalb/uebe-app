/* Lässt den Merkzettel ohne Internet starten.
   WICHTIG: Bei JEDER Änderung am Merkzettel diese Zahl um 1 erhöhen,
   sonst kommt die Änderung nicht auf dem iPhone an. */
const VERSION = 1;

const VORNE = "merkzettel-v";
const SPEICHER = VORNE + VERSION;
const DATEIEN = ["./", "style.css", "app.js", "manifest.webmanifest",
  "icons/merkzettel-180.png", "icons/merkzettel-192.png", "icons/merkzettel-512.png"];

const holen = async () => (await caches.open(SPEICHER)).addAll(DATEIEN.map(d => new Request(d, { cache: "reload" })));

self.addEventListener("install", e => e.waitUntil(holen().then(() => self.skipWaiting())));

self.addEventListener("activate", e => e.waitUntil((async () => {
  // Nur eigene alte Fassungen löschen: Unter derselben Adresse liegen auch andere Apps.
  for (const name of await caches.keys()) if (name.startsWith(VORNE) && name !== SPEICHER) await caches.delete(name);
  await self.clients.claim();
})()));

/* Die Übe-App räumt bei ihren Updates auch fremde Offline-Speicher weg.
   Deshalb bei jedem Start nachsehen und Fehlendes neu holen. */
self.addEventListener("message", e => {
  if (e.data !== "pruefen") return;
  if (e.ports[0]) e.ports[0].postMessage(VERSION);
  e.waitUntil((async () => {
    const c = await caches.open(SPEICHER);
    const da = await Promise.all(DATEIEN.map(d => c.match(d)));
    if (da.some(x => !x)) await holen().catch(() => { });
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(SPEICHER);
    const treffer = await c.match(req.mode === "navigate" ? "./" : req, { ignoreSearch: true });
    return treffer || fetch(req);
  })());
});
