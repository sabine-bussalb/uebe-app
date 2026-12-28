"use strict";
/* Merkzettel – Aufmachen, reinschreiben, fertig.

   Wie eine Notiz gespeichert wird (nur auf diesem Gerät):
   1. Bei jedem Buchstaben sofort eine Sicherheitskopie (localStorage).
   2. Direkt danach in die eigentliche Ablage (IndexedDB).
   3. Erst wenn die Ablage „fertig“ meldet, verschwindet die Sicherheitskopie.
   Wird die App dazwischen beendet, holt der nächste Start die Kopie zurück.

   Eine Notiz: { id, text, erstellt, geaendert, angeheftet, weggelegt }
   (Zeiten in Millisekunden; weggelegt = Zeitpunkt oder null)
   ACHTUNG: Name und Version der Ablage nicht leichtfertig ändern,
   sonst sind vorhandene Notizen nicht mehr sichtbar. */

const $ = id => document.getElementById(id);
const ABLAGE = "merkzettel", FACH = "notizen", KOPIE = "merkzettel-kopie:";

const notizen = new Map();      // alle Notizen, id -> Notiz
let offen = new Map();          // noch zu schreiben, id -> Notiz (oder null = löschen)
let unterwegs = new Map();      // wird gerade geschrieben
let aktuell = null;             // Notiz, die gerade oben im großen Feld entsteht
let bearbeitet = null;          // Notiz, wie sie beim Antippen aussah
let geladen = false;

const istLeer = t => !t.trim();
const neueId = () => crypto.randomUUID ? crypto.randomUUID()
  : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);

/* ---------- Ablage ---------- */
let dbVersprechen = null;
function ablage() {
  if (!dbVersprechen) {
    dbVersprechen = new Promise((ok, fehler) => {
      const r = indexedDB.open(ABLAGE, 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains(FACH)) r.result.createObjectStore(FACH, { keyPath: "id" });
      };
      r.onsuccess = () => {
        const db = r.result;
        db.onclose = () => { dbVersprechen = null; };
        db.onversionchange = () => { db.close(); dbVersprechen = null; };
        ok(db);
      };
      r.onerror = () => fehler(r.error);
    });
    dbVersprechen.catch(() => { dbVersprechen = null; });
  }
  return dbVersprechen;
}

async function vorgang(art, tun) {
  const db = await ablage();
  return new Promise((ok, fehler) => {
    let t;
    try { t = db.transaction(FACH, art, { durability: "strict" }); }
    catch (e) { dbVersprechen = null; fehler(e); return; }   // Verbindung verloren: nächstes Mal neu öffnen
    const ergebnis = tun(t.objectStore(FACH));
    t.oncomplete = () => ok(ergebnis);
    t.onabort = t.onerror = () => { dbVersprechen = null; fehler(t.error); };
  });
}

const funk = "BroadcastChannel" in window ? new BroadcastChannel("merkzettel") : null;
if (funk) funk.onmessage = () => laden();       // in einem zweiten Fenster wurde etwas geändert

/* Speichert (oder löscht bei null). Die Sicherheitskopie entsteht sofort. */
function merken(id, notiz) {
  if (notiz) {
    const vorher = notizen.get(id);
    notiz.geaendert = Math.max(Date.now(), vorher ? vorher.geaendert + 1 : 0);
    notizen.set(id, notiz);
    try { localStorage.setItem(KOPIE + id, JSON.stringify(notiz)); } catch (e) { /* Ablage speichert trotzdem */ }
  } else {
    notizen.delete(id);
    try { localStorage.removeItem(KOPIE + id); } catch (e) { /* egal */ }
  }
  offen.set(id, notiz);
  schreiben();
}

let schreibt = false, erneut = 0;
async function schreiben() {
  if (schreibt) return;
  schreibt = true;
  clearTimeout(erneut);
  while (offen.size) {
    unterwegs = offen; offen = new Map();
    try {
      await vorgang("readwrite", fach => {
        for (const [id, n] of unterwegs) n ? fach.put(n) : fach.delete(id);
      });
      for (const [id, n] of unterwegs) {
        if (!n) continue;
        try { if (localStorage.getItem(KOPIE + id) === JSON.stringify(n)) localStorage.removeItem(KOPIE + id); } catch (e) { /* egal */ }
      }
      unterwegs = new Map();
      warnen("");
      if (funk) funk.postMessage("neu");
    } catch (e) {
      for (const [id, n] of unterwegs) if (!offen.has(id)) offen.set(id, n);
      unterwegs = new Map();
      warnen("Das Speichern klappt gerade nicht. Bitte lass die App offen und kopiere deinen Text zur Sicherheit. Ich versuche es weiter.");
      erneut = setTimeout(schreiben, 2000);
      break;
    }
  }
  schreibt = false;
  statusZeigen();
}

