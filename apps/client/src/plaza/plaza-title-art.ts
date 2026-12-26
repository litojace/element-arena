/*
 * The Plaza: a player's title, over their name (owner, 27 Nov 2026: "show
 * the title in the Plaza too; the higher its rank, the more special its
 * effect"). The tier comes from the title's name (title-tier.ts).
 *
 * No plate or frame behind any of them (owner, 28 Nov: frames would make a
 * full town look busy): the tier shows in the lettering alone.
 *
 * The paint is every title's (title-tag.ts, themes/poster/plaza.css: the
 * same font, case, colours and steps; owner, 5 Dec: "they should match
 * 100%"); on the open square it adds the outline a name has, which a
 * fighter's nameplate in battle has too (the title tag's `scene`):
 *
 *   Common     the title in its own colour, outlined like the name
 *   Rare       the lettering shaded, light at the top
 *   Epic       a second outline in the title's colour, and a slow glint
 *              across the letters
 *   Legendary  gold-lit letters, a gold outline, a star at each end, the
 *              glint, small sparks
 *   Mythical   letters whose colours drift, a pale outline, stars, sparks
 *
 * A town full of players pays for this on a phone, so:
 *  - the lettering is painted once per title, colour and sharpness and then
 *    stamped (no text is rasterised per frame);
 *  - what moves (the glint, the sparks, the colours' drift) is a few stamps
 *    of slices of that painting and a few flat stars, drawn only for you
 *    and the nearest few (`animate`), and never on Low graphics or with
 *    Reduce motion: everyone else's holds still;
 *  - nothing glows: no shadowBlur, no filter, no blend mode, no clip.
 */
import {
  TIER_COLORS,
  tierRank,
} from "../../../../packages/shared/src/cosmetic-tier";
import {
  TITLE_LOOK_COLORS,
  titleLook,
  titleTier,
  type TitleLook,
  type TitleTier,
} from "../../../../packages/shared/src/title-tier";
import { titleName } from "../cosmetic-names";

const INK = "rgba(11,16,32,.85)";
/** The title tag's type: Poster's body font at 800, in this language's
 *  stack (themes/poster/fonts.css), read once. */
let stack: string | null = null;
function font() {
  stack ??=
    (typeof getComputedStyle === "function" &&
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-body")
        .trim()) ||
    "Archivo, system-ui, sans-serif";
  return `800 11px ${stack}`;
}
/** The line's height in world px, and the room it takes over a name. */
const H = 13;
export const PLAZA_TITLE_LIFT = 14;
const TRACK = 0.5;
/** Room round the lettering for its outlines. */
const M = 4;
/** Room above and below: Vietnamese marks stand over the capitals (Ề, Ỗ)
 *  and their outlines with them, past what `M` leaves. Even above and
 *  below, so the line's middle stays where it was. */
const MY = M + 4;
/** Room at each end for a star (Legendary and Mythical). */
const STAR = 14;

export interface PlazaTitleArt {
  tier: TitleTier;
  /** A look on top of the tier (a supporter's title: title-tier.ts). */
  look: TitleLook | undefined;
  /** The whole title as it stands still. */
  still: HTMLCanvasElement;
  /** The letters alone in light (the glint) or in their other colours
   *  (Mythical's drift): stamped over `still` in slices. */
  over: HTMLCanvasElement | null;
  /** Size in world px (the canvases are `res` times that). */
  w: number;
  h: number;
  /** The lettering's width, stars included. */
  pw: number;
  res: number;
  /** Where its sparks sit, from its own name: the same every frame. */
  sparks: [number, number, number][];
}

const cache = new Map<string, PlazaTitleArt>();

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** A colour mixed toward white (t from 0 to 1). */
function lighten(hex: string, t: number) {
  const [r, g, b] = rgb(hex).map((v) => Math.round(v + (255 - v) * t));
  return `rgb(${r},${g},${b})`;
}

