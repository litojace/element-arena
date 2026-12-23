/**
 * Trinket's costumes, behind its window (chapter 5, the page plan's
 * `a-show`; promenade-doorstep.ts): a rail of them under a shelf of hats, in
 * a room lit by a string of little bulbs.
 */
import {
  bloom,
  castShade,
  css,
  fbm,
  grain,
  hash01,
  hex,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { brassRail } from "./brass";
import { PROM } from "./promenade-palette";
import { TAU, glint } from "./promenade-props";
import { inkAt } from "./promenade-view";
import { rod } from "./gardens-build";

export interface RackBox {
  x: number;
  y: number;
  w: number;
  h: number;
  /** The middles of its window's panes: nothing hangs behind a bar. */
  panes: readonly number[];
}

const ROOM: RGB = hex("#6d4568");
/** Where things hang and stand, down from the box's top. */
const DOWN = { bulbs: 14, shelf: 104, rail: 128, shoulder: 152 } as const;

type Motif = "stars" | "stripes" | "dots" | "diamonds" | "plain";
interface Costume {
  col: RGB;
  trim: RGB;
  motif: Motif;
  /** Half its hem, and how long it hangs. */
  hem: number;
  long: number;
  sleeves: "long" | "puffed" | "none";
}
const COSTUMES: readonly Costume[] = [
  {
    col: hex("#3f5da8"),
    trim: PROM.goldLit,
    motif: "stars",
    hem: 58,
    long: 214,
    sleeves: "long",
  },
  {
    col: hex("#d8566a"),
    trim: PROM.white,
    motif: "stripes",
    hem: 40,
    long: 150,
    sleeves: "long",
  },
  {
    col: hex("#f0b84a"),
    trim: hex("#c65b7c"),
    motif: "diamonds",
    hem: 46,
    long: 184,
    sleeves: "puffed",
  },
  {
    col: hex("#5aa888"),
    trim: PROM.goldLit,
    motif: "plain",
    hem: 62,
    long: 226,
    sleeves: "none",
  },
  {
    col: hex("#e79bb6"),
    trim: PROM.white,
    motif: "dots",
    hem: 66,
    long: 170,
    sleeves: "puffed",
  },
  {
    col: hex("#6a4fa0"),
    trim: PROM.gold,
    motif: "stripes",
    hem: 44,
    long: 206,
    sleeves: "long",
  },
  {
    col: hex("#efe6d2"),
    trim: hex("#4a7fb8"),
    motif: "dots",
    hem: 42,
    long: 156,
    sleeves: "long",
  },
  {
    col: hex("#b8453f"),
    trim: PROM.goldLit,
    motif: "stars",
    hem: 60,
    long: 220,
    sleeves: "none",
  },
];

export function costumeRack(c: Ctx, box: RackBox) {
  const { x, y, w, h } = box;
  room(c, box);
  bulbs(c, box);
  hatShelf(c, box);
  castShade(c, (g) => g.fillRect(x, y + DOWN.rail + 14, w, 10), 8);
  const at = hangers(box.panes);
  COSTUMES.forEach((costume, i) =>
    hung(c, at[i]!, y + DOWN.shoulder, costume, i),
  );
  brassRail(c, { x: x - 8, y: y + DOWN.rail - 6, w: w + 16, h: 12 }, 1.8);
  for (const hanger of at.slice(0, COSTUMES.length))
    hook(c, hanger, y + DOWN.rail);
  // The room's own shade, gathering toward the floor.
  const low = c.createLinearGradient(0, y + h * 0.6, 0, y + h);
  low.addColorStop(0, "rgba(50,24,44,0)");
  low.addColorStop(1, "rgba(50,24,44,0.5)");
  c.fillStyle = low;
  c.fillRect(x, y, w, h);
}

/** Two to a pane, one beside each curtain. */
const hangers = (panes: readonly number[]) =>
  panes.flatMap((x, i) => {
    if (i === 0) return [x + 42];
    if (i === panes.length - 1) return [x - 42];
    return [x - 47, x + 47];
  });

/** Papered walls, warm under the bulbs. */
function room(c: Ctx, { x, y, w, h }: RackBox) {
  c.beginPath();
  c.rect(x, y, w, h);
  grain(c, { x, y, w, h }, 1, (px, py) => {
    const paper = Math.sin((px - x) / 9) > 0.2 ? 0.07 : 0;
    const lit = 0.3 - ((py - y) / h) * 0.55;
    return tone(ROOM, lit + paper + (fbm(px / 40, py / 40, 7, 3) - 0.5) * 0.12);
  });
}

/** A string of bulbs along the ceiling, sagging between its nails. */
function bulbs(c: Ctx, { x, y, w }: RackBox) {
  const n = 18,
    sag = (i: number) => Math.sin(((i % 6) / 6) * Math.PI) * 13;
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const at = [x + (w * i) / n, y + DOWN.bulbs + sag(i)] as const;
    if (i === 0) c.moveTo(...at);
    else c.lineTo(...at);
  }
  inkAt(c, 1, 1.6);
  for (let i = 0; i < n; i++) {
    const bx = x + (w * (i + 0.5)) / n,
      by = y + DOWN.bulbs + (sag(i) + sag(i + 1)) / 2 + 8;
    bloom(c, bx, by, 34, 34, [255, 226, 160], 0.55);
    c.beginPath();
    c.ellipse(bx, by, 5.5, 7, 0, 0, TAU);
    c.fillStyle = "#fff6d8";
    c.fill();
    inkAt(c, 1, 1.3, 0.7);
  }
}