async function laden() {
  let alle;
  try {
    alle = await vorgang("readonly", fach => fach.getAll());
  } catch (e) {
    warnen("Deine Notizen lassen sich gerade nicht laden. Sie sind nicht gelöscht. Bitte schließ die App und öffne sie noch einmal.");
    return;
  }
  notizen.clear();
  for (const n of alle.result) notizen.set(n.id, n);
  // Was noch nicht fertig geschrieben ist, gilt vor dem Stand der Ablage
  for (const m of [unterwegs, offen]) for (const [id, n] of m) n ? notizen.set(id, n) : notizen.delete(id);
  if (!geladen) { geladen = true; kopienZurueckholen(); }
  zeigen();
}

function kopienZurueckholen() {
  let schluessel = [];
  try { schluessel = Object.keys(localStorage).filter(k => k.startsWith(KOPIE)); } catch (e) { return; }
  for (const k of schluessel) {
    let n = null;
    try { n = pruefen(JSON.parse(localStorage.getItem(k))); } catch (e) { /* unlesbar: liegen lassen */ }
    if (!n || offen.has(n.id) || unterwegs.has(n.id)) continue;
    const da = notizen.get(n.id);
    if (!da || da.geaendert < n.geaendert) merken(n.id, n);
    else localStorage.removeItem(k);
  }
}

/* Prüft eine Notiz aus einer Datei oder Sicherheitskopie. */
function pruefen(n) {
  if (!n || typeof n !== "object" || typeof n.id !== "string" || !n.id) return null;
  if (typeof n.text !== "string" || istLeer(n.text)) return null;
  const zeit = z => typeof z === "number" && !isNaN(new Date(z));
  if (!zeit(n.erstellt)) return null;
  return { id: n.id, text: n.text, erstellt: n.erstellt,
    geaendert: zeit(n.geaendert) ? n.geaendert : n.erstellt,
    angeheftet: n.angeheftet === true, weggelegt: zeit(n.weggelegt) ? n.weggelegt : null };
}

/* ---------- Schreiben ---------- */
function neuesFeldSpeichern() {
  const text = $("neu").value;
  if (istLeer(text)) {
    if (aktuell) { const id = aktuell; aktuell = null; merken(id, null); }
  } else if (!aktuell) {
    aktuell = neueId();
    merken(aktuell, { id: aktuell, text, erstellt: Date.now(), angeheftet: false, weggelegt: null });
  } else {
    const n = notizen.get(aktuell);
    if (!n || n.text !== text) {
      merken(aktuell, { erstellt: Date.now(), angeheftet: false, weggelegt: null, ...n, id: aktuell, text });
    }
  }
  statusZeigen();
}

function altesFeldSpeichern() {
  if (!bearbeitet) return;
  const text = $("alt").value, jetzt = notizen.get(bearbeitet.id) || bearbeitet;
  // Ganz leer gemacht? Dann bleibt die alte Fassung bei den weggelegten Notizen erhalten.
  const soll = istLeer(text)
    ? { text: bearbeitet.text, weggelegt: bearbeitet.weggelegt || jetzt.weggelegt || Date.now() }
    : { text, weggelegt: bearbeitet.weggelegt };
  if (soll.text !== jetzt.text || soll.weggelegt !== jetzt.weggelegt) merken(bearbeitet.id, { ...jetzt, ...soll });
}

function allesSpeichern() { neuesFeldSpeichern(); altesFeldSpeichern(); }

/* Der Gedanke ist abgeschlossen: Feld leeren, die Notiz steht jetzt in der Liste. */
function abschliessen() {
  neuesFeldSpeichern();
  aktuell = null;
  $("neu").value = "";
  $("neu").scrollTop = 0;
  statusZeigen();
}

function statusZeigen() {
  $("status").textContent = !aktuell ? "" : offen.size || unterwegs.size ? "Speichert …" : "Gespeichert ✓";
}

for (const was of ["input", "compositionend", "change", "blur"]) {
  $("neu").addEventListener(was, neuesFeldSpeichern);
  $("alt").addEventListener(was, altesFeldSpeichern);
}

