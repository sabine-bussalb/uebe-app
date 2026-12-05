/* Bussalb Vocal – das Programm der App.
   Die Übungen selbst stehen in „uebungen.txt“, nicht hier. */

"use strict";

/* Die Adresse der fertigen App im Internet. Sie steht in den QR-Codes. */
const APP_ADRESSE = "https://sabine-bussalb.github.io/uebe-app/";

const SPRUECHE = [
  "Toll gemacht!",
  "Klasse! Dranbleiben lohnt sich.",
  "Jippie! 🎉",
  "Jawoll! 💪🏻",
  "Super! Weiter so!",
  "Jetzt geht's voran!"
];

/* ---------- Speichern auf dem Gerät ---------- */
const Speicher = {
  lesen(name, standard) {
    try { const w = localStorage.getItem("bv-" + name); return w ? JSON.parse(w) : standard; }
    catch (e) { return standard; }
  },
  schreiben(name, wert) {
    try { localStorage.setItem("bv-" + name, JSON.stringify(wert)); } catch (e) { /* egal */ }
  }
};
const heute = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };

let meineListe = Speicher.lesen("auswahl", []);          // Aufgaben-Kennungen in Reihenfolge
function heuteGeschafft() {
  const h = Speicher.lesen("heute", { datum: "", ids: [] });
  return new Set(h.datum === heute() ? h.ids : []);
}
function alsGeschafftMerken(id) {
  const s = heuteGeschafft(); s.add(id);
  Speicher.schreiben("heute", { datum: heute(), ids: [...s] });
  if (meineListe.includes(id)) Speicher.schreiben("zuletzt", id);   // hier geht es beim nächsten Mal weiter
}
/* Die Aufgabe nach der zuletzt geschafften (auch von gestern); nach der letzten wieder die erste. */
function weiterBei(meine) {
  const i = meine.findIndex(a => a.id === Speicher.lesen("zuletzt", ""));
  return { a: meine[(i + 1) % meine.length], schonGeuebt: i >= 0, vonVorn: i === meine.length - 1 };
}

/* ---------- Die Übungsdatei lesen ---------- */
function kurzname(text) {
  return text.toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x";
}

const FELDNAMEN = { "was du tust": "tut", "darauf achten": "achten", "hilfe": "hilfe", "ziel": "ziel", "wie oft": "wieoft" };
const FELD_REIHENFOLGE = [["tut", "Was du tust"], ["achten", "Darauf achten"], ["hilfe", "Hilfe"], ["ziel", "Ziel"], ["wieoft", "Wie oft"]];

function uebungenLesen(text) {
  const uebungen = [];
  let kategorie = "Übungen", uebung = null, aufgabe = null, letztesFeld = null;

  for (const roh of text.split(/\r?\n/)) {
    const zeile = roh.trim();
    if (!zeile || zeile.startsWith("#")) { if (!zeile) letztesFeld = null; continue; }
    const gross = zeile.toUpperCase();

    // RUBRIK: Überschrift über einer Gruppe von Übungen (früher „KATEGORIE:“ vor der ersten Aufgabe)
    if (gross.startsWith("RUBRIK:") || (gross.startsWith("KATEGORIE:") && !aufgabe)) {
      kategorie = zeile.slice(zeile.indexOf(":") + 1).trim(); uebung = aufgabe = letztesFeld = null; continue;
    }
    if (gross.startsWith("ÜBUNG:") || gross.startsWith("UEBUNG:")) {
      const titel = zeile.slice(zeile.indexOf(":") + 1).trim();
      uebung = { titel, kategorie, singen: "", mp3: "", schwerpunkt: "", aufgaben: [] };
      uebungen.push(uebung); aufgabe = letztesFeld = null; continue;
    }
    if (/^aufgabe\b/i.test(zeile) && uebung) {
      const nr = (zeile.match(/^aufgabe\s*(\d+)/i) || [])[1];
      const bereich = (zeile.match(/bereich\s*:\s*(.+)$/i) || [])[1];
      aufgabe = { nr: nr ? +nr : uebung.aufgaben.length + 1, bereich: bereich ? bereich.trim() : "", kategorien: [], etikett: "", felder: {}, extra: [] };
      uebung.aufgaben.push(aufgabe); letztesFeld = null; continue;
    }

    const m = zeile.match(/^([^:]{1,30}):\s*(.*)$/);
    if (m && uebung) {
      const name = m[1].trim(), wert = m[2].trim(), klein = name.toLowerCase();
      if (!aufgabe) {
        if (klein === "mp3") uebung.mp3 = wert;
        else if (klein === "aufgaben wie bei" || klein === "alle aufgaben wie bei") (uebung.wieBei = uebung.wieBei || []).push(wert);
        else if (klein === "schwerpunkt") uebung.schwerpunkt = wert;
        else if (klein === "kurz" || klein === "kurzname") uebung.kurz = wert;
        else if (klein === "zuerst") uebung.zuerst = (wert.match(/\d+/g) || []).map(Number);
        else if (klein === "was wir singen") { uebung.singen = wert; letztesFeld = { ziel: uebung, key: "singen" }; }
        continue;
      }
      if (klein === "bereich") { aufgabe.bereich = wert; continue; }
      if (klein === "kategorie" || klein === "kategorien") { aufgabe.kategorien = wert.split(/\s*(?:,|\bund\b)\s*/).map(k => k.trim()).filter(Boolean); continue; }
      if (klein === "etikett") { aufgabe.etikett = wert; continue; }
      if (klein === "wie oft") continue;   // wird nicht mehr angezeigt
      if (FELDNAMEN[klein]) {
        aufgabe.felder[FELDNAMEN[klein]] = wert;
        letztesFeld = { ziel: aufgabe.felder, key: FELDNAMEN[klein] };
      } else {
        const eintrag = { name, wert };
        aufgabe.extra.push(eintrag);
        letztesFeld = { ziel: eintrag, key: "wert" };
      }
      continue;
    }
    // Zeile ohne Doppelpunkt: gehört zum Feld davor
    if (letztesFeld) letztesFeld.ziel[letztesFeld.key] += (letztesFeld.ziel[letztesFeld.key] ? " " : "") + zeile;
  }

  // „Aufgaben wie bei: …“ – die Aufgaben einer anderen Übung übernehmen.
  // Mit „(nur 2–6 und 8)“ dahinter werden nur diese Nummern übernommen.
  // Es darf mehrere solche Zeilen geben, z. B. Aufgaben aus zwei Übungen.
  for (const u of uebungen) for (const wieBei of u.wieBei || []) {
    let name = wieBei, nur = null;
    const klammer = name.match(/\(([^)]*)\)\s*$/);
    if (klammer) {
      name = name.slice(0, klammer.index);
      nur = new Set();
      for (const [, von, bis] of klammer[1].matchAll(/(\d+)(?:\s*(?:-|–|bis)\s*(\d+))?/g))
        for (let n = +von; n <= +(bis || von); n++) nur.add(n);
    }
    const gesucht = kurzname(name.trim().replace(/\.mp3$/i, ""));
    const quelle = uebungen.find(q => q !== u && (kurzname(q.titel) === gesucht || kurzname(q.mp3.replace(/\.mp3$/i, "")) === gesucht));
    if (!quelle) continue;
    const eigene = new Set(u.aufgaben.map(a => a.nr));
    const kopien = quelle.aufgaben.filter(a => !eigene.has(a.nr) && (!nur || nur.has(a.nr)))
      .map(a => ({ nr: a.nr, bereich: a.bereich, kategorien: [...a.kategorien], etikett: a.etikett, felder: { ...a.felder }, extra: a.extra.map(e => ({ ...e })) }));
    u.aufgaben = kopien.concat(u.aufgaben).sort((x, y) => x.nr - y.nr);
  }

  // „Zuerst: 11, 12, 13“ – diese Aufgaben nach vorne, die übrigen der Reihe nach dahinter
  for (const u of uebungen) {
    if (!u.zuerst) continue;
    const platz = a => { const i = u.zuerst.indexOf(a.nr); return i < 0 ? 1000 + a.nr : i; };
    u.aufgaben.sort((x, y) => platz(x) - platz(y));
  }

  const vergeben = new Set();
  for (const u of uebungen) {
    let id = kurzname(u.mp3 ? u.mp3.replace(/\.mp3$/i, "") : u.titel);
    while (vergeben.has(id)) id += "-2";
    vergeben.add(id);
    u.id = id;
    u.zahl = uebungen.indexOf(u) + 1;
    // a.nr = Sabines Nummer (bleibt fest, steht im QR-Code)
    // a.zahl = die Nummer, die Schüler sehen: in jeder Übung neu ab 1
    u.aufgaben.forEach((a, i) => { a.id = id + "-" + a.nr; a.uebung = u; a.zahl = i + 1; });
  }
  return uebungen;
}

