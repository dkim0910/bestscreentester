#!/usr/bin/env node
// Generates a branded 1200x630 illustration per tool, per guide and per screensaver
// effect page into public/og/{tools,guides,screensaver}/<slug>.png. Each image shows a
// schematic mini-screen displaying that page's actual test pattern, in the site's dark theme.
// Deterministic: same inputs -> same pixels. Re-run after adding a tool/guide.
import { readFileSync, mkdirSync } from "node:fs";
import sharp from "sharp";

const BG = "#0a0b0f", FG = "#e8eaed", CARD = "#14161c", ACCENT = "#d6336c";
const BORDER = "rgba(255,255,255,0.14)";
const FONT = "Helvetica, Arial, sans-serif";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- source parsing ----------
const toolsSrc = readFileSync("src/lib/tools.ts", "utf-8");
const guidesSrc = readFileSync("src/lib/guides.ts", "utf-8");
const screensaversSrc = readFileSync("src/lib/screensavers.ts", "utf-8");
const CAT = { panel: "Panel & Backlight", color: "Color & Calibration", motion: "Motion & Timing", fun: "Fun & Utilities" };
const tools = [...toolsSrc.matchAll(/\n    slug: "([^"]+)",\n    name: "([^"]+)",\n    title: "([^"]+)",[\s\S]*?category: "([^"]+)"/g)]
  .map((m) => ({ slug: m[1], title: m[3], label: CAT[m[4]] }));
const guides = [...guidesSrc.matchAll(/\n    slug: "([^"]+)",\n    title: "([^"]+)",/g)]
  .map((m) => ({ slug: m[1], title: m[2], label: "Guide" }));
// The screensaver effect pages (/screensaver/<slug>/); screensavers.ts keeps these four fields first.
const effects = [...screensaversSrc.matchAll(/\n    slug: "([^"]+)",\n    frame: \d+,\n    name: "[^"]+",\n    title: "([^"]+)",/g)]
  .map((m) => ({ slug: m[1], title: m[2], label: "Screensaver" }));
if (tools.length !== 31 || guides.length !== 50 || effects.length !== 6)
  throw new Error(`parse: ${tools.length} tools, ${guides.length} guides, ${effects.length} screensavers`);

// Seeded random numbers (mulberry32), so the scattered motifs below are the same every run.
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The Frame Rate Comparison car (src/components/tools/FrameRateTool.tsx), wheels merged in.
const CAR = [
  "...........KKKKKKKKKKKK.........", "..........KBBBBBBKBBBBBK........", ".........KBWBBBBBKBBBBBBK.......",
  "........KBWBBBBBBKBBBBBBBK......", ".......KbbbbbbbbbKbbbbbbbbK.....", "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
  ".KRRRRRRRRRRRRRRRKRRRRRRRRRRRRK.", "KORRRRRRRRRRrrRRKRRRRRRrrRRRRYYK", "KRWWWWWWWWWWWWWWWWWWWWWWWWWWWWRK",
  "KRRRRRKKKKRRRRRRKRRRRRKKKKRRRRRK", "KrrrrKKGGKKrrrrrKrrrrKKGGKKrrrrK", ".KKKKKGggGKKKKKKKKKKKKGggGKKKKK.",
  ".....KGggGK..........KGggGK.....", ".....KKGGKK..........KKGGKK.....", "......KKKK............KKKK......",
];
const CAR_PAL = { K: "#14161c", R: "#e63946", r: "#a4161a", W: "#ffffff", B: "#9bd4ff", b: "#4a90c2", Y: "#ffd23d", O: "#ff8c42", G: "#c3c9d2", g: "#5b6270" };