function star(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  g.moveTo(x, y - r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.quadraticCurveTo(x, y, x, y + r);
  g.quadraticCurveTo(x, y, x - r, y);
  g.quadraticCurveTo(x, y, x, y - r);
  g.closePath();
}

/**
 * A star's outline: each of its four edges stroked on its own, with round
 * ends, so every point gets the same round cap. Stroked as one path, its
 * points are where the line turns right back on itself, and how a browser
 * joins a line there is its own: the first point (an open path's two square
 * ends) came out flat even in Chrome, and the owner's iPhone showed both
 * stars cut at their corners (8 Dec).
 */
function starEdge(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  g.beginPath();
  const tips: [number, number][] = [
    [x, y - r],
    [x + r, y],
    [x, y + r],
    [x - r, y],
  ];
  tips.forEach(([ax, ay], i) => {
    const [bx, by] = tips[(i + 1) % 4];
    g.moveTo(ax, ay);
    g.quadraticCurveTo(x, y, bx, by);
  });
  g.lineCap = "round";
  g.stroke();
  g.lineCap = "butt";
}

/** A heart's path, point down, centred on (x, y), `r` its half width. */
function heart(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  g.moveTo(x, y + r * 0.9);
  g.bezierCurveTo(
    x - r * 1.5,
    y - r * 0.1,
    x - r * 0.9,
    y - r * 1.2,
    x,
    y - r * 0.45,
  );
  g.bezierCurveTo(
    x + r * 0.9,
    y - r * 1.2,
    x + r * 1.5,
    y - r * 0.1,
    x,
    y + r * 0.9,
  );
  g.closePath();
}

function paint(
  title: string,
  color: string,
  tier: TitleTier,
  res: number,
): PlazaTitleArt {
  // A supporter's title: its own colour where the tier paints gold, and a
  // heart at each end for the stars (the tag's, title-supporter.css).
  const look = titleLook(title);
  // In the player's language (the tier and the cache key stay the English name).
  const text = titleName(title).toUpperCase();
  const FONT = font();
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = FONT;
  /** Where each letter goes from the line's start, tracked out a little
   *  (letter by letter: canvas letterSpacing is not on every phone's
   *  browser). The line is as wide as these letters, not as the words
   *  measured whole: kerning makes those narrower, and the last letters ran
   *  out past the room kept for them. */
  const steps: [string, number][] = [];
  let run = 0;
  for (const ch of text) {
    steps.push([ch, run]);
    run += probe.measureText(ch).width + TRACK;
  }
  const tw = Math.ceil(Math.max(0, run - TRACK));
  const rank = tierRank(tier);
  const ends = rank >= 3 ? STAR : 0;
  const pw = tw + 2 * ends,
    w = pw + 2 * M,
    h = H + 2 * MY;
  const make = () => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * res);
    c.height = Math.ceil(h * res);
    const g = c.getContext("2d")!;
    g.scale(res, res);
    g.font = FONT;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    g.lineJoin = "round";
    g.miterLimit = 2;
    return [c, g] as const;
  };
  const y = MY + H - 3.2,
    x0 = M + ends;
  const at = steps.map(([ch, dx]): [string, number] => [ch, x0 + dx]);
  const stroke = (g: CanvasRenderingContext2D, style: string, lw: number) => {
    g.lineWidth = lw;
    g.strokeStyle = style;
    for (const [ch, cx] of at) g.strokeText(ch, cx, y);
  };
  const fill = (
    g: CanvasRenderingContext2D,
    style: string | CanvasGradient,
  ) => {
    g.fillStyle = style;
    for (const [ch, cx] of at) g.fillText(ch, cx, y);
  };
  /** Light at the top of the letters, the title's colour from 60% down
   *  (the tag's Rare and Epic). */
  const shaded = (g: CanvasRenderingContext2D) => {
    const gr = g.createLinearGradient(0, MY + 1, 0, MY + H - 2);
    gr.addColorStop(0, lighten(color, 0.6));
    gr.addColorStop(0.6, color);
    gr.addColorStop(1, color);
    return gr;
  };
  /** Legendary's gold-lit letters: a pale light at the top, the tier's gold,
   *  the title's colour at the foot (the tag's Legendary). */
  const golden = (g: CanvasRenderingContext2D) => {
    const gr = g.createLinearGradient(0, MY + 1, 0, MY + H - 2);
    gr.addColorStop(0, "#fff3c4");
    gr.addColorStop(0.45, TIER_COLORS.legendary);
    gr.addColorStop(1, color);
    return gr;
  };
  /** A supporter's letters: the title's colour, lit at the top and foot. */
  const supporter = (g: CanvasRenderingContext2D) => {
    const gr = g.createLinearGradient(0, MY + 1, 0, MY + H - 2);
    gr.addColorStop(0, lighten(color, 0.7));
    gr.addColorStop(0.55, color);
    gr.addColorStop(1, lighten(color, 0.2));
    return gr;
  };
  /** Mythical's colours along the line, as the tag shows them at rest: the
   *  title's own, the tier's pink, a pale light; `shift` is the next stretch
   *  of the same band (light, pink, the title's), for the other painting. */
  const drift = (g: CanvasRenderingContext2D, shift: boolean) => {
    const gr = g.createLinearGradient(x0, 0, x0 + tw, 0);
    const stops = shift
      ? ["#fff3c4", TIER_COLORS.mythic, color]
      : [color, TIER_COLORS.mythic, "#fff3c4"];
    stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
    return gr;
  };
  const [still, g] = make();
  let over: HTMLCanvasElement | null = null;
  // The outlines, widest first: the tier's own, then the dark one every
  // name has.
  if (rank === 2) stroke(g, lighten(color, 0.15), 4.2);
  if (rank === 3)
    stroke(g, look ? lighten(color, 0.15) : TIER_COLORS.legendary, 4.2);
  if (rank === 4) stroke(g, "#fff6fb", 4.4);
  stroke(g, INK, rank >= 2 ? 2.8 : 2.4);
  fill(
    g,
    rank === 0
      ? color
      : rank === 4
        ? drift(g, false)
        : look
          ? supporter(g)
          : rank === 3
            ? golden(g)
            : shaded(g),
  );
  if (rank >= 3) {
    // A star at each end, outlined as the letters are.
    const sy = MY + H / 2 + 0.5;
    // Its inner point about 2 px clear of the letters' outline (closer,
    // the two outlines met and the point looked cut; owner, 5 Dec).
    for (const sx of [M + 4.5, M + pw - 4.5]) {
      g.lineWidth = 2;
      g.strokeStyle = INK;
      if (look) {
        heart(g, sx, sy - 0.6, 4.2);
        g.stroke();
        g.fillStyle = color;
      } else {
        starEdge(g, sx, sy, 4.4);
        star(g, sx, sy, 4.4);
        g.fillStyle = rank >= 4 ? "#fff3c4" : "#ffe08a";
      }
      g.fill();
    }
  }
  if (rank >= 2) {
    const [c, og] = make();
    over = c;
    fill(og, rank === 4 ? drift(og, true) : "#ffffff");
  }
  const seed = hash(title);
  const sparks: [number, number, number][] = [];
  const n = rank >= 4 ? 4 : 3;
  for (let i = 0; i < n; i++) {
    const a = ((seed >>> (i * 5)) & 31) / 31,
      b = ((seed >>> (i * 5 + 3)) & 7) / 7;
    sparks.push([
      (-0.5 + (i + 0.2 + a * 0.6) / n) * (pw + 6),
      i % 2 ? H / 2 + b * 1.5 : -H / 2 - b * 1.5,
      a * Math.PI * 2,
    ]);
  }
  return { tier, look, still, over, w, h, pw, res, sparks };
}