/* ---------- Übelisten als QR-Code / Link ----------
   Im Link steht nur, welche Aufgaben gemeint sind, z. B.
   ...?plan=quinte-wi.1.3.7   (Übung „quinte-wi“, Aufgaben 1, 3 und 7)
   Keine Namen, nichts Persönliches. */
function planAlsText(ids) {
  const nachUebung = new Map();
  for (const id of ids) {
    const a = findeAufgabe(id); if (!a) continue;
    if (!nachUebung.has(a.uebung.id)) nachUebung.set(a.uebung.id, []);
    nachUebung.get(a.uebung.id).push(a.nr);
  }
  return [...nachUebung].map(([u, nrn]) => u + "." + nrn.join(".")).join("_");
}
function planLesen(text) {
  const m = String(text).match(/plan[=-]([a-z0-9._-]+)/i);
  if (!m) return null;
  const ids = [];
  for (const teil of m[1].split("_")) {
    const [u, ...nrn] = teil.split(".");
    for (const nr of nrn) if (findeAufgabe(u + "-" + nr)) ids.push(u + "-" + nr);
  }
  return ids.length ? ids : null;
}
function planUebernehmen(ids) {
  meineListe = alleAufgaben().map(a => a.id).filter(id => ids.includes(id));   // Reihenfolge wie in der Datei
  Speicher.schreiben("auswahl", meineListe);
  Speicher.schreiben("plan-datum", new Date().toISOString());
  Speicher.schreiben("zuletzt", "");      // neue Liste: vorne anfangen
  hinweis = "Deine neue Übeliste ist da: " + meineListe.length + (meineListe.length === 1 ? " Aufgabe." : " Aufgaben.");
}

/* ---------- Freischaltung ----------
   Ein QR-Code von Sabine enthält „bis“ (Datum) und eine Unterschrift („sig“).
   Die Unterschrift kann nur Sabine mit ihrem geheimen Schlüssel erzeugen;
   die App prüft sie mit dem öffentlichen Teil unten. */
const PRUEF_SCHLUESSEL = {"kty":"EC","crv":"P-256","x":"OK1Qx7MaKfrqUTtA9Vs7Exv303-Be_eaxUpkElPvWCQ","y":"f5PM6oRRUb9Coi8UOE_JW5gKYequQvViuxLIVqX9Q9I"};
const ZEHNERKARTE_TAGE = 28;      // Zehnerkarte: 4 Wochen ab dem Scannen
const WARNEN_TAGE = 7;            // so viele Tage vorher erscheint ein Hinweis

const tagText = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const tagAusText = t => { const [j, m, d] = t.split("-").map(Number); return new Date(j, m - 1, d); };
const langesDatum = t => tagAusText(t).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
const b64 = {
  aus: bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  zu: text => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))
};
const zuUnterschreiben = (plan, bis) => new TextEncoder().encode("bussalb|" + (plan || "") + "|" + bis);
const ECDSA = { name: "ECDSA", namedCurve: "P-256" }, SIGNIEREN = { name: "ECDSA", hash: "SHA-256" };

let lehrerSchluessel = Speicher.lesen("lehrer-schluessel", null);   // nur auf Sabines Geräten
const istSabine = () => !!lehrerSchluessel;
const freiBis = () => Speicher.lesen("frei-bis", "");
const istFrei = () => istSabine() || (freiBis() && tagText(new Date()) <= freiBis());

function codeTeile(text) {
  const t = String(text), i = t.indexOf("?");
  const q = new URLSearchParams(i >= 0 ? t.slice(i + 1).split("#")[0] : "");
  return { plan: q.get("plan") || "", bis: q.get("bis") || "", sig: q.get("sig") || "", ziel: q.get("ziel") || "" };
}
async function codePruefen(text) {
  const { plan, bis, sig } = codeTeile(text);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bis) || !sig || !crypto.subtle) return null;
  try {
    const k = await crypto.subtle.importKey("jwk", PRUEF_SCHLUESSEL, ECDSA, false, ["verify"]);
    const ok = await crypto.subtle.verify(SIGNIEREN, k, b64.zu(sig), zuUnterschreiben(plan, bis));
    return ok ? { plan, bis } : null;
  } catch (e) { return null; }
}
async function unterschreiben(plan, bis) {
  const k = await crypto.subtle.importKey("jwk", lehrerSchluessel, ECDSA, false, ["sign"]);
  return b64.aus(await crypto.subtle.sign(SIGNIEREN, k, zuUnterschreiben(plan, bis)));
}
async function codeLink(plan, bis, ziel) {
  const sig = await unterschreiben(plan, bis);
  return APP_ADRESSE + "?" + (plan ? "plan=" + plan + "&" : "") + "bis=" + bis + (ziel ? "&ziel=" + ziel : "") + "&sig=" + sig;
}
function freischaltungBis(art) {
  const h = new Date();
  // „Nur neue Übungen“: Datum von gestern. Da nie verkürzt wird, bleibt die Freischaltung genau, wie sie ist.
  if (art === "uebungen") return tagText(new Date(h.getFullYear(), h.getMonth(), h.getDate() - 1));
  if (art === "monat") return tagText(new Date(h.getFullYear(), h.getMonth() + 2, 0));     // Ende nächster Monat
  return tagText(new Date(h.getFullYear(), h.getMonth(), h.getDate() + ZEHNERKARTE_TAGE));
}
/* Prüft einen gescannten Code und übernimmt Freischaltung und Übeliste. */
async function codeUebernehmen(text) {
  const c = await codePruefen(text);
  if (!c) return false;
  const vorher = freiBis();
  const neu = vorher > c.bis ? vorher : c.bis;           // nie verkürzen
  if (neu !== vorher && neu >= tagText(new Date())) Speicher.schreiben("frei-bis", neu);
  const z = +codeTeile(text).ziel;
  if (z >= 1 && z <= 4) Speicher.schreiben("tagesziel", z);
  const ids = c.plan ? planLesen("plan=" + c.plan) : null;
  if (ids) planUebernehmen(ids);
  else hinweis = "Deine Freischaltung gilt jetzt bis " + langesDatum(neu) + ".";
  // Willkommensgeschenk: einmalig ein Frosttag, damit die erste Woche nicht gleich an einem Tag scheitert
  if (!Speicher.lesen("frost-geschenk", false) && istFrei()) {
    const s = serieLesen(); s.frost = Math.max(s.frost, 1); serieSchreiben(s);
    Speicher.schreiben("frost-geschenk", true);
    hinweis += " Willkommensgeschenk: 1 Frosttag ❄️. Er rettet deine Serie, falls du mal einen Tag nicht zum Üben kommst.";
  }
  return true;
}

/* ---------- Hilfen ---------- */
const $ = (sel, wo = document) => wo.querySelector(sel);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ansicht = $("#view");
let UEBUNGEN = [];
let hinweis = "";
const alleAufgaben = () => UEBUNGEN.flatMap(u => u.aufgaben);
const findeAufgabe = id => alleAufgaben().find(a => a.id === id);
const meineAufgaben = () => meineListe.map(findeAufgabe).filter(Boolean);
const geladeneSkripte = {};
function ladeSkript(src) {
  return geladeneSkripte[src] || (geladeneSkripte[src] = new Promise((ok, fehler) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = fehler; document.head.appendChild(s);
  }));
}
const datumText = iso => { try { return new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "long" }); } catch (e) { return ""; } };

const schild = u => u.schwerpunkt ? `<span class="schild">${esc(u.schwerpunkt)}</span>` : "";
const PLAY = '<path d="M7 4.5v15l13-7.5z"/>';
const PAUSE = '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>';
const KAMERA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h6v2H5v4H3zm12 0h6v6h-2V5h-4zM3 15h2v4h4v2H3zm16 0h2v6h-6v-2h4zM7 7h4v4H7zm6 0h4v4h-4zm-6 6h4v4H7zm8 0h2v2h-2zm-2 2h2v2h-2zm2 2h2v-2h-2z"/></svg>';

