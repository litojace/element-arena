/**
 * The Christmas post (owner, 25 Dec 2026: "làm 1 post tối nay merry christmas
 * đi"): one picture of a warm Christmas night, as a 4:5 feed post and a 9:16
 * story. Not a Shop item or an event: the hats and the scene are drawn only
 * here.
 *
 * The champions are the game's own drawings (creatureSvg, the live rigs'
 * layers at the game's line weight), each hat fitted to its head in its view
 * (santa-hat.ts, the head-fit kit). The scenery is painted the dens' way
 * (docs/scenery-style.md): a thin warm pen, one main light (the lantern, its
 * warm pool on the snow), cool shade away from it, snow lying on things and
 * a soft haze in the distance.
 *
 *   npx tsx scripts/instagram/holiday/christmas.ts
 *
 * writes apps/site/social/32-christmas-feed.jpg and 32-christmas-story.jpg,
 * after the no-fallback check (tests/visual/font-fallback.ts).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
import {
  creatureSvg,
  CREATURE_VIEWBOX,
} from "../../../apps/client/src/creature-design";
import type { CharacterId } from "../../../packages/shared/src/characters";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { santaHat } from "./santa-hat";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const at = (p: string) => path.join(ROOT, p);
const url = (p: string) => "file://" + at(p);
const OUT = process.env.OUT ?? at("apps/site/social");

const PEN = "#5b3b2c"; // the thin warm pen
const W = 1080;

/** A champion on the snow: its feet at (x, y), `size` px wide. */
interface Actor {
  id: CharacterId;
  dir: Facing;
  x: number;
  y: number;
  size: number;
  mood?: "normal" | "happy" | "focus";
  hat?: boolean;
  flop?: number;
  /** Drawn over the figure (a box's front, a paw's thing). */
  front?: string;
  /** Drawn behind it. */
  back?: string;
}

/** The game's drawing, its feet (the shadow's centre, 100,176) at the spot. */
function figure(a: Actor) {
  const s = a.size / 200;
  let svg = creatureSvg(a.id, a.dir, undefined, CREATURE_VIEWBOX, a.mood);
  if (a.hat)
    svg = svg.replace(
      /<\/svg>\s*$/,
      santaHat(a.id, a.dir, a.flop ?? (a.dir === "left" ? -1 : 1)) + "</svg>",
    );
  svg = svg.replace(/^<svg[^>]*>/, (open) =>
    open
      .replace(/\swidth="[^"]*"/, "")
      .replace(/\sheight="[^"]*"/, "")
      .replace("<svg", `<svg width="200" height="202" overflow="visible"`),
  );
  const tx = a.x - 100 * s,
    ty = a.y - (176 + 12) * s;
  // A soft cool contact shadow on the snow, under the game's own.
  const shadow = `<ellipse cx="${a.x}" cy="${a.y}" rx="${a.size * 0.34}" ry="${a.size * 0.07}" fill="#6d7fa8" opacity=".35" filter="url(#soft)"/>`;
  return (
    (a.back ?? "") +
    shadow +
    `<g transform="translate(${tx} ${ty}) scale(${s})">${svg}</g>` +
    (a.front ?? "")
  );
}

/* ---------- scenery ---------- */

function sky(h: number) {
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 157.3) % W,
      y = ((i * 89.7) % (h * 0.42)) + 10,
      r = i % 7 === 0 ? 1.8 : 1;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff6dd" opacity="${0.35 + (i % 5) * 0.12}"/>`;
  }).join("");
  return (
    `<rect width="${W}" height="${h}" fill="url(#sky)"/>` +
    stars +
    // Haze over the far hills.
    `<rect y="${h * 0.36}" width="${W}" height="${h * 0.2}" fill="url(#haze)"/>`
  );
}