// ---------- screen motifs ----------
// Each draws inside the screen viewport x,y,w,h and returns SVG.
const M = {
  pixels: (x, y, w, h) => { // solid field + one dead pixel, magnified callout
    const px = x + w * 0.62, py = y + h * 0.38;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1a56db"/>
      <rect x="${px}" y="${py}" width="5" height="5" fill="#000"/>
      <circle cx="${px + 2.5}" cy="${py + 2.5}" r="26" fill="none" stroke="${ACCENT}" stroke-width="3"/>
      <line x1="${px + 21}" y1="${py + 21}" x2="${px + 58}" y2="${py + 58}" stroke="${ACCENT}" stroke-width="3"/>`;
  },
  rgb: (x, y, w, h) => ["#e02424", "#0e9f6e", "#1a56db"].map((c, i) =>
    `<rect x="${x + (w / 3) * i}" y="${y}" width="${w / 3}" height="${h}" fill="${c}"/>`).join(""),
  black: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>
    <ellipse cx="${x + w * 0.3}" cy="${y + h * 0.25}" rx="${w * 0.32}" ry="${h * 0.16}" fill="rgba(255,255,255,0.05)"/>`,
  white: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f4f5f7"/>`,
  bleed: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>
    <ellipse cx="${x}" cy="${y + h}" rx="${w * 0.42}" ry="${h * 0.42}" fill="rgba(200,215,255,0.28)"/>
    <ellipse cx="${x + w}" cy="${y}" rx="${w * 0.3}" ry="${h * 0.32}" fill="rgba(200,215,255,0.18)"/>`,
  greysteps: (x, y, w, h) => Array.from({ length: 8 }, (_, i) => {
    const v = Math.round((i / 7) * 255);
    return `<rect x="${x + (w / 8) * i}" y="${y}" width="${w / 8}" height="${h}" fill="rgb(${v},${v},${v})"/>`;
  }).join(""),
  gradient: (x, y, w, h) => `<defs><linearGradient id="gr" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e02424"/><stop offset=".2" stop-color="#ff5a1f"/><stop offset=".4" stop-color="#faca15"/>
      <stop offset=".6" stop-color="#0e9f6e"/><stop offset=".8" stop-color="#1a56db"/><stop offset="1" stop-color="#7e3af2"/>
    </linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#gr)"/>`,
  uniformity: (x, y, w, h) => `<defs><radialGradient id="un" cx=".5" cy=".5" r=".75">
      <stop offset="0" stop-color="#9ca3af"/><stop offset="1" stop-color="#4b5563"/></radialGradient></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#un)"/>`,
  refresh: (x, y, w, h) => { // stroboscopic bars + arrow
    const bars = Array.from({ length: 6 }, (_, i) =>
      `<rect x="${x + w * 0.08 + i * w * 0.15}" y="${y + h * 0.28}" width="${w * 0.055}" height="${h * 0.44}" fill="rgba(232,234,237,${0.15 + i * 0.17})"/>`).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>${bars}
      <line x1="${x + w * 0.12}" y1="${y + h * 0.84}" x2="${x + w * 0.88}" y2="${y + h * 0.84}" stroke="${ACCENT}" stroke-width="3"/>
      <path d="M ${x + w * 0.88} ${y + h * 0.84} l -12 -7 v 14 z" fill="${ACCENT}"/>`;
  },
  lanes: (x, y, w, h) => { // Frame Rate Comparison: the car in three lanes, steps widening
    const laneH = h / 3, px = Math.max(2, Math.floor((laneH * 0.55) / CAR.length));
    const car = (cx, cy, op) => CAR.map((row, r) => [...row].map((c, k) => c === "." ? "" :
      `<rect x="${cx + k * px}" y="${cy + r * px}" width="${px}" height="${px}" fill="${CAR_PAL[c]}" opacity="${op}"/>`).join("")).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#15171c"/>` + [1, 2, 4].map((every, i) => {
      const ly = y + laneH * i, cy = ly + (laneH - CAR.length * px) / 2, cw = CAR[0].length * px;
      const head = x + w * 0.66;
      const trail = [1, 2].map((n) => car(head - n * every * cw * 0.55, cy, 0.25 / n)).join("");
      return (i ? `<rect x="${x}" y="${ly}" width="${w}" height="2" fill="#2a2e38"/>` : "") + trail + car(head, cy, 1) +
        `<text x="${x + 14}" y="${ly + 24}" font-family="${FONT}" font-size="16" font-weight="700" fill="rgba(255,255,255,0.7)">${[120, 60, 30][i]} fps</text>`;
    }).join("");
  },
  ghost: (x, y, w, h) => [0.18, 0.36, 0.54].map((f, i) =>
    `<rect x="${x + w * f}" y="${y + h * 0.3}" width="${w * 0.16}" height="${h * 0.4}" rx="6" fill="rgba(214,51,108,${0.18 + i * 0.35})"/>`)
    .join("") .replace(/^/, `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>`),
  bloom: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>
    <circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h * 0.3}" fill="rgba(244,245,247,0.14)"/>
    <circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h * 0.17}" fill="rgba(244,245,247,0.3)"/>
    <circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h * 0.07}" fill="#f4f5f7"/>`,
  crack: (x, y, w, h) => { const cx = x + w * 0.42, cy = y + h * 0.4;
    const rays = [[-1,-0.5],[1,-0.7],[1.3,0.4],[-1.2,0.8],[0.2,1],[-0.6,-1],[0.9,0.1],[-1.4,-0.1]]
      .map(([dx,dy]) => `<line x1="${cx}" y1="${cy}" x2="${cx + dx * w * 0.34}" y2="${cy + dy * h * 0.5}" stroke="rgba(232,234,237,0.75)" stroke-width="2.5"/>`).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>${rays}
      <circle cx="${cx}" cy="${cy}" r="7" fill="rgba(232,234,237,0.9)"/>`;
  },
  dvd: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>
    <path d="M ${x + w * 0.1} ${y + h * 0.8} L ${x + w * 0.45} ${y + h * 0.15} L ${x + w * 0.8} ${y + h * 0.7}" fill="none" stroke="rgba(232,234,237,0.25)" stroke-width="2" stroke-dasharray="6 8"/>
    <rect x="${x + w * 0.7}" y="${y + h * 0.58}" width="86" height="44" rx="10" fill="${ACCENT}"/>
    <text x="${x + w * 0.7 + 43}" y="${y + h * 0.58 + 29}" font-family="${FONT}" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">DVD</text>`,
  boot: (x, y, w, h) => { const cx = x + w / 2, cy = y + h * 0.42;
    const dots = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      return `<circle cx="${cx + Math.cos(a) * 26}" cy="${cy + Math.sin(a) * 26}" r="5" fill="rgba(232,234,237,${0.15 + (i / 8) * 0.8})"/>`; }).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#04070d"/>${dots}
      <rect x="${cx - 60}" y="${y + h * 0.72}" width="120" height="6" rx="3" fill="rgba(232,234,237,0.2)"/>
      <rect x="${cx - 60}" y="${y + h * 0.72}" width="72" height="6" rx="3" fill="${ACCENT}"/>`;
  },
  burnin: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#6b7280"/>
    <rect x="${x + w * 0.06}" y="${y + h * 0.08}" width="${w * 0.88}" height="${h * 0.14}" rx="4" fill="rgba(0,0,0,0.16)"/>
    <rect x="${x + w * 0.3}" y="${y + h * 0.78}" width="${w * 0.4}" height="${h * 0.12}" rx="4" fill="rgba(0,0,0,0.16)"/>`,
  contrast: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w / 2}" height="${h}" fill="#000"/>
    <rect x="${x + w / 2}" y="${y}" width="${w / 2}" height="${h}" fill="#f4f5f7"/>
    <circle cx="${x + w * 0.25}" cy="${y + h / 2}" r="${h * 0.16}" fill="#f4f5f7"/>
    <circle cx="${x + w * 0.75}" cy="${y + h / 2}" r="${h * 0.16}" fill="#000"/>`,
  blacklevel: (x, y, w, h) => Array.from({ length: 6 }, (_, i) => {
    const v = 2 + i * 9;
    return `<rect x="${x + (w / 6) * i}" y="${y}" width="${w / 6}" height="${h}" fill="rgb(${v},${v},${v})"/>`;
  }).join(""),
  angle: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>
    <defs><linearGradient id="va" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ca3af"/><stop offset="1" stop-color="#374151"/></linearGradient></defs>
    <polygon points="${x + w * 0.16},${y + h * 0.22} ${x + w * 0.84},${y + h * 0.08} ${x + w * 0.84},${y + h * 0.92} ${x + w * 0.16},${y + h * 0.78}" fill="url(#va)"/>`,
  gamma: (x, y, w, h) => { const stripes = Array.from({ length: 20 }, (_, i) =>
      `<rect x="${x + (w * 0.5 / 20) * i}" y="${y}" width="${w * 0.5 / 40}" height="${h}" fill="#fff"/>`).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>${stripes}
      <rect x="${x + w * 0.5}" y="${y}" width="${w * 0.5}" height="${h}" fill="#bcbcbc"/>`;
  },
  tear: (x, y, w, h) => `<defs><linearGradient id="tr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a56db"/><stop offset="1" stop-color="#7e3af2"/></linearGradient></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h * 0.45}" fill="url(#tr)"/>
    <rect x="${x - 26}" y="${y + h * 0.45}" width="${w + 26}" height="${h * 0.55}" fill="url(#tr)" opacity="0.85"/>
    <line x1="${x}" y1="${y + h * 0.45}" x2="${x + w}" y2="${y + h * 0.45}" stroke="${ACCENT}" stroke-width="3"/>`,
  ruler: (x, y, w, h) => { // a screen outline with its diagonal and tick marks along the bottom
    const sx = x + w * 0.2, sy = y + h * 0.16, sw = w * 0.6, sh = h * 0.5;
    const ticks = Array.from({ length: 13 }, (_, i) =>
      `<line x1="${sx + (sw / 12) * i}" y1="${y + h * 0.78}" x2="${sx + (sw / 12) * i}" y2="${y + h * (i % 4 === 0 ? 0.88 : 0.84)}" stroke="rgba(232,234,237,0.55)" stroke-width="3"/>`).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>
      <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="6" fill="#1a1d24" stroke="rgba(232,234,237,0.5)" stroke-width="3"/>
      <line x1="${sx}" y1="${sy + sh}" x2="${sx + sw}" y2="${sy}" stroke="${ACCENT}" stroke-width="4"/>
      <line x1="${sx}" y1="${y + h * 0.78}" x2="${sx + sw}" y2="${y + h * 0.78}" stroke="rgba(232,234,237,0.55)" stroke-width="3"/>${ticks}`;
  },
  checklist: (x, y, w, h) => { const rows = [0, 1, 2].map((i) =>
      `<rect x="${x + w * 0.12}" y="${y + h * (0.18 + i * 0.24)}" width="26" height="26" rx="6" fill="none" stroke="${ACCENT}" stroke-width="3"/>
       <path d="M ${x + w * 0.12 + 5} ${y + h * (0.18 + i * 0.24) + 13} l 6 7 l 11 -14" fill="none" stroke="${ACCENT}" stroke-width="3" stroke-linecap="round"/>
       <rect x="${x + w * 0.26}" y="${y + h * (0.18 + i * 0.24) + 6}" width="${w * 0.55}" height="12" rx="6" fill="rgba(232,234,237,0.25)"/>`).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>${rows}`;
  },
  clean: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>
    <path d="M ${x + w * 0.2} ${y + h * 0.75} Q ${x + w * 0.5} ${y + h * 0.15} ${x + w * 0.82} ${y + h * 0.55}" fill="none" stroke="rgba(232,234,237,0.35)" stroke-width="26" stroke-linecap="round"/>
    <g fill="${ACCENT}"><path d="M ${x + w * 0.68} ${y + h * 0.22} l 4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z"/>
    <path d="M ${x + w * 0.3} ${y + h * 0.3} l 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z"/></g>`,
  twoscreens: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>
    <rect x="${x + w * 0.08}" y="${y + h * 0.3}" width="${w * 0.34}" height="${h * 0.42}" rx="6" fill="#1a56db"/>
    <rect x="${x + w * 0.52}" y="${y + h * 0.14}" width="${w * 0.42}" height="${h * 0.6}" rx="6" fill="#0e9f6e"/>
    <line x1="${x + w * 0.42}" y1="${y + h * 0.5}" x2="${x + w * 0.52}" y2="${y + h * 0.44}" stroke="${ACCENT}" stroke-width="4" stroke-dasharray="7 6"/>`,
};

Object.assign(M, {
  touch: (x, y, w, h) => { const cols = 10, rows = 6, cw = w / cols, ch = h / rows;
    const lit = new Set([0, 1, 2, 3, 11, 12, 13, 22, 23, 24, 25, 34, 35, 44, 45, 46, 47, 48]);
    const cells = Array.from({ length: cols * rows }, (_, i) =>
      `<rect x="${x + (i % cols) * cw + 2}" y="${y + Math.floor(i / cols) * ch + 2}" width="${cw - 4}" height="${ch - 4}" rx="3" fill="${lit.has(i) ? "#16a34a" : "#1a1d24"}"/>`).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0b0d12"/>${cells}
      <circle cx="${x + w * 0.52}" cy="${y + h * 0.7}" r="26" fill="rgba(232,234,237,0.25)" stroke="${ACCENT}" stroke-width="4"/>`;
  },
  info: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111318"/>
    <text x="${x + w / 2}" y="${y + h * 0.42}" font-family="${FONT}" font-size="54" font-weight="700" fill="${FG}" text-anchor="middle">1920 × 1080</text>
    ${[0, 1, 2].map((i) => `<rect x="${x + w * 0.18}" y="${y + h * (0.58 + i * 0.11)}" width="${w * (0.64 - i * 0.12)}" height="12" rx="6" fill="rgba(232,234,237,${0.3 - i * 0.07})"/>`).join("")}
    <rect x="${x + w * 0.18}" y="${y + h * 0.58}" width="${w * 0.16}" height="12" rx="6" fill="${ACCENT}"/>`,
  overscan: (x, y, w, h) => { const colors = ["#ffffff", "#ef4444", "#f59e0b", "#22c55e", "#3b82f6"];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>` + colors.map((c, i) =>
      `<rect x="${x + 3 + i * 14}" y="${y + 3 + i * 14}" width="${w - 6 - i * 28}" height="${h - 6 - i * 28}" fill="none" stroke="${c}" stroke-width="3"/>`).join("") +
      `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h * 0.24}" fill="none" stroke="rgba(232,234,237,0.8)" stroke-width="3"/>`;
  },
  sharp: (x, y, w, h) => { const lines = Array.from({ length: 60 }, (_, i) =>
      `<rect x="${x + i * (w / 2 / 60) * 2}" y="${y}" width="${w / 2 / 60}" height="${h * 0.5}" fill="#fff"/>`).join("");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>${lines}
      <rect x="${x}" y="${y + h * 0.5}" width="${w}" height="${h * 0.5}" fill="#f4f5f7"/>
      ${[0, 1, 2].map((i) => `<text x="${x + 18}" y="${y + h * (0.64 + i * 0.12)}" font-family="${FONT}" font-size="${14 + i * 6}" fill="#000">The quick brown fox jumps</text>`).join("")}`;
  },
  frameskip: (x, y, w, h) => { const cols = 10, rows = 6, cw = w / cols, ch = h / rows;
    const run = new Set([21, 22, 23, 25, 26]);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>` + Array.from({ length: cols * rows }, (_, i) =>
      `<rect x="${x + (i % cols) * cw + 3}" y="${y + Math.floor(i / cols) * ch + 3}" width="${cw - 6}" height="${ch - 6}" fill="${run.has(i) ? "#ffffff" : i === 24 ? "#3a1020" : "#1a1d24"}" ${i === 24 ? `stroke="${ACCENT}" stroke-width="3"` : ""}/>`).join("");
  },
  gamut: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e02424"/>
    <circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h * 0.34}" fill="#c81414"/>
    <rect x="${x + w / 2 - h * 0.15}" y="${y + h / 2 - h * 0.15}" width="${h * 0.3}" height="${h * 0.3}" rx="8" fill="#e02424"/>
    <polygon points="${x + w * 0.08},${y + h * 0.9} ${x + w * 0.2},${y + h * 0.62} ${x + w * 0.32},${y + h * 0.9}" fill="none" stroke="#fff" stroke-width="3"/>`,
  pwm: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>` + Array.from({ length: 9 }, (_, i) =>
    `<rect x="${x + w * (0.18 + i * 0.075)}" y="${y + h * 0.12}" width="7" height="${h * 0.76}" fill="rgba(244,245,247,${0.15 + i * 0.1})"/>`).join(""),
  hdr: (x, y, w, h) => { const vals = [70, 110, 150, 190, 225, 255];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>
      <defs><radialGradient id="hg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(255,255,255,0.35)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient></defs>
      <circle cx="${x + w * 0.86}" cy="${y + h * 0.42}" r="${h * 0.32}" fill="url(#hg)"/>` + vals.map((v, i) =>
      `<rect x="${x + 14 + i * ((w - 28) / 6)}" y="${y + h * 0.22}" width="${(w - 28) / 6 - 10}" height="${h * 0.42}" rx="4" fill="rgb(${v},${v},${v})"/>`).join("") +
      `<text x="${x + w / 2}" y="${y + h * 0.86}" font-family="${FONT}" font-size="30" font-weight="700" fill="${ACCENT}" text-anchor="middle">HDR</text>`;
  },
});

// Screensaver effects (src/components/tools/ScreensaverTool.tsx, pipes3d.ts).
Object.assign(M, {
  matrix: (x, y, w, h) => { // columns of falling glyphs: a bright head and a fading trail
    const rnd = rng(11), fs = Math.max(12, Math.round(h / 15)), cols = Math.ceil(w / fs), rows = Math.ceil(h / fs);
    const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>`;
    for (let c = 0; c < cols; c++) {
      const head = Math.floor(rnd() * rows * 1.4), len = 6 + Math.floor(rnd() * 10);
      for (let k = 0; k < len; k++) {
        const r = head - k;
        const ch = chars[Math.floor(rnd() * chars.length)];
        if (r < 0 || r >= rows) continue;
        const fill = k === 0 ? "#caffd6" : `rgba(34,255,102,${(1 - k / len).toFixed(2)})`;
        out += `<text x="${x + c * fs}" y="${y + (r + 1) * fs}" font-family="Courier New, monospace" font-size="${fs}" font-weight="700" fill="${fill}">${ch}</text>`;
      }
    }
    return out;
  },
  starfield: (x, y, w, h) => { // streaks flying out from the centre, longer and brighter near the edges
    const rnd = rng(23), cx = x + w / 2, cy = y + h / 2, R = Math.hypot(w, h) / 2;
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>`;
    for (let i = 0; i < 170; i++) {
      const a = rnd() * Math.PI * 2, d = R * (0.04 + rnd() ** 1.6 * 0.96), len = d * 0.18;
      const col = ["255,255,255", "255,255,255", "205,218,255", "255,240,214"][Math.floor(rnd() * 4)];
      const op = Math.min(1, 0.25 + d / R);
      out += `<line x1="${(cx + Math.cos(a) * d).toFixed(1)}" y1="${(cy + Math.sin(a) * d).toFixed(1)}" x2="${(cx + Math.cos(a) * (d + len)).toFixed(1)}" y2="${(cy + Math.sin(a) * (d + len)).toFixed(1)}" stroke="rgba(${col},${op.toFixed(2)})" stroke-width="${Math.max(0.8, (d / R) * 3.2).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return out;
  },
  snow: (x, y, w, h) => { // flakes on a night sky; bigger ones are nearer, so brighter
    const rnd = rng(5), k = h / 300;
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#060912"/>`;
    for (let i = 0; i < 130; i++) {
      const r = (1 + rnd() * rnd() * 3) * k * 1.3;
      out += `<circle cx="${(x + rnd() * w).toFixed(1)}" cy="${(y + rnd() * h).toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" opacity="${Math.min(1, 0.45 + (r / k) * 0.15).toFixed(2)}"/>`;
    }
    return out;
  },
  pipes: (x, y, w, h) => { // three lit tubes turning at right angles, with ball joints
    const pipes = [
      { c: "#37b6e6", s: 0.045, pts: [[0.12, -0.1], [0.12, 0.42], [0.46, 0.42], [0.46, 0.86], [1.1, 0.86]] },
      { c: "#e6443b", s: 0.07, pts: [[-0.1, 0.68], [0.3, 0.68], [0.3, 0.22], [0.66, 0.22], [0.66, 0.56], [1.1, 0.56]] },
      { c: "#3bd17a", s: 0.06, pts: [[0.84, 1.1], [0.84, 0.12], [1.1, 0.12]] },
    ];
    const P = ([px, py]) => `${(x + px * w).toFixed(1)},${(y + py * h).toFixed(1)}`;
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/><defs>` + pipes.map((p, i) =>
      `<radialGradient id="pb${i}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${p.c}"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient>`).join("") + "</defs>";
    pipes.forEach((p, i) => {
      const sw = p.s * h, line = p.pts.map(P).join(" ");
      out += `<polyline points="${line}" fill="none" stroke="${p.c}" stroke-width="${sw.toFixed(1)}"/>`;
      out += `<polyline points="${line}" fill="none" stroke="rgba(0,0,0,0.35)" stroke-width="${(sw * 0.3).toFixed(1)}" transform="translate(${(sw * 0.3).toFixed(1)},${(sw * 0.3).toFixed(1)})"/>`;
      out += `<polyline points="${line}" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="${(sw * 0.18).toFixed(1)}" transform="translate(${(-sw * 0.18).toFixed(1)},${(-sw * 0.18).toFixed(1)})"/>`;
      out += p.pts.slice(1, -1).map((pt) => { const [cx, cy] = P(pt).split(",");
        return `<circle cx="${cx}" cy="${cy}" r="${(sw * 0.85).toFixed(1)}" fill="url(#pb${i})"/>`; }).join("");
    });
    return out;
  },
  clock: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>
    <text x="${x + w / 2}" y="${y + h * 0.52}" font-family="${FONT}" font-size="${Math.round(w / 5)}" font-weight="300" fill="${FG}" text-anchor="middle">10:09:41</text>
    <rect x="${x + w * 0.34}" y="${y + h * 0.66}" width="${w * 0.32}" height="${Math.max(6, h * 0.035)}" rx="${Math.max(3, h * 0.0175)}" fill="rgba(232,234,237,0.45)"/>`,
});
const EFFECT_MOTIF = {
  "3d-pipes": "pipes", matrix: "matrix", "dvd-logo": "dvd", starfield: "starfield", snow: "snow", clock: "clock",
};