/* ---------- Startseite: Meine Übungen ---------- */
function zeigeStart() {
  const meine = meineAufgaben();
  if (!meine.length) {
    ansicht.innerHTML = (hinweis ? `<div class="notice">${esc(hinweis)}</div>` : "") + ablaufHinweis() + `<div class="empty">
      <h1>Willkommen!</h1>
      <p class="hint">Deine Übungen bekommst du in der Gesangsstunde. Tippe auf den Knopf und halte die Kamera auf den QR-Code.</p>
      <a class="btn big" href="#scannen">${KAMERA} Übungen einscannen</a>
      <a class="link" href="#alle">Erst mal alle Übungen ansehen</a>
      ${istSabine() ? `<a class="btn ghost" href="#lehrerin">Für Sabine: Übeliste zusammenstellen</a>` : ""}</div>`;
    hinweis = "";
    return;
  }
  const geschafft = heuteGeschafft();
  const n = meine.filter(a => geschafft.has(a.id)).length;
  const alle = n === meine.length;
  const datum = Speicher.lesen("plan-datum", "");
  const weiter = weiterBei(meine);
  let html = "";
  if (hinweis) { html += `<div class="notice">${esc(hinweis)}</div>`; hinweis = ""; }
  html += ablaufHinweis() + serieKarte();
  html += `<div><div class="crumb">${datum ? "Übeliste vom " + esc(datumText(datum)) : "Deine Übeliste"}</div><h1>Deine Übungen</h1></div>
    <p class="hint">${alle ? "Alles von deiner Liste ist heute geschafft. Verbeugung, bitte!" : `${meine.length} ${meine.length === 1 ? "Aufgabe" : "Aufgaben"} auf deiner Liste.`}</p>
    <a class="btn big" href="#ueben-${esc(weiter.a.id)}">${weiter.vonVorn ? "Nochmal von vorn üben" : weiter.schonGeuebt ? "Weiter üben" : "Jetzt üben"}</a>`;
  for (const u of UEBUNGEN) {
    const hier = meine.filter(a => a.uebung === u);
    if (!hier.length) continue;
    html += `<section class="card"><div class="kopf"><div class="crumb">Übung ${u.zahl}</div><h2>${esc(u.titel)}</h2>${schild(u)}</div>
      ${hier.map(a => { const hierWeiter = weiter.schonGeuebt && a === weiter.a;
        const notiz = [geschafft.has(a.id) ? "heute geschafft" : "", hierWeiter ? "Hier geht's weiter" : ""].filter(Boolean).join(" · ");
        return `<a class="todo ${geschafft.has(a.id) ? "done" : ""} ${hierWeiter ? "weiter" : ""}" href="#ueben-${esc(a.id)}">
        <span class="n" aria-hidden="true">${geschafft.has(a.id) ? "✓" : a.zahl}</span>
        <span class="t">${esc(a.bereich || "Aufgabe " + a.zahl)}${notiz ? `<small>${notiz}</small>` : ""}</span></a>`; }).join("")}
    </section>`;
  }
  html += `<a class="btn ghost" href="#scannen">${KAMERA} Übungen einscannen</a>`;
  if (istSabine()) html += `<a class="btn ghost" href="#lehrerin">Für Sabine: Übeliste zusammenstellen</a>`;
  ansicht.innerHTML = html;
}

/* ---------- Übe-Serie ----------
   Ein Tag zählt als geübt, wenn das Tagesziel erreicht ist (Aufgaben bis zum Ende gesungen).
   Für je 7 geübte Tage gibt es einen Frosttag (höchstens 2). Fehlt ein Tag, wird automatisch
   ein Frosttag eingesetzt: Die Serie bleibt stehen. Ohne Frosttag reißt sie. */
