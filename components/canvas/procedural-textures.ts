"use client";

import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function seededRandom(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
) {
  const existing = cache.get(key);
  if (existing) return existing;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  cache.set(key, texture);
  return texture;
}

function paperNoise(ctx: CanvasRenderingContext2D, w: number, h: number, seed = 4, opacity = 0.05) {
  const random = seededRandom(seed);
  ctx.save();
  for (let i = 0; i < w * h * 0.018; i++) {
    const shade = random() > 0.5 ? 255 : 20;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${random() * opacity})`;
    const size = random() * 1.8 + 0.3;
    ctx.fillRect(random() * w, random() * h, size, size);
  }
  ctx.restore();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y;
}

export function getLimestoneTexture() {
  const texture = createTexture("limestone", 512, 512, (ctx, w, h) => {
    const random = seededRandom(1949);
    ctx.fillStyle = "#c8bda6";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9500; i++) {
      const light = 135 + Math.floor(random() * 95);
      ctx.fillStyle = `rgba(${light + 10},${light + 4},${light - 8},${0.04 + random() * 0.1})`;
      const r = random() * 2.8;
      ctx.fillRect(random() * w, random() * h, r, r);
    }
    ctx.strokeStyle = "rgba(88,74,52,.18)";
    ctx.lineWidth = 2;
    for (let y = 0; y <= h; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      const offset = (y / 128) % 2 ? 128 : 0;
      for (let x = offset; x < w; x += 256) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 128); ctx.stroke();
      }
    }
    paperNoise(ctx, w, h, 21, 0.06);
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

export function getFloorTexture() {
  const texture = createTexture("floor", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#807766"; ctx.fillRect(0, 0, w, h);
    const random = seededRandom(1950);
    for (let i = 0; i < 6000; i++) {
      const v = Math.floor(90 + random() * 100);
      ctx.fillStyle = `rgba(${v + 12},${v + 6},${v},.11)`;
      ctx.fillRect(random() * w, random() * h, random() * 3, random() * 3);
    }
    ctx.strokeStyle = "rgba(26,23,19,.36)"; ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.strokeStyle = "rgba(224,202,160,.16)"; ctx.lineWidth = 1;
    ctx.strokeRect(6, 6, w - 12, h - 12);
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  return texture;
}

export function getWoodTexture() {
  const texture = createTexture("wood", 512, 512, (ctx, w, h) => {
    const random = seededRandom(1900);
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, "#2a160f"); gradient.addColorStop(.5, "#5a3020"); gradient.addColorStop(1, "#2d170f");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) {
      ctx.strokeStyle = `rgba(${20 + random() * 45},${10 + random() * 20},8,${.12 + random() * .2})`;
      ctx.lineWidth = .5 + random() * 1.5;
      ctx.beginPath();
      for (let y = 0; y <= h; y += 12) {
        const px = x + Math.sin(y * .018 + x) * (2 + random() * 2);
        if (y === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(202,152,87,.15)"; ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeRect(28, 28, w - 56, h - 56);
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function getPatternTexture() {
  return createTexture("pattern", 1024, 768, (ctx, w, h) => {
    ctx.fillStyle = "#eee5cf"; ctx.fillRect(0, 0, w, h);
    paperNoise(ctx, w, h, 1952, .08);
    ctx.strokeStyle = "rgba(53,68,75,.68)"; ctx.lineWidth = 2;
    ctx.setLineDash([12, 8]);
    const patterns = [
      [80, 120, 260, 560], [380, 90, 230, 590], [680, 130, 250, 540],
    ];
    patterns.forEach(([x, y, pw, ph], index) => {
      ctx.beginPath();
      ctx.moveTo(x + pw * .35, y); ctx.quadraticCurveTo(x + pw * .5, y + 55, x + pw * .65, y);
      ctx.lineTo(x + pw * .85, y + ph * .25); ctx.lineTo(x + pw, y + ph);
      ctx.lineTo(x, y + ph); ctx.lineTo(x + pw * .15, y + ph * .25); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]); ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "#9b2324";
      ctx.fillText(`${104 + index}  ·  GR. 38–44`, x + 35, y + ph - 34);
      ctx.font = "16px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "#3a4e5c";
      ctx.fillText(index === 1 ? "VORDERTEIL" : "ROCK · 2×", x + 35, y + 90);
      ctx.setLineDash([12, 8]);
    });
    ctx.setLineDash([]);
    ctx.fillStyle = "#9b2324"; ctx.fillRect(0, 0, w, 54);
    ctx.fillStyle = "#f5f1e8"; ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("BURDA MODEN  ·  SCHNITTBOGEN  ·  AB 1952", 32, 36);
    ctx.strokeStyle = "rgba(155,35,36,.55)"; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.moveTo(55 + i * 112, h - 42); ctx.lineTo(95 + i * 112, h - 42); ctx.stroke();
    }
  });
}

function drawFashionFigure(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, color = "#9b2324") {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = "#d4b49a";
  ctx.beginPath(); ctx.arc(0, -140, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#241d1a";
  ctx.beginPath(); ctx.arc(-3, -147, 24, Math.PI, Math.PI * 2); ctx.lineTo(22, -132); ctx.quadraticCurveTo(4, -139, -22, -132); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-18, -112); ctx.lineTo(18, -112); ctx.lineTo(28, -40); ctx.lineTo(86, 104);
  ctx.quadraticCurveTo(0, 132, -86, 104); ctx.lineTo(-28, -40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f5f1e8"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, -42); ctx.lineTo(22, -42); ctx.stroke();
  ctx.strokeStyle = "#d4b49a"; ctx.lineWidth = 10; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-18, -102); ctx.lineTo(-52, -34); ctx.lineTo(-32, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -102); ctx.lineTo(56, -52); ctx.lineTo(72, -88); ctx.stroke();
  ctx.strokeStyle = "#382922"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-24, 112); ctx.lineTo(-18, 196); ctx.moveTo(24, 112); ctx.lineTo(18, 196); ctx.stroke();
  ctx.restore();
}

export function getFavoritCoverTexture() {
  return createTexture("favorit-cover", 1024, 1400, (ctx, w, h) => {
    ctx.fillStyle = "#f1e6cf"; ctx.fillRect(0, 0, w, h);
    paperNoise(ctx, w, h, 1949, .075);
    ctx.fillStyle = "#9b2324"; ctx.fillRect(0, 0, w, 258);
    ctx.fillStyle = "#f8f0df"; ctx.textAlign = "center";
    ctx.font = "500 146px 'Cormorant Garamond', Georgia, serif"; ctx.fillText("Favorit", w / 2, 152);
    ctx.font = "600 66px 'Plus Jakarta Sans', sans-serif"; ctx.letterSpacing = "18px"; ctx.fillText("MODEN", w / 2, 226);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#171615"; ctx.font = "600 25px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("MODE · WÄSCHE · HANDARBEITEN", w / 2, 302);
    ctx.strokeStyle = "#c5a059"; ctx.lineWidth = 3; ctx.strokeRect(24, 278, w - 48, h - 304);
    ctx.fillStyle = "rgba(58,78,92,.08)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(160 + i * 175, 620 + (i % 2) * 75, 105, 0, Math.PI * 2); ctx.fill();
    }
    drawFashionFigure(ctx, 515, 710, 2.25);
    ctx.textAlign = "left";
    ctx.fillStyle = "#9b2324"; ctx.font = "600 33px 'Plus Jakarta Sans', sans-serif";
    wrapText(ctx, "mit allen Modellen auf 2 Schnittbogen", 62, 390, 300, 42);
    ctx.fillStyle = "#3a4e5c"; ctx.font = "italic 34px 'Cormorant Garamond', Georgia, serif";
    wrapText(ctx, "Die schönsten Modelle zum Selbernähen", 690, 430, 250, 38);
    ctx.fillStyle = "#c5a059"; ctx.fillRect(52, 1068, w - 104, 178);
    ctx.fillStyle = "#171615"; ctx.font = "600 44px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("MODE-TOTO", 82, 1128);
    ctx.font = "500 25px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("2 Nähmaschinen · 1 Damenfahrrad", 82, 1174);
    ctx.fillText("20 Stoffcoupons", 82, 1212);
    ctx.fillStyle = "#171615"; ctx.fillRect(0, 1280, w, 120);
    ctx.fillStyle = "#f5f1e8"; ctx.font = "600 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("1,40 DM", 54, 1354);
    ctx.textAlign = "right"; ctx.font = "400 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("im Abonnement 1,20 DM", w - 54, 1354);
  });
}

export function getTimelineTexture() {
  return createTexture("timeline", 2048, 256, (ctx, w, h) => {
    ctx.fillStyle = "#1c1b18"; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createLinearGradient(0, 0, w, 0);
    glow.addColorStop(0, "rgba(197,160,89,.08)"); glow.addColorStop(.5, "rgba(197,160,89,.32)"); glow.addColorStop(1, "rgba(58,78,92,.12)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#c5a059"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(90, 168); ctx.lineTo(1950, 168); ctx.stroke();
    const years = ["1949", "1950", "1952", "1954", "1987+"];
    const xs = [130, 510, 900, 1300, 1840];
    ctx.textAlign = "center";
    years.forEach((year, i) => {
      ctx.fillStyle = i === 4 ? "#718590" : "#c5a059";
      ctx.beginPath(); ctx.arc(xs[i], 168, i === 4 ? 6 : 9, 0, Math.PI * 2); ctx.fill();
      ctx.font = `${i === 4 ? "italic" : "normal"} 400 ${i === 4 ? 66 : 84}px 'Cormorant Garamond', Georgia, serif`;
      ctx.fillText(year, xs[i], 118);
    });
    ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "rgba(245,241,232,.55)";
    ctx.fillText("DER FILMISCHE RAHMEN", 760, 222); ctx.fillText("DIE AUSGEBLENDETE FOLGEZEIT", 1640, 222);
  });
}

export function getLegalTabletTexture(kind: "gg" | "bgb") {
  return createTexture(`legal-${kind}`, 768, 1024, (ctx, w, h) => {
    ctx.fillStyle = kind === "gg" ? "#b8ad96" : "#9e9a8e"; ctx.fillRect(0, 0, w, h);
    paperNoise(ctx, w, h, kind === "gg" ? 1949 : 1900, .15);
    ctx.strokeStyle = "rgba(48,42,34,.42)"; ctx.lineWidth = 3; ctx.strokeRect(38, 38, w - 76, h - 76);
    ctx.textAlign = "center"; ctx.fillStyle = "rgba(245,236,215,.35)";
    ctx.font = "500 62px 'Cormorant Garamond', Georgia, serif"; ctx.fillText(kind === "gg" ? "GRUNDGESETZ" : "BGB · 1900", w / 2 + 2, 142 + 2);
    ctx.fillStyle = "#3c3932"; ctx.fillText(kind === "gg" ? "GRUNDGESETZ" : "BGB · 1900", w / 2, 142);
    ctx.font = "500 23px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "#575246";
    ctx.fillText(kind === "gg" ? "23. MAI 1949" : "HAUSFRAUENEHE", w / 2, 188);
    ctx.textAlign = "left"; ctx.fillStyle = "#34332e";
    if (kind === "gg") {
      ctx.font = "500 38px 'Cormorant Garamond', Georgia, serif";
      let y = wrapText(ctx, "Art. 3 Abs. 2", 80, 300, w - 160, 50);
      ctx.font = "400 30px 'Cormorant Garamond', Georgia, serif";
      y = wrapText(ctx, "Männer und Frauen sind gleichberechtigt.", 80, y + 50, w - 160, 42);
      ctx.font = "500 38px 'Cormorant Garamond', Georgia, serif";
      y = wrapText(ctx, "Art. 117 Abs. 1", 80, y + 110, w - 160, 50);
      ctx.font = "400 28px 'Cormorant Garamond', Georgia, serif";
      wrapText(ctx, "Anpassung des bisherigen Rechts bis zum 31. März 1953.", 80, y + 50, w - 160, 40);
    } else {
      const laws = [
        ["§ 1354", "Der Mann entscheidet in allen Angelegenheiten des gemeinsamen Lebens."],
        ["§ 1356", "Die Frau führt den Haushalt. Erwerbsarbeit nur in Vereinbarkeit mit Ehe und Familie."],
        ["§ 1363", "Der Mann verwaltet das eingebrachte Vermögen der Frau."],
      ];
      let y = 278;
      laws.forEach(([heading, body]) => {
        ctx.font = "500 42px 'Cormorant Garamond', Georgia, serif"; ctx.fillText(heading, 80, y);
        ctx.font = "400 27px 'Cormorant Garamond', Georgia, serif";
        y = wrapText(ctx, body, 80, y + 46, w - 160, 38) + 76;
      });
    }
  });
}

export function getLedgerTexture() {
  return createTexture("ledger", 1024, 768, (ctx, w, h) => {
    ctx.fillStyle = "#e8ddc3"; ctx.fillRect(0, 0, w, h); paperNoise(ctx, w, h, 2, .1);
    ctx.fillStyle = "#9b2324"; ctx.fillRect(0, 0, w, 94);
    ctx.fillStyle = "#f5f1e8"; ctx.font = "600 28px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("VERLAG LAHR · NOTARTERMIN", 52, 58);
    ctx.fillStyle = "#171615"; ctx.font = "500 34px 'Cormorant Garamond', Georgia, serif"; ctx.fillText("Verbindlichkeiten", 54, 158);
    ctx.textAlign = "right"; ctx.fillStyle = "#9b2324"; ctx.font = "500 86px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("2.000.000 MARK", w - 54, 300);
    ctx.textAlign = "left"; ctx.strokeStyle = "rgba(58,78,92,.3)"; ctx.lineWidth = 2;
    for (let y = 360; y < 660; y += 58) {
      ctx.beginPath(); ctx.moveTo(54, y); ctx.lineTo(w - 54, y); ctx.stroke();
      ctx.fillStyle = "rgba(23,22,21,.56)"; ctx.font = "22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(["Bilanz / Prüfung", "Unterlagen zurückgehalten", "Teil 1 · 01:25:20", "Unterschrift ohne vollständige Kenntnis", "Recht · Geld · Macht"][(y - 360) / 58], 58, y - 17);
    }
    ctx.fillStyle = "#3a4e5c"; ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("SZENENREKONSTRUKTION NACH DEM FORSCHUNGSPAPIER", 54, 720);
  });
}

export function getQuoteTexture() {
  return createTexture("franz-quote", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#1c2933"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#6b8291"; ctx.lineWidth = 2; ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.fillStyle = "#8da3b2"; ctx.font = "500 20px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("FRANZ · AUS DEM OFF · TEIL 2, 00:27:13", 64, 86);
    ctx.fillStyle = "#e3e7e5"; ctx.font = "italic 56px 'Cormorant Garamond', Georgia, serif";
    wrapText(ctx, "„Du machst dich zum Gespött der ganzen Stadt!“", 64, 196, w - 128, 68);
  });
}

export function getMagazineLocaleTexture(locale: "de" | "fr" | "pl" | "ru") {
  return createTexture(`magazine-${locale}`, 512, 700, (ctx, w, h) => {
    const data = {
      de: ["BURDA", "MODEN", "OFFENBURG · 1954", "#9b2324"],
      fr: ["BURDA", "INTERNATIONAL", "PARIS · ÉDITION", "#3a4e5c"],
      pl: ["BURDA", "MODA", "POLSKA · 1990–2022", "#9b2324"],
      ru: ["БУРДА", "МОДА", "МАРТ 1987 · СССР", "#9b2324"],
    }[locale];
    ctx.fillStyle = "#eee5d3"; ctx.fillRect(0, 0, w, h); paperNoise(ctx, w, h, locale.length * 17, .08);
    ctx.fillStyle = data[3]; ctx.fillRect(0, 0, w, 190);
    ctx.fillStyle = "#f5f1e8"; ctx.textAlign = "center";
    ctx.font = "500 98px 'Cormorant Garamond', Georgia, serif"; ctx.fillText(data[0], w / 2, 116);
    ctx.font = "600 30px 'Plus Jakarta Sans', sans-serif"; ctx.fillText(data[1], w / 2, 165);
    drawFashionFigure(ctx, w / 2, 405, 1.18, locale === "fr" ? "#3a4e5c" : "#9b2324");
    ctx.fillStyle = "#171615"; ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif"; ctx.fillText(data[2], w / 2, h - 34);
  });
}

export function getGlobeTexture() {
  return createTexture("globe", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#304753"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(197,160,89,.22)"; ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += w / 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += h / 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const continents: [number, number][][] = [
      [[75,105],[160,62],[260,90],[285,155],[230,190],[200,260],[155,235],[130,170],[80,155]],
      [[235,275],[290,295],[305,365],[270,465],[238,420],[220,340]],
      [[450,105],[520,78],[570,110],[635,88],[760,100],[875,165],[820,225],[720,210],[680,260],[610,220],[560,190],[500,200],[460,160]],
      [[485,205],[565,210],[600,295],[555,405],[500,355],[465,270]],
      [[805,330],[895,315],[930,380],[860,425],[800,390]],
      [[350,68],[395,45],[420,95],[380,130]],
    ];
    ctx.fillStyle = "#b99a60"; ctx.strokeStyle = "#dfc181"; ctx.lineWidth = 2;
    continents.forEach((points) => {
      ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = "#9b2324"; ctx.beginPath(); ctx.arc(514, 137, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f5f1e8"; ctx.beginPath(); ctx.arc(685, 125, 7, 0, Math.PI * 2); ctx.fill();
    paperNoise(ctx, w, h, 1987, .06);
  });
}

export function getTextPlaqueTexture(key: string, title: string, subtitle: string, dark = true) {
  return createTexture(`plaque-${key}`, 768, 384, (ctx, w, h) => {
    ctx.fillStyle = dark ? "#201f1b" : "#e8dfcc"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#c5a059"; ctx.lineWidth = 2; ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = dark ? "#f5f1e8" : "#171615"; ctx.textAlign = "center";
    ctx.font = "500 68px 'Cormorant Garamond', Georgia, serif";
    wrapText(ctx, title, w / 2, 140, w - 90, 70);
    ctx.fillStyle = dark ? "#c5a059" : "#3a4e5c"; ctx.font = "500 21px 'Plus Jakarta Sans', sans-serif";
    wrapText(ctx, subtitle, w / 2, 278, w - 90, 30);
  });
}

export function getParticleTexture() {
  return createTexture("particle", 64, 64, (ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, "rgba(255,236,190,1)"); gradient.addColorStop(.25, "rgba(255,220,150,.65)"); gradient.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
  });
}
