/**
 * Shared pieces for the v7 store-art directions (directions.ts): the
 * game's tokens and fonts, a champion drawn from creatureSvg at any size,
 * and Apple's canvases with their art safe areas.
 */
import { readFileSync } from "node:fs";
import type { CharacterId } from "../../../packages/shared/src/index";
import { CHARACTERS } from "../../../packages/shared/src/index";
import {
  creatureSvg,
  type Mood,
  type SkinLook,
} from "../../../apps/client/src/creature-design";
import { token } from "../../app-store/compose";
import { posedSvg, type Pose } from "../pose";

export const INK = token("ink");
export const PAPER = token("paper");
export const GOLD = token("gold");
export const HOT = token("hot");
export const EL = (e: string) => token(`el-${e.toLowerCase()}`);
export const el = (id: CharacterId) => EL(CHARACTERS[id].element);
export const mix = (a: string, pct: number, b: string) =>
  `color-mix(in srgb, ${a} ${pct}%, ${b})`;
export const px = (v: number) => `${Math.round(v)}px`;

export type Rect = { x: number; y: number; w: number; h: number };
export type Format = {
  name: "header" | "search";
  width: number;
  height: number;
  /** Apple's art safe area (Creative assets specifications, read 8 Dec 2026). */
  safe: Rect;
};
export const FORMATS: Format[] = [
  {
    name: "header",
    width: 3840,
    height: 1646,
    safe: { x: 1097, y: 493, w: 1646, h: 661 },
  },
  {
    name: "search",
    width: 3840,
    height: 2560,
    safe: { x: 836, y: 765, w: 2168, h: 1030 },
  },
];

const b64 = (path: string) => readFileSync(path).toString("base64");
const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const VI_RANGE =
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB";
/** Poster's faces, both halves (docs/ui-themes.md, "Fonts: no fallback"). */
export const FONTS = `
  @font-face { font-family: Anton; src: url(data:font/woff2;base64,${b64("apps/client/public/assets/fonts/anton-latin-400-normal.woff2")}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
  @font-face { font-family: Anton; src: url(data:font/woff2;base64,${b64("apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2")}) format("woff2"); unicode-range: ${VI_RANGE}; }
  @font-face { font-family: Archivo; font-weight: 100 900; src: url(data:font/woff2;base64,${b64("apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2")}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
  @font-face { font-family: Archivo; font-weight: 100 900; src: url(data:font/woff2;base64,${b64("apps/client/src/themes/poster/fonts/archivo-vietnamese-wght-normal.woff2")}) format("woff2"); unicode-range: ${VI_RANGE}; }`;

export const webp = (path: string) =>
  `data:image/webp;base64,${b64(`apps/client/src/art/${path}.webp`)}`;