const MEILENSTEINE = [
  [3, "Erste Probe", "🎶", "Die ersten Töne sind gesetzt. Das Ensemble ist beeindruckt."],
  [7, "Generalprobe", "🎭", "Alles sitzt, die Kostüme passen, nur der Kaffee ist kalt."],
  [14, "Premiere", "🌹", "Vorhang auf! Bereit für den großen Auftritt!"],
  [30, "Standing Ovations", "👏", "Ein ganzer Monat. Der Saal steht, und die Rosen fliegen."],
  [60, "Zugabe", "🎤", "Applaus, Applaus, der Saal tobt!"],
  [100, "Tournee", "✨", "Hundert Tage. Deine Stimme ist jetzt offiziell auf Reisen."],
  [365, "Ehrenmitglied des Hauses", "🏛️", "Ein ganzes Jahr. Dein Name steht jetzt auf einem Stuhl im Foyer."]
];
const FROST_ALLE = 7, FROST_MAX = 2;
const tagPlus = (t, n) => { const d = tagAusText(t); return tagText(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
const tagesziel = () => Speicher.lesen("tagesziel", 2);
const serieLesen = () => Object.assign({ laenge: 0, frost: 0, beste: 0, bis: "", seitFrost: 0, verlauf: {} }, Speicher.lesen("serie", {}));
function serieSchreiben(s) {
  const grenze = tagPlus(tagText(new Date()), -14);
  for (const t of Object.keys(s.verlauf)) if (t < grenze) delete s.verlauf[t];
  Speicher.schreiben("serie", s);
}
const meldungen = () => Speicher.lesen("serie-meldungen", []);
const meldungDazu = m => Speicher.schreiben("serie-meldungen", meldungen().concat([m]));
function heuteGezaehlt() { const z = Speicher.lesen("tageszaehler", { datum: "", anzahl: 0 }); return z.datum === tagText(new Date()) ? z.anzahl : 0; }

/* Beim Öffnen: Tage seit dem letzten Übetag verbuchen (Frosttag einsetzen oder Serie beenden). */
function serieAbgleichen() {
  const s = serieLesen();
  if (!s.bis || !s.laenge) return;
  const gestern = tagPlus(tagText(new Date()), -1);
  let t = tagPlus(s.bis, 1), gerettet = 0;
  while (t <= gestern) {
    if (s.frost > 0) { s.frost--; s.verlauf[t] = "frost"; s.bis = t; gerettet++; }
    else {
      if (s.laenge >= 3) meldungDazu({ art: "gerissen", laenge: s.laenge, beste: s.beste });
      s.laenge = 0; s.seitFrost = 0; s.bis = ""; s.verlauf = {}; gerettet = 0;
      break;
    }
    t = tagPlus(t, 1);
  }
  if (gerettet) meldungDazu({ art: "frost", anzahl: gerettet, laenge: s.laenge, rest: s.frost });
  serieSchreiben(s);
}

/* Nach jeder bis zum Ende gesungenen Aufgabe. */
function serieAufgabeGeschafft() {
  serieAbgleichen();
  const heute = tagText(new Date());
  const anzahl = heuteGezaehlt() + 1;
  Speicher.schreiben("tageszaehler", { datum: heute, anzahl });
  const s = serieLesen();
  if (anzahl < tagesziel() || s.bis === heute) return false;
  s.laenge = s.bis === tagPlus(heute, -1) ? s.laenge + 1 : 1;
  s.bis = heute; s.verlauf[heute] = "an"; s.beste = Math.max(s.beste, s.laenge);
  let neuerFrost = false;
  if (++s.seitFrost >= FROST_ALLE) { s.seitFrost = 0; if (s.frost < FROST_MAX) { s.frost++; neuerFrost = true; } }
  serieSchreiben(s);
  const m = MEILENSTEINE.find(x => x[0] === s.laenge);
  if (m) meldungDazu({ art: "meilenstein", tage: m[0], name: m[1], bild: m[2], text: m[3], frost: neuerFrost });
  else if (neuerFrost) hinweis = "Neuer Frosttag ❄️ für 7 Übetage. Er rettet deine Serie, falls du mal einen Tag nicht übst.";
  meldungDazu({ art: "ziel", laenge: s.laenge });
  return true;
}

function serieKarte() {
  const s = serieLesen(), ziel = tagesziel(), heute = tagText(new Date()), n = Math.min(heuteGezaehlt(), ziel);
  // Die Lichter gehen von links nach rechts an: ein Licht pro Übetag. Sind alle 7 an, gibt es einen Frosttag.
  const heuteGeuebt = s.bis === heute && s.verlauf[heute] === "an";
  const an = s.laenge && heuteGeuebt && s.seitFrost === 0 ? FROST_ALLE : s.seitFrost;
  const lichter = [...Array(FROST_ALLE)].map((_, i) =>
    `<i class="${i < an ? "an" : i === an && !heuteGeuebt ? "heute" : ""}"></i>`).join("");
  const naechster = MEILENSTEINE.find(m => m[0] > s.laenge);
  const punkte = [...Array(ziel)].map((_, i) => `<u class="${i < n ? "ok" : ""}"></u>`).join("");
  const frostText = s.frost ? `❄️ ${s.frost} Frosttag${s.frost === 1 ? "" : "e"} auf Vorrat` : "❄️ Noch kein Frosttag";
  const bisFrost = s.frost >= FROST_MAX ? "Vorrat voll" : `Nächster nach ${FROST_ALLE - s.seitFrost} Übetag${FROST_ALLE - s.seitFrost === 1 ? "" : "en"}`;
  return `<section class="serie" aria-label="Übe-Serie">
    <div class="zahl-buehne" aria-hidden="true"><div class="strahlen"></div><div class="hof"></div>
      <b class="zahl${s.laenge >= 100 ? " lang" : ""}">${s.laenge}</b>
      <i class="funkel" style="left:18%;top:14%"></i><i class="funkel" style="right:14%;top:40%;animation-delay:.9s"></i><i class="funkel" style="left:26%;bottom:4%;animation-delay:1.6s"></i></div>
    <div class="zahl-text"><b>${s.laenge === 1 ? "Tag" : "Tage"} in Folge geübt</b>
      <span>${s.laenge ? "Weiter so! So wirst du jeden Tag besser!" : s.beste ? "Einmal ist keinmal! Jetzt bloß nicht aufgeben." : "Juhu, endlich geht es los!"}</span></div>
    <div class="lichter" aria-hidden="true">${lichter}</div>
    <div class="heute">Heute: ${punkte} <span>${n >= ziel ? "Tagesziel erreicht ✓" : `${n} von ${ziel} Aufgaben`}</span></div>
    <div class="zeile"><span>${frostText}</span><span>${bisFrost}</span></div>
    ${naechster ? `<div class="zeile"><span>Nächster Meilenstein: <b>${esc(naechster[1])}</b> bei ${naechster[0]} Tagen</span></div>` : ""}
    ${s.beste > s.laenge ? `<div class="zeile"><span>Deine beste Serie: ${s.beste} Tage</span></div>` : ""}
  </section>`;
}

/* Meldungen (Meilenstein, Frosttag, Serie gerissen) einmal als Fenster zeigen. */
function meldungZeigen() {
  const liste = meldungen();
  if (!liste.length || $(".meldung")) return;
  const m = liste[0];
  let bild, titel, text, klein = "", knopf = "Weiter";
  if (m.art === "ziel") {
    bild = "🎯"; titel = "Tagesziel erreicht!"; text = "Hast du Lust, noch weiter zu üben?";
    klein = `Deine Serie: ${m.laenge} ${m.laenge === 1 ? "Tag" : "Tage"} in Folge.`;
  } else if (m.art === "meilenstein") {
    bild = m.bild; titel = m.name + "!"; text = m.text;
    klein = `${m.tage} Tage in Folge` + (m.frost ? ". Dazu gibt's einen Frosttag ❄️." : "");
  } else if (m.art === "frost") {
    bild = "❄️"; titel = "Serie eingefroren";
    text = (m.anzahl === 1 ? "Gestern war keine Probe. Ein Frosttag hat" : `An ${m.anzahl} Tagen war keine Probe. ${m.anzahl} Frosttage haben`) +
      ` deine Serie gerettet. Sie steht weiter bei ${m.laenge} ${m.laenge === 1 ? "Tag" : "Tagen"}.`;
    klein = `Noch ${m.rest} Frosttag${m.rest === 1 ? "" : "e"} auf Vorrat.`; knopf = "Auf geht's";
  } else {
    bild = "🌙"; titel = "Vorhang, Pause, neuer Akt";
    text = `Deine Serie von ${m.laenge} Tagen ist zu Ende. Macht nichts, einmal ist keinmal! Lass dich jetzt nicht unterkriegen.`;
    klein = `Deine beste Serie bisher: ${m.beste} Tage.`; knopf = "Neue Serie starten";
  }
  const d = document.createElement("div");
  d.className = "meldung"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
  d.innerHTML = `<div class="meldung-box"><div class="meldung-bild" aria-hidden="true">${bild}</div>
    ${m.art === "meilenstein" ? `<div class="crumb">${esc(klein)}</div>` : ""}
    <h2>${esc(titel)}</h2><p class="hint">${esc(text)}</p>
    ${m.art !== "meilenstein" ? `<p class="small">${esc(klein)}</p>` : ""}
    ${m.art === "ziel" ? `<div class="row"><button type="button" class="btn" data-weiter="ja">Ja, weiter üben</button>
        <button type="button" class="btn ghost" data-weiter="nein">Für heute genug</button></div>`
      : `<button type="button" class="btn">${esc(knopf)}</button>`}</div>`;
  document.querySelector(".app").appendChild(d);
  const zu = e => {
    d.remove(); Speicher.schreiben("serie-meldungen", meldungen().slice(1));
    if (e.currentTarget.dataset.weiter === "nein") location.hash = "#start";
    meldungZeigen();
  };
  d.querySelectorAll("button").forEach(b => b.addEventListener("click", zu));
  $("button", d).focus();
  // Feier passend zur Meldung
  const h2 = $("h2", d), box = $(".meldung-box", d);
  h2.animate([{ transform: "scale(.7)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: .6 }, { transform: "scale(1)" }], { duration: 500, easing: "ease-out" });
  requestAnimationFrame(() => {
    if (m.art === "ziel") Feier.konfetti(h2);
    else if (m.art === "meilenstein") {
      if (m.tage <= 7) Feier.ballons();
      else if (m.tage === 14) Feier.rosen(h2, box);
      else if (m.tage === 30 || m.tage >= 365) { Feier.rosen(h2, box); Feier.grossesFeuerwerk(); }
      else Feier.feuerwerk();
    }
  });
}

/* ---------- Gesperrt ---------- */
function ablaufHinweis() {
  if (istSabine() || !freiBis()) return "";
  const rest = Math.round((tagAusText(freiBis()) - tagAusText(tagText(new Date()))) / 864e5);
  if (rest > WARNEN_TAGE || rest < 0) return "";
  return `<div class="notice leise">Deine Freischaltung läuft ${rest === 0 ? "heute" : rest === 1 ? "morgen" : "am " + esc(langesDatum(freiBis()))} ab. In deiner nächsten Gesangsstunde bekommst du einen neuen Code.</div>`;
}
function zeigeGesperrt() {
  const war = freiBis();
  ansicht.innerHTML = (hinweis ? `<div class="notice">${esc(hinweis)}</div>` : "") + `<div class="empty">
    ${war ? `<h1>Vorhang zu</h1>
      <p class="hint">Deine Freischaltung ist am ${esc(langesDatum(war))} abgelaufen.</p>
      <p class="hint">Scanne in deiner nächsten Gesangsstunde einfach einen neuen Code, dann geht es weiter. Fragen? Melde dich gern bei Sabine.</p>`
    : `<h1>Willkommen!</h1>
      <p class="hint">Die App wird in deiner Gesangsstunde freigeschaltet. Tippe auf den Knopf und halte die Kamera auf den QR-Code, den dir Sabine zeigt.</p>`}
    <a class="btn big" href="#scannen">${KAMERA} Übungen einscannen</a>
    <a class="link small leise-link" href="#lehrerin">Für Sabine: Gerät einrichten</a></div>`;
  hinweis = "";
}

/* ---------- Üben: eine Aufgabe nach der anderen ---------- */
function zeigeUeben(a) {
  const u = a.uebung;
  const meine = meineAufgaben();
  const inListe = meine.indexOf(a);
  const naechste = inListe >= 0 ? meine[inListe + 1] : null;
  const felder = FELD_REIHENFOLGE.filter(([k]) => a.felder[k]).map(([k, t]) => [t, a.felder[k]]).concat(a.extra.map(e => [e.name, e.wert]));
  const schonGeschafft = heuteGeschafft().has(a.id);

  ansicht.innerHTML = `
    <div><div class="crumb">${inListe >= 0 ? `Aufgabe ${inListe + 1} von ${meine.length}` : esc(u.titel) + " · Aufgabe " + a.zahl}</div>
      <h1>${esc(a.bereich || "Aufgabe " + a.zahl)}</h1>${a.etikett ? `<div style="margin-top:8px">${etikettHtml(a)}</div>` : ""}</div>
    <section class="card singen">
      ${u.mp3 ? `<div class="player" data-src="audio/${esc(u.mp3)}">
        <button class="play" type="button" aria-label="Klavier abspielen"><svg viewBox="0 0 24 24">${PLAY}</svg></button>
        <div class="track"><b>${esc(u.titel)}</b>${schild(u)}<div class="bar"><i></i></div><div class="time">0:00</div></div></div>` : `<b>${esc(u.titel)}</b>`}
      <p class="small" id="status">${schonGeschafft ? "✓ Heute schon gesungen. Du kannst gern nochmal." : "Lies die Aufgabe, dann sing zur Klavierbegleitung. Ist sie zu Ende, wird die Aufgabe abgehakt."}</p>
    </section>
    ${u.mp3 && kannAufnehmen ? `<section class="card" id="selbst" aria-live="polite"></section>` : ""}
    <section class="card">
      ${u.singen ? `<div class="field"><small>Was wir singen</small><span>${esc(u.singen)}</span></div>` : ""}
      ${felder.map(([k, v]) => `<div class="field"><small>${esc(k)}</small><span>${esc(v)}</span></div>`).join("")}
    </section>
    <div class="actionbar" id="fertig" hidden>
      <div class="applaus"><b>Bravo!</b> <span id="spruch"></span></div>
      <div class="row">
        <button type="button" class="btn ghost" id="nochmal">Nochmal singen</button>
        ${naechste ? `<a class="btn" href="#ueben-${esc(naechste.id)}">Nächste Aufgabe</a>`
                   : `<a class="btn" href="#start">${inListe >= 0 ? "Fertig für heute" : "Zurück"}</a>`}
      </div>
    </div>
    <a class="link" href="${inListe >= 0 ? "#start" : "#alle"}">← Zur Übersicht</a>`;

  aktuelleAufgabe = a;
  $("#nochmal").addEventListener("click", () => {
    $("#fertig").hidden = true;
    eigene.pause();
    audio.src = "audio/" + u.mp3; audio.currentTime = 0; audio.play().catch(() => {});
  });
  // Bei „Nächste Aufgabe“ startet das Klavier nicht von selbst – erst lesen, dann singen.
  if ($("#selbst")) selbstAnzeigen(a);
}

/* ---------- Sich selbst aufnehmen ----------
   Nur die letzte Aufnahme pro Aufgabe wird aufgehoben, und nur auf diesem Gerät. */
const kannAufnehmen = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && window.indexedDB);
const eigene = new Audio();
let aufnahme = null;      // läuft gerade: { id, rekorder, strom, teile }
let eigeneUrl = null;

const Ablage = {
  db: null,
  oeffnen() {
    return this.db || (this.db = new Promise((ok, fehler) => {
      const r = indexedDB.open("bussalb-vocal", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("aufnahmen");
      r.onsuccess = () => ok(r.result); r.onerror = () => fehler(r.error);
    }));
  },
  async machen(modus, f) {
    const db = await this.oeffnen();
    return new Promise((ok, fehler) => {
      const t = db.transaction("aufnahmen", modus), r = f(t.objectStore("aufnahmen"));
      t.oncomplete = () => ok(r && r.result); t.onerror = () => fehler(t.error);
    });
  },
  lesen(id) { return this.machen("readonly", st => st.get(id)).catch(() => null); },
  speichern(id, wert) { return this.machen("readwrite", st => st.put(wert, id)).catch(() => {}); },
  loeschen(id) { return this.machen("readwrite", st => st.delete(id)).catch(() => {}); }
};

const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z"/></svg>';
const STOPP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';

async function selbstAnzeigen(a) {
  const feld = $("#selbst"); if (!feld) return;
  if (aufnahme && aufnahme.id === a.id) {
    feld.innerHTML = `<h2>Dich selbst hören</h2>
      <p class="hint aufnahme-laeuft"><span class="punkt"></span> Aufnahme läuft … sing zum Klavier.</p>
      <button type="button" class="btn rot" id="stopp">${STOPP} Aufnahme beenden</button>`;
    $("#stopp").addEventListener("click", () => { audio.pause(); aufnahmeStoppen(); });
    return;
  }
  const gespeichert = await Ablage.lesen(a.id);
  if (!document.body.contains(feld)) return;
  if (eigeneUrl) { URL.revokeObjectURL(eigeneUrl); eigeneUrl = null; }
  eigene.pause();
  let html = `<h2>Dich selbst hören</h2>`;
  if (gespeichert) {
    eigeneUrl = URL.createObjectURL(gespeichert.blob);
    const wann = new Date(gespeichert.datum);
    html += `<p class="small">Deine letzte Aufnahme: ${wann.toLocaleDateString("de-DE", { day: "numeric", month: "long" })}, ${wann.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr</p>
      <button type="button" class="btn" id="anhoeren">${'<svg viewBox="0 0 24 24" aria-hidden="true">' + PLAY + "</svg>"} Mich anhören</button>
      <div class="row"><button type="button" class="btn ghost" id="neu">${MIC} Neu aufnehmen</button>
      <button type="button" class="btn ghost klein" id="weg">Löschen</button></div>`;
  } else {
    html += `<p class="small">Nimm dich auf, während das Klavier spielt, und hör dir danach zu. Tipp: Mit Kopfhörern hörst du dich am besten.</p>
      <button type="button" class="btn rot" id="neu">${MIC} Mich aufnehmen</button>`;
  }
  html += `<p class="small" id="aufnahmehinweis"></p>`;
  feld.innerHTML = html;
  $("#neu").addEventListener("click", () => aufnahmeStarten(a));
  if ($("#weg")) $("#weg").addEventListener("click", async () => { await Ablage.loeschen(a.id); selbstAnzeigen(a); });
  if ($("#anhoeren")) {
    eigene.src = eigeneUrl;
    $("#anhoeren").addEventListener("click", () => {
      if (eigene.paused) { audio.pause(); eigene.currentTime = eigene.ended ? 0 : eigene.currentTime; eigene.play().catch(() => {}); }
      else eigene.pause();
    });
  }
}
function eigeneKnopf() {
  const k = $("#anhoeren"); if (!k) return;
  k.innerHTML = eigene.paused ? `<svg viewBox="0 0 24 24" aria-hidden="true">${PLAY}</svg> Mich anhören` : `<svg viewBox="0 0 24 24" aria-hidden="true">${PAUSE}</svg> Pause`;
}
["play", "pause", "ended"].forEach(ev => eigene.addEventListener(ev, eigeneKnopf));

async function aufnahmeStarten(a) {
  eigene.pause();
  let strom;
  try {
    strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) {
    const h = $("#aufnahmehinweis");
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (h) h.textContent = apple
      ? "Das Mikrofon ist noch nicht erlaubt. So geht's: Öffne die Einstellungen deines iPhones → Apps → Safari → Mikrofon und wähle „Fragen“. Dann diese App ganz schließen, neu öffnen und beim Aufnehmen auf „Erlauben“ tippen."
      : "Das Mikrofon ist noch nicht erlaubt. Erlaube es in den Einstellungen deines Browsers für diese Seite (meist über das Schloss-Symbol neben der Adresse) und versuch es dann noch einmal.";
    return;
  }
  const art = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
  const rekorder = art ? new MediaRecorder(strom, { mimeType: art }) : new MediaRecorder(strom);
  aufnahme = { id: a.id, rekorder, strom, teile: [] };
  rekorder.ondataavailable = e => { if (e.data && e.data.size) aufnahme && aufnahme.teile.push(e.data); };
  rekorder.onstop = async () => {
    const fertig = aufnahme; aufnahme = null;
    strom.getTracks().forEach(t => t.stop());
    if (fertig && fertig.teile.length) {
      await Ablage.speichern(fertig.id, { blob: new Blob(fertig.teile, { type: rekorder.mimeType || art || "audio/webm" }), datum: Date.now() });
    }
    if (aktuelleAufgabe && aktuelleAufgabe.id === a.id) selbstAnzeigen(a);
  };
  rekorder.start(1000);
  $("#fertig").hidden = true;
  audio.src = "audio/" + a.uebung.mp3; audio.currentTime = 0;
  audio.play().catch(() => {});
  selbstAnzeigen(a);
}
function aufnahmeStoppen() {
  if (aufnahme && aufnahme.rekorder.state !== "inactive") aufnahme.rekorder.stop();
}
let aktuelleAufgabe = null;
let feierWechsel = false;     // abwechselnd Funkenregen und Noten
function aufnahmeZuEnde() {
  const a = aktuelleAufgabe;
  if (!a || !location.hash.startsWith("#ueben-") || $(".player") === null) return;
  alsGeschafftMerken(a.id);
  const grosseMeldung = serieAufgabeGeschafft();
  if (grosseMeldung) setTimeout(meldungZeigen, 900);
  else { feierWechsel = !feierWechsel; feierWechsel ? Feier.funken() : Feier.noten(); }
  $("#spruch").textContent = SPRUECHE[Math.floor(Math.random() * SPRUECHE.length)];
  $("#status").textContent = "✓ Geschafft!";
  const f = $("#fertig"); f.hidden = false;
  f.classList.remove("pop"); void f.offsetWidth; f.classList.add("pop");
  f.scrollIntoView({ behavior: "smooth", block: "end" });
}

/* ---------- Alle Übungen ---------- */
/* ---------- Kategorien ---------- */
/* Reihenfolge der Kategorien (neue Kategorien kommen ans Ende) */
const KATEGORIEN_REIHENFOLGE = ["Stimmsitz", "Zunge", "Luftfluss", "Atmung", "Kiefer", "Stütze", "Stimmbandschluss", "Übergänge"];
const istMisch = a => /misch/i.test(a.etikett || "");
const etikettHtml = a => a.etikett ? `<span class="etikett">${esc(a.etikett)}</span>` : "";
let ansichtArt = Speicher.lesen("ansicht", "uebungen");
// Sabines Seite merkt sich ihre Ansicht getrennt und beginnt mit „Nach Kategorien“
let lehrerAnsicht = Speicher.lesen("ansicht-lehrerin", "kategorien");
// Kurzer Name einer Übung (Zeile „Kurz:“ in uebungen.txt), sonst der volle Titel
const kurzTitel = u => u.kurz || u.titel;
/* Sammelt alle Aufgaben je Kategorie. Dieselbe Aufgabe (gleiche Nummer) steht nur einmal da,
   mit allen Übungen, in denen sie vorkommt. Mischstimme-Aufgaben kommen in einen eigenen Teil. */
function kategorienListe() {
  const karte = new Map();
  for (const u of UEBUNGEN) for (const a of u.aufgaben) for (const k of a.kategorien) {
    if (!karte.has(k)) karte.set(k, new Map());
    const m = karte.get(k);
    if (!m.has(a.nr)) m.set(a.nr, []);
    m.get(a.nr).push(a);
  }
  const platz = n => { const i = KATEGORIEN_REIHENFOLGE.indexOf(n); return i < 0 ? 99 : i; };
  return [...karte].sort((x, y) => platz(x[0]) - platz(y[0])).map(([name, m]) => {
    const eintraege = [...m.values()].map(alle => ({ a: alle[0], alle }));
    return { name, slug: kurzname(name), normal: eintraege.filter(e => !istMisch(e.a)), misch: eintraege.filter(e => istMisch(e.a)) };
  });
}
function umschalterHtml(art = ansichtArt) {
  return `<div class="seg" role="group" aria-label="Sortierung">
    <button type="button" data-ansicht="uebungen" aria-pressed="${art === "uebungen"}">Nach Übungen</button>
    <button type="button" data-ansicht="kategorien" aria-pressed="${art === "kategorien"}">Nach Kategorien</button></div>`;
}
function umschalterVerdrahten(neuZeichnen, fuerSabine = false) {
  ansicht.querySelectorAll("[data-ansicht]").forEach(b => b.addEventListener("click", () => {
    if (fuerSabine) { lehrerAnsicht = b.dataset.ansicht; Speicher.schreiben("ansicht-lehrerin", lehrerAnsicht); }
    else { ansichtArt = b.dataset.ansicht; Speicher.schreiben("ansicht", ansichtArt); }
    neuZeichnen();
  }));
}
function zeigeKategorie(slug) {
  const k = kategorienListe().find(x => x.slug === slug);
  if (!k) { location.hash = "#alle"; return; }
  const eintrag = e => `<div class="ktask">${etikettHtml(e.a)}<b>${esc(e.a.bereich || "Aufgabe")}</b>
      <small>${esc(e.a.felder.tut || "")}</small>
      <div class="chips">${e.alle.map(a => `<a class="chip" href="#ueben-${esc(a.id)}">Übung ${a.uebung.zahl}</a>`).join("")}</div></div>`;
  ansicht.innerHTML = `<div><div class="crumb">Kategorie</div><h1>${esc(k.name)}</h1></div>
    <p class="hint">Tippe auf eine Übung, um die Aufgabe mit dem passenden Klavier zu üben.</p>
    ${k.normal.length ? `<section class="card">${k.normal.map(eintrag).join("")}</section>` : ""}
    ${k.misch.length ? `<div class="trenn">Nur Mischstimme</div><section class="card">${k.misch.map(eintrag).join("")}</section>` : ""}
    <a class="link" href="#alle">← Alle Kategorien</a>`;
}

function zeigeAlle() {
  let html = `<div><h1>Alle Übungen</h1></div>` + umschalterHtml();
  if (ansichtArt === "kategorien") {
    html += `<p class="hint">Tippe auf eine Kategorie.</p>` + kategorienListe().map(k =>
      `<a class="todo" href="#kategorie-${esc(k.slug)}"><span class="t">${esc(k.name)}</span>
        <span class="anzahl">${k.normal.length}${k.misch.length ? ` + <span class="etikett">Misch</span>` : ""}</span></a>`).join("");
    if (istSabine()) html += `<a class="link small" href="#lehrerin">Für Sabine: Übeliste zusammenstellen</a>`;
    ansicht.innerHTML = html; umschalterVerdrahten(zeigeAlle); return;
  }
  html += `<p class="hint">Hier findest du alle Übungen. Tippe auf eine Aufgabe, um sie zu üben.</p>`;
  let kat = null;
  for (const u of UEBUNGEN) {
    if (u.kategorie !== kat) { kat = u.kategorie; html += `<div class="cat">${esc(kat)}</div>`; }
    html += `<section class="card"><div class="kopf"><div class="crumb">Übung ${u.zahl}</div><h2>${esc(u.titel)}</h2>${schild(u)}</div>
      ${u.singen ? `<p class="hint">${esc(u.singen)}</p>` : ""}
      ${u.aufgaben.map(a => `<a class="todo" href="#ueben-${esc(a.id)}"><span class="n" aria-hidden="true">${a.zahl}</span>
        <span class="t">${esc(a.bereich || "Aufgabe " + a.zahl)}${a.etikett ? " " + etikettHtml(a) : ""}<small>${esc(a.felder.tut || "")}</small></span></a>`).join("")}
    </section>`;
  }
  if (istSabine()) html += `<a class="link small" href="#lehrerin">Für Sabine: Übeliste zusammenstellen</a>`;
  ansicht.innerHTML = html;
  umschalterVerdrahten(zeigeAlle);
}

/* ---------- Einscannen ---------- */
let kameraStrom = null;
function kameraAus() { if (kameraStrom) { kameraStrom.getTracks().forEach(t => t.stop()); kameraStrom = null; } }

let pruefeGerade = false;
async function gefunden(text) {
  if (pruefeGerade) return false;
  pruefeGerade = true;
  const ok = await codeUebernehmen(text);
  pruefeGerade = false;
  if (!ok) { const s = $("#scanstatus"); if (s) s.textContent = "Das ist leider kein gültiger Code von Sabine. Versuch es nochmal oder lass dir einen neuen zeigen."; return false; }
  kameraAus();
  location.hash = "#start";
  return true;
}

function zeigeScannen() {
  ansicht.innerHTML = `<div><h1>Übungen einscannen</h1></div>
    <p class="hint">Halte die Kamera auf den QR-Code, den dir Sabine zeigt.</p>
    <div class="scanner"><video id="video" playsinline muted></video><div class="rahmen"></div></div>
    <p class="hint" id="scanstatus" aria-live="polite">Kamera wird gestartet …</p>
    <label class="btn ghost" for="foto">Stattdessen ein Foto vom QR-Code machen</label>
    <input type="file" id="foto" accept="image/*" capture="environment" hidden>
    <a class="link" href="#start">← Abbrechen</a>`;

  $("#foto").addEventListener("change", async e => {
    const datei = e.target.files[0]; if (!datei) return;
    $("#scanstatus").textContent = "Foto wird gelesen …";
    await ladeSkript("lib/jsQR.js");
    const bild = new Image();
    bild.onload = () => {
      const c = document.createElement("canvas"), max = 1200, f = Math.min(1, max / Math.max(bild.width, bild.height));
      c.width = bild.width * f; c.height = bild.height * f;
      const ctx = c.getContext("2d"); ctx.drawImage(bild, 0, 0, c.width, c.height);
      const code = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      if (!code) $("#scanstatus").textContent = "Auf dem Foto war kein QR-Code zu erkennen. Versuch es nochmal, etwas näher dran.";
      else gefunden(code.data);
    };
    bild.src = URL.createObjectURL(datei);
  });

  (async () => {
    try {
      const [strom] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }),
        ladeSkript("lib/jsQR.js")
      ]);
      if (location.hash !== "#scannen") { strom.getTracks().forEach(t => t.stop()); return; }
      kameraStrom = strom;
      const v = $("#video"); v.srcObject = strom; await v.play();
      $("#scanstatus").textContent = "Suche QR-Code …";
      const c = document.createElement("canvas"), ctx = c.getContext("2d", { willReadFrequently: true });
      const suchen = () => {
        if (!kameraStrom || !document.body.contains(v)) return;
        if (v.videoWidth) {
          c.width = v.videoWidth; c.height = v.videoHeight; ctx.drawImage(v, 0, 0);
          const code = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: "dontInvert" });
          if (code && !pruefeGerade) { gefunden(code.data).then(ok => { if (!ok) setTimeout(() => requestAnimationFrame(suchen), 1500); }); return; }
        }
        requestAnimationFrame(suchen);
      };
      suchen();
    } catch (e) {
      $(".scanner").hidden = true;
      $("#scanstatus").textContent = "Die Kamera lässt sich hier nicht starten. Tippe auf den Knopf darunter und mach einfach ein Foto vom QR-Code.";
    }
  })();
}

