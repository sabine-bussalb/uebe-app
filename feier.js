/* Bussalb Vocal – Feiern: Funkenregen, Noten, Rosen, Luftballons, Konfetti, Feuerwerk.
   Alles läuft auf einer durchsichtigen Ebene über der ganzen App und stört die Bedienung nicht. */

"use strict";

const Feier = (() => {
  const leise = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zz = (a, b) => a + Math.random() * (b - a);
  let ebene = null, cv = null, ctx = null;
  let teile = [], laeuft = false, W = 0, H = 0;

  function bereit() {
    if (!ebene) {
      ebene = document.createElement("div");
      ebene.className = "feier";
      ebene.setAttribute("aria-hidden", "true");
      cv = document.createElement("canvas");
      ebene.appendChild(cv);
      document.body.appendChild(ebene);
      ctx = cv.getContext("2d");
    }
    const d = devicePixelRatio || 1;
    W = innerWidth; H = innerHeight;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + "px"; cv.style.height = H + "px";
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  const bereich = el => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };

  function schleife() {
    ctx.clearRect(0, 0, W, H);
    const neu = [];
    for (const p of teile) {
      p.t++;
      if (p.art === "rakete") {
        p.x += p.vx; p.y += p.vy; p.vy += .05;
        ctx.globalAlpha = 1; ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 7); ctx.fill();
        if (p.t % 2 === 0) neu.push({ art: "punkt", x: p.x, y: p.y, vx: zz(-.3, .3), vy: zz(.2, .8), g: .02, r: 1.4, t: 0, leben: 22, farbe: "#f6d77a" });
        if (p.vy >= -0.6) { knall(p.x, p.y, p.farbe, p.gross); if (p.gross) funkenAb(p.x, p.y, 40); p.t = p.leben; }
        continue;
      }
      if (p.art === "ballon") {
        p.y -= p.v; p.x = p.x0 + Math.sin(p.t / 40 + p.phase) * 18;
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(247,236,223,.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y + p.r * 1.15);
        ctx.quadraticCurveTo(p.x + 6, p.y + p.r * 1.8, p.x - 2, p.y + p.r * 2.6); ctx.stroke();
        const g = ctx.createRadialGradient(p.x - p.r * .35, p.y - p.r * .4, p.r * .1, p.x, p.y, p.r * 1.2);
        g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(.25, p.farbe); g.addColorStop(1, p.farbe);
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 1.18, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(p.x - 3, p.y + p.r * 1.25); ctx.lineTo(p.x + 3, p.y + p.r * 1.25); ctx.lineTo(p.x, p.y + p.r * 1.1); ctx.fill();
        if (p.y > -p.r * 4) neu.push(p);
        continue;
      }
      if (!p.fest) { p.vx *= p.reib || .985; p.vy = p.vy * (p.reib || .985) + p.g; p.x += p.vx; p.y += p.vy; }
      const a = p.fest ? Math.min(1, (p.leben - p.t) / 30) : Math.max(0, 1 - p.t / p.leben);
      ctx.globalAlpha = a; ctx.fillStyle = p.farbe;
      if (p.art === "konfetti") {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.fest ? p.dreh : (p.dreh += p.vd)); ctx.scale(1, p.fest ? .8 : Math.cos(p.t / 6 + p.phase));
        ctx.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9); ctx.restore();
      } else if (p.stern) {
        const f = .55 + .45 * Math.sin(p.t / 3 + p.phase), l = p.r * (2.2 + 2.2 * f);
        ctx.globalAlpha = a * (.5 + .5 * f);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * .9, 0, 7); ctx.fill();
        ctx.fillRect(p.x - l, p.y - .6, l * 2, 1.2); ctx.fillRect(p.x - .6, p.y - l, 1.2, l * 2);
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.glitzer ? (Math.random() < .3 ? 1.6 : .8) : 1), 0, 7); ctx.fill(); }
      if (p.klebt && !p.fest && p.vy > 0 && p.y >= p.klebt.y && p.y < p.klebt.y + 14 && p.x > p.klebt.l && p.x < p.klebt.r && p.klebt.n < 36) {
        p.klebt.n++; p.fest = true; p.leben = p.t + zz(150, 230); p.y = p.klebt.y + zz(-2, 6); p.vx = p.vy = p.g = 0;
      }
      if (p.t < p.leben) neu.push(p);
    }
    teile = neu.concat(teile.filter(p => p.art === "rakete" && p.t < p.leben));
    ctx.globalAlpha = 1;
    if (teile.length) requestAnimationFrame(schleife); else { laeuft = false; ctx.clearRect(0, 0, W, H); }
  }
  const los = () => { if (!laeuft) { laeuft = true; requestAnimationFrame(schleife); } };
  const GOLD = ["#e9b949", "#f6d77a", "#fff3c4", "#ffd36b"];
  const BUNT = ["#ff4d6d", "#ffd23f", "#3ec1ff", "#7cf29a", "#c77dff", "#ff9f1c", "#ffffff"];

  function knall(x, y, farbe, gross) {
    const farben = farbe === "bunt" ? BUNT : [farbe, farbe, "#ffffff"];
    const n = gross ? 320 : 190, vmax = gross ? 10 : 7.5;
    for (let i = 0; i < n; i++) { const w = zz(0, 6.283), v = gross && i % 3 === 0 ? vmax * .92 : zz(1.5, vmax);
      teile.push({ art: "punkt", x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: .045, reib: .975, r: zz(1.4, 2.8), t: 0, leben: zz(55, 95), farbe: farben[i % farben.length], glitzer: Math.random() < .25 }); }
  }
  function funkenAb(x, y, n) {
    for (let i = 0; i < n; i++) teile.push({ art: "punkt", stern: Math.random() < .5, phase: zz(0, 6), x: x + zz(-60, 60), y: y + zz(-30, 10), vx: zz(-.4, .4), vy: zz(.3, 1.4), g: .02,
      r: zz(.9, 1.8), t: -Math.floor(zz(10, 40)), leben: zz(70, 110), farbe: GOLD[i % 4] });
  }
  function goldExplosion(x, y) {
    for (let i = 0; i < 90; i++) { const w = zz(0, 6.283), v = zz(1, 4.5);
      teile.push({ art: "punkt", x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 1, g: .03, reib: .97, r: zz(1.2, 2.6), t: 0, leben: zz(40, 70), farbe: GOLD[i % 4], glitzer: true }); }
    los();
  }
  function bildchen(zeichen, groesse) {
    const s = document.createElement("span"); s.className = "feier-teil"; s.textContent = zeichen; s.style.fontSize = groesse + "px";
    ebene.appendChild(s); return s;
  }

  /* Goldener Funkenregen (nach einer Aufgabe) */
  function funken() { bereit();
    for (let i = 0; i < 320; i++) teile.push({ art: "punkt", stern: i % 3 === 0, phase: zz(0, 6), x: zz(W * .05, W * .95), y: zz(-80, H * .3), vx: zz(-.7, .7), vy: zz(.8, 2.8), g: .035,
      r: zz(1, 2.6), t: -Math.floor(zz(0, 40)), leben: zz(80, 125), farbe: GOLD[i % 4], glitzer: i % 3 !== 0 });
    los(); }

  /* Aufsteigende Noten (nach einer Aufgabe, im Wechsel mit dem Funkenregen) */
  function noten() { bereit();
    for (let i = 0; i < 20; i++) {
      const s = bildchen(["♪", "♫", "♬", "♩"][i % 4], zz(24, 40));
      s.style.color = ["#e9b949", "#f6d77a", "#fff3c4"][i % 3]; s.style.textShadow = "0 0 8px rgba(233,185,73,.6)";
      const x = zz(W * .08, W * .92), y = zz(H * .65, H * .95);
      s.animate([{ transform: `translate(${x}px, ${y}px) scale(.5)`, opacity: 0 },
                 { transform: `translate(${x + zz(-25, 25)}px, ${y - H * .3}px) scale(1)`, opacity: 1, offset: .35 },
                 { transform: `translate(${x + zz(-60, 60)}px, ${y - H * .8}px) scale(.9) rotate(${zz(-30, 30)}deg)`, opacity: 0 }],
        { duration: zz(1600, 2400), delay: zz(0, 900), easing: "ease-out", fill: "both" }).onfinish = () => s.remove();
    } }

  /* Rosen fliegen kreuz und quer auf ein Häufchen, eine bleibt an einem Buchstaben hängen */
  function rosen(titelEl, textEl) { bereit();
    const titel = bereich(titelEl), text = bereich(textEl || titelEl);
    const bodenY = Math.min(H * .86, Math.max(text.b + 70, H * .7)), mitte = W / 2, liste = [];
    const unterText = text.b + 14;
    const n = 14, haenger = 6;
    let ende = 0;
    for (let i = 0; i < n; i++) {
      const s = bildchen("🌹", zz(15, 23));
      const links = Math.random() < .5;
      const x0 = links ? zz(-40, W * .15) : zz(W * .85, W + 20), y0 = zz(H * .85, H + 30);
      let x1 = mitte + zz(-50, 50), y1 = bodenY + zz(-8, 6), rot1 = zz(-70, 70);
      if (i === haenger) { x1 = titel.l + titel.w * zz(.6, .8); y1 = titel.t + titel.h * .05; rot1 = zz(25, 40); }
      const art = i === haenger ? 1 : Math.floor(zz(0, 3));
      const sy = art === 0 ? zz(unterText, Math.max(unterText, Math.min(y0, y1) - 30)) : art === 1 ? zz(H * .1, H * .3) : zz(-H * .25, H * .02);
      const sx = (x0 + x1) / 2 + zz(-60, 60);
      const dauer = zz(1100, 2500), start = zz(0, 1700), drehung = zz(-540, 540), punkte = [];
      for (let k = 0; k <= 16; k++) { const t = k / 16, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * sx + t * t * x1, y = u * u * y0 + 2 * u * t * sy + t * t * y1;
        punkte.push({ transform: `translate(${x}px, ${y}px) rotate(${rot1 - drehung * (1 - t)}deg)` }); }
      s.animate(punkte, { duration: dauer, delay: start, easing: `cubic-bezier(.3,${zz(.05, .3)},.4,1)`, fill: "both" });
      if (i !== haenger) ende = Math.max(ende, start + dauer);
      liste.push({ s, x1, y1, rot: rot1, haengt: i === haenger, landet: start + dauer });
    }
    const weg = ({ s, x1, y1, rot }, d) => s.animate([{ transform: `translate(${x1}px, ${y1}px) rotate(${rot}deg) scale(1)`, opacity: 1 },
      { transform: `translate(${x1}px, ${y1 - 10}px) rotate(${rot}deg) scale(1.4)`, opacity: 0 }], { duration: d, fill: "forwards" }).onfinish = () => s.remove();
    setTimeout(() => { bereit(); goldExplosion(mitte, bodenY); funkenAb(mitte, bodenY - 40, 70); los();
      for (const e of liste) if (!e.haengt) weg(e, 300); }, ende + 150);
    const h = liste.find(e => e.haengt);
    setTimeout(() => { bereit(); funkenAb(h.x1, h.y1, 24); los(); weg(h, 700); }, Math.max(ende + 2200, h.landet + 1500));
  }

  /* Bunte Luftballons */
  function ballons() { bereit();
    const n = 8, farben = ["#ff4d6d", "#ffd23f", "#3ec1ff", "#7cf29a", "#c77dff", "#ff9f1c", "#ff7eb6", "#4dd4c6"];
    for (let i = 0; i < n; i++) { const x0 = W * (i + .5) / n + zz(-W / n / 4, W / n / 4);
      teile.push({ art: "ballon", x0, x: x0, y: H + zz(30, 260), v: zz(1.2, 1.9) * Math.max(1, H / 700), r: zz(15, 21), phase: zz(0, 6), t: 0, farbe: farben[i % farben.length] }); }
    los(); }

  /* Konfetti-Kanonen; ein paar Schnipsel bleiben auf der Überschrift liegen */
  function konfetti(titelEl) { bereit();
    const tr = bereich(titelEl);
    const klebt = { y: tr.t + tr.h * .22, l: tr.l + 6, r: tr.r - 6, n: 0 };
    const farben = BUNT.concat(GOLD), schub = Math.sqrt(Math.max(1, H / 470));
    for (const seite of [0, 1]) for (let i = 0; i < 180; i++) {
      const x = seite ? W + 5 : -5, w = seite ? zz(-2.24, -1.84) : zz(-1.3, -.9), v = zz(17, 25) * schub;
      teile.push({ art: "konfetti", x, y: H * .97, vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: .17, reib: .978, r: zz(3, 6.5), t: -Math.floor(zz(0, 10)), leben: zz(170, 230),
        farbe: farben[i % farben.length], dreh: zz(0, 6), vd: zz(-.3, .3), phase: zz(0, 6), klebt });
    }
    los(); }

  /* Feuerwerk */
  const hochBis = (von, bis) => -Math.sqrt(2 * .05 * (H - zz(H * von, H * bis)));
  function feuerwerk() { bereit();
    const farben = ["#ff4d6d", "#ffd23f", "#3ec1ff", "#7cf29a", "#c77dff", "bunt", "#ff9f1c", "#e9b949", "#ff7eb6", "#4dd4c6", "bunt", "#ffd23f"];
    for (let i = 0; i < 12; i++) setTimeout(() => {
      teile.push({ art: "rakete", x: zz(W * .12, W * .88), y: H, vx: zz(-.8, .8), vy: hochBis(.1, .42), t: 0, leben: 999, farbe: farben[i], gross: i % 4 === 3 }); los();
    }, i * 300 + zz(0, 120)); }
  function grossesFeuerwerk() { bereit();
    const farben = ["#ff4d6d", "#ffd23f", "#3ec1ff", "#7cf29a", "#c77dff", "bunt", "#ff9f1c", "#e9b949", "#ff7eb6", "#4dd4c6"];
    const blitz = () => ebene.animate([{ boxShadow: "inset 0 0 0 0 rgba(255,243,196,0)" }, { boxShadow: "inset 0 0 160px 40px rgba(255,243,196,.35)" }, { boxShadow: "inset 0 0 0 0 rgba(255,243,196,0)" }], { duration: 500 });
    for (let i = 0; i < 28; i++) setTimeout(() => {
      teile.push({ art: "rakete", x: zz(W * .1, W * .9), y: H, vx: zz(-1, 1), vy: hochBis(.08, .45), t: 0, leben: 999, farbe: farben[i % farben.length], gross: i % 2 === 0 }); los();
    }, i * 190 + zz(0, 120));
    setTimeout(() => {
      for (let k = 0; k < 10; k++) teile.push({ art: "rakete", x: W * (k + .5) / 10, y: H, vx: 0, vy: hochBis(.15, .3), t: 0, leben: 999, farbe: farben[(k * 3) % farben.length], gross: true });
      los(); setTimeout(blitz, 650);
      setTimeout(() => { for (let k = 0; k < 6; k++) teile.push({ art: "rakete", x: zz(W * .15, W * .85), y: H, vx: 0, vy: hochBis(.2, .4), t: 0, leben: 999, farbe: "bunt", gross: true }); los(); }, 700);
    }, 28 * 190 + 500); }

  // Wer im Betriebssystem „Bewegung reduzieren“ eingestellt hat, bekommt keine Animationen.
  const sanft = fn => (...a) => { try { if (!leise()) fn(...a); } catch (e) { /* Feiern dürfen nie die App stören */ } };
  return { funken: sanft(funken), noten: sanft(noten), rosen: sanft(rosen), ballons: sanft(ballons), konfetti: sanft(konfetti),
           feuerwerk: sanft(feuerwerk), grossesFeuerwerk: sanft(grossesFeuerwerk) };
})();
