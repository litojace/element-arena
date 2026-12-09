/**
 * The first three App Store screenshots in each v7 direction: the same
 * real screens (scripts/app-store captures) and the same words, in three
 * frame systems that match the key art (key-art.ts).
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { screen, token, type Ctx } from "../../app-store/compose";
import {
  EL,
  GOLD,
  INK,
  PAPER,
  el,
  fig,
  mix,
  px,
  rays,
  star,
  webp,
  type Fig,
} from "./kit";

export const SHOT_SIZE = { width: 2622, height: 1206 };
export const SHOT_SCENES = ["raid", "duel", "roster"];

type Words = {
  /** The headline, one line and broken in two. */
  line: string;
  stack: string;
  kicker: string;
  /** The shot's colour (a token) and the two champions that frame it. */
  color: string;
  cast: [CharacterId, CharacterId];
  /** The painting behind it in direction C. */
  painting: string;
};
// Checked against main: raids take 1-4 players (docs/app-store-screenshots.md,
// shot 1), duels are best of five (RULES.roundsToWin 3), 18 FIGHTER_IDS in
// 9 elements.
const WORDS: Words[] = [
  {
    line: "Squad up. Boss down.",
    stack: "Squad up.\nBoss down.",
    kicker: "Co-op raids · 1–4 players",
    color: "mode-raids",
    cast: ["wombolder", "tidefin"],
    painting: "raid-splash/emberwing",
  },
  {
    line: "1v1 me, bestie",
    stack: "1v1 me,\nbestie",
    kicker: "Real-time duels · best of five",
    color: "mode-duel",
    cast: ["cindrake", "glacelle"],
    painting: "loading-art/startup-art-duel-skyline-lance",
  },
  {
    line: "18 fighters. 9 elements.",
    stack: "18 fighters.\n9 elements.",
    kicker: "Find your main",
    color: "el-psychic",
    cast: ["voltkit", "astrabun"],
    painting: "loading-art/startup-art-rest-vanguard-hill",
  },
];

const W = SHOT_SIZE.width;
const H = SHOT_SIZE.height;
const u = H / 100;
const ctx = (raw: string, i: number): Ctx => ({
  shot: raw,
  width: W,
  height: H,
  u,
  ipad: false,
  index: i,
  count: 3,
});
const svg = (z: number, body: string) =>
  `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:${z};overflow:visible">${body}</svg>`;

/** Poster's headline: cream Anton with an ink edge. */
function head(
  text: string,
  o: {
    x: number;
    y: number;
    size: number;
    align?: "left" | "center" | "right";
    rot?: number;
    plain?: boolean;
  },
) {
  const size = o.size * u;
  const align = o.align ?? "left";
  const at =
    align === "center"
      ? `left:${px(o.x * W)};transform:translateX(-50%) rotate(${o.rot ?? 0}deg)`
      : align === "right"
        ? `right:${px((1 - o.x) * W)};transform:rotate(${o.rot ?? 0}deg);transform-origin:right top`
        : `left:${px(o.x * W)};transform:rotate(${o.rot ?? 0}deg);transform-origin:left top`;
  const edge = o.plain
    ? `text-shadow:0 ${px(size * 0.05)} ${px(size * 0.16)} ${INK}, 0 0 ${px(size * 0.5)} ${INK}cc`
    : `-webkit-text-stroke:${px(size * 0.085)} ${INK};paint-order:stroke fill;text-shadow:${px(size * 0.06)} ${px(size * 0.07)} 0 ${INK}`;
  return `<h1 style="position:absolute;top:${px(o.y * H)};${at};margin:0;white-space:pre;text-align:${align};font:400 ${px(size)}/1.06 Anton, sans-serif;text-transform:uppercase;letter-spacing:.012em;color:${PAPER};${edge};z-index:12">${text}</h1>`;
}
/** The kicker: ink Anton on a gold slab. */
function kick(
  text: string,
  o: {
    x: number;
    y: number;
    size?: number;
    align?: "left" | "center" | "right";
    rot?: number;
  },
) {
  const size = (o.size ?? 4.4) * u;
  const align = o.align ?? "left";
  const at =
    align === "center"
      ? `left:${px(o.x * W)};transform:translateX(-50%) rotate(${o.rot ?? 0}deg)`
      : align === "right"
        ? `right:${px((1 - o.x) * W)};transform:rotate(${o.rot ?? 0}deg)`
        : `left:${px(o.x * W)};transform:rotate(${o.rot ?? 0}deg)`;
  return `<div style="position:absolute;top:${px(o.y * H)};${at};font:400 ${px(size)}/1 Anton, sans-serif;text-transform:uppercase;letter-spacing:.06em;color:${INK};background:${GOLD};padding:${px(size * 0.34)} ${px(size * 0.6)} ${px(size * 0.26)};border:${px(0.45 * u)} solid ${INK};box-shadow:${px(0.6 * u)} ${px(0.7 * u)} 0 ${INK};white-space:nowrap;z-index:12">${text}</div>`;
}
const champAt = (
  id: CharacterId,
  x: number,
  y: number,
  h: number,
  o: Partial<Fig> = {},
) => fig(id, { x: x * W, y: y * H, h: h * u, ...o });