const TOOL_MOTIF = {
  "dead-pixel-test": "pixels", "color-test": "rgb", "black-screen": "black", "white-screen": "white",
  "backlight-bleed-test": "bleed", "greyscale-test": "greysteps", "color-gradient-test": "gradient",
  "brightness-uniformity-test": "uniformity", "refresh-rate-test": "refresh", "ghosting-test": "ghost",
  "frame-rate-comparison": "lanes",
  "blooming-test": "bloom", "fake-broken-screen": "crack", "screensaver": "dvd", "boot-screen-simulator": "boot",
  "burn-in-test": "burnin", "contrast-test": "contrast", "black-level-test": "blacklevel",
  "viewing-angle-test": "angle", "gamma-test": "gamma", "screen-tearing-test": "tear",
  "touch-screen-test": "touch", "screen-info": "info", "overscan-test": "overscan", "sharpness-test": "sharp",
  "frame-skipping-test": "frameskip", "wide-color-gamut-test": "gamut", "pwm-flicker-test": "pwm", "hdr-test": "hdr",
  "screen-size-calculator": "ruler", "screen-test-checklist": "checklist",
};
const GUIDE_RULES = [
  [/touch-screen/, "touch"], [/screen-uniformity/, "uniformity"], [/overscan/, "overscan"], [/text-look-blurry/, "sharp"], [/frame-skipping/, "frameskip"], [/vrr-flicker/, "tear"],
  [/lines-on-my-screen/, "rgb"], [/graphics-card/, "twoscreens"], [/rgb-range/, "blacklevel"],
  [/contrast-ratio/, "contrast"], [/cracked-screen|pranks/, "crack"], [/screensaver/, "dvd"],
  [/checklist|before-buying|test-a-tv|test-a-laptop|used-phone/, "checklist"],
  [/clean/, "clean"], [/external-monitor/, "twoscreens"],
  [/stuck-pixel|dead-pixel|dead-vs-stuck|causes-dead|warranty/, "pixels"],
  [/gamma/, "gamma"], [/banding|gradient/, "gradient"], [/gamut|delta-e|calibrate|photo-editing/, "greysteps"],
  [/blue-light/, "uniformity"], [/refresh/, "refresh"], [/ghosting|response-time|motion-blur/, "ghost"],
  [/tearing/, "tear"], [/backlight-bleed|ips-glow/, "bleed"], [/burn-in/, "burnin"],
  [/mini-led|hdr/, "bloom"], [/ips-vs-va|viewing/, "angle"], [/pwm|flicker/, "refresh"],
  [/ppi|screen-door/, "pixels"], [/dark-spot|discolored/, "uniformity"],
];
const guideMotif = (slug) => (GUIDE_RULES.find(([re]) => re.test(slug)) ?? [null, "greysteps"])[1];