/**
 * A title's art, painted once. `scale` is how many screen pixels a world
 * pixel takes (the zoom times the canvas's density), so the lettering is as
 * sharp as the name beside it.
 */
export function plazaTitleArt(
  title: string,
  color: string | null | undefined,
  scale: number,
): PlazaTitleArt {
  const res = Math.max(1, Math.min(4, Math.ceil(scale * 2) / 2));
  // A webfont that arrives later repaints (its key changes once it's there).
  const loaded = document.fonts?.check?.(font()) ? 1 : 0;
  const look = titleLook(title);
  const c =
    color && /^#[0-9a-fA-F]{6}$/.test(color)
      ? color
      : look
        ? TITLE_LOOK_COLORS[look]
        : "#ffd65b";
  // Its tier is part of the key: an administrator's tier for a title they
  // made can arrive, or change, after the title was first painted.
  const tier = titleTier(title);
  const key = `${title}|${c}|${res}|${loaded}|${tier}`;
  let art = cache.get(key);
  if (!art) {
    // A zoom or a resize leaves old sizes behind: start over now and then.
    if (cache.size > 240) cache.clear();
    art = paint(title, c, tier, res);
    cache.set(key, art);
  }
  return art;
}

/** A slice of `over` (world px from the painting's left), stamped in place. */
function slice(
  g: CanvasRenderingContext2D,
  art: PlazaTitleArt,
  left: number,
  top: number,
  sx: number,
  sw: number,
) {
  const a = Math.max(0, sx),
    b = Math.min(art.w, sx + sw);
  if (b <= a || !art.over) return;
  g.drawImage(
    art.over,
    a * art.res,
    0,
    (b - a) * art.res,
    art.over.height,
    left + a,
    top,
    b - a,
    art.h,
  );
}