/* ---------- Für Sabine: Übeliste zusammenstellen ---------- */
let lehrerAuswahl = new Set(Speicher.lesen("lehrer-auswahl", []));
let lehrerArt = Speicher.lesen("lehrer-art", "monat");
const ARTNAME = { monat: "Monatsabo", zehner: "Zehnerkarte", uebungen: "Nur neue Übungen" };
let lehrerZiel = Speicher.lesen("lehrer-ziel", 2);
function zeigeEinrichten() {
  ansicht.innerHTML = `<div><div class="crumb">Für Sabine</div><h1>Dieses Gerät einrichten</h1></div>
    <p class="hint">Hier stellst du Übelisten und Freischaltungen zusammen. Dafür braucht dieses Gerät einmalig deinen persönlichen Schlüssel.</p>
    <section class="card">
      <label class="hint" for="schluesselfeld">Füge hier den Text aus deiner Schlüssel-Datei ein:</label>
      <textarea id="schluesselfeld" rows="5" spellcheck="false" autocomplete="off"></textarea>
      <button type="button" class="btn" id="einrichten">Gerät einrichten</button>
      <p class="small" id="einrichtstatus" aria-live="polite"></p>
    </section>
    <p class="small">Der Schlüssel bleibt nur auf diesem Gerät. Gib ihn niemandem weiter, denn wer ihn hat, kann die App freischalten.</p>
    <a class="link" href="#start">← Zurück</a>`;
  $("#einrichten").addEventListener("click", async () => {
    const st = $("#einrichtstatus");
    try {
      const text = $("#schluesselfeld").value.trim();
      const jwk = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      lehrerSchluessel = { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d };
      const probe = tagText(new Date());
      const ok = await codePruefen("?bis=" + probe + "&sig=" + await unterschreiben("", probe));
      if (!ok) throw new Error("passt nicht");
      Speicher.schreiben("lehrer-schluessel", lehrerSchluessel);
      zeigeLehrerin();
    } catch (e) {
      lehrerSchluessel = Speicher.lesen("lehrer-schluessel", null);
      st.textContent = "Das hat nicht geklappt. Bitte kopiere den ganzen Text aus der Schlüssel-Datei, mit den geschweiften Klammern am Anfang und Ende.";
    }
  });
}