/* ---------- A: sticker pop ---------- */
function shotA(i: number, raw: string) {
  const w = WORDS[i];
  const c = token(w.color);
  const flip = i === 1; // the middle shot mirrors, so the row alternates
  const X = (x: number) => (flip ? 1 - x : x);
  const cx = X(0.66) * W;
  const cy = 0.5 * H;
  const confetti = Array.from({ length: 12 }, (_, k) => {
    const a = k * 2.399963 + i;
    // Low on the caption's side and past the screen's far corners: never on a word.
    const x =
      k % 3 === 2 ? X(0.985 - 0.02 * (k % 2)) * W : X(0.03 + 0.036 * k) * W;
    const y =
      k % 3 === 2
        ? H * (0.06 + 0.2 * ((k / 3) | 0))
        : H * (0.6 + 0.09 * ((k * 7) % 3));
    if (k % 3 === 2 || k > 7) return "";
    return star(
      x,
      y,
      u * (2.2 + (k % 3) * 1.3),
      [GOLD, PAPER, EL("fire"), EL("nature")][k % 4],
      k % 2 ? "star" : "spark",
      k * 31,
    );
  }).join("");
  const sw = 0.585;
  return [
    `<div style="position:absolute;inset:0;z-index:0;background:radial-gradient(circle at ${px(cx)} ${px(cy)}, ${mix(c, 60, PAPER)} 0, ${c} 38%, ${mix(c, 62, INK)} 100%)"></div>`,
    svg(
      1,
      rays(W, H, cx, cy, 20, "#fff", 0.18) +
        `<path d="M0 ${H * 0.86} Q${W / 2} ${H * 0.74} ${W} ${H * 0.86} L${W} ${H} L0 ${H}Z" fill="${GOLD}" stroke="${INK}" stroke-width="${u * 0.9}"/>` +
        confetti,
    ),
    screen(ctx(raw, i), {
      x: flip ? 0.03 : 1 - 0.03 - sw,
      y: 0.21,
      w: sw,
      tilt: flip ? -2 : 2,
      z: 4,
    }),
    head(w.stack, {
      x: X(0.035),
      y: 0.055,
      size: 15.5,
      align: flip ? "right" : "left",
      rot: flip ? 2 : -2,
    }),
    kick(w.kicker, {
      x: X(0.04),
      y: 0.44,
      align: flip ? "right" : "left",
      rot: flip ? 2 : -2,
    }),
    champAt(w.cast[0], X(0.13), 1.0, 44, {
      edge: "sticker",
      rot: flip ? 5 : -5,
      z: 8,
      mood: "happy",
    }),
    champAt(w.cast[1], X(0.3), 0.995, 33, {
      edge: "sticker",
      rot: flip ? -6 : 6,
      z: 9,
      mood: "focus",
    }),
  ].join("");
}