function hills(y: number) {
  const far = `M0 ${y + 40}C200 ${y - 10} 360 ${y + 10} 520 ${y - 6}S860 ${y - 30} ${W} ${y + 10}V${y + 140}H0Z`;
  const pines = Array.from({ length: 22 }, (_, i) => {
    const x = 20 + i * 49 + ((i * 37) % 23),
      h = 36 + ((i * 53) % 30),
      base = y + 30 - ((i * 17) % 18);
    return `<path d="M${x} ${base - h}L${x - h * 0.32} ${base}H${x + h * 0.32}Z" fill="#4c5b84" opacity=".7"/><path d="M${x} ${base - h}L${x - h * 0.12} ${base - h * 0.62}H${x + h * 0.12}Z" fill="#dfe6f4" opacity=".7"/>`;
  }).join("");
  const near = `M0 ${y + 70}C240 ${y + 30} 420 ${y + 60} 640 ${y + 40}S940 ${y + 30} ${W} ${y + 62}V${y + 200}H0Z`;
  return (
    `<path d="${far}" fill="#8f9cc4" stroke="${PEN}" stroke-width="1" stroke-opacity=".35"/>` +
    pines +
    `<path d="${near}" fill="#c9d4ec" stroke="${PEN}" stroke-width="1" stroke-opacity=".4"/>`
  );
}

function ground(y: number, h: number) {
  return (
    `<path d="M0 ${y}C260 ${y - 24} 520 ${y + 8} 780 ${y - 12}S1000 ${y - 8} ${W} ${y}V${h}H0Z" fill="url(#snow)" stroke="${PEN}" stroke-width="1.2" stroke-opacity=".5"/>` +
    // The lantern's warm pool on the snow.
    `<ellipse cx="900" cy="${y + 150}" rx="420" ry="150" fill="url(#pool)"/>` +
    // Footprints, soft drifts.
    `<path d="M120 ${y + 300}q60 -18 120 0" fill="none" stroke="#a9b8d8" stroke-width="3" stroke-linecap="round" opacity=".6"/>` +
    `<path d="M600 ${y + 330}q80 -20 160 0" fill="none" stroke="#a9b8d8" stroke-width="3" stroke-linecap="round" opacity=".6"/>`
  );
}

/** The lantern on its post: the scene's one light. */
function lantern(x: number, foot: number) {
  const top = foot - 330;
  return (
    `<ellipse cx="${x}" cy="${foot}" rx="26" ry="7" fill="#6d7fa8" opacity=".35"/>` +
    `<circle cx="${x}" cy="${top + 40}" r="150" fill="url(#glow)"/>` +
    `<path d="M${x - 5} ${foot}V${top + 70}h10V${foot}Z" fill="#3b2f3a" stroke="${PEN}" stroke-width="1.4"/>` +
    `<path d="M${x - 24} ${top + 12}h48l-6 58h-36Z" fill="#ffe2a3" stroke="${PEN}" stroke-width="2"/>` +
    `<path d="M${x - 10} ${top + 22}h20l-2 40h-16Z" fill="#fff6dc"/>` +
    `<path d="M${x - 30} ${top + 12}L${x} ${top - 10}L${x + 30} ${top + 12}Z" fill="#3b2f3a" stroke="${PEN}" stroke-width="2" stroke-linejoin="round"/>` +
    // Snow lying on its roof.
    `<path d="M${x - 31} ${top + 11}C${x - 20} ${top - 2} ${x - 8} ${top - 9} ${x} ${top - 11}C${x + 10} ${top - 9} ${x + 22} ${top - 1} ${x + 31} ${top + 11}C${x + 18} ${top + 7} ${x - 16} ${top + 7} ${x - 31} ${top + 11}Z" fill="#f6f8fd" stroke="${PEN}" stroke-width="1.2"/>` +
    `<path d="M${x - 26} ${top + 70}h52v8h-52Z" fill="#3b2f3a" stroke="${PEN}" stroke-width="1.4"/>`
  );
}

const BAUBLES = [
  "#d8323a",
  "#ffc23d",
  "#4aa3ff",
  "#d8323a",
  "#ffc23d",
  "#b86bff",
];