function zeigeLehrerin() {
  if (!istSabine()) return zeigeEinrichten();
  let html = `<div><div class="crumb">Für Sabine</div><h1>Übeliste zusammenstellen</h1></div>
    <section class="card">
      <h2>Was bekommt dein Schüler heute?</h2>
      <div role="radiogroup" aria-label="Art der Buchung" class="artwahl">
        <div class="row">
          <button type="button" class="btn ghost art" data-art="monat" aria-checked="${lehrerArt === "monat"}" role="radio">Monatsabo</button>
          <button type="button" class="btn ghost art" data-art="zehner" aria-checked="${lehrerArt === "zehner"}" role="radio">Zehnerkarte</button>
        </div>
        <button type="button" class="btn ghost art breit" data-art="uebungen" aria-checked="${lehrerArt === "uebungen"}" role="radio">Nur neue Übungen</button>
      </div>
      <p class="small" id="artinfo"></p>
    </section>
    <section class="card">
      <h2>Tagesziel für die Übe-Serie</h2>
      <div class="row" role="radiogroup" aria-label="Tagesziel">
        ${[1, 2, 3, 4].map(z => `<button type="button" class="btn ghost art zielwahl" data-ziel="${z}" role="radio" aria-checked="${lehrerZiel === z}">${lehrerZiel === z ? "✓\u00a0" : ""}${z}</button>`).join("")}
      </div>
      <p class="small">So viele Aufgaben am Tag, damit der Tag als geübt zählt.</p>
    </section>
    <p class="hint">Tippe die Aufgaben an, die dein Schüler üben soll. Dann bekommst du einen QR-Code.</p>` + umschalterHtml(lehrerAnsicht);
  if (lehrerAnsicht === "kategorien") {
    const zeile = e => `<div class="ktask"><b>${esc(e.a.bereich || "Aufgabe")}</b>
        ${e.a.felder.tut ? `<small>${esc(e.a.felder.tut)}</small>` : ""}
        <div class="chips">${e.alle.map(a => `<button type="button" class="chip wahlchip" data-id="${esc(a.id)}" aria-pressed="${lehrerAuswahl.has(a.id)}">${lehrerAuswahl.has(a.id) ? "✓ " : ""}${esc(kurzTitel(a.uebung))}</button>`).join("")}</div></div>`;
    for (const k of kategorienListe()) {
      html += `<section class="card"><h2>${esc(k.name)}</h2>${k.normal.map(zeile).join("")}
        ${k.misch.length ? `<div class="trenn">Nur Mischstimme</div>${k.misch.map(zeile).join("")}` : ""}</section>`;
    }
  } else for (const u of UEBUNGEN) {
    html += `<section class="card"><div class="kopf"><h2>${esc(u.titel)}</h2>${schild(u)}</div>
      ${u.aufgaben.map(a => `<button type="button" class="pick" data-id="${esc(a.id)}" aria-pressed="${lehrerAuswahl.has(a.id)}">
        <span class="box" aria-hidden="true">${lehrerAuswahl.has(a.id) ? "✓" : ""}</span>
        <span class="txt"><b>${esc(a.bereich || "Aufgabe")} ${etikettHtml(a)}</b><span>${esc(a.felder.tut || "")}</span></span></button>`).join("")}
    </section>`;
  }
  html += `<div class="actionbar"><div class="row">
      <button type="button" class="btn ghost" id="leeren">Leeren</button>
      <a class="btn" id="zumcode" href="#qrcode">QR-Code zeigen</a></div>
      <a class="btn ghost" id="nurverl" href="#verlaengern">Nur verlängern (Übeliste bleibt)</a></div>
    <section class="card">
      <h2>Für neue Schüler</h2>
      <p class="hint">Dieser Code führt nur zur App, ohne Übungen. Gut zum Ausdrucken oder Aufhängen.</p>
      <a class="btn ghost" href="#qrcode-app">QR-Code zur App zeigen</a>
    </section>`;
  ansicht.innerHTML = html;
  const knopf = () => {
    const n = lehrerAuswahl.size;
    $("#zumcode").textContent = n ? `QR-Code zeigen (${n})` : "QR-Code zeigen";
    $("#zumcode").classList.toggle("aus", !n);
  };
  ansicht.querySelectorAll(".pick, .wahlchip").forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.id;
    lehrerAuswahl.has(id) ? lehrerAuswahl.delete(id) : lehrerAuswahl.add(id);
    Speicher.schreiben("lehrer-auswahl", [...lehrerAuswahl]);
    const an = lehrerAuswahl.has(id);
    // dieselbe Aufgabe kann in zwei Kategorien stehen: alle passenden Knöpfe mitändern
    ansicht.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach(x => {
      x.setAttribute("aria-pressed", an);
      if (x.classList.contains("pick")) $(".box", x).textContent = an ? "✓" : "";
      else x.textContent = (an ? "✓ " : "") + x.textContent.replace(/^✓ /, "");
    });
    knopf();
  }));
  umschalterVerdrahten(zeigeLehrerin, true);
  $("#leeren").addEventListener("click", () => { lehrerAuswahl.clear(); Speicher.schreiben("lehrer-auswahl", []); zeigeLehrerin(); });
  const artZeigen = () => {
    ansicht.querySelectorAll(".art[data-art]").forEach(b => {
      const an = b.dataset.art === lehrerArt;
      b.setAttribute("aria-checked", an);
      b.textContent = (an ? "✓\u00a0" : "") + ARTNAME[b.dataset.art];
    });
    $("#artinfo").textContent = lehrerArt === "uebungen"
      ? "Die Freischaltung bleibt, wie sie ist. Dein Schüler bekommt nur die neue Übeliste."
      : "Neu gebucht: freigeschaltet bis " + langesDatum(freischaltungBis(lehrerArt)) +
        (lehrerArt === "monat" ? " (Ende nächster Monat)." : " (4 Wochen ab heute).");
    $("#nurverl").hidden = lehrerArt === "uebungen";
  };
  ansicht.querySelectorAll(".zielwahl").forEach(b => b.addEventListener("click", () => {
    lehrerZiel = +b.dataset.ziel; Speicher.schreiben("lehrer-ziel", lehrerZiel);
    ansicht.querySelectorAll(".zielwahl").forEach(x => { const an = +x.dataset.ziel === lehrerZiel; x.setAttribute("aria-checked", an); x.textContent = (an ? "✓\u00a0" : "") + x.dataset.ziel; });
  }));
  ansicht.querySelectorAll(".art[data-art]").forEach(b => b.addEventListener("click", () => { lehrerArt = b.dataset.art; Speicher.schreiben("lehrer-art", lehrerArt); artZeigen(); }));
  artZeigen();
  knopf();
}