/* ---------- B: element panels ---------- */
function shotB(i: number, raw: string) {
  const w = WORDS[i];
  const [l, r] = w.cast;
  const slant = H * 0.2;
  const cols = [
    el(l),
    mix(el(l), 55, token(w.color)),
    token(w.color),
    mix(el(r), 55, token(w.color)),
    el(r),
  ];
  const edges = [-0.1, 0.19, 0.4, 0.6, 0.81, 1.1].map((e) => e * W);
  const panels = cols
    .map((c, k) => {
      const poly = `${edges[k] + slant / 2},0 ${edges[k + 1] + slant / 2},0 ${edges[k + 1] - slant / 2},${H} ${edges[k] - slant / 2},${H}`;
      return `<defs><linearGradient id="b${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c, 80, PAPER)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, 55, INK)}"/></linearGradient></defs><polygon points="${poly}" fill="url(#b${k})"/>${k ? `<path d="M${edges[k] + slant / 2} -10 L${edges[k] - slant / 2} ${H + 10}" stroke="${INK}" stroke-width="${u * 2.4}"/><path d="M${edges[k] + slant / 2} -10 L${edges[k] - slant / 2} ${H + 10}" stroke="${PAPER}" stroke-width="${u * 0.6}"/>` : ""}`;
    })
    .join("");
  const sw = 0.56;
  return [
    svg(
      0,
      panels +
        `<g opacity=".9">${rays(W, H, W / 2, H * 0.6, 18, "#fff", 0.1)}</g>`,
    ),
    // The headline's slab: ink, leaning with the panels.
    `<div style="position:absolute;left:${px(-0.05 * W)};top:${px(-0.06 * H)};width:${px(1.1 * W)};height:${px(0.285 * H)};background:${INK};transform:rotate(-2.2deg);box-shadow:0 ${px(0.9 * u)} 0 ${GOLD}, 0 ${px(1.5 * u)} 0 ${INK};z-index:10"></div>`,
    head(w.line, {
      x: 0.5,
      y: 0.045,
      size: 13.5,
      align: "center",
      rot: -2.2,
      plain: true,
    }),
    screen(ctx(raw, i), { x: (1 - sw) / 2, y: 0.3, w: sw, z: 6 }),
    kick(w.kicker, { x: 0.5, y: 0.905, align: "center", rot: -2.2, size: 4.6 }),
    champAt(l, 0.115, 1.0, 58, {
      edge: "ink",
      weight: 0.012,
      rot: -5,
      z: 7,
      mood: "focus",
    }),
    champAt(r, 0.885, 1.0, 58, {
      edge: "ink",
      weight: 0.012,
      rot: 5,
      z: 7,
      mood: "happy",
    }),
  ].join("");
}

/* ---------- C: painted night ---------- */
function shotC(i: number, raw: string) {
  const w = WORDS[i];
  const [l, r] = w.cast;
  const sw = 0.6;
  return [
    `<img src="${webp(w.painting)}" style="position:absolute;left:${px(-0.04 * W)};top:${px(H / 2 - (W * 1.08) / 3)};width:${px(W * 1.08)};height:${px((W * 1.08) / 1.5)};filter:blur(${px(0.3 * u)});z-index:0">`,
    `<div style="position:absolute;inset:0;z-index:1;background:radial-gradient(ellipse 60% 70% at 50% 55%, ${INK}26 0, ${INK}99 100%), linear-gradient(180deg, ${INK}c0 0, ${INK}1a 34%, ${INK}4d 100%)"></div>`,
    head(w.line, { x: 0.5, y: 0.035, size: 14, align: "center", plain: true }),
    // The screen, lit round its edge in the shot's colour.
    `<div style="position:absolute;left:${px(((1 - sw) / 2) * W)};top:${px(0.27 * H)};width:${px(sw * W)};height:${px(sw * H)};border-radius:${px(2.4 * u)};box-shadow:0 0 ${px(1.2 * u)} ${px(0.5 * u)} ${token(w.color)}, 0 0 ${px(9 * u)} ${px(1.5 * u)} ${token(w.color)}aa;z-index:5"></div>`,
    screen(ctx(raw, i), { x: (1 - sw) / 2, y: 0.27, w: sw, z: 6 }),
    kick(w.kicker, { x: 0.5, y: 0.9, align: "center", size: 4.6 }),
    champAt(l, 0.105, 1.01, 54, {
      edge: "rim",
      light: el(l),
      rot: -5,
      z: 7,
      mood: "focus",
    }),
    champAt(r, 0.895, 1.01, 54, {
      edge: "rim",
      light: el(r),
      rot: 5,
      z: 7,
      mood: "happy",
    }),
  ].join("");
}