$("naechster").addEventListener("click", () => {
  $("neu").blur();              // beendet ein laufendes Diktat, damit das letzte Wort noch mitkommt
  abschliessen();
  zeigen();
  $("neu").focus();
});

/* ---------- App verlassen und zurückkommen ---------- */
function verlassen() {
  allesSpeichern();
  document.body.classList.add("verlassen");
}
function zurueckgekehrt() {
  allesSpeichern();             // falls das Diktat nach dem Verlassen noch etwas nachgereicht hat
  abschliessen();
  bearbeitet = null;
  $("alt").value = "";
  if ($("frage").open) $("frage").close();
  sucheLeeren();
  seite("start");
  scrollTo(0, 0);
  document.body.classList.remove("verlassen");
  zeigen();
  laden();
  if (offen.size) schreiben();
  if (matchMedia("(pointer: fine)").matches) $("neu").focus();
}
document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" ? verlassen() : zurueckgekehrt());
addEventListener("pagehide", verlassen);
addEventListener("pageshow", e => { if (e.persisted) zurueckgekehrt(); });

/* ---------- Seiten ---------- */
function seite(name) {
  for (const s of ["start", "bearbeiten", "weggelegt"]) $("seite-" + s).hidden = s !== name;
}
let zurueckZu = "start", rollstand = 0;

function oeffnen(n) {
  zurueckZu = $("seite-weggelegt").hidden ? "start" : "weggelegt";
  rollstand = scrollY;
  bearbeitet = { ...n };
  meldungWeg();
  $("alt").value = n.text;
  seite("bearbeiten");
  scrollTo(0, 0);
  $("alt").scrollTop = 0;
}
$("fertig").addEventListener("click", () => {
  $("alt").blur();
  altesFeldSpeichern();
  const vorher = bearbeitet, geleert = istLeer($("alt").value);
  bearbeitet = null;
  $("alt").value = "";
  seite(zurueckZu);
  zeigen();
  scrollTo(0, rollstand);
  if (geleert && vorher && !vorher.weggelegt) {
    melden("Leere Notiz: Die alte Fassung liegt bei den weggelegten.", () => aendern(vorher.id, { weggelegt: null }));
  }
});
$("zu-weggelegt").addEventListener("click", () => { meldungWeg(); seite("weggelegt"); zeigen(); scrollTo(0, 0); });
$("weggelegt-zurueck").addEventListener("click", () => { meldungWeg(); seite("start"); zeigen(); scrollTo(0, 0); });

/* Schreibfeld beim Bearbeiten endet über der Tastatur */
function sichthoehe() {
  const v = window.visualViewport;
  document.documentElement.style.setProperty("--sicht", (v ? v.height : innerHeight) + "px");
}
if (window.visualViewport) visualViewport.addEventListener("resize", sichthoehe);
addEventListener("resize", sichthoehe);

/* ---------- Liste ---------- */
const zwei = z => String(z).padStart(2, "0");
const tagVon = z => { const d = new Date(z); return d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate()); };
const uhrzeit = z => new Date(z).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr";
const datum = z => new Date(z).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
function tagesname(z) {
  const gestern = new Date(); gestern.setDate(gestern.getDate() - 1);
  const t = tagVon(z);
  return t === tagVon(Date.now()) ? "Heute" : t === tagVon(gestern) ? "Gestern" : datum(z);
}

function bau(art, klasse, text) {
  const e = document.createElement(art);
  if (klasse) e.className = klasse;
  if (text !== undefined) e.textContent = text;
  return e;
}
function knopf(text, tun, klasse) {
  const k = bau("button", klasse, text);
  k.addEventListener("click", tun);
  return k;
}
function aendern(id, was) {
  const n = notizen.get(id);
  if (n) { merken(id, { ...n, ...was }); zeigen(); }
}