async function qrBild(text) {
  await ladeSkript("lib/qrcode.js");
  const q = qrcode(0, "M"); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 8, margin: 4, scalable: true });
}

async function zeigeQrCode(modus) {     // "plan", "verlaengern" oder "app"
  if (!istSabine()) return zeigeEinrichten();
  const nurApp = modus === "app", nurVerl = modus === "verlaengern";
  const ids = nurVerl ? [] : alleAufgaben().map(a => a.id).filter(id => lehrerAuswahl.has(id));
  if ((modus === "plan" && !ids.length) || (nurVerl && lehrerArt === "uebungen")) { location.hash = "#lehrerin"; return; }
  const bis = freischaltungBis(lehrerArt);
  const link = nurApp ? APP_ADRESSE : await codeLink(nurVerl ? "" : planAlsText(ids), bis, lehrerZiel);
  const liste = ids.map(findeAufgabe);
  ansicht.innerHTML = `<div><div class="crumb">Für Sabine</div><h1>${nurApp ? "QR-Code zur App" : nurVerl ? "Freischaltung verlängern" : "QR-Code für die Übeliste"}</h1></div>
    ${nurApp ? "" : `<div class="notice">${lehrerArt === "uebungen" ? "Nur neue Übungen · Freischaltung bleibt, wie sie ist" : "Freigeschaltet bis " + esc(langesDatum(bis)) + " · " + ARTNAME[lehrerArt]} · Tagesziel ${lehrerZiel}</div>`}
    <div class="qr" id="qr" aria-label="QR-Code"></div>
    ${nurApp ? `<section class="card"><h2>So kommt die App aufs Handy</h2>
        <p class="hint"><b>iPhone:</b> Code mit der Kamera scannen, in Safari öffnen, unten auf Teilen tippen, dann „Zum Home-Bildschirm“.</p>
        <p class="hint"><b>Android:</b> Code scannen, in Chrome oben rechts auf ⋮ tippen, dann „Zum Startbildschirm hinzufügen“.</p></section>`
      : `<p class="hint">Der Schüler öffnet seine App, tippt auf <b>„Übungen einscannen“</b> und hält die Kamera auf diesen Code.</p>
         ${nurVerl ? `<p class="small">Die Übeliste des Schülers bleibt, wie sie ist. Nur die Freischaltung wird verlängert.</p>`
         : `<section class="card"><h2>Diese Aufgaben sind drin</h2>
         ${liste.map(a => `<p class="small">${esc(kurzTitel(a.uebung))} · ${esc(a.bereich)}</p>`).join("")}</section>`}`}
    <div class="row wrap">
      <button type="button" class="btn ghost" id="kopieren">Link kopieren</button>
      ${navigator.share ? `<button type="button" class="btn ghost" id="teilen">Link verschicken</button>` : ""}
    </div>
    <p class="small" id="linkfeld" style="word-break:break-all">${esc(link)}</p>
    ${nurApp ? "" : `<button type="button" class="btn ghost" id="selbst">Auf diesem Gerät ausprobieren</button>`}
    <a class="link" href="#lehrerin">← Zurück zur Auswahl</a>`;
  $("#qr").innerHTML = await qrBild(link);
  $("#kopieren").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(link); $("#kopieren").textContent = "Kopiert ✓"; }
    catch (e) { const r = document.createRange(); r.selectNodeContents($("#linkfeld")); getSelection().removeAllRanges(); getSelection().addRange(r); }
  });
  if ($("#teilen")) $("#teilen").addEventListener("click", () => navigator.share({ title: "Deine Übungen", text: "Deine Übungen für diese Woche:", url: link }).catch(() => {}));
  if ($("#selbst")) $("#selbst").addEventListener("click", async () => { await codeUebernehmen(link); location.hash = "#start"; });
}