/** A band of cloth round a hat, between two heights of a trapezoid. */
function hat(
  c: Ctx,
  at: { x: number; y: number },
  look: { col: RGB; band: RGB; top: number; foot: number; tall: number },
) {
  const { x, y } = at,
    { col, band, top, foot, tall } = look;
  const lit = (body: RGB) => {
    const g = c.createLinearGradient(x - foot, 0, x + foot, 0);
    g.addColorStop(0, css(tone(body, 0.28)));
    g.addColorStop(0.45, css(body));
    g.addColorStop(1, css(tone(body, -0.4)));
    return g;
  };
  c.beginPath();
  c.ellipse(x, y - 3, foot + 19, 6.5, 0, 0, TAU);
  c.fillStyle = lit(tone(col, -0.12));
  c.fill();
  inkAt(c, 1, 1.8);
  const side = (t: number) => foot + (top - foot) * t;
  trace(c, [
    [x - side(0), y - 5],
    [x - side(1), y - tall],
    [x + side(1), y - tall],
    [x + side(0), y - 5],
  ]);
  c.fillStyle = lit(col);
  c.fill();
  inkAt(c, 1, 1.8);
  trace(c, [
    [x - side(0), y - 6],
    [x - side(0.26), y - 5 - tall * 0.26],
    [x + side(0.26), y - 5 - tall * 0.26],
    [x + side(0), y - 6],
  ]);
  c.fillStyle = lit(band);
  c.fill();
  inkAt(c, 1, 1.2);
}

/** Hats along the shelf over the rail, and a crown among them. */
function hatShelf(c: Ctx, { x, y, w, panes }: RackBox) {
  const top = y + DOWN.shelf;
  castShade(c, (g) => g.fillRect(x, top + 10, w, 12), 8);
  const place = (pane: number, off = 0) => ({ x: panes[pane]! + off, y: top });
  hat(c, place(0, 48), {
    col: hex("#3a3350"),
    band: PROM.gold,
    top: 24,
    foot: 21,
    tall: 50,
  });
  hat(c, place(1), {
    col: hex("#d9b77e"),
    band: hex("#c65b7c"),
    top: 17,
    foot: 25,
    tall: 30,
  });
  crown(c, place(2).x, top);
  hat(c, place(3), {
    col: hex("#6a4fa0"),
    band: PROM.goldLit,
    top: 2,
    foot: 22,
    tall: 58,
  });
  hat(c, place(4, -46), {
    col: hex("#b8453f"),
    band: PROM.white,
    top: 19,
    foot: 23,
    tall: 36,
  });
  brassRail(c, { x, y: top, w, h: 9 }, 1.6);
}

function crown(c: Ctx, x: number, y: number) {
  trace(c, [
    [x - 27, y - 2],
    [x - 32, y - 38],
    [x - 15, y - 21],
    [x, y - 44],
    [x + 15, y - 21],
    [x + 32, y - 38],
    [x + 27, y - 2],
  ]);
  const g = c.createLinearGradient(x - 30, y - 40, x + 30, y);
  g.addColorStop(0, css(PROM.goldLit));
  g.addColorStop(0.5, css(PROM.gold));
  g.addColorStop(1, css(PROM.goldShade));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 1.9);
  [-17, 0, 17].forEach((dx, i) => {
    c.beginPath();
    c.arc(x + dx, y - 11, 4.4, 0, TAU);
    c.fillStyle = css(PROM.prism[i * 2]!);
    c.fill();
    inkAt(c, 1, 1.2);
  });
  glint(c, x - 13, y - 33, 10);
}

/** A hanger's hook over the rail. */
function hook(c: Ctx, x: number, y: number) {
  c.beginPath();
  c.arc(x, y - 1, 8, Math.PI * 0.95, Math.PI * 2.25);
  c.lineTo(x, y + 22);
  inkAt(c, 1, 3);
}

