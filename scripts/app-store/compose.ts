/**
 * The App Store screenshots' layouts (docs/app-store-screenshots.md): one
 * composition per shot over a panorama that runs on from one shot into the
 * next, so the row reads as one long strip when swiped. Every shot keeps a
 * real screen of the game (App Review Guideline 2.3.3); what is around it is
 * decoration drawn from the game's own art: champions and pets acting on
 * the strip's floor (figures.ts), skins and the raid splash paintings.
 *
 * Positions are fractions of the canvas (x of its width, y of its height);
 * sizes are in u, a hundredth of its height, so one layout serves every
 * iPhone size. The iPad (4:3) adjusts a few through `ipad`.
 */
import { readFileSync } from "node:fs";
import { CHARACTERS, FIGHTER_IDS } from "../../packages/shared/src/index";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { SPIRE_FLOORS } from "../../packages/shared/src/spire";
import { PETS, PET_SPECIES_IDS } from "../../packages/shared/src/pets";
import type { CharacterId } from "../../packages/shared/src/index";
import {
  creatureSvg,
  type Mood,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { token } from "./tokens";
import {
  ACTS,
  SPOTLIT,
  actor,
  floorTop,
  petActor,
  seamMedallion,
  seamRoom,
  speedLines,
  finishShot,
  gameScreen,
  keepClear,
  label,
  mirrored,
  startShot,
  type Actor,
  clearOfSeams,
} from "./figures";

export { token };

const INK = token("ink");
const PAPER = token("paper");
const GOLD = token("gold");

/** The Spire's top floor (shot 6), from its floors. */
const SPIRE_TOP = Math.max(...Object.keys(SPIRE_FLOORS).map(Number));

const b64 = (path: string) => readFileSync(path).toString("base64");
// Each font in both halves, Latin and Vietnamese, with Poster's unicode
// ranges (themes/poster/fonts.css; docs/ui-themes.md, "Fonts: no fallback").
const ANTON = b64(
  "apps/client/public/assets/fonts/anton-latin-400-normal.woff2",
);
const ANTON_VI = b64(
  "apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2",
);
const ARCHIVO = b64(
  "apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2",
);
const ARCHIVO_VI = b64(
  "apps/client/src/themes/poster/fonts/archivo-vietnamese-wght-normal.woff2",
);
// Barlow only for the wordmark's tagline (the logo, owner-approved in
// #1077: wordmark.svg); every other word on a frame is Poster's.
const BARLOW = b64(
  "apps/client/public/assets/fonts/barlow-condensed-latin-800-normal.woff2",
);
const BARLOW_VI = b64(
  "apps/client/public/assets/fonts/barlow-condensed-vietnamese-800-normal.woff2",
);
const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const VI_RANGE =
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB";
const splash = (id: string) =>
  `data:image/webp;base64,${b64(`apps/client/src/art/raid-splash/${id}-lower.webp`)}`;

/** The logo (shot 1): swap this file to change it everywhere. */
const WORDMARK = "scripts/app-store/wordmark.svg";

/** What one shot's layout gets. */
export type Ctx = {
  /** The real screen, as a data URI. */
  shot: string;
  width: number;
  height: number;
  u: number;
  ipad: boolean;
  /** Which shot of the strip, and how many. */
  index: number;
  count: number;
};
export type Shot = {
  /** The scene that captures the real screen (scenes.ts). */
  scene: string;
  /** The panorama's colour under this shot: a token name. */
  color: string;
  compose: (c: Ctx) => string;
};

/* ---------- pieces ---------- */

const px = (v: number) => `${Math.round(v)}px`;
const edge = (u: number, w = 0.45) =>
  `drop-shadow(${px(w * u)} 0 0 ${INK}) drop-shadow(${px(-w * u)} 0 0 ${INK}) drop-shadow(0 ${px(w * u)} 0 ${INK}) drop-shadow(0 ${px(-w * u)} 0 ${INK})`;

type ChampOpts = {
  /** Centre of the feet, as fractions of the canvas. */
  x: number;
  y: number;
  /** Height in u. */
  h: number;
  facing?: "down" | "left" | "up";
  /** Mirror (a "left" profile then looks right). */
  flip?: boolean;
  mood?: Mood;
  rot?: number;
  look?: SkinLook;
  /** Off the ground, with a shadow and speed lines under it. */
  jump?: number;
  /** A glow behind, in this colour (a cast). */
  glow?: string;
  z?: number;
};
let scope = 0;
/**
 * A champion as a sticker with an ink edge and a drop shadow: the v1 key
 * art's look (store-art/creative-assets.ts). The screenshots draw theirs
 * through figures.ts instead, posed and shadowed on the floor.
 */
export function champ(c: Ctx, id: CharacterId, o: ChampOpts) {
  const svg = creatureSvg(
    id,
    o.facing ?? "down",
    undefined,
    undefined,
    o.mood ?? "happy",
    o.look ?? null,
  )
    .replace(/id="/g, `id="s${++scope}-`)
    .replace(/url\(#/g, `url(#s${scope}-`)
    .replace(/href="#/g, `href="#s${scope}-`);
  const h = o.h * c.u;
  const lift = (o.jump ?? 0) * c.u;
  const x = o.x * c.width;
  const y = o.y * c.height;
  const parts: string[] = [];
  if (o.glow)
    parts.push(
      `<div style="position:absolute;left:${px(x - h * 0.6)};top:${px(y - lift - h * 1.05)};width:${px(h * 1.2)};height:${px(h * 1.2)};border-radius:50%;background:radial-gradient(circle, ${o.glow} 0%, ${o.glow}99 30%, transparent 68%);z-index:${(o.z ?? 5) - 1}"></div>`,
    );
  if (lift)
    parts.push(
      `<div style="position:absolute;left:${px(x - h * 0.3)};top:${px(y - h * 0.04)};width:${px(h * 0.6)};height:${px(h * 0.1)};border-radius:50%;background:${INK}55;z-index:${(o.z ?? 5) - 1}"></div>` +
        [0, 1, 2]
          .map(
            (i) =>
              `<div style="position:absolute;left:${px(x - h * 0.22 + i * h * 0.18)};top:${px(y - lift * 0.75 + (i % 2) * h * 0.06)};width:${px(h * 0.07)};height:${px(lift * 0.55)};border-radius:${px(h)};background:${PAPER};outline:${px(0.3 * c.u)} solid ${INK};z-index:${(o.z ?? 5) - 1}"></div>`,
          )
          .join(""),
    );
  // The art's box is 200 x 202 with the feet near its bottom edge.
  parts.push(
    `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="position:absolute;left:${px(x - h * 0.5)};top:${px(y - lift - h * 0.97)};height:${px(h)};width:${px(h * 0.99)};transform:rotate(${o.rot ?? 0}deg)${o.flip ? " scaleX(-1)" : ""};filter:${edge(c.u)} drop-shadow(${px(c.u)} ${px(1.2 * c.u)} 0 ${INK}88);z-index:${o.z ?? 5}">`,
  );
  return parts.join("");
}

/** The real screen: x, y its top-left corner, w its width (fractions). */
export function screen(
  c: Ctx,
  o: {
    x: number;
    y: number;
    w: number;
    tilt?: number;
    bare?: boolean;
    z?: number;
  },
) {
  // A device: an ink body with a bezel round the screen. The screen keeps
  // the capture's own aspect, whole (owner, 8 Dec: the game fits the frame
  // perfectly), and its corners round only as much as the bezel leaves, so
  // no corner control (skill buttons, joystick, settings) is clipped.
  const bezel = o.bare ? 0 : 1.5 * c.u;
  const w = o.w * c.width;
  const innerW = w - 2 * bezel;
  const innerH = (innerW * c.height) / c.width;
  const h = innerH + 2 * bezel;
  const outer = o.bare ? 0.8 * c.u : 2.4 * c.u;
  const inner = o.bare ? outer : Math.max(0.4 * c.u, outer - bezel);
  // Its playfield, for the check that keeps stickers off it (the tilt of a
  // degree or two is within the edge a sticker may take).
  gameScreen(c, {
    x0: o.x * c.width + bezel,
    x1: o.x * c.width + bezel + innerW,
    y0: o.y * c.height + bezel,
    y1: o.y * c.height + bezel + innerH,
  });
  return `<div style="position:absolute;left:${px(o.x * c.width)};top:${px(o.y * c.height)};width:${px(w)};height:${px(h)};transform:rotate(${o.tilt ?? 0}deg);border-radius:${px(outer)};box-shadow:${px(1.4 * c.u)} ${px(1.6 * c.u)} 0 ${INK}cc;background:${INK};z-index:${o.z ?? 3}"><div style="position:absolute;left:${px(bezel)};top:${px(bezel)};width:${px(innerW)};height:${px(innerH)};border-radius:${px(inner)};overflow:hidden"><img src="${c.shot}" style="display:block;width:100%;height:100%"></div></div>`;
}

/** The headline and the kicker over it. */
export function headline(
  c: Ctx,
  o: {
    text: string;
    kicker?: string;
    x: number;
    y: number;
    align?: "left" | "center" | "right";
    size?: number;
    rot?: number;
    z?: number;
  },
) {
  const align = o.align ?? "left";
  const size = (o.size ?? 12) * c.u;
  const anchor =
    align === "center"
      ? `left:${px(o.x * c.width)};transform:translateX(-50%) rotate(${o.rot ?? 0}deg)`
      : align === "right"
        ? `right:${px((1 - o.x) * c.width)};transform:rotate(${o.rot ?? 0}deg);transform-origin:right top`
        : `left:${px(o.x * c.width)};transform:rotate(${o.rot ?? 0}deg);transform-origin:left top`;
  const kick = o.kicker
    ? `<div style="font:400 ${px(size * 0.34)}/1 Anton, sans-serif;text-transform:uppercase;letter-spacing:.06em;color:${INK};background:${GOLD};padding:${px(0.7 * c.u)} ${px(1.6 * c.u)} ${px(0.55 * c.u)};box-shadow:${px(0.5 * c.u)} ${px(0.5 * c.u)} 0 ${INK};outline:${px(0.3 * c.u)} solid ${INK};white-space:nowrap">${o.kicker}</div>`
    : "";
  return `<div style="position:absolute;top:${px(o.y * c.height)};${anchor};display:flex;flex-direction:column;align-items:${align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center"};gap:${px(0.9 * c.u)};z-index:${o.z ?? 9}">${kick}<h1 style="margin:0;white-space:pre;text-align:${align};font:400 ${px(size)}/1.04 Anton, Impact, sans-serif;text-transform:uppercase;letter-spacing:.01em;color:${PAPER};-webkit-text-stroke:${px(size * 0.08)} ${INK};paint-order:stroke fill;text-shadow:${px(size * 0.055)} ${px(size * 0.065)} 0 ${INK}">${o.text}</h1></div>`;
}

/** A sticker: a word on a tilted badge. NEW takes the game's "new" colour. */
export function sticker(
  c: Ctx,
  text: string,
  o: {
    x: number;
    y: number;
    rot?: number;
    size?: number;
    kind?: "paper" | "new" | "gold";
  },
) {
  const bg =
    o.kind === "new" ? token("tx-new") : o.kind === "gold" ? GOLD : PAPER;
  const size = (o.size ?? 4.6) * c.u;
  // Its box, near enough (Anton's capitals about 0.6 em with the tracking,
  // the padding and border, a little more for the tilt): figures keep clear.
  const w = (text.length * 0.6 + 1.4) * size * 1.08;
  const h = size * 1.9;
  const box = {
    x0: o.x * c.width - w / 2,
    x1: o.x * c.width + w / 2,
    y0: o.y * c.height - h / 2,
    y1: o.y * c.height + h / 2,
  };
  keepClear(c, `"${text}" sticker`, box);
  label(c, `"${text}" sticker`, box);
  clearOfSeams(c, `"${text}" sticker`, box);
  return `<div style="position:absolute;left:${px(o.x * c.width)};top:${px(o.y * c.height)};transform:translate(-50%,-50%) rotate(${o.rot ?? -8}deg);font:400 ${px(size)}/1 Anton, sans-serif;text-transform:uppercase;letter-spacing:.05em;color:${INK};background:${bg};padding:${px(size * 0.3)} ${px(size * 0.5)} ${px(size * 0.22)};border:${px(0.5 * c.u)} solid ${INK};border-radius:${px(size * 0.25)};box-shadow:${px(0.7 * c.u)} ${px(0.8 * c.u)} 0 ${INK};white-space:nowrap;z-index:10">${text}</div>`;
}

/** A burst of rays (an SVG star), centred at (x, y), r in u. */
export function burst(
  c: Ctx,
  o: {
    x: number;
    y: number;
    r: number;
    fill: string;
    points?: number;
    z?: number;
    opacity?: number;
    /** Stretch across (a wide burst). */
    sx?: number;
  },
) {
  const n = o.points ?? 14;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n;
    const rr = i % 2 ? 0.62 : 1;
    return `${(50 + 50 * rr * Math.cos(a)).toFixed(1)},${(50 + 50 * rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const r = o.r * c.u;
  const rx = r * (o.sx ?? 1);
  clearOfSeams(c, "burst", {
    x0: o.x * c.width - rx,
    x1: o.x * c.width + rx,
    y0: o.y * c.height - r,
    y1: o.y * c.height + r,
  });
  return `<svg viewBox="-4 -4 108 108" preserveAspectRatio="none" style="position:absolute;left:${px(o.x * c.width - rx)};top:${px(o.y * c.height - r)};width:${px(2 * rx)};height:${px(2 * r)};overflow:visible;opacity:${o.opacity ?? 1};z-index:${o.z ?? 2}"><polygon points="${pts}" fill="${o.fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
}

/** A speech bubble (the Plaza's chat). */
function bubble(
  c: Ctx,
  text: string,
  o: { x: number; y: number; rot?: number; tail?: "left" | "right" },
) {
  const size = 4 * c.u;
  const tail = o.tail ?? "left";
  const box = {
    x0: o.x * c.width,
    x1: o.x * c.width + (text.length * 0.62 + 1.6) * size,
    y0: o.y * c.height,
    y1: o.y * c.height + size * 2.4,
  };
  keepClear(c, `"${text}" bubble`, box);
  clearOfSeams(c, `"${text}" bubble`, box);
  return `<div style="position:absolute;left:${px(o.x * c.width)};top:${px(o.y * c.height)};transform:rotate(${o.rot ?? 0}deg);font:800 ${px(size)}/1 Archivo, sans-serif;color:${INK};background:${PAPER};padding:${px(size * 0.45)} ${px(size * 0.7)} ${px(size * 0.35)};border:${px(0.5 * c.u)} solid ${INK};border-radius:${px(size)};box-shadow:${px(0.7 * c.u)} ${px(0.8 * c.u)} 0 ${INK};white-space:nowrap;z-index:10">${text}<span style="position:absolute;${tail}:${px(size * 0.9)};bottom:${px(-size * 0.62)};width:${px(size * 0.7)};height:${px(size * 0.7)};background:${PAPER};border-right:${px(0.5 * c.u)} solid ${INK};border-bottom:${px(0.5 * c.u)} solid ${INK};transform:rotate(${tail === "left" ? 45 : 45}deg)"></span></div>`;
}

/**
 * A soft pool of coloured light on the floor, centred at (x, y) in px, w
 * by h px: a radial fade from the colour to nothing, with no border, so a
 * figure stands in it rather than in front of a flat disc.
 */
function floorPool(
  c: Ctx,
  o: { x: number; y: number; w: number; h: number; col: string; z: number },
) {
  return `<div style="position:absolute;left:${px(o.x - o.w / 2)};top:${px(o.y - o.h / 2)};width:${px(o.w)};height:${px(o.h)};background:radial-gradient(closest-side, ${o.col}f2, ${o.col}bf 30%, ${o.col}59 65%, ${o.col}00);z-index:${o.z}"></div>`;
}

/** Where the shop line-up's feet meet the floor (a fraction of the height):
 * the drawn feet land a little above the actor's `y`. */
const SHOP_FEET = 0.865;

/**
 * A spotlight for the shop line-up: a cone from overhead that lands as a
 * soft pool of light on the floor round the fighter's feet, in the
 * rarity's colour. The pool is a radial fade to nothing (no border), as
 * wide as the cone's foot; the cone fades out into the pool, so neither
 * shows a hard edge.
 */
function spotlight(c: Ctx, x: number, col: string) {
  const w = 18 * c.u;
  const poolH = 9 * c.u;
  const top = 0.3 * c.height;
  // The pool's middle sits just in front of the feet, so the light shows
  // round them and on the floor before them, not only behind.
  const mid = SHOP_FEET * c.height + 1.5 * c.u;
  const left = px(x * c.width - w / 2);
  const pool = floorPool(c, {
    x: x * c.width,
    y: mid,
    w,
    h: poolH,
    col,
    z: 3,
  });
  const cone = `<div style="position:absolute;left:${left};top:${px(top)};width:${px(w)};height:${px(mid - top)};background:linear-gradient(180deg, transparent, ${col}66);clip-path:polygon(35% 0, 65% 0, 100% 100%, 0 100%);-webkit-mask-image:linear-gradient(180deg, black 85%, transparent);mask-image:linear-gradient(180deg, black 85%, transparent);z-index:2"></div>`;
  return pool + cone;
}

/** A heart, a star or a sparkle that flies out past the screen's edge. */
function token2(
  c: Ctx,
  kind: "heart" | "star",
  o: { x: number; y: number; s: number; rot?: number; fill: string },
) {
  const path =
    kind === "heart"
      ? "M50 88 C20 66 4 48 4 30 C4 14 16 4 30 4 C40 4 46 10 50 18 C54 10 60 4 70 4 C84 4 96 14 96 30 C96 48 80 66 50 88Z"
      : "M50 4 L62 36 L96 38 L69 59 L79 93 L50 73 L21 93 L31 59 L4 38 L38 36Z";
  const s = o.s * c.u;
  keepClear(c, kind, {
    x0: o.x * c.width - s / 2,
    x1: o.x * c.width + s / 2,
    y0: o.y * c.height - s / 2,
    y1: o.y * c.height + s / 2,
  });
  return `<svg viewBox="0 0 100 100" style="position:absolute;left:${px(o.x * c.width - s / 2)};top:${px(o.y * c.height - s / 2)};width:${px(s)};height:${px(s)};transform:rotate(${o.rot ?? 0}deg);overflow:visible;filter:drop-shadow(${px(0.6 * c.u)} ${px(0.7 * c.u)} 0 ${INK});z-index:10"><path d="${path}" fill="${o.fill}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></svg>`;
}

/**
 * The TUSSLETAILS wordmark (owner, 8 Dec), drawn inline so it uses the
 * page's Anton and Barlow (its tagline, the logo's own face); h in u.
 */
function logo(c: Ctx, o: { x: number; y: number; h: number }) {
  const h = o.h * c.u;
  return `<div style="position:absolute;left:${px(o.x * c.width)};top:${px(o.y * c.height)};height:${px(h)};width:${px((h * 640) / 380)};z-index:11">${readFileSync(WORDMARK, "utf8").replace("<svg ", '<svg width="100%" height="100%" ')}</div>`;
}

/* ---------- the panorama ---------- */

/**
 * The floor the strip stands on: one ground under every shot, a shade
 * over whatever colour is under it, so it runs on across the seams and a
 * champion standing on it has somewhere to cast its shadow (figures.ts).
 * A shot that paints its own backdrop lays it again over that (`z`);
 * over a painting that has its own ground, `soft` drops the horizon's
 * edge and fades the shade in, so no ruled line crosses the picture.
 */
export function floor(
  c: Ctx,
  o: { left?: number; width?: number; z?: number; soft?: boolean } = {},
) {
  const top = floorTop(c) * c.height;
  const u = c.u;
  const box = `position:absolute;left:${px(o.left ?? 0)};top:${px(top)};width:${px(o.width ?? c.width)};height:${px(c.height - top)};z-index:${o.z ?? 0}`;
  if (o.soft)
    return `<div style="${box};background:linear-gradient(180deg, transparent 0, ${INK}38 ${px(8 * u)}, ${INK}70)"></div>`;
  return `<div style="${box};
      background:
        linear-gradient(180deg, ${PAPER}26 0, transparent ${px(3 * u)}),
        linear-gradient(180deg, ${INK}38, ${INK}70);
      border-top:${px(0.45 * u)} solid ${PAPER}59"></div>`;
}

/**
 * The strip under all the shots: each shot's colour blending into the next,
 * diagonal stripes and halftone running straight across, a gold ribbon
 * that waves from one shot into the next, and bursts sitting on the seams
 * (half in one shot, half in the next).
 */
function panorama(c: Ctx, colors: string[]) {
  const n = c.count;
  const W = c.width * n;
  const stops = colors
    .map((t, i) => `${token(t)} ${(((i + 0.5) / n) * 100).toFixed(2)}%`)
    .join(", ");
  const darker = colors
    .map(
      (t, i) =>
        `color-mix(in srgb, ${token(t)} 55%, ${INK}) ${(((i + 0.5) / n) * 100).toFixed(2)}%`,
    )
    .join(", ");
  const u = c.u;
  const H = c.height;
  // The ribbon: a wave across the whole strip.
  const pts: string[] = [];
  for (let x = 0; x <= W; x += W / (n * 24)) {
    const y =
      H * (0.62 + 0.24 * Math.sin((2 * Math.PI * x) / (c.width * 1.35) + 0.7));
    pts.push(`${x.toFixed(0)},${y.toFixed(0)}`);
  }
  const line = `M${pts.join(" L")}`;
  return `<div style="position:absolute;top:0;left:${px(-c.index * c.width)};width:${px(W)};height:${px(H)};z-index:0;
      background:
        radial-gradient(circle, ${INK}26 ${px(0.28 * u)}, transparent ${px(0.36 * u)}) 0 0 / ${px(1.4 * u)} ${px(1.4 * u)},
        repeating-linear-gradient(118deg, #ffffff22 0 ${px(3 * u)}, transparent ${px(3 * u)} ${px(9 * u)}),
        linear-gradient(180deg, transparent 40%, #00000030),
        linear-gradient(90deg, ${stops}),
        linear-gradient(90deg, ${darker});">
      <svg width="${W}" height="${H}" style="position:absolute;inset:0;overflow:visible">
        <path d="${line}" fill="none" stroke="${INK}" stroke-width="${4.2 * u}" stroke-linecap="round" opacity=".55"/>
        <path d="${line}" fill="none" stroke="${GOLD}" stroke-width="${2.4 * u}" stroke-linecap="round" opacity=".8"/>
        <path d="${line}" fill="none" stroke="${PAPER}" stroke-width="${0.7 * u}" stroke-linecap="round" stroke-dasharray="${3 * u} ${4 * u}" opacity=".9"/>
      </svg>${floor(c, { width: c.width * n })}</div>`;
}

/**
 * The gold medallions on the seams, in a layer of their own over every
 * shot's backdrop (a painting, a full-bleed capture, a split), so each
 * one shows whole on both sides of its seam and joins the strip; figures,
 * stickers, bubbles and bursts keep clear of them (clearOfSeams).
 */
function seamMedallions(c: Ctx) {
  const n = c.count;
  const u = c.u;
  const seams = Array.from({ length: n - 1 }, (_, k) => {
    const { x, y, r } = seamMedallion(c, k);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" stroke="${INK}" stroke-width="${0.5 * u}"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${PAPER}" stroke="${INK}" stroke-width="${0.5 * u}"/>`;
  }).join("");
  return `<svg width="${c.width * n}" height="${c.height}" style="position:absolute;top:0;left:${px(-c.index * c.width)};overflow:visible;z-index:2">${seams}</svg>`;
}

/* ---------- the shots ---------- */

/**
 * What sits behind the free-for-all's screen (FFA_FX=A..E; the owner
 * picked B, 8 Dec): A four element streaks from the corners' champions meeting
 * behind the screen; B the shrinking ring round the frame; C cracks and a
 * shockwave from its centre; D sparks and stars flying out; E a big X of
 * four colour bands. All centred on the frame, drawn behind it.
 */
function ffaBackdrop(
  c: Ctx,
  kind: string,
  cyF: number,
  fw: number,
  fh: number,
) {
  const W = c.width;
  const H = c.height;
  const u = c.u;
  const cx = W / 2;
  const cy = cyF * H;
  // The four corners' champions: Coilemur, Sunbara, Pyranda, Shadopus.
  const corners: [number, number, string][] = [
    [0.13 * W, 0.42 * H, token("el-electric")],
    [0.87 * W, 0.42 * H, token("el-light")],
    [0.16 * W, 0.86 * H, token("el-fire")],
    [0.84 * W, 0.86 * H, token("el-shadow")],
  ];
  const svg = (body: string) =>
    `<svg width="${W}" height="${H}" style="position:absolute;inset:0;overflow:visible;z-index:2">${body}</svg>`;
  const f = (n: number) => n.toFixed(1);
  if (kind === "A") {
    // A tapered streak from each champion to the centre.
    return svg(
      corners
        .map(([x, y, col]) => {
          const dx = cx - x;
          const dy = cy - y;
          const len = Math.hypot(dx, dy);
          const nx = -dy / len;
          const ny = dx / len;
          const wide = 16 * u;
          const pts = [
            [x + nx * 3 * u, y + ny * 3 * u],
            [cx + nx * wide, cy + ny * wide],
            [cx - nx * wide, cy - ny * wide],
            [x - nx * 3 * u, y - ny * 3 * u],
          ]
            .map(([a, b]) => `${f(a)},${f(b)}`)
            .join(" ");
          return `<polygon points="${pts}" fill="${col}" stroke="${INK}" stroke-width="${f(0.5 * u)}" stroke-linejoin="round"/>`;
        })
        .join("") +
        `<circle cx="${cx}" cy="${cy}" r="${f(fh * 0.5 + 6 * u)}" fill="${PAPER}" opacity=".55"/>`,
    );
  }
  if (kind === "B") {
    // The ring that closes in on everyone, round the frame.
    // Tight above and below (the headline sits over it), wider at the sides.
    const rx = fw / 2 + 9 * u;
    const ry = fh / 2 + 4.5 * u;
    return svg(
      `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx + 3 * u)}" ry="${f(ry + 3 * u)}" fill="none" stroke="${GOLD}" stroke-width="${f(5 * u)}" opacity=".35"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${INK}" stroke-width="${f(2.2 * u)}"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${GOLD}" stroke-width="${f(1.2 * u)}"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx + 3.5 * u)}" ry="${f(ry + 3 * u)}" fill="none" stroke="${PAPER}" stroke-width="${f(0.7 * u)}" stroke-dasharray="${f(3 * u)} ${f(2.5 * u)}"/>` +
        Array.from({ length: 8 }, (_, i) => {
          const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
          const x = cx + Math.cos(a) * (rx + 7 * u);
          const y = cy + Math.sin(a) * (ry + 6 * u);
          // Each of the ring's triangles is a prop: no ear or paw on it.
          keepClear(c, "ring's triangle", {
            x0: x - 2.2 * u,
            x1: x + 2.2 * u,
            y0: y - 2.2 * u,
            y1: y + 2.2 * u,
          });
          const deg = (a * 180) / Math.PI + 90;
          return `<polygon points="0,${f(2.2 * u)} ${f(-2 * u)},${f(-1.2 * u)} ${f(2 * u)},${f(-1.2 * u)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(deg + 180)})" fill="${GOLD}" stroke="${INK}" stroke-width="${f(0.4 * u)}"/>`;
        }).join(""),
    );
  }
  if (kind === "C") {
    // Cracks running out from the centre, with a soft glow.
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cracks = Array.from({ length: 14 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 14 + rnd() * 0.2;
      const pts: string[] = [];
      for (let k = 0; k <= 6; k++) {
        const r = (k / 6) * Math.max(fw, fh) * 0.75;
        const wob = (rnd() - 0.5) * 0.25;
        pts.push(
          `${f(cx + Math.cos(a + wob) * r * (fw / Math.max(fw, fh)) * 1.1)},${f(cy + Math.sin(a + wob) * r * (fh / Math.max(fw, fh)) * 1.5)}`,
        );
      }
      return `<polyline points="${pts.join(" ")}" fill="none" stroke="${INK}" stroke-width="${f(1.4 * u)}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts.join(" ")}" fill="none" stroke="${PAPER}" stroke-width="${f(0.5 * u)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    }).join("");
    // Kept below the headline: no crack runs through its words.
    return svg(
      `<defs><clipPath id="ffa-below"><rect x="0" y="${f(0.21 * H)}" width="${W}" height="${H}"/></clipPath><radialGradient id="ffa-glow"><stop offset="0" stop-color="${PAPER}" stop-opacity=".9"/><stop offset=".55" stop-color="${GOLD}" stop-opacity=".45"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${f(fw * 0.7)}" ry="${f(fh * 0.75)}" fill="url(#ffa-glow)"/>` +
        `<g clip-path="url(#ffa-below)">${cracks}</g>`,
    );
  }
  if (kind === "D") {
    // Sparks, stars and diamonds flying out, in the four elements' colours.
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const star =
      "M50 4 L62 36 L96 38 L69 59 L79 93 L50 73 L21 93 L31 59 L4 38 L38 36Z";
    const diamond = "M50 2 L80 50 L50 98 L20 50Z";
    const bits = Array.from({ length: 46 }, (_, i) => {
      const a = rnd() * Math.PI * 2;
      const t = 1.05 + rnd() * 0.45;
      const x = cx + Math.cos(a) * (fw / 2) * t;
      const y = cy + Math.sin(a) * (fh / 2) * t;
      const s = (2 + rnd() * 3.6) * u;
      const col = corners[i % 4][2];
      return `<path d="${i % 3 ? diamond : star}" transform="translate(${f(x - s / 2)} ${f(y - s / 2)}) scale(${f(s / 100)}) rotate(${f(rnd() * 60 - 30)} 50 50)" fill="${i % 5 === 0 ? PAPER : col}" stroke="${INK}" stroke-width="${f((0.35 * u * 100) / s)}" stroke-linejoin="round"/>`;
    }).join("");
    return svg(
      `<ellipse cx="${cx}" cy="${cy}" rx="${f(fw * 0.62)}" ry="${f(fh * 0.66)}" fill="${PAPER}" opacity=".28"/>` +
        bits,
    );
  }
  // E: a big X of four colour bands, one per corner's champion.
  const reach = Math.hypot(W, H);
  return svg(
    corners
      .map(([x, y, col]) => {
        const a = Math.atan2(y - cy, x - cx);
        const half = 0.2;
        const p1 = [
          cx + Math.cos(a - half) * reach,
          cy + Math.sin(a - half) * reach,
        ];
        const p2 = [
          cx + Math.cos(a + half) * reach,
          cy + Math.sin(a + half) * reach,
        ];
        return `<polygon points="${f(cx)},${f(cy)} ${f(p1[0])},${f(p1[1])} ${f(p2[0])},${f(p2[1])}" fill="${col}" stroke="${INK}" stroke-width="${f(0.6 * u)}" stroke-linejoin="round" opacity=".92"/>`;
      })
      .join(""),
  );
}

/** The raid squad (shot 1), on the danger zone: x on the iPhone canvas. */
const RAID_SQUAD: (Pick<
  Actor,
  "x" | "y" | "mood" | "pose" | "rot" | "air" | "flip"
> & {
  id: CharacterId;
})[] = [
  {
    id: "wombolder",
    x: 0.64,
    y: 0.93,
    mood: "focus",
    pose: ACTS.stomp,
    rot: -4,
  },
  // Tidefin's fin-blade is in its right paw: it points with the left.
  {
    id: "tidefin",
    x: 0.71,
    y: 0.97,
    mood: "focus",
    pose: mirrored(ACTS.point),
    flip: true,
    rot: 6,
  },
  // Lumoth is a moth: it flies.
  {
    id: "lumoth",
    x: 0.82,
    y: 0.97,
    mood: "happy",
    pose: ACTS.leap,
    rot: -8,
    air: 7,
  },
  {
    id: "mystowl",
    x: 0.89,
    y: 0.93,
    mood: "normal",
    pose: ACTS.salute,
    rot: 4,
  },
];

/** What a champion does in the group photo (shot 3). */
type Beat = Pick<Actor, "dir" | "flip" | "mood" | "pose" | "rot" | "air"> & {
  /** A step towards a neighbour (in slots): the high-five pair. */
  nudge?: number;
};
/**
 * The group photo's beats, one per champion in FIGHTER_IDS order, each an
 * act and a mood no one else in the set has (figures.ts checks it). The
 * high five is a pair of neighbours in one row on both devices (slots 1
 * and 2); the jumps are in the back row on both (slots 13 and 15). A new
 * champion needs a beat of its own here: the check names it.
 */
const ROLL_CALL: Beat[] = [
  { pose: ACTS.stretch, mood: "normal" },
  // Only the partner steps in: Cindrake stepping right would put its
  // flame over the face behind it.
  { pose: ACTS.highFive, mood: "happy", rot: 6 },
  // Tidefin high-fives with its free paw: its fin-blade is in the other.
  { pose: mirrored(ACTS.highFive), mood: "normal", rot: -6, nudge: -0.2 },
  { pose: ACTS.sit, mood: "happy" },
  { dir: "left", flip: true, pose: ACTS.kick, mood: "focus", rot: 6 },
  { pose: ACTS.think, mood: "normal", rot: 3 },
  { pose: ACTS.bow, mood: "happy" },
  { pose: ACTS.point, mood: "happy", rot: 5 },
  { pose: ACTS.shrug, mood: "dizzy", rot: -5 },
  // Pyranda dances with its free paw up: the chestnut stays in the other.
  { pose: mirrored(ACTS.dance), mood: "normal", rot: -6, flip: true },
  { pose: ACTS.guard, mood: "normal", rot: 3 },
  { dir: "left", flip: true, pose: ACTS.sneak, mood: "focus", rot: 4 },
  { pose: ACTS.sit, mood: "normal", flip: true },
  // Astrabun hops holding on to its mallet.
  { pose: ACTS.hop, mood: "focus", rot: 8, air: 8 },
  { pose: ACTS.stomp, mood: "happy", rot: 4 },
  { pose: ACTS.leap, mood: "dizzy", rot: -14, air: 7 },
  { pose: ACTS.salute, mood: "happy", rot: -3 },
  { pose: ACTS.think, mood: "focus", rot: -4 },
];

/** Sunbara hops up, waving hello. */
function plazaHello(c: Ctx, o: { x: number; y: number; h: number }) {
  return actor(c, "sunbara", {
    x: o.x,
    y: o.y,
    h: o.h,
    mood: "happy",
    pose: ACTS.wave,
    rot: -8,
    air: 5,
  });
}

const PLAZA_HEADLINE = {
  text: "The Plaza\nis the vibe",
  kicker: "Hang out · play · make friends",
};

/** The iPhone's Plaza: the capture edge to edge, faded into the strip. */
function plazaIphone(c: Ctx) {
  const pink = token("mode-ffa");
  return [
    `<img src="${c.shot}" style="position:absolute;inset:0;width:100%;height:100%;-webkit-mask-image:linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%);z-index:1">`,
    `<div style="position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(0deg, ${INK}aa, transparent);z-index:2"></div>`,
    // Chat down the left over the track, clear of the game's own buttons
    // and labels (TODAY, the PLAZA MAP board) and of every name tag: each
    // spot looked at.
    bubble(c, "ur pet is so cute", { x: 0.04, y: 0.305, rot: 3 }),
    bubble(c, "gg!! rematch?", { x: 0.05, y: 0.415, rot: -4 }),
    bubble(c, "meet @ the fountain", {
      x: 0.1,
      y: 0.525,
      rot: -3,
      tail: "right",
    }),
    // Hearts over the grass and trees, clear of the paving the pigeons
    // walk.
    token2(c, "heart", { x: 0.355, y: 0.6, s: 7, rot: -12, fill: pink }),
    token2(c, "heart", { x: 0.965, y: 0.49, s: 10, rot: 14, fill: pink }),
    // Right of the PLAZA MAP board, between two lamp posts (the one
    // behind ends above its head, the one in front clears its paw), so no
    // pole seems to run through it.
    plazaHello(c, { x: 0.635, y: 0.99, h: 26 }),
    // Right of the medallion on the seam at the bottom-left corner.
    headline(c, {
      ...PLAZA_HEADLINE,
      x: 0.08,
      y: 0.675,
      size: 10.5,
      rot: -3,
    }),
  ].join("");
}

/** The iPad's Plaza: the capture on a screen of its own, whole and
 * unfaded (its HUD runs down both sides), clear of the seam medallions at
 * its top-right and bottom-left corners, the chat round it. */
function plazaIpad(c: Ctx) {
  const pink = token("mode-ffa");
  return [
    headline(c, { ...PLAZA_HEADLINE, x: 0.03, y: 0.04, size: 8, rot: -3 }),
    screen(c, { x: 0.34, y: 0.25, w: 0.62, tilt: 1.5, bare: true }),
    bubble(c, "meet @ the fountain", {
      x: 0.47,
      y: 0.08,
      rot: 3,
      tail: "right",
    }),
    bubble(c, "gg!! rematch?", { x: 0.02, y: 0.33, rot: -4 }),
    bubble(c, "ur pet is so cute", {
      x: 0.55,
      y: 0.86,
      rot: 3,
      tail: "right",
    }),
    token2(c, "heart", { x: 0.31, y: 0.29, s: 6, rot: -12, fill: pink }),
    token2(c, "heart", { x: 0.92, y: 0.93, s: 6, rot: 14, fill: pink }),
    token2(c, "star", { x: 0.44, y: 0.93, s: 6, rot: 12, fill: GOLD }),
    // On the back of the floor, its shadow clear of the seam's medallion.
    plazaHello(c, { x: 0.18, y: 0.745, h: 20 }),
  ].join("");
}

export const SHOTS: Shot[] = [
  {
    // The hook: Lumiwick's painting filling half the frame, its fire
    // ring's danger zone, four tiny players facing it from behind.
    scene: "raid",
    color: "mode-raids",
    compose: (c) => {
      const w = c.ipad ? 0.48 : 0.44;
      const sy = c.ipad ? 0.47 : 0.52;
      return [
        `<img src="${splash("emberwing")}" style="position:absolute;right:0;top:0;height:100%;width:${px((c.ipad ? 0.75 : 0.62) * c.width)};object-fit:cover;object-position:52% 30%;-webkit-mask-image:linear-gradient(90deg, transparent 0, #000 22%, #000 96%, transparent 100%);z-index:1">`,
        floor(c, { z: 1, soft: true }),
        // The danger zone on the arena floor, under the boss.
        `<div style="position:absolute;left:${px((c.ipad ? 0.63 : 0.6) * c.width)};top:${px(0.7 * c.height)};width:${px((c.ipad ? 0.35 : 0.34) * c.width)};height:${px(0.24 * c.height)};border-radius:50%;background:repeating-linear-gradient(135deg, ${token("hot")}bb 0 ${px(1.4 * c.u)}, ${token("hot")}55 ${px(1.4 * c.u)} ${px(2.8 * c.u)});border:${px(0.7 * c.u)} solid ${token("hot")};box-shadow:0 0 ${px(4 * c.u)} ${token("hot")};z-index:2"></div>`,
        sticker(c, "Danger zone", {
          x: c.ipad ? 0.71 : 0.77,
          y: c.ipad ? 0.69 : 0.63,
          rot: -4,
          size: 3.6,
          kind: "gold",
        }),
        // The squad on the danger zone, each ready its own way: Wombolder
        // stamping, Tidefin pointing the boss out, Lumoth (a moth) flying
        // up, Mystowl saluting.
        ...RAID_SQUAD.map((m) =>
          actor(c, m.id, {
            ...m,
            x: c.ipad ? 0.67 + (m.x - 0.64) : m.x,
            h: c.ipad ? 13 : 17,
            z: 4,
          }),
        ),
        screen(c, { x: 0.035, y: sy, w, tilt: -2.5 }),
        logo(c, { x: 0.025, y: 0.01, h: c.ipad ? 16 : 24 }),
        headline(c, {
          text: "Squad up.\nBoss down.",
          kicker: "Co-op raids · 1–4 players",
          x: c.ipad ? 0.04 : 0.215,
          y: c.ipad ? 0.19 : 0.06,
          size: c.ipad ? 8 : 9.5,
        }),
        sticker(c, `${RAID_BOSS_ORDER.length} giant bosses`, {
          x: c.ipad ? 0.83 : 0.52,
          y: c.ipad ? 0.53 : 0.42,
          rot: 7,
          kind: "paper",
        }),
      ].join("");
    },
  },
  {
    // A diagonal VS split, fire on red against ice on blue, the real duel
    // in the middle and a lightning seam between them.
    scene: "duel",
    color: "mode-duel",
    compose: (c) => {
      const w = c.ipad ? 0.52 : 0.5;
      const x = (1 - w) / 2;
      const y = c.ipad ? 0.2 : 0.17;
      const seam = `polygon(58% 0, 52% 38%, 57% 40%, 46% 100%, 100% 100%, 100% 0)`;
      return [
        `<div style="position:absolute;inset:0;background:linear-gradient(135deg, ${token("el-fire")}, color-mix(in srgb, ${token("el-fire")} 60%, ${INK}));-webkit-mask-image:linear-gradient(90deg, transparent 0, #000 12%);z-index:1"></div>`,
        `<div style="position:absolute;inset:0;clip-path:${seam};background:linear-gradient(135deg, ${token("el-water")}, color-mix(in srgb, ${token("el-water")} 55%, ${INK}));-webkit-mask-image:linear-gradient(270deg, transparent 0, #000 12%);z-index:1"></div>`,
        floor(c, { z: 1 }),
        // The lightning seam.
        `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;z-index:2"><polyline points="58,0 52,38 57,40 46,100" fill="none" stroke="${INK}" stroke-width="1.6" vector-effect="non-scaling-stroke" style="stroke-width:${px(3.4 * c.u)}"/><polyline points="58,0 52,38 57,40 46,100" fill="none" stroke="${GOLD}" vector-effect="non-scaling-stroke" style="stroke-width:${px(1.6 * c.u)}"/></svg>`,
        screen(c, { x, y, w }),
        // Cindrake leaps at the screen and at Glacelle, in three-quarter
        // view so its body, reaching paw and trailing legs read (from the
        // side its limbs hide under its head), speed lines behind it;
        // Glacelle floats on the other side, guard up, unbothered.
        speedLines(c, {
          x: c.ipad ? 0.06 : 0.07,
          y: c.ipad ? 0.8 : 0.72,
          angle: -28,
          len: c.ipad ? 11 : 14,
          n: 4,
          z: 5,
        }),
        actor(c, "cindrake", {
          // On the iPad, clear of the screen's corner.
          x: c.ipad ? 0.11 : 0.12,
          y: 0.985,
          h: c.ipad ? 30 : 48,
          mood: "focus",
          pose: ACTS.reach,
          rot: 26,
          air: c.ipad ? 9 : 12,
          z: 6,
        }),
        actor(c, "glacelle", {
          x: 1 - Math.max(0.125, seamRoom(c, "right", c.ipad ? 30 : 48)),
          y: 0.985,
          h: c.ipad ? 30 : 48,
          mood: "focus",
          pose: ACTS.guard,
          rot: -7,
          air: c.ipad ? 3 : 5,
        }),
        `<div style="position:absolute;left:${px(0.5 * c.width)};top:${px((c.ipad ? 0.05 : 0.03) * c.height)};transform:translateX(-50%) rotate(-6deg);font:400 ${px(12 * c.u)}/1 Anton, sans-serif;color:${GOLD};-webkit-text-stroke:${px(1 * c.u)} ${INK};paint-order:stroke fill;text-shadow:${px(0.7 * c.u)} ${px(0.8 * c.u)} 0 ${INK};z-index:9">VS</div>`,
        headline(c, {
          text: "1v1 me, bestie",
          kicker: "Real-time duels",
          x: 0.5,
          y: c.ipad ? 0.76 : 0.74,
          align: "center",
          size: c.ipad ? 8.5 : 10.5,
          rot: -2,
        }),
        sticker(c, "Best of five", {
          x: c.ipad ? 0.29 : 0.19,
          y: c.ipad ? 0.12 : 0.14,
          rot: -9,
        }),
      ].join("");
    },
  },
  {
    // Every champion in one group photo on the floor, rows standing back
    // to front, each doing its own thing (ROLL_CALL): cheering, waving,
    // pointing up at the real Fighters screen, a few mid-jump.
    scene: "roster",
    color: "el-psychic",
    compose: (c) => {
      const ids = FIGHTER_IDS as readonly CharacterId[];
      const rows = c.ipad ? 3 : 2;
      const perRow = Math.ceil(ids.length / rows);
      // Row 0 is the front: lowest on the canvas, biggest, drawn over the
      // rest. Each row back stands higher on the floor and a little
      // smaller, so every face clears the heads in front.
      const size = (depth: number) => (c.ipad ? 21 : 26) * (1 - depth * 0.1);
      // Clear of the seams' medallions where they sit by the floor.
      const left = Math.max(c.ipad ? 0.07 : 0.05, seamRoom(c, "left", size(0)));
      const right = Math.max(
        c.ipad ? 0.07 : 0.05,
        seamRoom(c, "right", size(0)),
      );
      const span = 1 - left - right;
      const cards = Array.from({ length: rows }, (_, depth) => {
        const start = depth * perRow;
        const row = ids.slice(start, start + perRow);
        return row
          .map((id, k) => {
            const dealt = ROLL_CALL[start + k];
            if (!dealt)
              throw new Error(
                `app store shot 3: no beat for ${id} (ROLL_CALL has ${ROLL_CALL.length}); give it one of its own`,
              );
            const { nudge = 0, ...beat } = dealt;
            // A jump in front of a row would hide a face behind it.
            if (beat.air && depth < rows - 1)
              throw new Error(
                `app store shot 3: ${id} jumps in row ${depth + 1} of ${rows}; only the back row jumps`,
              );
            // On the iPad the back row stands just under the screen: a
            // small hop keeps the screen whole.
            const act = { ...beat, air: beat.air && (c.ipad ? 3 : beat.air) };
            // Each row stands in the gaps of the one in front.
            const x =
              left + (span * (k + nudge + 0.5 * (depth % 2) + 0.25)) / perRow;
            // (On the iPhone a step of 0.14: the back row's shadows stay below
            // the floor's horizon.)
            const y = 0.985 - depth * (c.ipad ? 0.113 : 0.14);
            return actor(c, id, {
              ...act,
              x,
              y,
              h: size(depth),
              z: 20 - depth * 5 + (k % 2),
            });
          })
          .join("");
      }).join("");
      const w = c.ipad ? 0.49 : 0.44;
      return [
        screen(c, {
          x: c.ipad ? 0.45 : 0.505,
          y: c.ipad ? 0.08 : 0.075,
          w,
          tilt: 2,
          bare: true,
        }),
        cards,
        headline(c, {
          text: `${ids.length} fighters.\n${new Set(ids.map((id) => CHARACTERS[id].element)).size} elements.`,
          kicker: "Find your main",
          x: 0.04,
          y: c.ipad ? 0.06 : 0.07,
          size: c.ipad ? 8 : 9.5,
          rot: -2,
        }),
        sticker(c, "All free to play", {
          x: c.ipad ? 0.18 : 0.15,
          y: c.ipad ? 0.45 : 0.5,
          rot: -6,
          kind: "gold",
        }),
      ].join("");
    },
  },
  {
    // Two duos back to back: the blue team against the red one.
    scene: "teams",
    color: "mode-teams",
    compose: (c) => {
      const w = c.ipad ? 0.5 : 0.5;
      const x = (1 - w) / 2;
      const y = c.ipad ? 0.27 : 0.27;
      // Each duo's spot on the floor: a soft pool of its team's colour
      // round its feet, inside the canvas (a cut pool would run into the
      // next shot, which has none).
      const discW = c.ipad ? 30 : 44;
      const disc = (cx: number, col: string) =>
        floorPool(c, {
          x: cx * c.width,
          y: 0.84 * c.height + discW * 0.15 * c.u,
          w: discW * c.u,
          h: discW * 0.36 * c.u,
          col,
          z: 4,
        });
      const blue = token("el-water");
      const red = token("tx-hot");
      // The red duo's anchor stands clear of the seam's medallion.
      // The red duo's anchor, and its spot, stand clear of the seam's
      // medallion (seamRoom measures a figure's half width as 0.45 h).
      const pangroveH = c.ipad ? 20 : 36;
      const pangroveX =
        1 - seamRoom(c, "right", Math.max(pangroveH, discW / 2 / 0.45));
      return [
        screen(c, { x, y, w, tilt: -1.5 }),
        disc(c.ipad ? 0.125 : 0.12, blue),
        // The blue duo fired up, Voltkit jumping in waving; across the
        // screen the red duo squares up and calls them out.
        actor(c, "halcyra", {
          x: c.ipad ? 0.07 : 0.06,
          y: 0.9,
          h: c.ipad ? 22 : 36,
          mood: "focus",
          pose: ACTS.cheer,
          rot: 6,
          z: 5,
        }),
        actor(c, "voltkit", {
          x: c.ipad ? 0.22 : 0.193,
          y: 0.93,
          h: c.ipad ? 24 : 37,
          flip: true,
          mood: "focus",
          pose: ACTS.wave,
          rot: -10,
          air: c.ipad ? 3 : 4,
          z: 6,
        }),
        disc(pangroveX, red),
        actor(c, "pangrove", {
          x: pangroveX,
          y: 0.93,
          h: pangroveH,
          mood: "focus",
          pose: ACTS.hips,
          rot: -3,
          z: 6,
        }),
        // Mystowl flies up over its partner, high above the floor's
        // horizon, so no shadow: lower, its shadow fell on the seam's
        // medallion or behind Pangrove.
        actor(c, "mystowl", {
          x: c.ipad ? 0.9 : 0.895,
          y: c.ipad ? 0.6 : 0.55,
          h: c.ipad ? 18 : 22,
          flip: true,
          mood: "normal",
          pose: ACTS.point,
          rot: -10,
          air: 2,
          z: 7,
        }),
        // Over the screen's top corners on the iPad, off its play.
        sticker(c, "Blue team", {
          x: c.ipad ? 0.2 : 0.15,
          y: c.ipad ? 0.26 : 0.24,
          rot: c.ipad ? -4 : -8,
        }),
        sticker(c, "Red team", {
          x: c.ipad ? 0.8 : 0.85,
          y: c.ipad ? 0.26 : 0.24,
          rot: c.ipad ? 4 : 8,
        }),
        headline(c, {
          text: "Bring your duo",
          kicker: "2v2 team battles",
          x: 0.5,
          y: 0.035,
          align: "center",
          size: c.ipad ? 8.5 : 10,
          rot: -2,
        }),
      ].join("");
    },
  },
  {
    // Four champions charging in from the corners into a skill burst.
    scene: "ffa",
    color: "mode-ffa",
    compose: (c) => {
      // The screen sits high, so the floor below has room: the two who
      // charge stand under its corners, and the two who jump in from the
      // sides have open floor under them for their shadows.
      const w = c.ipad ? 0.42 : 0.44;
      const x = (1 - w) / 2;
      const y = c.ipad ? 0.27 : 0.26;
      // The device frame's measured centre and size (screen(): the
      // capture's aspect inside a 1.5u bezel): the ring is centred on it.
      const bezel = 1.5 * c.u;
      const frameW = w * c.width;
      const frameH = ((frameW - 2 * bezel) * c.height) / c.width + 2 * bezel;
      const frameCy = (y * c.height + frameH / 2) / c.height;
      // Sized and placed between the ring's triangles (props, keepClear).
      const below = c.ipad ? 18 : 28;
      return [
        // The owner's pick (8 Dec): B, the closing ring round the frame.
        ffaBackdrop(c, process.env.FFA_FX ?? "B", frameCy, frameW, frameH),
        screen(c, { x, y, w, tilt: 1.5 }),
        // Jumped up off the floor at the sides, their shadows down on it.
        // (On the iPad its ground is further back, by the horizon: nearer,
        // its shadow lay under the seam's medallion.)
        actor(c, "coilemur", {
          x: c.ipad ? 0.1 : 0.14,
          y: c.ipad ? 0.73 : 0.93,
          h: c.ipad ? 18 : 24,
          mood: "focus",
          pose: ACTS.leap,
          rot: 18,
          air: c.ipad ? 14 : 28,
        }),
        actor(c, "sunbara", {
          x: c.ipad ? 0.91 : 0.87,
          y: 0.93,
          h: c.ipad ? 20 : 28,
          flip: true,
          mood: "happy",
          pose: ACTS.tuck,
          rot: -18,
          // Within MAX_JUMP of its height over its shadow.
          air: c.ipad ? 22 : 30,
        }),
        // Charging along the floor under the screen's corners.
        speedLines(c, {
          x: c.ipad ? 0.23 : 0.255,
          y: 0.9,
          angle: -12,
          len: c.ipad ? 8 : 10,
          n: 3,
        }),
        actor(c, "pyranda", {
          x: c.ipad ? 0.275 : 0.3,
          y: 0.985,
          h: below,
          mood: "normal",
          // Its chestnut is in its right paw: it reaches with the left.
          pose: mirrored(ACTS.charge),
          flip: true,
          rot: 14,
          air: 3,
        }),
        actor(c, "shadopus", {
          x: c.ipad ? 0.725 : 0.7,
          y: 0.985,
          h: below,
          mood: "hurt",
          pose: ACTS.scared,
          rot: -6,
        }),
        headline(c, {
          text: "Everyone vs. everyone",
          kicker: "Free-for-all · last one standing",
          x: 0.5,
          y: 0.035,
          align: "center",
          size: c.ipad ? 7.5 : 9.5,
        }),
        sticker(c, "4 players", { x: 0.5, y: 0.93, rot: -4 }),
      ].join("");
    },
  },
  {
    // A tower in perspective, floors 1 to 70, a champion climbing it and
    // the Ascendant waiting at the top; the real Spire fight beside it.
    scene: "spire",
    color: "mode-spire",
    compose: (c) => {
      const tx = c.ipad ? 0.17 : 0.16;
      const bottomW = (c.ipad ? 0.28 : 0.22) * c.width;
      const topW = bottomW * 0.42;
      // On the iPad the tower starts lower, so its medal clears the
      // medallion on the seam at the shot's top-left corner.
      const tTop = (c.ipad ? 0.42 : 0.26) * c.height;
      const tH = c.height - tTop;
      // Floor 1, then every tenth up to the top floor.
      const floors = [
        1,
        ...Array.from(
          { length: Math.floor(SPIRE_TOP / 10) },
          (_, k) => (k + 1) * 10,
        ),
      ];
      const band = (i: number) => {
        // Floors bunch up toward the top (perspective).
        const f = (k: number) => 1 - Math.pow(1 - k / floors.length, 1.35);
        const y0 = c.height - f(i) * tH;
        const y1 = c.height - f(i + 1) * tH;
        const wAt = (y: number) => topW + ((y - tTop) / tH) * (bottomW - topW);
        const cx = tx * c.width;
        return `<polygon points="${cx - wAt(y0) / 2},${y0} ${cx + wAt(y0) / 2},${y0} ${cx + wAt(y1) / 2},${y1} ${cx - wAt(y1) / 2},${y1}" fill="${i % 2 ? token("mode-spire") : token("mode-spire-deep")}" stroke="${INK}" stroke-width="${0.5 * c.u}"/><text x="${cx}" y="${(y0 + y1) / 2 + (y0 - y1) * 0.22}" text-anchor="middle" font-family="Anton" font-size="${Math.max(2.6 * c.u, (y0 - y1) * 0.62)}" fill="${PAPER}" stroke="${INK}" stroke-width="${0.35 * c.u}" paint-order="stroke">${floors[i]}</text>`;
      };
      const w = c.ipad ? 0.55 : 0.55;
      const sx = 1 - w - 0.055;
      const sy = c.ipad ? 0.34 : 0.3;
      return [
        `<svg width="${c.width}" height="${c.height}" style="position:absolute;inset:0;z-index:2">${floors.map((_, i) => band(i)).join("")}</svg>`,
        // The top floor: a gold medal with 70 on it.
        burst(c, {
          x: tx,
          y: tTop / c.height - 0.12,
          r: c.ipad ? 10 : 11,
          fill: GOLD,
          points: 12,
          z: 4,
        }),
        `<div style="position:absolute;left:${px(tx * c.width)};top:${px(tTop - 0.12 * c.height)};transform:translate(-50%,-52%);font:400 ${px((c.ipad ? 7 : 7.5) * c.u)}/1 Anton, sans-serif;color:${INK};z-index:5">${SPIRE_TOP}</div>`,
        // Astrabun bounds up the tower, paws up; Mossloth, at its foot,
        // points out how far there is to go.
        actor(c, "astrabun", {
          // Beside the tower, clear of its floor numbers, jumping up off the
          // floor (its shadow down on it).
          x: c.ipad ? 0.33 : 0.29,
          y: c.ipad ? 0.86 : 0.88,
          h: c.ipad ? 17 : 26,
          mood: "happy",
          // A hop up the tower, one paw holding on to its mallet.
          pose: ACTS.hop,
          rot: -14,
          air: c.ipad ? 20 : 28,
          z: 6,
        }),
        actor(c, "mossloth", {
          x: c.ipad ? 0.36 : 0.33,
          y: 0.985,
          h: c.ipad ? 20 : 27,
          flip: true,
          mood: "dizzy",
          pose: ACTS.point,
          rot: -8,
          z: 6,
        }),
        screen(c, { x: sx, y: sy, w, tilt: 2 }),
        // The boss, big: the real Prismell from the fight, popped out.
        headline(c, {
          text: `Climb ${SPIRE_TOP} floors`,
          kicker: "The Spire · up to 4 players",
          x: c.ipad ? 0.62 : 0.64,
          y: 0.04,
          align: "center",
          size: c.ipad ? 8 : 10,
          rot: 2,
        }),
      ].join("");
    },
  },
  {
    // The Plaza with chat, emotes and hearts flying out: edge to edge on
    // the iPhone; on the iPad a screen of its own, so no fade washes over
    // the game's HUD down its sides.
    scene: "plaza",
    color: "el-nature",
    compose: (c) => (c.ipad ? plazaIpad(c) : plazaIphone(c)),
  },
  {
    // One champion in four skins, a line-up on spotlights.
    scene: "shop",
    color: "el-fire",
    compose: (c) => {
      // Each skin strikes its own pose on its spotlight; the Legendary
      // one jumps for it.
      const skins: {
        skin: string;
        label: string;
        rarity: string;
        act: Pick<Actor, "mood" | "pose" | "rot" | "air" | "flip">;
      }[] = [
        {
          skin: "pyranda-chestnut-grove",
          label: "Rare",
          rarity: "r-rare",
          act: { mood: "happy", pose: ACTS.hips, rot: -5 },
        },
        {
          skin: "pyranda-afterburner",
          label: "Epic",
          rarity: "r-epic",
          act: {
            mood: "focus",
            pose: mirrored(ACTS.salute),
            flip: true,
            rot: 4,
          },
        },
        {
          skin: "pyranda-nova-vanguard",
          label: "Legendary",
          rarity: "r-legendary",
          act: {
            mood: "normal",
            pose: mirrored(ACTS.leap),
            flip: true,
            rot: -8,
            air: 4,
          },
        },
        {
          skin: "pyranda-harvest-moon",
          label: "Mythical",
          rarity: "r-mythic",
          act: { mood: "happy", pose: mirrored(ACTS.dance), rot: 5 },
        },
      ];
      // Where each stands: a wider gap before the Legendary one, so Cinder
      // Medic's drone (floating at its shoulder) has air before the Epic
      // one's ear.
      const w = c.ipad ? 0.43 : 0.36;
      const spots = c.ipad
        ? [0.075, 0.22, 0.405, 0.555]
        : [0.085, 0.225, 0.395, 0.545];
      return [
        screen(c, { x: 1 - w - 0.035, y: c.ipad ? 0.12 : 0.1, w, tilt: 3 }),
        ...skins.map(({ skin, label, rarity, act }, i) => {
          const x = spots[i];
          const col = token(rarity);
          return (
            spotlight(c, x, col) +
            actor(c, "pyranda", {
              ...act,
              x,
              y: 0.89,
              h: c.ipad ? 28 : 40,
              look: { skin, stage: 3 },
              // The spotlight is right overhead: a short shadow straight back.
              casts: [SPOTLIT],
              z: 5,
            }) +
            `<div style="position:absolute;left:${px(x * c.width)};top:${px(0.93 * c.height)};transform:translateX(-50%);font:400 ${px(3.4 * c.u)}/1 Anton, sans-serif;text-transform:uppercase;letter-spacing:.05em;color:${INK};background:${col};padding:${px(0.5 * c.u)} ${px(1 * c.u)} ${px(0.35 * c.u)};border:${px(0.4 * c.u)} solid ${INK};z-index:6">${label}</div>`
          );
        }),
        headline(c, {
          text: "Fits for days",
          kicker: "Hundreds of skins",
          x: 0.04,
          y: 0.05,
          size: c.ipad ? 8.5 : 10.5,
          rot: -2,
        }),
        sticker(c, "Try on free", {
          x: c.ipad ? 0.38 : 0.47,
          y: c.ipad ? 0.33 : 0.32,
          rot: 8,
        }),
      ].join("");
    },
  },
  {
    // Pets peeking in round the screen's edges and sitting on the headline.
    scene: "pets",
    color: "el-aura",
    compose: (c) => {
      // The screen ends above the floor, so every pet stands (or flies)
      // on the floor below it, nothing hanging off the frame (owner, 16 Dec).
      const w = 0.5;
      const x = (1 - w) / 2;
      const y = c.ipad ? 0.25 : 0.26;
      return [
        screen(c, { x, y, w, tilt: -1 }),
        // A Quillpup and a Shellkin on the floor, a Sproutling (it flies)
        // up to the left, its shadow on the floor below it.
        petActor(c, "pet-quillpup-cometking", {
          x: c.ipad ? 0.62 : 0.46,
          y: 0.975,
          h: c.ipad ? 16 : 20,
          flip: true,
        }),
        petActor(c, "pet-shellkin-captain", {
          x: c.ipad ? 0.71 : 0.56,
          y: 0.98,
          h: c.ipad ? 14 : 18,
        }),
        petActor(c, "pet-sproutling-grove", {
          // Up in the clear air left of the screen (on the iPad over the
          // back of the floor, its shadow clear of the seam's medallion).
          x: 0.12,
          // (On the iPhone it flies above the floor's horizon, too high
          // over the floor for a shadow on it to read as its own.)
          y: c.ipad ? 0.72 : 0.57,
          h: c.ipad ? 12 : 15,
          rot: 8,
          air: c.ipad ? 11 : 0,
        }),
        // On the floor: Tidefin strolls in with its Shellkin trotting
        // after it (neither flies), and a Sproutling, which does, bobbing
        // overhead.
        actor(c, "tidefin", {
          x: c.ipad ? 0.88 : 0.87,
          y: 0.975,
          h: c.ipad ? 24 : 34,
          dir: "left",
          mood: "happy",
          pose: ACTS.walk,
          rot: -4,
          z: 6,
        }),
        petActor(c, "pet-shellkin-classic", {
          x: c.ipad ? 0.945 : 0.94,
          y: 0.985,
          h: c.ipad ? 14 : 18,
          z: 6,
        }),
        petActor(c, "pet-sproutling-classic", {
          x: c.ipad ? 0.8 : 0.805,
          y: c.ipad ? 0.65 : 0.61,
          h: c.ipad ? 11 : 14,
          rot: -8,
          // A Sproutling flies (PETS.sproutling.flies): high up, above the
          // floor's horizon, so no shadow.
          air: 0,
          z: 7,
        }),
        headline(c, {
          text: "Pets that tag along",
          kicker: PET_SPECIES_IDS.map((id) => PETS[id].name).join(" · "),
          x: 0.5,
          y: c.ipad ? 0.09 : 0.06,
          align: "center",
          size: c.ipad ? 8 : 10,
        }),
        // Clear of the seam's medallion at the bottom-left.
        sticker(c, "Follows you everywhere", {
          x: c.ipad ? 0.335 : 0.24,
          y: c.ipad ? 0.93 : 0.9,
          rot: -6,
          size: c.ipad ? 3.4 : 4.4,
        }),
      ].join("");
    },
  },
  {
    // Roulette (NEW): nobody picks, everyone gets a random fighter each
    // round. The real PLAY screen with its Roulette card; a big "?" spins
    // champions out like a slot reel, and one has landed, dizzy.
    scene: "roulette",
    color: "mode-roulette",
    compose: (c) => {
      // On the iPad a narrower screen leaves the spin room beside it.
      const w = c.ipad ? 0.5 : 0.5;
      const qx = c.ipad ? 0.78 : 0.79;
      const qy = c.ipad ? 0.5 : 0.5;
      const qr = c.ipad ? 7 : 9;
      return [
        screen(c, { x: 0.045, y: c.ipad ? 0.3 : 0.27, w, tilt: -2 }),
        // The Roulette card's own dice (themes/poster/play-modes.css
        // .pm-dice): an ink tile tipped back, the mode's yellow "?", a cream
        // edge; round and soft behind it, a glow (owner, 16 Dec: no spikes).
        `<div style="position:absolute;left:${px(qx * c.width - qr * 2.2 * c.u)};top:${px(qy * c.height - qr * 2.2 * c.u)};width:${px(qr * 4.4 * c.u)};height:${px(qr * 4.4 * c.u)};border-radius:50%;background:radial-gradient(circle, ${PAPER}e6 0, ${PAPER}80 34%, ${PAPER}00 70%);z-index:3"></div>`,
        `<div style="position:absolute;left:${px(qx * c.width - qr * c.u)};top:${px(qy * c.height - qr * c.u)};width:${px(2 * qr * c.u)};height:${px(2 * qr * c.u)};transform:rotate(-8deg);background:${INK};border:${px(0.55 * c.u)} solid ${PAPER};border-radius:${px(0.6 * c.u)};box-shadow:${px(0.8 * c.u)} ${px(0.8 * c.u)} 0 ${INK}99;display:grid;place-items:center;font:400 ${px(qr * 1.45 * c.u)}/1 Anton, sans-serif;color:${token("mode-roulette")};z-index:4">?</div>`,
        // Nobody touches the dice: it would look held up by an ear.
        (keepClear(c, "dice", {
          x0: qx * c.width - qr * 1.25 * c.u,
          x1: qx * c.width + qr * 1.25 * c.u,
          y0: qy * c.height - qr * 1.25 * c.u,
          y1: qy * c.height + qr * 1.25 * c.u,
        }),
        ""),
        ...ROULETTE_SPIN.map(({ id, ipad, ...o }) =>
          actor(c, id, {
            ...o,
            ...(c.ipad ? ipad : {}),
            x: qx + o.x,
            h: c.ipad ? o.h * 0.7 : o.h,
          }),
        ),
        headline(c, {
          text: "Random fighter.\nEvery round.",
          kicker: "Roulette · no picking",
          x: 0.96,
          y: c.ipad ? 0.06 : 0.05,
          align: "right",
          size: c.ipad ? 8 : 9.5,
          rot: 2,
        }),
        sticker(c, "New", {
          x: c.ipad ? 0.13 : 0.09,
          y: c.ipad ? 0.26 : 0.25,
          rot: -10,
          kind: "new",
        }),
      ].join("");
    },
  },
];

/**
 * Who the Roulette "?" spins out (shot 10): x is from the "?" (a share of
 * the canvas), the rest as figures.ts takes it, on the iPhone.
 */
const ROULETTE_SPIN: (Pick<
  Actor,
  "x" | "y" | "h" | "mood" | "pose" | "rot" | "air" | "flip"
> & {
  id: CharacterId;
  /** Its spot on the floor and its height over it on the iPad, where the
   * figures are smaller (h × 0.7) and the floor starts higher. */
  ipad?: Pick<Actor, "y" | "air">;
})[] = [
  // The two flung out of the dice stay within MAX_JUMP of their height
  // over their shadows: each one's spot on the floor is just under it.
  {
    id: "auralynx",
    x: -0.14,
    y: 0.87,
    h: 22,
    mood: "normal",
    pose: ACTS.tuck,
    rot: -28,
    air: 25,
    ipad: { y: 0.78, air: 16 },
  },
  {
    id: "terradon",
    x: 0.14,
    y: 0.85,
    h: 22,
    mood: "hurt",
    pose: ACTS.leap,
    rot: 30,
    air: 26,
    flip: true,
    ipad: { y: 0.725, air: 18 },
  },
  {
    id: "duskveil",
    x: 0.13,
    y: 0.9,
    h: 17,
    mood: "normal",
    pose: ACTS.cheer,
    rot: 8,
    air: 12,
    // Nearer on the iPad, clear of Terradon's shadow behind it.
    ipad: { y: 0.97, air: 12 },
  },
  {
    id: "coilemur",
    x: -0.02,
    y: 0.985,
    h: 28,
    mood: "dizzy",
    pose: ACTS.sit,
    rot: -6,
  },
];

/** One upload: the panorama slice, then the shot's own composition. */
export function page(c: Ctx) {
  startShot(c);
  const colors = SHOTS.map((s) => s.color);
  const shot = SHOTS[c.index].compose(c);
  finishShot(c);
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Anton; src: url(data:font/woff2;base64,${ANTON}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
    @font-face { font-family: Anton; src: url(data:font/woff2;base64,${ANTON_VI}) format("woff2"); unicode-range: ${VI_RANGE}; }
    @font-face { font-family: Archivo; font-weight: 100 900; src: url(data:font/woff2;base64,${ARCHIVO}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
    @font-face { font-family: Archivo; font-weight: 100 900; src: url(data:font/woff2;base64,${ARCHIVO_VI}) format("woff2"); unicode-range: ${VI_RANGE}; }
    @font-face { font-family: Barlow; font-weight: 800; src: url(data:font/woff2;base64,${BARLOW}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
    @font-face { font-family: Barlow; font-weight: 800; src: url(data:font/woff2;base64,${BARLOW_VI}) format("woff2"); unicode-range: ${VI_RANGE}; }
    html, body { margin: 0; width: ${c.width}px; height: ${c.height}px; overflow: hidden; background: ${INK}; }
    body { position: relative; }
    img { display: block; }
  </style>${panorama(c, colors)}${shot}${seamMedallions(c)}`;
}