/* ---------- Seitenwechsel ---------- */
function zeigen() {
  aufnahmeStoppen(); eigene.pause();
  if (location.hash !== "#scannen") kameraAus();
  if (!location.hash.startsWith("#ueben-") && !audio.paused) audio.pause();
  const h = location.hash.slice(1) || "start";
  let tab = "start";
  const immerOffen = ["scannen", "lehrerin", "qrcode", "qrcode-app", "verlaengern"];
  if (!istFrei() && !immerOffen.includes(h)) zeigeGesperrt();
  else if (h.startsWith("ueben-")) {
    const a = findeAufgabe(h.slice(6));
    if (a) { zeigeUeben(a); if (!meineListe.includes(a.id)) tab = "alle"; } else zeigeStart();
  }
  else if (h === "alle") { zeigeAlle(); tab = "alle"; }
  else if (h.startsWith("kategorie-")) { zeigeKategorie(h.slice(10)); tab = "alle"; }
  else if (h === "scannen") zeigeScannen();
  else if (h === "lehrerin") { zeigeLehrerin(); tab = ""; }
  else if (h === "qrcode") { zeigeQrCode("plan"); tab = ""; }
  else if (h === "verlaengern") { zeigeQrCode("verlaengern"); tab = ""; }
  else if (h === "qrcode-app") { zeigeQrCode("app"); tab = ""; }
  else zeigeStart();
  for (const t of ["start", "alle"]) {
    const link = $("#tab-" + t);
    if (t === tab) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
  }
  ansicht.scrollTop = 0; window.scrollTo(0, 0);
  abspielerAktualisieren();
  if (istFrei() && (tab === "start" || tab === "alle")) meldungZeigen();
}

/* ---------- Abspielen ---------- */
const audio = $("#audio");
const zeit = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
const aktuelleQuelle = () => audio.getAttribute("src") || "";

function abspielerAktualisieren() {
  ansicht.querySelectorAll(".player").forEach(p => {
    const aktiv = p.dataset.src === aktuelleQuelle();
    const laeuft = aktiv && !audio.paused;
    $(".play svg", p).innerHTML = laeuft ? PAUSE : PLAY;
    $(".play", p).setAttribute("aria-label", laeuft ? "Pause" : "Klavier abspielen");
    $(".bar i", p).style.width = aktiv && audio.duration ? (audio.currentTime / audio.duration * 100) + "%" : "0";
    $(".time", p).textContent = aktiv && audio.duration ? zeit(audio.currentTime) + " / " + zeit(audio.duration) : "0:00";
  });
}
ansicht.addEventListener("click", e => {
  const p = e.target.closest(".player");
  if (!p) return;
  if (e.target.closest(".play")) {
    if (p.dataset.src !== aktuelleQuelle()) { audio.src = p.dataset.src; }
    if (audio.paused) { eigene.pause(); if (audio.ended) audio.currentTime = 0; $("#fertig") && ($("#fertig").hidden = true); audio.play().catch(() => {}); }
    else audio.pause();
  } else if (e.target.closest(".bar") && p.dataset.src === aktuelleQuelle() && audio.duration) {
    const r = e.target.closest(".bar").getBoundingClientRect();
    audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
  }
});
["play", "pause", "timeupdate", "loadedmetadata"].forEach(ev => audio.addEventListener(ev, abspielerAktualisieren));
audio.addEventListener("ended", () => { abspielerAktualisieren(); aufnahmeStoppen(); aufnahmeZuEnde(); });

/* ---------- Start ---------- */
async function start() {
  try {
    const antwort = await fetch("uebungen.txt", { cache: "no-cache" });
    if (!antwort.ok) throw new Error(antwort.status);
    UEBUNGEN = uebungenLesen(await antwort.text());
  } catch (e) {
    ansicht.innerHTML = `<div class="error">Die Übungen konnten gerade nicht geladen werden. Prüfe deine Internetverbindung und öffne die App noch einmal.</div>`;
    return;
  }
  // Passt ein gespeicherter Lehrerinnen-Schlüssel nicht mehr (z. B. nach einem Austausch)? Dann entfernen.
  if (lehrerSchluessel) {
    let passt = false;
    try { const t = tagText(new Date()); passt = !!(await codePruefen("?bis=" + t + "&sig=" + await unterschreiben("", t))); } catch (e) { }
    if (!passt) { lehrerSchluessel = null; try { localStorage.removeItem("bv-lehrer-schluessel"); } catch (e) { } }
  }
  // Aufräumen, falls Aufgaben aus der Datei entfernt wurden
  meineListe = meineListe.filter(id => findeAufgabe(id));
  lehrerAuswahl = new Set([...lehrerAuswahl].filter(id => findeAufgabe(id)));

  // Mit einem Link von Sabine geöffnet? Dann Freischaltung und Übeliste übernehmen.
  if (location.search.includes("sig=")) {
    if (!(await codeUebernehmen(location.search))) hinweis = "Dieser Link ist leider nicht gültig. Bitte lass dir von Sabine einen neuen geben.";
    history.replaceState(null, "", location.pathname + "#start");
  }
  serieAbgleichen();
  window.addEventListener("hashchange", zeigen);
  zeigen();
}
start();

if ("serviceWorker" in navigator && location.protocol === "https:" && location.hostname.endsWith("github.io")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
