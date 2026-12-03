/* Erzeugt Aufgaben-Uebersicht.pdf aus uebungen.txt (für Sabine, zum Ausdrucken).
   Aufruf im Projektordner:  node werkzeuge/uebersicht.js
   Braucht Playwright mit Chromium. Gehört nicht zur App selbst. */

const fs = require("fs"), path = require("path");
const wurzel = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(wurzel, "app.js"), "utf8");
const code = src.slice(src.indexOf("function kurzname"), src.indexOf("/* ---------- Übelisten"));
const U = new Function(code + "; return uebungenLesen;")()(fs.readFileSync(path.join(wurzel, "uebungen.txt"), "utf8"));

const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const aufg = new Map();
for (const u of U) for (const a of u.aufgaben) { if (!aufg.has(a.nr)) aufg.set(a.nr, { a, in: [] }); aufg.get(a.nr).in.push(u); }
const nrn = [...aufg.keys()].sort((x, y) => x - y);
const heute = new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
const schrift = n => "file://" + path.join(wurzel, "fonts", n);

let h = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${schrift("dm-serif-display.woff2")})}
@font-face{font-family:F;src:url(${schrift("figtree.woff2")});font-weight:300 900}
body{font-family:F,sans-serif;color:#2a1230;font-size:10.5pt;line-height:1.4;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1{font-family:D;font-weight:400;font-size:26pt;margin:0 0 2mm}
h2{font-family:D;font-weight:400;font-size:17pt;margin:8mm 0 3mm;color:#8a2f4d;break-after:avoid}
.stand{color:#6c6170;margin:0 0 5mm}
table{width:100%;border-collapse:collapse;margin-bottom:2mm}
td,th{border-bottom:.3mm solid #e1d6e0;padding:1.6mm 2mm;vertical-align:top;text-align:left}
th{font-size:9pt;text-transform:uppercase;letter-spacing:.05em;color:#6c6170}
td.nr{font-weight:800;color:#8a2f4d;white-space:nowrap;width:12mm}
.auf{border:.35mm solid #e1d6e0;border-radius:3mm;padding:3mm 4mm;margin:0 0 3mm;break-inside:avoid}
.kopf{display:flex;gap:3mm;align-items:baseline;flex-wrap:wrap}
.kopf b.n{font-family:D;font-weight:400;font-size:16pt;color:#8a2f4d}
.kopf b.t{font-size:12pt}
.et{font-size:8pt;font-weight:800;background:#8a2f4d;color:#fff;border-radius:9mm;padding:.4mm 2.2mm}
.kat{font-size:9pt;color:#6c6170}
.f{margin:1.2mm 0 0}.f i{font-style:normal;font-weight:800;font-size:8.5pt;text-transform:uppercase;letter-spacing:.05em;color:#b07a10;margin-right:1.5mm}
.in{margin-top:1.5mm;font-size:9pt;background:#f6eef3;border-radius:2mm;padding:1mm 2mm;display:inline-block}
.bruch{break-before:page}
</style>
<h1>Übersicht aller Aufgaben</h1><p class="stand">Bussalb Vocal · Stand: ${heute} · Die Nummern sind deine festen Nummern aus der Übungsdatei.</p>
<h2>Kurzliste</h2><table><tr><th>Nr.</th><th>Aufgabe</th><th>Kategorie</th><th>Kommt vor in Übung</th></tr>`;
for (const n of nrn) { const { a, in: u } = aufg.get(n);
  h += `<tr><td class="nr">${n}</td><td>${esc(a.bereich)}${a.etikett ? ` <span class="et">${esc(a.etikett)}</span>` : ""}</td><td>${esc(a.kategorien.join(", "))}</td><td>${u.map(x => x.zahl).join(", ")}</td></tr>`; }
h += `</table><h2>Die Übungen und ihre Aufgaben</h2><table><tr><th>Übung</th><th>Titel</th><th>Aufgaben (in dieser Reihenfolge)</th></tr>`;
for (const u of U) h += `<tr><td class="nr">${u.zahl}</td><td>${esc(u.titel)}<br><span class="kat">${esc(u.schwerpunkt)}</span></td><td>${u.aufgaben.map(a => a.nr).join(", ")}</td></tr>`;
h += `</table><h2 class="bruch">Alle Aufgaben mit Text</h2>`;
for (const n of nrn) { const { a, in: u } = aufg.get(n);
  const F = [["Was du tust", a.felder.tut], ["Darauf achten", a.felder.achten], ["Hilfe", a.felder.hilfe], ["Ziel", a.felder.ziel]].filter(x => x[1]);
  h += `<div class="auf"><div class="kopf"><b class="n">${n}</b><b class="t">${esc(a.bereich)}</b>${a.etikett ? `<span class="et">${esc(a.etikett)}</span>` : ""}<span class="kat">Kategorie: ${esc(a.kategorien.join(", "))}</span></div>
  ${F.map(([k, v]) => `<p class="f"><i>${k}</i>${esc(v)}</p>`).join("")}<div class="in">Kommt vor in: ${u.map(x => "Übung " + x.zahl + " („" + esc(x.titel) + "“)").join(" · ")}</div></div>`; }

(async () => {
  const { chromium } = require("playwright");
  const b = await chromium.launch(); const p = await b.newPage();
  const datei = path.join(require("os").tmpdir(), "bussalb-uebersicht.html"); fs.writeFileSync(datei, h);
  await p.goto("file://" + datei); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.pdf({ path: path.join(wurzel, "Aufgaben-Uebersicht.pdf"), format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: '<div style="font-size:8pt;color:#888;width:100%;text-align:center">Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>',
    margin: { top: "16mm", bottom: "16mm", left: "15mm", right: "15mm" } });
  await b.close();
  console.log("Aufgaben-Uebersicht.pdf erzeugt");
})();