// ---------- layout ----------
function wrap(title, budget) {
  const words = title.split(" "); const lines = [""];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + " " + w).trim().length > budget && cur) lines.push(w);
    else lines[lines.length - 1] = (cur + " " + w).trim();
  }
  return lines;
}
function svgFor({ title, label, motif }) {
  let size = 46, budget = 21, lines = wrap(title, budget);
  if (lines.length > 3) { size = 38; budget = 26; lines = wrap(title, budget); }
  lines = lines.slice(0, 4);
  const sx = 640, sy = 96, sw = 500, sh = 330, pad = 16;   // screen frame
  const vx = sx + pad, vy = sy + pad, vw = sw - pad * 2, vh = sh - pad * 2; // viewport
  const titleY = 300; // first baseline; block grows downward, clear of the label at y=235
  return `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="${BG}"/>
  ${Array.from({ length: 29 }, (_, i) => `<line x1="${(i + 1) * 40}" y1="0" x2="${(i + 1) * 40}" y2="630" stroke="rgba(255,255,255,0.025)"/>`).join("")}
  ${Array.from({ length: 15 }, (_, i) => `<line x1="0" y1="${(i + 1) * 40}" x2="1200" y2="${(i + 1) * 40}" stroke="rgba(255,255,255,0.025)"/>`).join("")}
  <circle cx="92" cy="92" r="9" fill="${ACCENT}"/>
  <text x="114" y="101" font-family="${FONT}" font-size="27" font-weight="600" fill="rgba(232,234,237,0.8)">BestScreenTester</text>
  <text x="82" y="235" font-family="${FONT}" font-size="21" font-weight="700" letter-spacing="3" fill="${ACCENT}">${esc(label.toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="82" y="${titleY + i * (size + 12)}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="${FG}">${esc(l)}</text>`).join("")}
  <text x="82" y="560" font-family="${FONT}" font-size="20" fill="rgba(232,234,237,0.45)">Free · in your browser · no install</text>
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="18" fill="${CARD}" stroke="${BORDER}" stroke-width="2"/>
  <clipPath id="vp"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="8"/></clipPath>
  <g clip-path="url(#vp)">${M[motif](vx, vy, vw, vh)}</g>
  <path d="M ${sx + sw / 2 - 42} ${sy + sh} l 84 0 l 14 46 l -112 0 z" fill="#101218"/>
  <rect x="${sx + sw / 2 - 92}" y="${sy + sh + 46}" width="184" height="10" rx="5" fill="#181b22"/>
