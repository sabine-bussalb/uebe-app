/* Sorgt dafür, dass die App auch ohne Internet startet.
   Immer zuerst frisch aus dem Netz laden, damit neue Übungen sofort erscheinen.
   Nur wenn kein Netz da ist, wird die zuletzt gespeicherte Fassung genommen. */
const SPEICHER = "bussalb-vocal-v11";
const GRUNDDATEIEN = ["./", "index.html", "style.css", "feier.js", "app.js", "uebungen.txt", "manifest.webmanifest",
  "fonts/dm-serif-display.woff2", "fonts/figtree.woff2", "fonts/parisienne-ziffern.woff2", "icons/bussalb-192.png",
  "lib/qrcode.js", "lib/jsQR.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(GRUNDDATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(namen => Promise.all(namen.filter(n => n !== SPEICHER).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Aufnahmen direkt abspielen lassen (Vor- und Zurückspulen braucht das)
  if (req.headers.has("range") || req.url.endsWith(".mp3")) return;
  e.respondWith(
    fetch(req).then(antwort => {
      if (antwort.ok) { const kopie = antwort.clone(); caches.open(SPEICHER).then(c => c.put(req, kopie)); }
      return antwort;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