export type Fig = {
  /** Centre of the feet and height, in px. */
  x: number;
  y: number;
  h: number;
  dir?: "down" | "left" | "up";
  flip?: boolean;
  mood?: Mood;
  rot?: number;
  pose?: Pose;
  look?: SkinLook;
  /**
   * How it sits on its ground: "ink" the game's ink rim; "sticker" a cream
   * die-cut edge round the ink; "rim" a light in a colour from behind.
   */
  edge?: "ink" | "sticker" | "rim" | "none";
  /** The rim light's colour. */
  light?: string;
  /** Edge width, as a share of h (default by kind). */
  weight?: number;
  shadow?: boolean;
  /** Extra CSS filter after the edge (a blur for depth, a tint). */
  filter?: string;
  z?: number;
};
let scope = 0;
/** A champion's own art as an <img>: sharp at any size. */
export function fig(id: CharacterId, o: Fig) {
  const raw = o.pose
    ? posedSvg(id, o.dir ?? "down", o.mood ?? "happy", o.pose)
    : creatureSvg(
        id,
        o.dir ?? "down",
        undefined,
        undefined,
        o.mood ?? "happy",
        o.look ?? null,
      );
  const svg = raw
    .replace(/id="/g, `id="k${++scope}-`)
    .replace(/url\(#/g, `url(#k${scope}-`)
    .replace(/href="#/g, `href="#k${scope}-`);
  const h = o.h;
  const kind = o.edge ?? "ink";
  // The edge is drawn inside the picture (an SVG filter over the art, in
  // art units), so a canvas full of big champions still paints quickly.
  const wt = (o.weight ?? 0.008) * 202;
  const pad = kind === "rim" ? 34 : kind === "sticker" ? 14 : 8;
  // A grown copy of the silhouette, in one colour: blurred, then cut hard.
  const grow = (name: string, r: number, colour: string, opacity = 1) =>
    `<feGaussianBlur in="SourceAlpha" stdDeviation="${(r / 1.6).toFixed(2)}"/><feComponentTransfer><feFuncA type="linear" slope="24" intercept="-1.2"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="over" result="${name}a"/><feFlood flood-color="${colour}" flood-opacity="${opacity}"/><feComposite in2="${name}a" operator="in" result="${name}"/>`;
  const layers: string[] = [];
  let fx = "";
  if (kind === "sticker") {
    fx += grow("o", wt + 5.4, INK) + grow("p", wt + 4.2, PAPER);
    if (o.shadow !== false) {
      fx += `<feOffset in="o" dx="3.4" dy="4.6" result="sh0"/><feComponentTransfer in="sh0" result="sh"><feFuncA type="linear" slope=".45"/></feComponentTransfer>`;
      layers.push("sh");
    }
    layers.push("o", "p");
  }
  if (kind === "rim") {
    const c = o.light ?? PAPER;
    fx += `<feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feComponentTransfer result="ga"><feFuncA type="linear" slope="1.5"/></feComponentTransfer><feFlood flood-color="${c}"/><feComposite in2="ga" operator="in" result="glow"/>`;
    fx += grow("r", 3.2, c);
    layers.push("glow", "r");
  }
  if (kind !== "none") {
    fx += grow("i", kind === "rim" ? 1.2 : wt, INK);
    if (kind === "ink" && o.shadow !== false) {
      fx += `<feOffset in="i" dx="3.4" dy="4.6" result="sh0"/><feComponentTransfer in="sh0" result="sh"><feFuncA type="linear" slope=".4"/></feComponentTransfer>`;
      layers.push("sh");
    }
    layers.push("i");
  }
  const vb = `${-pad} ${-12 - pad} ${200 + 2 * pad} ${202 + 2 * pad}`;
  const wrapped = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs><filter id="edge${scope}" x="${-pad}" y="${-12 - pad}" width="${200 + 2 * pad}" height="${202 + 2 * pad}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${fx}<feMerge>${layers.map((l) => `<feMergeNode in="${l}"/>`).join("")}<feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#edge${scope})">${svg.replace("<svg ", '<svg x="0" y="-12" width="200" height="202" ')}</g></svg>`;
  const u = h / 202;
  // The art's box is 200 x 202 with the feet near its bottom edge.
  return `<img src="data:image/svg+xml;base64,${Buffer.from(wrapped).toString("base64")}" style="position:absolute;left:${px(o.x - h * 0.5 - pad * u)};top:${px(o.y - h * 0.97 - pad * u)};height:${px((202 + 2 * pad) * u)};width:${px((200 + 2 * pad) * u)};transform:rotate(${o.rot ?? 0}deg)${o.flip ? " scaleX(-1)" : ""};transform-origin:50% 80%;${o.filter ? `filter:${o.filter};` : ""}z-index:${o.z ?? 5}">`;
}

/** A sunburst: n light wedges out of (cx, cy). */
export function rays(
  W: number,
  H: number,
  cx: number,
  cy: number,
  n: number,
  fill: string,
  opacity: number,
) {
  const R = Math.hypot(W, H);
  const wedges = Array.from({ length: n }, (_, i) => {
    const a0 = (i / n) * 2 * Math.PI;
    const a1 = ((i + 0.5) / n) * 2 * Math.PI;
    return `<polygon points="${cx},${cy} ${(cx + R * Math.cos(a0)).toFixed(0)},${(cy + R * Math.sin(a0)).toFixed(0)} ${(cx + R * Math.cos(a1)).toFixed(0)},${(cy + R * Math.sin(a1)).toFixed(0)}"/>`;
  }).join("");
  return `<g fill="${fill}" fill-opacity="${opacity}">${wedges}</g>`;
}

/** A four-point sparkle or a five-point star, centred at (x, y). */
export function star(
  x: number,
  y: number,
  r: number,
  fill: string,
  kind: "spark" | "star" = "spark",
  rot = 0,
) {
  const n = kind === "spark" ? 4 : 5;
  const inner = kind === "spark" ? 0.32 : 0.45;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2 + (rot * Math.PI) / 180;
    const rr = i % 2 ? r * inner : r;
    return `${(x + rr * Math.cos(a)).toFixed(0)},${(y + rr * Math.sin(a)).toFixed(0)}`;
  }).join(" ");
  return `<polygon points="${pts}" fill="${fill}" stroke="${INK}" stroke-width="${(r * 0.12).toFixed(0)}" stroke-linejoin="round"/>`;
}

export function doc(W: number, H: number, body: string, bg = INK) {
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}
    html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${bg}; }
    body { position: relative; }
    img { display: block; }
  </style>${body}`;
}
export const guide = (s: Rect) =>
  `<div style="position:absolute;left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;outline:8px dashed #ff00ff;z-index:99"></div>`;