/**
 * Draw a title centred on (x, cy). `animate` is for you and the few nearest
 * (never on Low graphics or with Reduce motion): the rest hold still.
 */
export function drawPlazaTitle(
  g: CanvasRenderingContext2D,
  art: PlazaTitleArt,
  x: number,
  cy: number,
  time: number,
  animate: boolean,
) {
  const rank = tierRank(art.tier),
    left = x - art.w / 2,
    top = cy - art.h / 2;
  g.drawImage(art.still, left, top, art.w, art.h);
  if (!animate || rank < 2) return;
  const phase = art.sparks[0]?.[2] ?? 0;
  if (rank >= 4) {
    // The letters' other colours come and go along the line, as a slow
    // wave: the colours seem to drift through the lettering.
    const N = 8,
      sw = art.w / N;
    for (let i = 0; i < N; i++) {
      const a =
        0.5 + 0.5 * Math.sin(time * 1.1 + phase - (i / N) * Math.PI * 2);
      if (a < 0.04) continue;
      g.globalAlpha = a;
      slice(g, art, left, top, i * sw, sw);
    }
    g.globalAlpha = 1;
  } else {
    // The glint: a band of light crosses the letters now and then (most of
    // its cycle it is away). Three stamps, the middle one brightest.
    const cycle = rank >= 3 ? 4 : 5.5,
      ph = ((time + phase) % cycle) / cycle,
      span = 0.28;
    if (ph < span) {
      const k = ph / span,
        bw = 5,
        gx = -3 * bw + k * (art.w + 3 * bw),
        peak = Math.sin(k * Math.PI);
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = peak * (i === 1 ? 0.95 : 0.45);
        slice(g, art, left, top, gx + i * bw, bw);
      }
      g.globalAlpha = 1;
    }
  }
  if (rank >= 3) {
    // A supporter's sparks are platinum, never the tier's gold.
    g.fillStyle = rank >= 4 ? "#ffffff" : art.look ? "#eef2fb" : "#ffe9a8";
    for (const [sx, sy, sp] of art.sparks) {
      const a = Math.sin(time * 2.1 + sp);
      if (a <= 0.15) continue;
      // Each spark grows out of nothing rather than appearing at 0.15.
      g.globalAlpha = (a - 0.15) / 0.85;
      star(g, x + sx, cy + sy, 1.2 + 2 * a);
      g.fill();
    }
    g.globalAlpha = 1;
  }
}