function karte(n, mitTag, mitSchild) {
  const k = bau("article", "notiz");
  const t = knopf("", () => oeffnen(notizen.get(n.id) || n), "text");
  const zeit = bau("span", "leise", (mitTag ? tagesname(n.erstellt) + ", " : "") + uhrzeit(n.erstellt));
  t.append(zeit);
  if (mitSchild && n.weggelegt) t.append(" ", bau("span", "schild", "Weggelegt"));
  t.append(bau("span", "worte", n.text.trim()));
  const kn = bau("div", "knoepfe");
  if (n.weggelegt) {
    kn.append(
      knopf("Zurückholen", () => { aendern(n.id, { weggelegt: null }); melden("Die Notiz ist wieder in deiner Liste."); }),
      knopf("Endgültig löschen", () => loeschenFragen(n), "gefahr"));
  } else {
    kn.append(
      knopf(n.angeheftet ? "Lösen" : "Anheften", () => aendern(n.id, { angeheftet: !n.angeheftet })),
      knopf("Weglegen", () => {
        if (document.activeElement) document.activeElement.blur();   // Tastatur zu, damit „Rückgängig“ zu sehen ist
        aendern(n.id, { weggelegt: Date.now() });
        melden("Weggelegt.", () => aendern(n.id, { weggelegt: null }));
      }));
  }
  k.append(t, kn);
  return k;
}

function gruppen(ziel, liste, mitSchild) {
  let letzte = null;
  for (const n of liste) {
    const name = tagesname(n.erstellt);
    if (name !== letzte) { ziel.append(bau("h2", "", name)); letzte = name; }
    ziel.append(karte(n, false, mitSchild));
  }
}

const suchform = t => t.normalize("NFC").toLocaleLowerCase("de").replace(/ß/g, "ss");

function zeigen() {
  const alle = [...notizen.values()].filter(n => n.id !== aktuell).sort((a, b) => b.erstellt - a.erstellt);
  const weg = alle.filter(n => n.weggelegt);
  const woerter = suchform($("suchwort").value).split(/\s+/).filter(Boolean), tag = $("suchtag").value;
  const ziel = document.createDocumentFragment();

  if (woerter.length || tag) {
    const treffer = alle.filter(n => {
      const t = suchform(n.text);
      return woerter.every(w => t.includes(w)) && (!tag || tagVon(n.erstellt) === tag);
    });
    ziel.append(bau("h2", "", !treffer.length ? "Nichts gefunden" : treffer.length === 1 ? "1 Notiz gefunden" : treffer.length + " Notizen gefunden"));
    gruppen(ziel, treffer, true);
  } else {
    const da = alle.filter(n => !n.weggelegt), oben = da.filter(n => n.angeheftet);
    if (oben.length) ziel.append(bau("h2", "", "Angeheftet"), ...oben.map(n => karte(n, true)));
    gruppen(ziel, da.filter(n => !n.angeheftet));
  }
  $("liste").replaceChildren(ziel);
  $("suche-ende").hidden = !woerter.length && !tag;
  $("zu-weggelegt").textContent = "Weggelegte Notizen" + (weg.length ? " (" + weg.length + ")" : "");

  if (!$("seite-weggelegt").hidden) {
    const z = document.createDocumentFragment();
    if (!weg.length) z.append(bau("h2", "", "Hier liegt gerade nichts."));
    gruppen(z, weg);
    $("liste-weggelegt").replaceChildren(z);
  }
}

function sucheLeeren() { $("suchwort").value = ""; $("suchtag").value = ""; }
$("suchwort").addEventListener("input", zeigen);
$("suchwort").addEventListener("keydown", e => { if (e.key === "Enter") $("suchwort").blur(); });
$("suchtag").addEventListener("input", zeigen);
$("suchtag").addEventListener("change", zeigen);
$("suche-ende").addEventListener("click", () => { sucheLeeren(); zeigen(); });

/* ---------- Endgültig löschen ---------- */
let zuLoeschen = null;
function loeschenFragen(n) {
  zuLoeschen = n.id;
  $("frage").querySelector("blockquote").textContent = n.text.trim();
  $("frage").showModal();
}
$("frage-nein").addEventListener("click", () => $("frage").close());
$("frage-ja").addEventListener("click", () => {
  const id = zuLoeschen;
  $("frage").close();
  if (id) { merken(id, null); zeigen(); melden("Endgültig gelöscht."); }
});
$("frage").addEventListener("close", () => { zuLoeschen = null; });

/* ---------- Meldungen ---------- */
let meldungsuhr = 0;
function melden(text, rueckgaengig) {
  const m = $("meldung"), k = m.querySelector("button");
  m.querySelector("span").textContent = text;
  k.hidden = !rueckgaengig;
  k.onclick = () => { meldungWeg(); rueckgaengig(); };
  m.hidden = false;
  clearTimeout(meldungsuhr);
  meldungsuhr = setTimeout(meldungWeg, rueckgaengig ? 8000 : 5000);
}
function meldungWeg() { clearTimeout(meldungsuhr); $("meldung").hidden = true; }
function warnen(text) { $("warnung").textContent = text; $("warnung").hidden = !text; }

