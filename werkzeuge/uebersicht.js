/* Erzeugt Aufgaben-Uebersicht.pdf aus uebungen.txt (für Sabine, zum Ausdrucken).
   Aufruf im Projektordner:  node werkzeuge/uebersicht.js
   Braucht Playwright mit Chromium. Gehört nicht zur App selbst. */

const fs = require("fs"), path = require("path");
const wurzel = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(wurzel, "app.js"), "utf8");
const code = src.slice(src.indexOf("function kurzname"), src.indexOf("/* ---------- Übelisten"));
const U = new Function(code + "; return uebungenLesen;")()(fs.readFileSync(path.join(wurzel, "uebungen.txt"), "utf8"));

const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const kurz = u => u.kurz || u.titel;
// Gleiche Ordnung wie in der App: Kategorien in fester Reihenfolge, jede Aufgabe einmal je Kategorie
const REIHE = (src.match(/const KATEGORIEN_REIHENFOLGE = (\[[^\]]*\])/) || [])[1];
const reihe = REIHE ? JSON.parse(REIHE) : [];
const istMisch = a => /misch/i.test(a.etikett || "");
const km = new Map();
for (const u of U) for (const a of u.aufgaben) for (const k of a.kategorien) {
  if (!km.has(k)) km.set(k, new Map());
  const m = km.get(k); if (!m.has(a.nr)) m.set(a.nr, { a, in: [] }); m.get(a.nr).in.push(u);
}
const platz = n => { const i = reihe.indexOf(n); return i < 0 ? 99 : i; };
const K = [...km].sort((x, y) => platz(x[0]) - platz(y[0])).map(([name, m]) => {
  const e = [...m.values()]; return { name, normal: e.filter(x => !istMisch(x.a)), misch: e.filter(x => istMisch(x.a)) }; });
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
h3{font-family:D;font-weight:400;font-size:13pt;margin:0 0 1.5mm;color:#2a1230}
.blick{break-inside:avoid;margin-bottom:4mm}
td.an{font-weight:700;width:62mm}
.ue{display:inline-block;font-size:9pt;border:.3mm solid #b07a10;color:#7a5208;border-radius:9mm;padding:.2mm 2mm;margin:.3mm .5mm .3mm 0}
td.mt{font-size:8.5pt;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#8a2f4d;padding-top:2.5mm}
h3.kh{font-size:15pt;color:#8a2f4d;margin:6mm 0 2.5mm;break-after:avoid}
p.mt2{font-size:9pt;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#8a2f4d;margin:3mm 0 2mm;break-after:avoid}
ol{margin:1.5mm 0 0;padding-left:6mm}
</style>
<h1>Übersicht aller Aufgaben</h1><p class="stand">Bussalb Vocal · Stand: ${heute} · Geordnet nach Kategorien, genau wie in der App unter „Für Sabine“.</p>
<h2>Auf einen Blick</h2>`;
const zeileKurz = e => `<tr><td class="an">${esc(e.a.bereich)}</td><td>${e.in.map(u => `<span class="ue">${esc(kurz(u))}</span>`).join(" ")}</td></tr>`;
for (const k of K) {
  h += `<div class="blick"><h3>${esc(k.name)}</h3><table><tr><th>Aufgabe</th><th>Kommt vor in</th></tr>${k.normal.map(zeileKurz).join("")}
    ${k.misch.length ? `<tr><td colspan="2" class="mt">Nur Mischstimme</td></tr>${k.misch.map(zeileKurz).join("")}` : ""}</table></div>`;
}
h += `<h2 class="bruch">Alle Aufgaben mit Text</h2>`;
const karte = e => { const a = e.a;
  const F = [["Was du tust", a.felder.tut], ["Darauf achten", a.felder.achten], ["Hilfe", a.felder.hilfe], ["Ziel", a.felder.ziel]].filter(x => x[1]);
  return `<div class="auf"><div class="kopf"><b class="t">${esc(a.bereich)}</b>${a.kategorien.length > 1 ? `<span class="kat">auch bei: ${esc(a.kategorien.filter(x => x !== e.kat).join(", "))}</span>` : ""}</div>
  ${F.map(([k, v]) => `<p class="f"><i>${k}</i>${esc(v)}</p>`).join("")}<div class="in">Kommt vor in: ${e.in.map(u => esc(kurz(u))).join(" · ")}</div></div>`; };
for (const k of K) {
  h += `<h3 class="kh">${esc(k.name)}</h3>${k.normal.map(e => karte({ ...e, kat: k.name })).join("")}
    ${k.misch.length ? `<p class="mt2">${esc(k.name)} · Nur Mischstimme</p>${k.misch.map(e => karte({ ...e, kat: k.name })).join("")}` : ""}`;
}
h += `<h2 class="bruch">Die Übungen und ihre Aufgaben</h2><p class="stand">In dieser Reihenfolge erscheinen die Aufgaben in der App.</p>`;
for (const u of U) h += `<div class="auf"><div class="kopf"><b class="t">${esc(u.titel)}</b><span class="kat">kurz: ${esc(kurz(u))}</span></div>
  ${u.schwerpunkt ? `<p class="f"><i>Schwerpunkt</i>${esc(u.schwerpunkt)}</p>` : ""}<ol>${u.aufgaben.map(a => `<li>${esc(a.bereich)}${a.etikett ? ` <span class="et">${esc(a.etikett)}</span>` : ""}</li>`).join("")}</ol></div>`;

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