/** The fir: four tiers, snow on each, baubles, lights and the star. */
function tree(cx: number, foot: number, h: number) {
  const tiers = 4;
  let s = `<ellipse cx="${cx}" cy="${foot + 4}" rx="${h * 0.36}" ry="${h * 0.05}" fill="#6d7fa8" opacity=".4" filter="url(#soft)"/>`;
  s += `<rect x="${cx - 16}" y="${foot - 50}" width="32" height="54" fill="#6b4630" stroke="${PEN}" stroke-width="1.6"/>`;
  const top = foot - h;
  for (let i = 0; i < tiers; i++) {
    const t0 = top + (h * 0.82 * i) / tiers - (i ? 30 : 0),
      t1 = top + (h * 0.82 * (i + 1)) / tiers + 30;
    const w = h * (0.16 + 0.1 * i);
    const d = `M${cx} ${t0}C${cx - w * 0.3} ${t0 + (t1 - t0) * 0.5} ${cx - w * 0.8} ${t1 - 20} ${cx - w} ${t1}Q${cx - w * 0.5} ${t1 + 14} ${cx} ${t1 + 6}Q${cx + w * 0.5} ${t1 + 14} ${cx + w} ${t1}C${cx + w * 0.8} ${t1 - 20} ${cx + w * 0.3} ${t0 + (t1 - t0) * 0.5} ${cx} ${t0}Z`;
    s += `<path d="${d}" fill="url(#fir)" stroke="${PEN}" stroke-width="1.6" stroke-linejoin="round"/>`;
    // Shade on the side away from the lantern (the left), light on the right.
    s += `<path d="${d}" fill="url(#firShade)"/>`;
    // Snow lying along the tier's lower edge, thicker on top of the scallops.
    s += `<path d="M${cx - w * 0.96} ${t1 - 2}Q${cx - w * 0.5} ${t1 + 8} ${cx} ${t1}Q${cx + w * 0.5} ${t1 + 8} ${cx + w * 0.96} ${t1 - 2}Q${cx + w * 0.55} ${t1 - 14} ${cx} ${t1 - 10}Q${cx - w * 0.55} ${t1 - 14} ${cx - w * 0.96} ${t1 - 2}Z" fill="#f4f7fd" stroke="${PEN}" stroke-width="1.1"/>`;
    // Baubles hanging under the snow line.
    const n = 2 + i;
    for (let j = 0; j < n; j++) {
      const u = -0.75 + (1.5 * (j + 0.5)) / n;
      const bx = cx + u * w * 0.85,
        by = t1 - 26 - Math.abs(u) * 10;
      const c = BAUBLES[(i * 3 + j) % BAUBLES.length];
      s += `<line x1="${bx}" y1="${by - 14}" x2="${bx}" y2="${by - 8}" stroke="${PEN}" stroke-width="1"/>`;
      s += `<circle cx="${bx}" cy="${by}" r="9" fill="${c}" stroke="${PEN}" stroke-width="1.3"/><circle cx="${bx + 2.5}" cy="${by - 3}" r="2.6" fill="#fff" opacity=".85"/>`;
    }
    // A string of warm lights across the tier.
    const ly = t0 + (t1 - t0) * 0.55;
    const lw = w * 0.62;
    s += `<path d="M${cx - lw} ${ly}Q${cx} ${ly + 26} ${cx + lw} ${ly}" fill="none" stroke="#2f3b2a" stroke-width="1.2"/>`;
    for (let j = 0; j <= 6; j++) {
      const u = j / 6,
        lx = cx - lw + 2 * lw * u,
        lyy = ly + 26 * 2 * u * (1 - u) * 1;
      s += `<circle cx="${lx}" cy="${lyy + 3}" r="9" fill="url(#bulb)"/><circle cx="${lx}" cy="${lyy + 3}" r="3.2" fill="#fff3c4"/>`;
    }
  }
  // The star.
  const sy = top - 6,
    R = 30,
    r = 13;
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5,
      rr = k % 2 ? r : R;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(sy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  s += `<circle cx="${cx}" cy="${sy}" r="70" fill="url(#glow)"/>`;
  s += `<polygon points="${pts}" fill="#ffd24a" stroke="${PEN}" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<polygon points="${pts}" fill="#fff6c8" transform="translate(${cx} ${sy}) scale(.45) translate(${-cx} ${-sy})"/>`;
  return s;
}

/** A wrapped present: its box, lid, ribbon and bow; snow on its lid. */
function gift(
  x: number,
  foot: number,
  w: number,
  h: number,
  fill: string,
  ribbon: string,
  open = false,
) {
  const top = foot - h;
  let s = `<ellipse cx="${x + w / 2}" cy="${foot + 2}" rx="${w * 0.6}" ry="${w * 0.12}" fill="#6d7fa8" opacity=".35" filter="url(#soft)"/>`;
  s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${fill}" stroke="${PEN}" stroke-width="1.8" rx="3"/>`;
  s += `<rect x="${x}" y="${top}" width="${w * 0.22}" height="${h}" fill="#000" opacity=".12"/>`;
  s += `<rect x="${x + w / 2 - 6}" y="${top}" width="12" height="${h}" fill="${ribbon}" stroke="${PEN}" stroke-width="1.2"/>`;
  if (!open) {
    s += `<rect x="${x - 5}" y="${top - 14}" width="${w + 10}" height="16" fill="${fill}" stroke="${PEN}" stroke-width="1.8" rx="3"/>`;
    s += `<rect x="${x + w / 2 - 6}" y="${top - 14}" width="12" height="16" fill="${ribbon}" stroke="${PEN}" stroke-width="1.2"/>`;
    s += `<path d="M${x + w / 2} ${top - 14}c-22 -22 -34 -2 0 0c22 -22 34 -2 0 0" fill="${ribbon}" stroke="${PEN}" stroke-width="1.5"/>`;
    s += `<path d="M${x - 4} ${top - 13}q${w / 2 + 4} -9 ${w + 8} 0" fill="#f6f8fd" stroke="${PEN}" stroke-width="1" opacity=".95"/>`;
  }
  return s;
}

/** The front of an open box: what's inside is behind it. */
function boxFront(
  x: number,
  foot: number,
  w: number,
  h: number,
  fill: string,
  ribbon: string,
) {
  const top = foot - h;
  return (
    `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${fill}" stroke="${PEN}" stroke-width="1.8" rx="3"/>` +
    `<rect x="${x}" y="${top}" width="${w * 0.22}" height="${h}" fill="#000" opacity=".12"/>` +
    `<rect x="${x + w / 2 - 7}" y="${top}" width="14" height="${h}" fill="${ribbon}" stroke="${PEN}" stroke-width="1.2"/>` +
    `<path d="M${x - 2} ${top}h${w + 4}" stroke="${PEN}" stroke-width="2.4"/>`
  );
}

/** The lid, tipped up behind the box against its back edge. */
function lidUp(
  x: number,
  top: number,
  w: number,
  fill: string,
  ribbon: string,
) {
  return (
    `<g transform="rotate(-28 ${x + w} ${top})"><rect x="${x + 6}" y="${top - 18}" width="${w + 10}" height="18" fill="${fill}" stroke="${PEN}" stroke-width="1.8" rx="3"/>` +
    `<rect x="${x + w / 2}" y="${top - 18}" width="12" height="18" fill="${ribbon}" stroke="${PEN}" stroke-width="1.2"/></g>`
  );
}

/** Glacelle's snowman, melting by the fire champion: a lean, a puddle. */
function snowman(x: number, foot: number, k = 1) {
  return (
    `<g transform="translate(${x} ${foot}) scale(${k}) translate(${-x} ${-foot})">` +
    `<ellipse cx="${x + 10}" cy="${foot + 2}" rx="78" ry="16" fill="#9fc6ef" opacity=".55" stroke="${PEN}" stroke-width="1" stroke-opacity=".4"/>` +
    `<ellipse cx="${x - 30}" cy="${foot + 6}" rx="16" ry="5" fill="#b9d8f6" opacity=".7"/>` +
    `<g>` +
    `<path d="M${x - 52} ${foot}C${x - 60} ${foot - 70} ${x + 56} ${foot - 74} ${x + 54} ${foot}Q${x} ${foot + 8} ${x - 52} ${foot}Z" fill="#f2f5fb" stroke="${PEN}" stroke-width="1.8"/>` +
    `<path d="M${x - 50} ${foot - 4}C${x - 40} ${foot - 40} ${x - 26} ${foot - 56} ${x - 6} ${foot - 62}C${x - 30} ${foot - 40} ${x - 34} ${foot - 20} ${x - 34} ${foot - 2}Z" fill="#c8d4ea"/>` +
    `<circle cx="${x + 2}" cy="${foot - 86}" r="34" fill="#f2f5fb" stroke="${PEN}" stroke-width="1.8"/>` +
    `<path d="M${x - 30} ${foot - 80}a34 34 0 0 0 20 26c-14 -10 -18 -26 -10 -48z" fill="#c8d4ea"/>` +
    // Drips running down.
    `<path d="M${x + 24} ${foot - 76}q3 12 0 20q-4 -8 0 -20z" fill="#bfe0ff" stroke="${PEN}" stroke-width=".9"/>` +
    `<path d="M${x - 14} ${foot - 66}q3 10 0 16q-4 -6 0 -16z" fill="#bfe0ff" stroke="${PEN}" stroke-width=".9"/>` +
    // A worried face, the carrot drooping.
    `<circle cx="${x - 10}" cy="${foot - 94}" r="3.6" fill="#2b2430"/><circle cx="${x + 12}" cy="${foot - 94}" r="3.6" fill="#2b2430"/>` +
    `<path d="M${x - 16} ${foot - 103}l8 3M${x + 18} ${foot - 103}l-8 3" stroke="#2b2430" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M${x} ${foot - 85}q14 6 22 22q-16 -6 -24 -16z" fill="#ff8a3d" stroke="${PEN}" stroke-width="1.3"/>` +
    `<path d="M${x - 10} ${foot - 72}q10 -5 20 0" fill="none" stroke="#2b2430" stroke-width="2" stroke-linecap="round"/>` +
    // Twig arms, one sliding off.
    `<path d="M${x - 38} ${foot - 40}l-36 -18M${x - 62} ${foot - 52}l-6 -10" stroke="#6b4630" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${x + 48} ${foot - 30}l26 22" stroke="#6b4630" stroke-width="3" stroke-linecap="round"/>` +
    // A sweat drop.
    `<path d="M${x + 34} ${foot - 112}q6 8 0 12q-6 -4 0 -12z" fill="#bfe0ff" stroke="${PEN}" stroke-width="1"/>` +
    `</g></g>`
  );
}

/** A big snowball being rolled, a track of flattened snow behind it. */
function snowball(x: number, foot: number, r: number) {
  return (
    `<ellipse cx="${x}" cy="${foot}" rx="${r * 0.9}" ry="${r * 0.18}" fill="#6d7fa8" opacity=".35" filter="url(#soft)"/>` +
    `<circle cx="${x}" cy="${foot - r}" r="${r}" fill="#f2f5fb" stroke="${PEN}" stroke-width="1.8"/>` +
    `<path d="M${x - r} ${foot - r}a${r} ${r} 0 0 0 ${r * 1.4} ${r * 0.7}c-${r * 0.9} -${r * 0.1} -${r * 1.3} -${r * 0.6} -${r * 1.4} -${r * 0.7}z" fill="#c8d4ea"/>` +
    `<path d="M${x - r * 0.5} ${foot - r * 1.5}q${r * 0.3} -${r * 0.15} ${r * 0.6} 0M${x + r * 0.1} ${foot - r * 0.9}q${r * 0.3} -${r * 0.12} ${r * 0.5} ${r * 0.05}" fill="none" stroke="#c8d4ea" stroke-width="3" stroke-linecap="round"/>`
  );
}

/** A snowflake. */
function flake(x: number, y: number, r: number, o = 0.9) {
  const arms = [0, 60, 120]
    .map(
      (a) =>
        `<path d="M${-r} 0H${r}M${-r * 0.55} ${-r * 0.25}L${-r * 0.75} 0L${-r * 0.55} ${r * 0.25}M${r * 0.55} ${-r * 0.25}L${r * 0.75} 0L${r * 0.55} ${r * 0.25}" transform="rotate(${a})"/>`,
    )
    .join("");
  return `<g transform="translate(${x} ${y})" stroke="#fff" stroke-width="${Math.max(1.2, r / 6)}" stroke-linecap="round" fill="none" opacity="${o}">${arms}</g>`;
}

function snowfall(h: number, seed = 1) {
  return Array.from({ length: 60 }, (_, i) => {
    const x = (i * 211.7 * seed) % W,
      y = (i * 131.3 * seed) % h,
      r = 2 + (i % 4);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff" opacity="${0.45 + (i % 3) * 0.15}"/>`;
  }).join("");
}

/** Voltkit's own spark lighting the tree: a string of lights from its tail. */
function sparkString(from: [number, number], to: [number, number]) {
  const [x0, y0] = from,
    [x1, y1] = to;
  const mx = (x0 + x1) / 2,
    my = Math.max(y0, y1) + 50;
  let s = `<path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}" fill="none" stroke="#2f3b2a" stroke-width="1.6"/>`;
  for (let j = 1; j < 9; j++) {
    const t = j / 9,
      x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1,
      y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1;
    const c = ["#ffd24a", "#ff6b6b", "#7ad7ff"][j % 3];
    s += `<circle cx="${x}" cy="${y + 4}" r="10" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y + 4}" r="4.2" fill="${c}" stroke="${PEN}" stroke-width=".8"/>`;
  }
  return s;
}

function defs() {
  return `<defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#141a36"/><stop offset=".55" stop-color="#2c3566"/><stop offset="1" stop-color="#4b4f82"/></linearGradient>
  <linearGradient id="haze" x2="0" y2="1"><stop stop-color="#7d86b8" stop-opacity="0"/><stop offset="1" stop-color="#9aa3cf" stop-opacity=".55"/></linearGradient>
  <linearGradient id="snow" x2="0" y2="1"><stop stop-color="#dfe7f6"/><stop offset=".5" stop-color="#cbd6ee"/><stop offset="1" stop-color="#aebddf"/></linearGradient>
  <radialGradient id="pool"><stop stop-color="#ffe9c2" stop-opacity=".85"/><stop offset=".6" stop-color="#ffe0b0" stop-opacity=".35"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow"><stop stop-color="#fff0c4" stop-opacity=".75"/><stop offset=".4" stop-color="#ffd88a" stop-opacity=".25"/><stop offset="1" stop-color="#ffd88a" stop-opacity="0"/></radialGradient>
  <radialGradient id="bulb"><stop stop-color="#fff0b8" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient>
  <linearGradient id="fir" x2="1"><stop stop-color="#1f5b45"/><stop offset=".6" stop-color="#2f7a5a"/><stop offset="1" stop-color="#3f9468"/></linearGradient>
  <linearGradient id="firShade" x2="1"><stop stop-color="#0d2a2a" stop-opacity=".35"/><stop offset=".5" stop-color="#0d2a2a" stop-opacity="0"/></linearGradient>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .22  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs>`;
}

/** The scene, `h` tall, the ground's line at `g`. */
function scene(h: number, g: number) {
  const treeX = 330,
    treeFoot = g + 120;
  const cast: Actor[] = [
    // Astrabun, peeking into a present: only ears and eyes over the box.
    {
      id: "astrabun",
      dir: "down",
      x: 660,
      y: g + 200,
      size: 240,
      mood: "happy",
      front: boxFront(575, g + 208, 170, 100, "#4aa3ff", "#ffd24a"),
    },
    // Voltkit lights the tree with its own spark.
    {
      id: "voltkit",
      dir: "left",
      x: 590,
      y: g + 80,
      size: 210,
      mood: "happy",
      hat: true,
    },
    // Sunbara asleep on top of the presents.
    {
      id: "sunbara",
      dir: "down",
      x: 190,
      y: treeFoot - 46,
      size: 200,
      hat: true,
      flop: -1,
    },
    // Glacelle catching a snowflake on its nose.
    {
      id: "glacelle",
      dir: "right",
      x: 160,
      y: g + 420,
      size: 260,
      mood: "happy",
    },
    // Pyranda, warm by the lantern, beside the melting snowman.
    {
      id: "pyranda",
      dir: "left",
      x: 900,
      y: g + 410,
      size: 280,
      mood: "happy",
      hat: true,
      flop: -1,
    },
    // Wombolder rolling a big snowball for a new snowman.
    {
      id: "wombolder",
      dir: "down",
      x: 455,
      y: g + 470,
      size: 260,
      hat: true,
      front: snowball(560, g + 492, 56),
    },
  ];
  const byDepth = [...cast].sort((a, b) => a.y - b.y);
  let s = defs() + sky(h) + hills(g - 120) + ground(g, h);
  s += lantern(1000, g + 230);
  s += tree(treeX, treeFoot, 560);
  // Presents under the tree; Sunbara asleep on the top one.
  s += gift(110, treeFoot + 30, 160, 80, "#d8323a", "#ffd24a", true);
  s += gift(285, treeFoot + 44, 96, 62, "#ffc23d", "#d8323a");
  for (const a of byDepth) {
    if (a.id === "pyranda") s += snowman(735, a.y + 6, 1.25);
    s += figure(a);
    if (a.id === "voltkit")
      s += sparkString([a.x + 64, a.y - 44], [treeX + 120, treeFoot - 150]);
    if (a.id === "glacelle") s += flake(a.x + 78, a.y - 178, 15);
  }
  s += snowfall(h);
  s += `<rect width="${W}" height="${h}" filter="url(#grain)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">${s}</svg>`;
}

const ICON = url("apps/client/public/icons/arena-512.png");
const FONTS = `
@font-face { font-family: Anton; src: url(${url("apps/client/public/assets/fonts/anton-latin-400-normal.woff2")}); }
@font-face { font-family: Archivo; font-weight: 100 900; src: url(${url("apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2")}); }
`;

function page(h: number, g: number, titleTop: number) {
  return `<!doctype html><html><head><style>${FONTS}
  html, body { margin: 0; width: ${W}px; height: ${h}px; overflow: hidden; }
  .title { position: absolute; left: 0; right: 0; top: ${titleTop}px; text-align: center;
    font: 400 112px/1.08 Anton; color: #fff6e6; letter-spacing: .01em; text-transform: uppercase;
    text-shadow: 0 4px 0 #5b3b2c, 0 0 28px rgba(255, 214, 140, .45); }
  .logo { position: absolute; left: 50%; top: ${titleTop + 140}px; transform: translateX(-50%) skewX(-10deg);
    background: #17131d; padding: 6px 16px 6px 9px; box-shadow: 5px 5px 0 rgba(0,0,0,.35); }
  .logo span { display: flex; align-items: center; gap: 10px; transform: skewX(10deg); font: 400 28px/1 Anton; text-transform: uppercase; letter-spacing: .02em; color: #fff; }
  .logo img { width: 36px; height: 36px; border: 2px solid #fff; }
  .logo b { font-weight: 400; color: #ffd65b; margin-left: -10px; }
  </style></head><body>${scene(h, g)}
  <div class="title">Merry Christmas</div>
  <div class="logo"><span><img src="${ICON}">Tussle<b>Tails</b></span></div>
  </body></html>`;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM,
  });
  const sizes = [
    { name: "32-christmas-feed", h: 1350, g: 700, title: 70 },
    { name: "32-christmas-story", h: 1920, g: 1050, title: 300 },
  ];
  for (const s of sizes) {
    const pg = await browser.newPage({ viewport: { width: W, height: s.h } });
    const html = path.join(tmpdir(), `${s.name}.html`);
    writeFileSync(html, page(s.h, s.g, s.title));
    await pg.goto("file://" + html);
    await pg.evaluate(() => document.fonts.ready);
    await assertNoFontFallback(pg as never, s.name);
    const file = path.join(OUT, `${s.name}.jpg`);
    await pg.screenshot({ path: file, type: "jpeg", quality: 92 });
    console.log(file, readFileSync(file).length);
    await pg.close();
  }
  await browser.close();
}

main();
