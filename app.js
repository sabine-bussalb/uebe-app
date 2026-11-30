/* Bussalb Vocal – das Programm der App.
   Die Übungen selbst stehen in „uebungen.txt“, nicht hier. */

"use strict";

const SPRUECHE = [
  "Bravo! Irgendwo hat gerade ein Nachbar heimlich applaudiert.",
  "Dein Duschkopf ist ab heute offiziell neidisch.",
  "Standing Ovations, zumindest von der Kaffeemaschine.",
  "Applaus, Applaus! Bitte keine Blumen auf die Bühne werfen.",
  "Callas hätte genickt. Vielleicht. Bestimmt.",
  "Das war so gut, die Zimmerpflanze hat sich zu dir gedreht.",
  "Zugabe! Na gut, erst die nächste Aufgabe.",
  "Die Stimmbänder bedanken sich und bitten um ein Glas Wasser.",
  "Notiert: Du bist heute dein eigenes Publikum. Ein begeistertes.",
  "Ein Ton wie Samt. Gut, sagen wir: wie sehr guter Cord."
];
const ALLES_GESCHAFFT = "Alles für heute geschafft. Verbeugung, bitte!";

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

let auswahl = new Set(Speicher.lesen("auswahl", []));
function heuteGeschafft() {
  const h = Speicher.lesen("heute", { datum: "", ids: [] });
  return new Set(h.datum === heute() ? h.ids : []);
}
function alsGeschafftMerken(id) {
  const s = heuteGeschafft(); s.add(id);
  Speicher.schreiben("heute", { datum: heute(), ids: [...s] });
}
function auswahlUmschalten(id) {
  auswahl.has(id) ? auswahl.delete(id) : auswahl.add(id);
  Speicher.schreiben("auswahl", [...auswahl]);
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

    if (gross.startsWith("KATEGORIE:")) {
      kategorie = zeile.slice(10).trim(); uebung = aufgabe = letztesFeld = null; continue;
    }
    if (gross.startsWith("ÜBUNG:") || gross.startsWith("UEBUNG:")) {
      const titel = zeile.slice(zeile.indexOf(":") + 1).trim();
      uebung = { titel, kategorie, singen: "", mp3: "", aufgaben: [] };
      uebungen.push(uebung); aufgabe = letztesFeld = null; continue;
    }
    if (gross.startsWith("AUFGABE") && uebung) {
      const nr = (zeile.match(/^aufgabe\s*(\d+)/i) || [])[1];
      const bereich = (zeile.match(/bereich\s*:\s*(.+)$/i) || [])[1];
      aufgabe = { nr: nr ? +nr : uebung.aufgaben.length + 1, bereich: bereich ? bereich.trim() : "", felder: {}, extra: [] };
      uebung.aufgaben.push(aufgabe); letztesFeld = null; continue;
    }

    const m = zeile.match(/^([^:]{1,30}):\s*(.*)$/);
    if (m && uebung) {
      const name = m[1].trim(), wert = m[2].trim(), klein = name.toLowerCase();
      if (!aufgabe) {
        if (klein === "mp3") uebung.mp3 = wert;
        else if (klein === "was wir singen") { uebung.singen = wert; letztesFeld = { ziel: uebung, key: "singen" }; }
        continue;
      }
      if (klein === "bereich") { aufgabe.bereich = wert; continue; }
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

  const vergeben = new Set();
  for (const u of uebungen) {
    let id = kurzname(u.mp3 ? u.mp3.replace(/\.mp3$/i, "") : u.titel);
    while (vergeben.has(id)) id += "-2";
    vergeben.add(id);
    u.id = id;
    for (const a of u.aufgaben) { a.id = id + "-" + a.nr; a.uebung = u; }
  }
  return uebungen;
}

/* ---------- Anzeige ---------- */
const $ = (sel, wo = document) => wo.querySelector(sel);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ansicht = $("#view");
let UEBUNGEN = [];
const alleAufgaben = () => UEBUNGEN.flatMap(u => u.aufgaben);
const findeAufgabe = id => alleAufgaben().find(a => a.id === id);

const PLAY = '<path d="M7 4.5v15l13-7.5z"/>';
const PAUSE = '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>';
function abspieler(u) {
  if (!u.mp3) return "";
  return `<div class="player" data-src="audio/${esc(u.mp3)}">
    <button class="play" type="button" aria-label="Aufnahme abspielen"><svg viewBox="0 0 24 24">${PLAY}</svg></button>
    <div class="track"><b>Aufnahme</b><div class="bar" role="presentation"><i></i></div><div class="time">0:00</div></div>
  </div>`;
}

function zeigeAlle() {
  let html = `<div><h1>Alle Übungen</h1></div>
    <p class="hint">Hake die Aufgaben an, die du in deiner Stunde bekommen hast. Sie erscheinen dann unter „Meine Übeliste“.</p>`;
  let kat = null;
  for (const u of UEBUNGEN) {
    if (u.kategorie !== kat) { kat = u.kategorie; html += `<div class="cat">${esc(kat)}</div>`; }
    html += `<section class="card"><h2>${esc(u.titel)}</h2>
      ${u.singen ? `<p class="hint">${esc(u.singen)}</p>` : ""}
      ${abspieler(u)}
      ${u.aufgaben.map(a => `<button type="button" class="pick" data-id="${esc(a.id)}" aria-pressed="${auswahl.has(a.id)}">
          <span class="box" aria-hidden="true">${auswahl.has(a.id) ? "✓" : ""}</span>
          <span class="txt">${a.bereich ? `<span class="area">${esc(a.bereich)}</span>` : ""}
          <span>Aufgabe ${a.nr}: ${esc(a.felder.tut || "")}</span></span></button>`).join("")}
    </section>`;
  }
  ansicht.innerHTML = html;
  ansicht.querySelectorAll(".pick").forEach(b => b.addEventListener("click", () => {
    auswahlUmschalten(b.dataset.id);
    const an = auswahl.has(b.dataset.id);
    b.setAttribute("aria-pressed", an);
    $(".box", b).textContent = an ? "✓" : "";
  }));
}

function zeigeListe() {
  const gewaehlt = alleAufgaben().filter(a => auswahl.has(a.id));
  if (!gewaehlt.length) {
    ansicht.innerHTML = `<div class="empty"><h1>Deine Übeliste ist noch leer</h1>
      <p class="hint">Such dir unter „Alle Übungen“ die Aufgaben aus, die du in deiner Stunde bekommen hast.</p>
      <a class="btn" href="#alle">Aufgaben aussuchen</a></div>`;
    return;
  }
  const geschafft = heuteGeschafft();
  const n = gewaehlt.filter(a => geschafft.has(a.id)).length;
  let html = `<div><div class="crumb">Heute</div><h1>Meine Übeliste</h1></div>
    <p class="hint">${n === gewaehlt.length ? ALLES_GESCHAFFT : `${n} von ${gewaehlt.length} Aufgaben heute geschafft`}</p>`;
  for (const u of UEBUNGEN) {
    const meine = u.aufgaben.filter(a => auswahl.has(a.id));
    if (!meine.length) continue;
    html += `<section class="card"><h2>${esc(u.titel)}</h2>${abspieler(u)}
      ${meine.map(a => `<a class="todo ${geschafft.has(a.id) ? "done" : ""}" href="#aufgabe-${esc(a.id)}">
        <span class="n" aria-hidden="true">${geschafft.has(a.id) ? "✓" : a.nr}</span>
        <span class="t">${esc(a.bereich || "Aufgabe " + a.nr)}<small>${esc(a.felder.tut || "")}</small></span></a>`).join("")}
    </section>`;
  }
  html += `<p class="hint" style="text-align:center">Neue Aufgaben bekommen? <a href="#alle" style="color:var(--gold)">Auswahl ändern</a></p>`;
  ansicht.innerHTML = html;
}

function zeigeAufgabe(a) {
  const u = a.uebung;
  const felder = FELD_REIHENFOLGE.filter(([k]) => a.felder[k]).map(([k, titel]) => [titel, a.felder[k]]).concat(a.extra.map(e => [e.name, e.wert]));
  ansicht.innerHTML = `<div><div class="crumb">${esc(u.titel)} · Aufgabe ${a.nr}</div><h1>${esc(a.bereich || "Aufgabe " + a.nr)}</h1></div>
    ${u.singen || u.mp3 ? `<section class="card">${u.singen ? `<p class="hint">${esc(u.singen)}</p>` : ""}${abspieler(u)}</section>` : ""}
    <section class="card">
      ${felder.map(([k, v]) => `<div class="field"><small>${esc(k)}</small><span>${esc(v)}</span></div>`).join("")}
    </section>
    <div class="actionbar">
      <p class="praise" id="spruch" aria-live="polite"></p>
      <div class="row"><a class="btn ghost" href="#liste" aria-label="Zurück zur Übeliste">←</a>
      <button type="button" class="btn" id="geschafft">Geschafft!</button></div>
    </div>`;
  $("#geschafft").addEventListener("click", () => {
    alsGeschafftMerken(a.id);
    const offen = alleAufgaben().filter(x => auswahl.has(x.id) && !heuteGeschafft().has(x.id));
    const s = $("#spruch");
    s.textContent = auswahl.has(a.id) && !offen.length ? ALLES_GESCHAFFT : SPRUECHE[Math.floor(Math.random() * SPRUECHE.length)];
    s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop");
    $("#geschafft").textContent = "Geschafft ✓";
    setTimeout(() => { if (location.hash === "#aufgabe-" + a.id) location.hash = "#liste"; }, 2200);
  });
}

function zeigen() {
  const h = location.hash.slice(1) || (auswahl.size ? "liste" : "alle");
  let tab = h === "alle" ? "alle" : "liste";
  if (h.startsWith("aufgabe-")) {
    const a = findeAufgabe(h.slice(8));
    if (a) zeigeAufgabe(a); else zeigeListe();
  } else if (h === "alle") zeigeAlle();
  else zeigeListe();
  for (const t of ["liste", "alle"]) {
    const link = $("#tab-" + t);
    if (t === tab) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
  }
  ansicht.scrollTop = 0;
  abspielerAktualisieren();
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
    $(".play", p).setAttribute("aria-label", laeuft ? "Pause" : "Aufnahme abspielen");
    $(".bar i", p).style.width = aktiv && audio.duration ? (audio.currentTime / audio.duration * 100) + "%" : "0";
    $(".time", p).textContent = aktiv ? zeit(audio.currentTime) + (audio.duration ? " / " + zeit(audio.duration) : "") : "0:00";
  });
}
ansicht.addEventListener("click", e => {
  const p = e.target.closest(".player");
  if (!p) return;
  if (e.target.closest(".play")) {
    if (p.dataset.src !== aktuelleQuelle()) { audio.src = p.dataset.src; audio.play().catch(() => {}); }
    else audio.paused ? audio.play().catch(() => {}) : audio.pause();
  } else if (e.target.closest(".bar") && p.dataset.src === aktuelleQuelle() && audio.duration) {
    const r = e.target.closest(".bar").getBoundingClientRect();
    audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
  }
});
["play", "pause", "timeupdate", "loadedmetadata", "ended"].forEach(ev => audio.addEventListener(ev, abspielerAktualisieren));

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
  // Auswahl aufräumen, falls Aufgaben aus der Datei entfernt wurden
  const gibt = new Set(alleAufgaben().map(a => a.id));
  auswahl = new Set([...auswahl].filter(id => gibt.has(id)));
  window.addEventListener("hashchange", zeigen);
  zeigen();
}
start();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