export const shot = (d: string, i: number, raw: string) =>
  ({ A: shotA, B: shotB, C: shotC })[d]!(i, raw);

/* ---------- the contact sheet ---------- */
const NAMES: Record<string, [string, string]> = {
  A: [
    "A · Sticker squad",
    "All 18 as die-cut stickers on one bright field, the hero on a burst",
  ],
  B: [
    "B · Element panels",
    "Nine slanted panels, one champion for each element",
  ],
  C: ["C · Raid night", "Lumiwick's raid painting, the squad lit by its fire"],
};
export function sheet(d: string, img: (n: string) => string) {
  const SW = 2400;
  const pad = 60;
  const inner = SW - 2 * pad;
  const label = (t: string) =>
    `<div style="font:700 30px/1.2 Archivo, sans-serif;color:${PAPER};opacity:.75;margin:34px 0 12px">${t}</div>`;
  const hh = Math.round((inner * 1646) / 3840);
  const sw2 = 1180;
  const sh = Math.round((sw2 * 2) / 3);
  const tw = Math.round((inner - 40) / 3);
  const phone = (src: string, ratio: number, name: string) =>
    `<div><img src="${src}" style="width:390px;height:${Math.round(390 / ratio)}px;border-radius:14px"><div style="font:600 22px/1.3 Archivo, sans-serif;color:${PAPER};opacity:.6;margin-top:8px">${name}</div></div>`;
  const html = `<div style="width:${inner}px;padding:${pad}px;background:${INK}">
    <div style="font:400 84px/1 Anton, sans-serif;color:${PAPER};text-transform:uppercase">${NAMES[d][0]}</div>
    <div style="font:500 32px/1.3 Archivo, sans-serif;color:${PAPER};opacity:.8;margin-top:10px">${NAMES[d][1]}</div>
    ${label("Header · 3840 × 1646")}
    <img src="${img("header")}" style="width:${inner}px;height:${hh}px">
    <div style="display:flex;gap:40px;align-items:flex-start">
      <div>${label("Search results · 3840 × 2560")}<img src="${img("search")}" style="width:${sw2}px;height:${sh}px"></div>
      <div>${label("At phone size (390 px wide)")}<div style="display:flex;gap:30px;flex-wrap:wrap;width:${inner - sw2 - 40}px">${phone(img("search"), 1.5, "Search art")}${phone(img("header"), 3840 / 1646, "Header")}${phone(img("shot-1"), 2622 / 1206, "Screenshot 1")}${phone(img("shot-2"), 2622 / 1206, "Screenshot 2")}</div></div>
    </div>
    ${label("Screenshots 1 to 3 · 2622 × 1206")}
    <div style="display:flex;gap:20px">${[1, 2, 3].map((n) => `<img src="${img(`shot-${n}`)}" style="width:${tw}px;height:${Math.round((tw * 1206) / 2622)}px">`).join("")}</div>
  </div>`;
  const height =
    pad * 2 + 84 + 52 + 3 * 88 + hh + sh + Math.round((tw * 1206) / 2622) + 20;
  return { html, width: SW, height };
}
