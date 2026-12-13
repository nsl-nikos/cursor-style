// readme banner: the six cursors running in little tiles, made by simulating how each one moves
// regenerate: npm i --no-save opentype.js geist && node assets/banner.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

// geist doesnt export its files, look for the folder next to the script or where it runs
const here = path.dirname(fileURLToPath(import.meta.url));
const fontDir = [path.join(here, "../node_modules/geist/dist/fonts"), path.join(here, "node_modules/geist/dist/fonts"), path.join(process.cwd(), "node_modules/geist/dist/fonts")].find((d) => fs.existsSync(d));
const load = (f) => {
  const b = fs.readFileSync(path.join(fontDir, f));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const bold = load("geist-sans/Geist-Bold.ttf");
const semi = load("geist-sans/Geist-SemiBold.ttf");
const mono = load("geist-mono/GeistMono-Regular.ttf");

const out = process.argv[2] || path.join(here, "banner.svg");
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;

// text as a path so it looks the same everywhere (images cant load web fonts)
const text = (font, str, x, y, size, { anchor = "start", spacing = 0, fill = "#fff", extra = "" } = {}) => {
  const glyphs = font.stringToGlyphs(str);
  const scale = size / font.unitsPerEm;
  let w = 0;
  glyphs.forEach((g, i) => {
    w += g.advanceWidth * scale + (i < glyphs.length - 1 ? spacing : 0);
    if (i < glyphs.length - 1) w += font.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  let cx = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  let d = "";
  glyphs.forEach((g, i) => {
    d += g.getPath(cx, y, size).toPathData(1);
    cx += g.advanceWidth * scale + spacing;
    if (i < glyphs.length - 1) cx += font.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  return { svg: `<path d="${d}" fill="${fill}"${extra}/>`, width: w };
};

// ---------- simulation ----------

const FPS = 60;
const SAMPLE = 3; // keyframe every 3 frames (20 per second)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const delayToEase = (d) => Math.max(0.05, 1 - (d / 50) * 0.95);
const approach = (v, target, k) => v + (target - v) * k;

// mouse moving between points like a person would, [x, y, seconds to get there, seconds to stay]
const mousePath = (points) => {
  const total = points.reduce((t, p) => t + p[2] + p[3], 0);
  return {
    total,
    at(time) {
      let t = ((time % total) + total) % total;
      for (let i = 0; i < points.length; i++) {
        const [x, y, move, stay] = points[i];
        const [px, py] = points[(i - 1 + points.length) % points.length];
        if (t < move) {
          const e = easeInOut(t / move);
          // slight curve so it doesnt move in straight lines
          const bend = Math.sin(e * Math.PI) * 10;
          const dx = x - px, dy = y - py, len = Math.hypot(dx, dy) || 1;
          return { x: px + dx * e - (dy / len) * bend, y: py + dy * e + (dx / len) * bend };
        }
        t -= move;
        if (t < stay) return { x, y };
        t -= stay;
      }
      return { x: points[0][0], y: points[0][1] };
    },
  };
};

const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// runs two loops and keeps the second one, so the animation loops without a jump
const simulate = (path, step) => {
  const frames = Math.round(path.total * FPS);
  const samples = [];
  const state = {};
  for (let f = 0; f < frames * 2; f++) {
    const time = f / FPS;
    const s = step(state, path.at(time), time);
    if (f >= frames && (f - frames) % SAMPLE === 0) samples.push(s);
  }
  return { samples, duration: path.total };
};

// css keyframes from samples, dropping the ones in the middle of a pause
const keyframes = (name, samples, css) => {
  const list = samples.map(css);
  let body = "";
  list.forEach((v, i) => {
    const prev = list[i - 1], next = list[i + 1];
    if (i > 0 && i < list.length - 1 && v === prev && v === next) return;
    body += `${r2((i / list.length) * 100)}%{${v}}`;
  });
  body += `100%{${list[0]}}`;
  return `@keyframes ${name}{${body}}`;
};

// smil values for rect attributes (css cant animate those everywhere)
const smil = (samples, attr, dur) =>
  `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" values="${[...samples, samples[0]].map((s) => r1(s[attr])).join(";")}"/>`;

// ---------- the six tiles ----------

const W = 172, H = 200; // scene size in a tile
const styles = [];
const tiles = [];
const move = (x, y) => `transform:translate(${r1(x)}px,${r1(y)}px)`;

// one: filled circle that grows over the pill, blending with it
{
  const pill = { x: 46, y: 88, w: 80, h: 26 };
  const path = mousePath([[34, 44, 1, 0.2], [138, 62, 1.1, 0.1], [86, 101, 1, 1.4], [44, 160, 1.1, 0.2], [132, 150, 1, 0.3]]);
  const { samples, duration } = simulate(path, (s, m) => {
    s.x ??= m.x; s.y ??= m.y; s.scale ??= 1;
    const k = delayToEase(30);
    s.x = approach(s.x, m.x, k); s.y = approach(s.y, m.y, k);
    s.scale = approach(s.scale, inside(m, pill) ? 1.9 : 1, 0.18);
    return { ...s };
  });
  styles.push(keyframes("one", samples, (s) => `${move(s.x, s.y)} scale(${r2(s.scale)})`), `#one{animation:one ${duration}s linear infinite}`);
  tiles.push(`
    <rect x="${pill.x}" y="${pill.y}" width="${pill.w}" height="${pill.h}" rx="13" fill="#fff"/>
    ${text(mono, "hover", 86, 105.5, 12, { anchor: "middle", fill: "#000" }).svg}
    <g id="one" class="c"><circle r="13" fill="#fff"/></g>`);
}

// two: dot on the mouse, ring trailing behind
{
  const link = { x: 40, y: 92, w: 92, h: 20 };
  const path = mousePath([[30, 40, 0.9, 0.1], [140, 52, 0.9, 0.1], [118, 148, 0.9, 0.1], [86, 101, 0.9, 1.2], [36, 150, 0.9, 0.2]]);
  const { samples, duration } = simulate(path, (s, m) => {
    s.x ??= m.x; s.y ??= m.y; s.scale ??= 1;
    const k = delayToEase(40);
    s.x = approach(s.x, m.x, k); s.y = approach(s.y, m.y, k);
    s.scale = approach(s.scale, inside(m, link) ? 1.45 : 1, 0.18);
    return { x: s.x, y: s.y, mx: m.x, my: m.y, scale: s.scale };
  });
  styles.push(
    keyframes("two-dot", samples, (s) => `${move(s.mx, s.my)} scale(${r2(s.scale)})`),
    keyframes("two-ring", samples, (s) => `${move(s.x, s.y)} scale(${r2(s.scale)})`),
    `#two-dot{animation:two-dot ${duration}s linear infinite}#two-ring{animation:two-ring ${duration}s linear infinite}`
  );
  tiles.push(`
    ${text(mono, "read more", 86, 106, 12, { anchor: "middle", fill: "#e5e5e5" }).svg}
    <rect x="47" y="110" width="78" height="1" fill="#555"/>
    <g id="two-ring" class="c"><circle r="12" fill="none" stroke="#fff" stroke-width="1.5"/></g>
    <g id="two-dot" class="c"><circle r="3" fill="#fff"/></g>`);
}

// three: outline ring gliding over some text lines
{
  const path = mousePath([[36, 54, 1.2, 0.1], [140, 80, 1.2, 0.2], [60, 118, 1.2, 0.1], [130, 152, 1.2, 0.3]]);
  const { samples, duration } = simulate(path, (s, m) => {
    s.x ??= m.x; s.y ??= m.y;
    const k = delayToEase(35);
    s.x = approach(s.x, m.x, k); s.y = approach(s.y, m.y, k);
    return { ...s };
  });
  styles.push(keyframes("three", samples, (s) => move(s.x, s.y)), `#three{animation:three ${duration}s linear infinite}`);
  const bars = [[28, 56, 116], [28, 74, 92], [28, 104, 108], [28, 122, 70], [28, 152, 100]]
    .map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="#262626"/>`).join("");
  tiles.push(`${bars}
    <g id="three" class="c"><circle r="11" fill="none" stroke="#fff" stroke-width="1.5"/></g>`);
}

// four: crosshair tilting with the movement, turning into an x over the button
{
  const btn = { x: 54, y: 88, w: 64, h: 26 };
  const path = mousePath([[34, 48, 0.8, 0.2], [140, 60, 0.8, 0.3], [86, 101, 0.9, 1.2], [128, 160, 0.8, 0.3], [40, 140, 0.8, 0.3]]);
  const { samples, duration } = simulate(path, (s, m, time) => {
    s.x ??= m.x; s.y ??= m.y; s.rot ??= 0; s.scale ??= 1; s.angle ??= 0; s.movedAt ??= 0;
    const k = delayToEase(20);
    const nx = approach(s.x, m.x, k), ny = approach(s.y, m.y, k);
    const dx = nx - s.x, dy = ny - s.y;
    if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) { s.angle = (Math.atan2(dy, dx) * 180) / Math.PI; s.movedAt = time; }
    if (time - s.movedAt > 0.15) s.angle = 0;
    s.x = nx; s.y = ny;
    const hover = inside(m, btn);
    s.rot = approach(s.rot, hover ? 45 : s.angle * 0.2, 0.12);
    s.scale = approach(s.scale, hover ? 1.9 : 1, 0.12);
    return { x: s.x, y: s.y, rot: s.rot, scale: s.scale };
  });
  styles.push(keyframes("four", samples, (s) => `${move(s.x, s.y)} rotate(${r1(s.rot)}deg) scale(${r2(s.scale)})`), `#four{animation:four ${duration}s linear infinite}`);
  tiles.push(`
    <rect x="${btn.x}" y="${btn.y}" width="${btn.w}" height="${btn.h}" rx="6" fill="none" stroke="#3a3a3a"/>
    ${text(mono, "click", 86, 105.5, 12, { anchor: "middle", fill: "#e5e5e5" }).svg}
    <g id="four" class="c"><rect x="-1" y="-9" width="2" height="18" fill="#fff"/><rect x="-9" y="-1" width="18" height="2" fill="#fff"/></g>`);
}

// five: image pops up over the project rows and floats after the cursor
{
  const rows = [{ x: 20, y: 58, w: 132, h: 30, label: "project one" }, { x: 20, y: 112, w: 132, h: 30, label: "project two" }];
  const path = mousePath([[150, 30, 0.9, 0.2], [70, 73, 0.9, 0.3], [116, 70, 0.8, 0.5], [96, 127, 0.8, 0.4], [52, 124, 0.8, 0.5], [30, 175, 0.9, 0.3]]);
  const { samples, duration } = simulate(path, (s, m) => {
    s.x ??= m.x; s.y ??= m.y; s.ix ??= m.x; s.iy ??= m.y; s.v ??= [0, 0];
    const k = delayToEase(30);
    s.x = approach(s.x, m.x, k); s.y = approach(s.y, m.y, k);
    const kImg = delayToEase(45);
    if (s.v[0] + s.v[1] < 0.01) { s.ix = s.x; s.iy = s.y; } // starts at the cursor
    s.ix = approach(s.ix, s.x, kImg); s.iy = approach(s.iy, s.y, kImg);
    // 300ms fade in and out
    s.v = rows.map((r, i) => Math.max(0, Math.min(1, s.v[i] + (inside(m, r) ? 1 : -1) / (0.3 * FPS))));
    return { x: s.x, y: s.y, ix: s.ix, iy: s.iy, v: [...s.v] };
  });
  const pop = (v) => (v <= 0 ? 0.5 : 0.5 + 0.5 * (1 - Math.pow(1 - v, 2)));
  styles.push(
    keyframes("five", samples, (s) => move(s.x, s.y)),
    ...[0, 1].map((i) => keyframes(`five-img${i}`, samples, (s) => `${move(s.ix, s.iy)} scale(${r2(pop(s.v[i]))});opacity:${r2(s.v[i])}`)),
    `#five{animation:five ${duration}s linear infinite}#five-img0{animation:five-img0 ${duration}s linear infinite}#five-img1{animation:five-img1 ${duration}s linear infinite}`
  );
  tiles.push(`
    <defs>
      <linearGradient id="img0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5d0a9"/><stop offset="1" stop-color="#c2410c"/></linearGradient>
      <linearGradient id="img1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a5b4fc"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
    </defs>
    ${rows.map((r) => text(mono, r.label, r.x + 4, r.y + 19, 12, { fill: "#e5e5e5" }).svg + `<rect x="${r.x}" y="${r.y + r.h + 4}" width="${r.w}" height="1" fill="#2a2a2a"/>`).join("")}
    ${[0, 1].map((i) => `<g id="five-img${i}" class="c" style="opacity:0"><rect x="-36" y="-26" width="72" height="52" rx="6" fill="url(#img${i})"/><circle cx="${i ? 14 : -12}" cy="${i ? -8 : -6}" r="${i ? 7 : 9}" fill="#fff" opacity=".35"/></g>`).join("")}
    <g id="five" class="c"><circle r="8" fill="none" stroke="#fff" stroke-width="1.5"/></g>`);
}

// six: circle that wraps around the button, then lets go
{
  const btn = { x: 38, y: 86, w: 96, h: 30, rx: 8 };
  const path = mousePath([[36, 44, 0.9, 0.3], [140, 58, 0.9, 0.2], [104, 101, 0.9, 1.4], [132, 160, 0.8, 0.3], [40, 150, 0.9, 0.3]]);
  const base = 12;
  const { samples, duration } = simulate(path, (s, m) => {
    s.px ??= m.x; s.py ??= m.y;
    s.cx ??= m.x; s.cy ??= m.y; s.w ??= base; s.h ??= base; s.r ??= base / 2;
    const k = delayToEase(25);
    s.px = approach(s.px, m.x, k); s.py = approach(s.py, m.y, k);
    const on = inside(m, btn);
    const kMorph = 0.2;
    if (on) {
      s.cx = approach(s.cx, btn.x + btn.w / 2, kMorph); s.cy = approach(s.cy, btn.y + btn.h / 2, kMorph);
      s.w = approach(s.w, btn.w, kMorph); s.h = approach(s.h, btn.h, kMorph); s.r = approach(s.r, btn.rx, kMorph);
    } else {
      s.cx = approach(s.cx, s.px, 0.35); s.cy = approach(s.cy, s.py, 0.35);
      s.w = approach(s.w, base, kMorph); s.h = approach(s.h, base, kMorph); s.r = approach(s.r, base / 2, kMorph);
    }
    return { x: s.cx - s.w / 2, y: s.cy - s.h / 2, width: s.w, height: s.h, rx: Math.min(s.r, s.w / 2, s.h / 2) };
  });
  tiles.push(`
    <rect x="${btn.x}" y="${btn.y}" width="${btn.w}" height="${btn.h}" rx="${btn.rx}" fill="#1c1c1c" stroke="#333"/>
    ${text(mono, "subscribe", 86, 105.5, 12, { anchor: "middle", fill: "#e5e5e5" }).svg}
    <rect fill="none" stroke="#fff" stroke-width="1.5" style="mix-blend-mode:difference">
      ${["x", "y", "width", "height", "rx"].map((a) => smil(samples, a, duration)).join("\n      ")}
    </rect>`);
}

// ---------- layout ----------

const VW = 1200, VH = 540;
const names = ["one", "two", "three", "four", "five", "six"];
const gap = 16, tileW = W, tileH = H + 36;
const rowX = (VW - (tileW * 6 + gap * 5)) / 2, rowY = 252;

const word = text(bold, "cursor-style", VW / 2, 142, 96, { anchor: "middle", spacing: -2.5 });
const wordRight = VW / 2 + word.width / 2;
const badge = text(semi, "2.0", 0, 0, 22, { anchor: "middle", fill: "#000" });
const sub = text(mono, "custom cursors for react", VW / 2, 196, 20, { anchor: "middle", fill: "#8a8a8a" });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}">
<style>
.c{transform-box:view-box;transform-origin:0 0;mix-blend-mode:difference}
.badge{transform-box:view-box;transform-origin:0 0;animation:badge .7s cubic-bezier(.34,1.56,.64,1) .3s both}
@keyframes badge{from{transform:translate(${r1(wordRight + 18)}px,62px) rotate(0deg) scale(0)}to{transform:translate(${r1(wordRight + 18)}px,62px) rotate(12deg) scale(1)}}
${styles.join("\n")}
</style>
<defs>
  <radialGradient id="glow" cx="50%" cy="22%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${VW}" height="${VH}" rx="24" fill="#0a0a0a"/>
<rect width="${VW}" height="${VH}" rx="24" fill="url(#glow)"/>
${word.svg}
<g class="badge"><rect x="-30" y="-17" width="60" height="34" rx="8" fill="#fff"/><g transform="translate(0 8)">${badge.svg}</g></g>
${sub.svg}
${names.map((n, i) => `<g transform="translate(${rowX + i * (tileW + gap)} ${rowY})">
  <rect width="${tileW}" height="${tileH}" rx="14" fill="#111" stroke="#222"/>
  <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" overflow="hidden">${tiles[i]}
  </svg>
  ${text(mono, n, tileW / 2, H + 20, 13, { anchor: "middle", fill: "#777" }).svg}
</g>`).join("\n")}
</svg>
`;

fs.writeFileSync(out, svg);
console.log(out, Math.round(svg.length / 1024) + " KB");