/** A costume on its hanger, `(x, y)` the middle of its shoulders. */
function hung(c: Ctx, x: number, y: number, costume: Costume, seed: number) {
  const { col, trim, hem, long, sleeves } = costume;
  const wide = 33;
  castShade(
    c,
    (g) => {
      g.translate(9, 8);
      g.fillRect(x - hem * 0.8, y + 10, hem * 1.6, long - 14);
    },
    9,
  );
  if (sleeves !== "none")
    for (const k of [-1, 1] as const) sleeve(c, x + k * wide, y, k, costume);
  const body = () => {
    c.beginPath();
    c.moveTo(x - 11, y - 2);
    c.quadraticCurveTo(x, y + 14, x + 11, y - 2);
    c.lineTo(x + wide, y + 9);
    c.quadraticCurveTo(x + wide - 9, y + 60, x + 25, y + 74);
    c.quadraticCurveTo(x + hem * 0.86, y + long * 0.62, x + hem, y + long);
    // The hem falls in folds.
    const folds = 5;
    for (let i = 0; i < folds; i++) {
      const a = x + hem - ((i + 0.5) * hem * 2) / folds,
        b = x + hem - ((i + 1) * hem * 2) / folds;
      c.quadraticCurveTo(a, y + long + (i % 2 ? -5 : 11), b, y + long);
    }
    c.quadraticCurveTo(x - hem * 0.86, y + long * 0.62, x - 25, y + 74);
    c.quadraticCurveTo(x - wide + 9, y + 60, x - wide, y + 9);
    c.closePath();
  };
  body();
  const area = { x: x - 70, y: y - 6, w: 140, h: long + 22 };
  grain(c, area, 1, (px, py) => {
    const down = Math.max(0, (py - y) / long);
    const fold = Math.sin(((px - x) / (12 + down * 7)) * 2.1 + seed) * 0.17;
    const weave = (fbm(px / 4, py / 4, 50 + seed, 2) - 0.5) * 0.12;
    return tone(
      motifAt(costume, px - x, py - y),
      0.14 - down * 0.2 + fold * down + weave - (px - x) / 420,
    );
  });
  c.save();
  body();
  c.clip();
  if (costume.motif === "stars") stars(c, x, y, costume, seed);
  // A band along the hem, and a sash or a row of buttons.
  c.beginPath();
  c.moveTo(x - hem - 6, y + long - 9);
  c.quadraticCurveTo(x, y + long - 3, x + hem + 6, y + long - 9);
  rod(c, 9, css(trim, 0.92));
  if (seed % 2) {
    c.fillStyle = css(tone(trim, -0.1));
    c.fillRect(x - 40, y + 68, 80, 11);
  } else
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.arc(x, y + 26 + k * 17, 3.6, 0, TAU);
      c.fillStyle = css(trim);
      c.fill();
      inkAt(c, 1, 1);
    }
  c.restore();
  body();
  inkAt(c, 1, 2);
  // Its collar.
  trace(c, [
    [x - 15, y - 3],
    [x, y + 13],
    [x + 15, y - 3],
    [x + 9, y + 21],
    [x, y + 15],
    [x - 9, y + 21],
  ]);
  c.fillStyle = css(mix(trim, col, 0.1));
  c.fill();
  inkAt(c, 1, 1.4);
}

/** The cloth's own color at a point, from its middle and its shoulders. */
function motifAt({ col, trim, motif }: Costume, dx: number, dy: number): RGB {
  if (motif === "stripes")
    return Math.floor((dy + 400) / 17) % 2 ? col : mix(col, trim, 0.75);
  if (motif === "diamonds") {
    const u = Math.floor((dx + dy * 0.6 + 400) / 21),
      v = Math.floor((dx - dy * 0.6 + 400) / 21);
    return (u + v) % 2 ? col : trim;
  }
  if (motif === "dots") {
    const row = Math.floor((dy + 400) / 22),
      px = ((((dx + (row % 2) * 11) % 22) + 22) % 22) - 11,
      py = ((dy + 400) % 22) - 11;
    return px * px + py * py < 21 ? trim : col;
  }
  return col;
}

function stars(c: Ctx, x: number, y: number, look: Costume, seed: number) {
  for (let i = 0; i < 22; i++) {
    const sx = x + (hash01(i, seed) - 0.5) * look.hem * 2,
      sy = y + 34 + hash01(i, seed + 9) * (look.long - 50),
      r = 3.2 + hash01(i, seed + 4) * 3.4;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5,
        q = k % 2 ? r * 0.45 : r;
      c.lineTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q);
    }
    c.closePath();
    c.fillStyle = css(look.trim, 0.95);
    c.fill();
  }
}

/** A sleeve hanging straight down, or puffed at the shoulder. */
function sleeve(c: Ctx, x: number, y: number, k: -1 | 1, look: Costume) {
  c.beginPath();
  if (look.sleeves === "puffed")
    c.ellipse(x + k * 5, y + 24, 16, 20, k * -0.3, 0, TAU);
  else {
    c.moveTo(x - k * 7, y + 6);
    c.quadraticCurveTo(x + k * 13, y + 10, x + k * 13, y + 40);
    c.lineTo(x + k * 15, y + 118);
    c.lineTo(x - k * 5, y + 120);
    c.lineTo(x - k * 11, y + 44);
    c.closePath();
  }
  const g = c.createLinearGradient(x - 16, 0, x + 16, 0);
  g.addColorStop(0, css(tone(look.col, 0.18)));
  g.addColorStop(1, css(tone(look.col, -0.38)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 1.8);
}