/* ---------- Sicherung ---------- */
$("sichern").addEventListener("click", async () => {
  allesSpeichern();
  if (!geladen) { melden("Einen Moment, deine Notizen werden noch geladen."); return; }
  if (!notizen.size) { melden("Es gibt noch keine Notizen zum Sichern."); return; }
  const jetzt = new Date();
  const inhalt = JSON.stringify({ app: "Merkzettel", format: 1, gesichert: jetzt.toISOString(), notizen: [...notizen.values()] }, null, 1);
  const name = "Merkzettel-Sicherung-" + tagVon(jetzt) + "-" + zwei(jetzt.getHours()) + zwei(jetzt.getMinutes()) + ".json";
  const datei = new File([inhalt], name, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [datei] })) {
    try { await navigator.share({ files: [datei] }); melden("Sicherung weitergegeben."); return; }
    catch (e) { if (e.name === "AbortError") { melden("Abgebrochen. Es wurde keine Sicherung gespeichert."); return; } }
  }
  // Ohne Teilen-Menü (z. B. am Computer): normal herunterladen
  const a = document.createElement("a");
  a.href = URL.createObjectURL(datei);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  melden("Die Sicherung liegt bei deinen Downloads.");
});

$("einlesen").addEventListener("click", () => $("datei").click());
$("datei").addEventListener("change", async () => {
  const datei = $("datei").files[0];
  if (!datei) return;
  let roh;
  try {
    const inhalt = JSON.parse(await datei.text());
    if (inhalt.app !== "Merkzettel" || !Array.isArray(inhalt.notizen)) throw 0;
    roh = inhalt.notizen;
  } catch (e) { melden("Das ist keine Sicherung vom Merkzettel. Es wurde nichts verändert."); return; }
  finally { $("datei").value = ""; }

  const gut = new Map();
  for (const r of roh) { const n = pruefen(r); if (n && !gut.has(n.id)) gut.set(n.id, n); }
  let neu = 0;
  try {
    allesSpeichern();
    await vorgang("readwrite", fach => {
      for (const n of gut.values()) {
        if (notizen.has(n.id)) continue;                       // vorhandene nie anfassen
        const frage = fach.getKey(n.id);
        frage.onsuccess = () => { if (frage.result === undefined) { fach.add(n); neu++; } };
      }
    });
  } catch (e) { melden("Das Einlesen hat nicht geklappt. Deine Notizen sind unverändert."); return; }
  await laden();
  if (funk) funk.postMessage("neu");
  const schonDa = gut.size - neu, kaputt = roh.length - gut.size;
  melden((neu === 1 ? "1 Notiz ergänzt." : neu + " Notizen ergänzt.")
    + (schonDa ? " " + schonDa + (schonDa === 1 ? " war" : " waren") + " schon da." : "")
    + (kaputt ? " " + kaputt + " nicht lesbar." : ""));
});

/* ---------- Start ---------- */
$("neu").value = "";
sucheLeeren();
sichthoehe();
zeigen();
laden();
if (matchMedia("(pointer: fine)").matches) $("neu").focus();

const vomHomeBildschirm = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
$("safari-hinweis").hidden = !(/iPhone|iPad/.test(navigator.userAgent) && !vomHomeBildschirm);

(async () => {
  let fest = false;
  try { fest = await navigator.storage.persisted() || await navigator.storage.persist(); } catch (e) { /* kennt das Gerät nicht */ }
  const info = version => {
    $("info").textContent = "Deine Notizen liegen nur auf diesem Gerät."
      + (fest ? " Dauerhafter Speicher: zugesagt." : " Dauerhafter Speicher: nicht zugesagt, bitte regelmäßig sichern.")
      + (version ? " Version " + version + "." : "");
  };
  info();
  if ("serviceWorker" in navigator) {
    try {
      const anmeldung = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") anmeldung.update().catch(() => { });
      });
      const bereit = await navigator.serviceWorker.ready;
      const kanal = new MessageChannel();
      kanal.port1.onmessage = e => info(e.data);
      bereit.active.postMessage("pruefen", [kanal.port2]);    // repariert auch den Offline-Speicher
    } catch (e) { /* ohne Internet beim allerersten Start */ }
  }
})();