</svg>`;
}

// ---------- render ----------
mkdirSync("public/og/tools", { recursive: true });
mkdirSync("public/og/guides", { recursive: true });
mkdirSync("public/og/screensaver", { recursive: true });
let total = 0;
for (const { list, dir } of [
  { list: tools.map((t) => ({ ...t, motif: TOOL_MOTIF[t.slug] })), dir: "tools" },
  { list: guides.map((g) => ({ ...g, motif: guideMotif(g.slug) })), dir: "guides" },
  { list: effects.map((e) => ({ ...e, motif: EFFECT_MOTIF[e.slug] })), dir: "screensaver" },
]) {
  for (const item of list) {
    if (!M[item.motif]) throw new Error(`no motif for ${item.slug}`);
    const png = await sharp(Buffer.from(svgFor(item))).png({ compressionLevel: 9, palette: true }).toBuffer();
    await sharp(png).toFile(`public/og/${dir}/${item.slug}.png`);
    total++;
  }
}
// ---------- hover previews ----------
// Full-bleed pattern only — no text, no chrome. These are what the tool cards
// show on hover: the actual test pattern the page will display.
mkdirSync("public/previews/screensaver", { recursive: true });
for (const { motif, file } of [
  ...tools.map((t) => ({ motif: TOOL_MOTIF[t.slug], file: `${t.slug}.png` })),
  ...effects.map((e) => ({ motif: EFFECT_MOTIF[e.slug], file: `screensaver/${e.slug}.png` })),
]) {
  const svg = `<svg width="640" height="400" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="400" fill="${BG}"/>${M[motif](0, 0, 640, 400)}</svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(`public/previews/${file}`);
  total++;
}
console.log(`generated ${total} images`);
