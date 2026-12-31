/**
 * The Nest (chapter 4, from panel 9 on): Snoozaku's Cloud Deck from the foot
 * of its stairs, as world-art/cloud-deck.ts paints it from above. A landing
 * of marble in front, a few steps, the deck with its medallion, and on it the
 * round cushion under the crescent, heaped with pillows. The gilded
 * balustrade runs round the back and the sides and ends at a lamp post each
 * side: the front is open, so whoever stands on the deck has nothing of it
 * drawn in front of them. Nobody is painted in it. One painter for the night, the dawn and
 * the evening after: the light is data.
 */
import { starPath, crescent } from "../../../../world-art/cloud-deck-parts";
import { FRAME } from "../vale-frame";
import { bloom, css, ink, mix, pen, rng, type Ctx } from "./brush";
import { crescentHeadboard, pillow } from "./heights-cushions";
import { duskShade, form, lampLight, nightfall, solid } from "./heights-form";
import { HEIGHTS, lit, type Cloth, type HeightsLight } from "./heights-light";
import { rockFace } from "./heights-rock";
import { cotton } from "./cloud-sea";

import { step } from "./heights-stones";

const { w: W, h: H } = FRAME;
const X = W / 2;

/** The deck's top, a flat round seen from a little over it. In front of the
 *  bed it leaves a clear strip of floor for a row to stand on
 *  (backdrops/dozy-heights-ground.ts, `nestDeck`). */
export const DECK = { y: 640, rx: 960, ry: 116, face: 58 } as const;
/** The stairs: half as wide at the deck and at the landing; its foot. */
const STAIRS = { top: 372, foot: 424, y: 822, steps: 4 } as const;
/** Where the party arrives. */
export const LANDING = { y: 846, rx: 760, ry: 54, face: 30 } as const;
/** The cushion Snoozaku lies on: its top, and how thick. */
export const BED = { y: 572, rx: 268, ry: 34, thick: 50 } as const;
/** The deck's medallion, in front of the bed (Astrabun's mortar stands on it). */
export const MEDALLION = { y: 702, rx: 214, ry: 26 } as const;
const RAIL_UP = 92;

/** A point of the deck's rim, `a` radians round from the right. */
const rim = (a: number, grow = 1): [number, number] => [
  X + Math.cos(a) * DECK.rx * grow,
  DECK.y + Math.sin(a) * DECK.ry * grow,
];

/** The balustrade: from one lamp post round the back to the other, radians
 *  round the rim, ending a little past where the floor turns toward us. */
const RAIL = { from: Math.PI * 0.95, to: Math.PI * 2.05 } as const;
/** How large what stands at `y` on the deck is: smaller at the back. */
const sizeAt = (y: number) =>
  0.84 + 0.16 * Math.min(1, (y - DECK.y + DECK.ry) / DECK.ry);

/** `dark`: how far night has taken its colours (what gives light keeps its own). */
export function nest(c: Ctx, light: HeightsLight, dark = 0) {
  // Where the way up from the bridge comes in.
  step(c, X - 1130, 800, 210, light);
  step(c, X - 1370, 880, 230, light);
  belly(c, light);
  bloom(c, X, 330, 420, 330, HEIGHTS.goldLit, 0.16 + 0.16 * light.lamps);
  deckTop(c, light);
  balustrade(c, light);
  crescentHeadboard(c, X, 322, 206, light);
  bed(c, light);
  face(c, light);
  landing(c, light);
  stairs(c, light);
  if (dark) nightfall(c, W, H, dark);
  lanterns(c, light);
  for (const [x, y, s] of [
    [X - 1000, 900, 96],
    [X - 820, 930, 80],
    [X + 850, 922, 92],
    [X + 1040, 890, 104],
    [X + 1290, 930, 88],
  ])
    cotton(c, x, y, s, x, light, 0.5);
}

/** The deck's stone underneath, out of sight behind the landing. */
function belly(c: Ctx, light: HeightsLight) {
  const y0 = DECK.y + DECK.face;
  c.save();
  c.beginPath();
  c.moveTo(X - DECK.rx * 0.97, y0);
  const teeth = 15,
    r = rng(907);
  for (let i = 0; i <= teeth; i++) {
    const t = i / teeth;
    const deep = Math.sin(Math.PI * (0.04 + t * 0.92)) ** 0.7;
    c.lineTo(
      X + (t - 0.5) * DECK.rx * 1.8,
      y0 + 50 + deep * (i % 2 ? 210 + r() * 60 : 120 + r() * 60),
    );
  }
  c.lineTo(X + DECK.rx * 0.97, y0);
  c.closePath();
  c.save();
  c.clip();
  rockFace(c, { x: X - DECK.rx, y: y0, w: DECK.rx * 2, h: 330 }, light, {
    seed: 73,
    k: 1.5,
    sink: { into: light.haze, from: 0.5, most: 0.5 },
  });
  c.restore();
  ink(c, 2.4, 0.6);
  c.restore();
}

/** Lavender marble in big slabs with gold seams, and the medallion. */
function deckTop(c: Ctx, light: HeightsLight) {
  const path = (p: Ctx) => {
    p.beginPath();
    p.ellipse(X, DECK.y, DECK.rx, DECK.ry, 0, 0, Math.PI * 2);
  };
  form(
    c,
    path,
    { x: X - DECK.rx, y: DECK.y - DECK.ry, w: DECK.rx * 2, h: DECK.ry * 2 },
    HEIGHTS.marble,
    light,
    { grain: 0.45, round: 0.55, seed: 21, line: 2.2 },
  );
  c.save();
  path(c);
  c.clip();
  // Seams run toward the eye, closer together the further back.
  c.strokeStyle = css(HEIGHTS.gold, 0.6);
  c.lineWidth = pen(2.6);
  for (let i = -7; i <= 7; i++) {
    c.beginPath();
    c.moveTo(X + i * 118, DECK.y - DECK.ry);
    c.lineTo(X + i * 152, DECK.y + DECK.ry);
    c.stroke();
  }
  for (const v of [-0.52, -0.02, 0.6]) {
    c.beginPath();
    c.moveTo(X - DECK.rx, DECK.y + DECK.ry * v);
    c.lineTo(X + DECK.rx, DECK.y + DECK.ry * v);
    c.stroke();
  }
  medallion(c, light);
  c.restore();
  duskShade(c, (s) => {
    s.beginPath();
    s.ellipse(
      X - light.side * 26,
      BED.y + BED.thick + 8,
      BED.rx * 1.05,
      BED.ry * 1.05,
      0,
      0,
      Math.PI * 2,
    );
    s.fill();
    // Under the pillows that lie on the floor either side of it.
    for (const side of [-1, 1]) {
      s.beginPath();
      s.ellipse(X + side * 278, BED.y + 11, 52, 9, 0, 0, Math.PI * 2);
      s.fill();
    }
  });
}

function medallion(c: Ctx, light: HeightsLight) {
  const { y, rx, ry } = MEDALLION;
  const ring = (k: number, col: string, w?: number) => {
    c.beginPath();
    c.ellipse(X, y, rx * k, ry * k, 0, 0, Math.PI * 2);
    if (w === undefined) {
      c.fillStyle = col;
      c.fill();
      return;
    }
    c.strokeStyle = col;
    c.lineWidth = pen(w);
    c.stroke();
  };
  ring(1, css(lit(HEIGHTS.plum, 0.1, light)));
  ring(0.86, css(lit(mix(HEIGHTS.marble, HEIGHTS.cream, 0.3), 0.1, light)));
  ring(1, css(HEIGHTS.gold), 4);
  ring(0.86, css(HEIGHTS.gold), 3);
  // Its star, laid flat.
  c.save();
  c.translate(X, y);
  c.scale(1, ry / rx);
  starPath(c, 0, 0, rx * 0.52, 0.45);
  c.fillStyle = css(HEIGHTS.gold, 0.55);
  c.fill();
  c.restore();
}

/** The rim's front: carved plum between two gold bands, studded. */
function face(c: Ctx, light: HeightsLight) {
  const band = (from: number, to: number) => (p: Ctx) => {
    p.beginPath();
    p.ellipse(X, DECK.y + from, DECK.rx, DECK.ry, 0, 0, Math.PI);
    p.ellipse(X, DECK.y + to, DECK.rx, DECK.ry, 0, Math.PI, 0, true);
    p.closePath();
  };
  const box = (from: number, to: number) => ({
    x: X - DECK.rx,
    y: DECK.y + from,
    w: DECK.rx * 2,
    h: DECK.ry + to - from,
  });
  form(c, band(0, DECK.face), box(0, DECK.face), HEIGHTS.plum, light, {
    grain: 0.4,
    seed: 23,
    line: 2.4,
  });
  for (const [from, to] of [
    [0, 9],
    [DECK.face - 8, DECK.face],
  ])
    form(c, band(from, to), box(from, to), HEIGHTS.gold, light, {
      grain: 0.2,
      line: 1.8,
    });
  // Moons and stars by turns.
  for (let i = 1; i < 28; i++) {
    const a = (i / 28) * Math.PI;
    const x = X + Math.cos(a) * DECK.rx,
      y = DECK.y + Math.sin(a) * DECK.ry + DECK.face * 0.52;
    // (None half hidden by the stairs.)
    if (Math.abs(x - X) < STAIRS.top + 40) continue;
    const wide = Math.sin(a) ** 0.5;
    c.save();
    c.translate(x, y);
    c.scale(Math.max(0.3, wide), 1);
    if (i % 2) {
      starPath(c, 0, 0, 9, 0.45);
      c.fillStyle = css(lit(HEIGHTS.gold, 0.3, light));
      c.fill();
    } else
      crescent(c, 0, 0, 10, 4, -2, 8, css(lit(HEIGHTS.goldLit, 0.1, light)));
    c.restore();
  }
}

function landing(c: Ctx, light: HeightsLight) {
  const { y, rx, ry, face: h } = LANDING;
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(X, y, rx, ry, 0, Math.PI, 0);
      p.lineTo(X + rx, y + h);
      p.ellipse(X, y + h, rx, ry, 0, 0, Math.PI);
      p.closePath();
    },
    { x: X - rx, y: y - ry, w: rx * 2, h: ry * 2 + h },
    HEIGHTS.marbleShade,
    light,
    { grain: 0.5, seed: 25 },
  );
  const top = (p: Ctx) => {
    p.beginPath();
    p.ellipse(X, y, rx, ry, 0, 0, Math.PI * 2);
  };
  form(
    c,
    top,
    { x: X - rx, y: y - ry, w: rx * 2, h: ry * 2 },
    HEIGHTS.marble,
    light,
    { grain: 0.5, round: 0.6, seed: 26 },
  );
  c.beginPath();
  c.ellipse(X, y, rx * 0.94, ry * 0.9, 0, 0, Math.PI * 2);
  c.strokeStyle = css(HEIGHTS.gold, 0.8);
  c.lineWidth = pen(3.4);
  c.stroke();
  duskShade(c, (s) => {
    s.beginPath();
    s.ellipse(
      X - light.side * 30,
      STAIRS.y,
      STAIRS.foot * 1.1,
      15,
      0,
      0,
      Math.PI * 2,
    );
    s.fill();
  });
}

/** Each step its riser, in shade, and its tread, in the light. */
function stairs(c: Ctx, light: HeightsLight) {
  const y0 = DECK.y + DECK.ry - 6;
  const rise = (STAIRS.y - y0) / STAIRS.steps;
  const half = (t: number) => STAIRS.top + (STAIRS.foot - STAIRS.top) * t;
  for (let i = 0; i < STAIRS.steps; i++) {
    const y = y0 + i * rise,
      a = half(i / STAIRS.steps),
      b = half((i + 1) / STAIRS.steps);
    const tread = rise * 0.34;
    solid(
      c,
      [
        [X - b, y + tread],
        [X + b, y + tread],
        [X + b, y + rise],
        [X - b, y + rise],
      ],
      mix(HEIGHTS.marbleShade, HEIGHTS.plum, 0.25),
      light,
      { grain: 0.4, round: 0.5, seed: 31 + i, line: 1.8 },
    );
    solid(
      c,
      [
        [X - a, y],
        [X + a, y],
        [X + b, y + tread],
        [X - b, y + tread],
      ],
      mix(HEIGHTS.marble, HEIGHTS.cream, 0.25),
      light,
      { grain: 0.4, round: 0.5, seed: 41 + i, line: 1.8 },
    );
    // Its nosing, a line of gold.
    c.beginPath();
    c.moveTo(X - b, y + tread + 3);
    c.lineTo(X + b, y + tread + 3);
    c.strokeStyle = css(lit(HEIGHTS.gold, 0.2, light));
    c.lineWidth = pen(5);
    c.stroke();
  }
}

/** One upright of the balustrade: its foot, height and size. */
type Upright = { x: number; y: number; up: number; k: number };

/** Every upright of the balustrade, from one lamp post round to the other. */
const UPRIGHTS: readonly Upright[] = (() => {
  const n = 96;
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = rim(RAIL.from + ((RAIL.to - RAIL.from) * i) / n, 0.985);
    const k = sizeAt(y);
    return { x, y, up: RAIL_UP * k, k };
  });
})();
const LAMP_POSTS = [UPRIGHTS[0], UPRIGHTS[UPRIGHTS.length - 1]].map((u) => ({
  ...u,
  up: u.up * 1.24,
  k: u.k * 1.24,
}));
const isPost = (i: number) => i % 8 === 0;
const farFirst = (a: Upright, b: Upright) => a.y - b.y;
/** The posts that carry a lantern, the lamp posts last (they are nearest). */
const POSTS = [
  ...UPRIGHTS.slice(1, -1)
    .filter((_, i) => isPost(i + 1))
    .sort(farFirst),
  ...LAMP_POSTS,
];

/** The gilded balustrade round the back and the sides of the deck. */
function balustrade(c: Ctx, light: HeightsLight) {
  // The shade it drops on the floor, along its foot.
  duskShade(c, (s) => {
    s.beginPath();
    for (const { x, y } of UPRIGHTS) s.lineTo(x, y - 2);
    for (const { x, y } of [...UPRIGHTS].reverse()) s.lineTo(x, y + 9);
    s.fill();
  });
  for (const { x, y, up, k } of UPRIGHTS.filter((_, i) => !isPost(i)).sort(
    farFirst,
  ))
    baluster(c, x, y, up, k, light);
  /** The rail's edge, `down` under its top. */
  const edge = (down: number) =>
    UPRIGHTS.map(({ x, y, up, k }): [number, number] => [x, y - up + down * k]);
  solid(
    c,
    [...edge(0), ...edge(13).reverse()],
    mix(HEIGHTS.marble, HEIGHTS.cream, 0.3),
    light,
    { line: 2, grain: 0.3, round: 0.6, seed: 51 },
  );
  solid(c, [...edge(13), ...edge(18).reverse()], HEIGHTS.gold, light, {
    line: 1.4,
    grain: 0.2,
    round: 0.6,
  });
  for (const { x, y, up, k } of POSTS) newel(c, x, y, up, k, light);
}

export function baluster(
  c: Ctx,
  x: number,
  y: number,
  up: number,
  k: number,
  light: HeightsLight,
) {
  const h = up - 14 * k,
    w = 9 * k;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.4, y - h);
      p.bezierCurveTo(
        x - w * 0.3,
        y - h * 0.6,
        x - w * 1.1,
        y - h * 0.5,
        x - w * 0.9,
        y - h * 0.22,
      );
      p.lineTo(x - w * 0.6, y);
      p.lineTo(x + w * 0.6, y);
      p.lineTo(x + w * 0.9, y - h * 0.22);
      p.bezierCurveTo(
        x + w * 1.1,
        y - h * 0.5,
        x + w * 0.3,
        y - h * 0.6,
        x + w * 0.4,
        y - h,
      );
      p.closePath();
    },
    { x: x - w, y: y - h, w: w * 2, h },
    HEIGHTS.marble,
    light,
    { line: 1.7, grain: 0.3 },
  );
}

/** A post, its cap ready for a lantern. */
export function newel(
  c: Ctx,
  x: number,
  y: number,
  up: number,
  k: number,
  light: HeightsLight,
) {
  const w = 24 * k,
    h = up + 6 * k;
  solid(
    c,
    [
      [x - w / 2, y - h],
      [x + w / 2, y - h],
      [x + w / 2, y + 3],
      [x - w / 2, y + 3],
    ],
    HEIGHTS.marble,
    light,
    { line: 2, grain: 0.4, seed: 61 },
  );
  solid(
    c,
    [
      [x - w * 0.66, y - h - 6 * k],
      [x + w * 0.66, y - h - 6 * k],
      [x + w * 0.66, y - h],
      [x - w * 0.66, y - h],
    ],
    HEIGHTS.gold,
    light,
    { line: 1.8, grain: 0.2 },
  );
}

/** The round lanterns on the posts, lit or not. */
function lanterns(c: Ctx, light: HeightsLight) {
  for (const { x, y, up, k } of POSTS) {
    // (Those behind the bed are out of sight.)
    if (y < DECK.y && Math.abs(x - X) < BED.rx * 1.3) continue;
    const r = 11 * k;
    const ly = y - up - 12 * k - r;
    c.beginPath();
    c.arc(x, ly, r, 0, Math.PI * 2);
    c.fillStyle = css(mix(HEIGHTS.marbleShade, HEIGHTS.lampCore, light.lamps));
    c.fill();
    ink(c, 1.8, 0.65);
    lampLight(c, x, ly, r * 0.9, light);
  }
}

/** The heap round the back and sides: [dx, dy, w, h, turn, cloth]. */
const HEAP: [number, number, number, number, number, Cloth][] = [
  [-92, -196, 150, 96, -0.12, "sky"],
  [96, -192, 152, 96, 0.14, "lilac"],
  [-196, -122, 158, 100, -0.3, "butter"],
  [200, -118, 160, 100, 0.3, "mint"],
  [-64, -112, 150, 96, -0.08, "lilac"],
  [66, -108, 150, 96, 0.1, "rose"],
  [-246, -34, 138, 90, -0.16, "rose"],
  [250, -32, 138, 90, 0.2, "lilac"],
  [-128, -52, 170, 100, 0.06, "mint"],
  [132, -50, 170, 100, -0.05, "butter"],
  [2, -44, 160, 96, 0.02, "sky"],
];

function bed(c: Ctx, light: HeightsLight) {
  const { y, rx, ry, thick } = BED;
  for (const [dx, dy, w, h, turn, cloth] of HEAP) {
    c.save();
    c.translate(X + dx, y + dy);
    c.rotate(turn);
    pillow(c, w, h, HEIGHTS.cloth[cloth], light);
    c.restore();
  }
  // The round cushion: its side, piped in gold, and its soft top.
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(X - rx, y);
      p.bezierCurveTo(
        X - rx - 14,
        y + thick * 0.5,
        X - rx,
        y + thick,
        X - rx * 0.96,
        y + thick,
      );
      p.ellipse(X, y + thick, rx * 0.96, ry, 0, Math.PI, 0, true);
      p.bezierCurveTo(
        X + rx,
        y + thick,
        X + rx + 14,
        y + thick * 0.5,
        X + rx,
        y,
      );
      p.closePath();
    },
    { x: X - rx - 14, y: y - 4, w: rx * 2 + 28, h: thick + ry + 8 },
    mix(HEIGHTS.cloth.lilac, HEIGHTS.plum, 0.4),
    light,
    { grain: 0.3, line: 2.4, seed: 71 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(X, y, rx, ry, 0, 0, Math.PI * 2);
    },
    { x: X - rx, y: y - ry, w: rx * 2, h: ry * 2 },
    mix(HEIGHTS.cloth.lilac, HEIGHTS.cream, 0.45),
    light,
    { grain: 0.3, round: 0.6, line: 2.2, seed: 72 },
  );
  c.beginPath();
  c.ellipse(X, y + 5, rx + 2, ry, 0, 0.02, Math.PI - 0.02);
  c.strokeStyle = css(lit(HEIGHTS.gold, 0.2, light));
  c.lineWidth = pen(6);
  c.stroke();
  // Its tufts: a dimple and a gold button each.
  for (const a of [0.12, 0.31, 0.5, 0.69, 0.88]) {
    const x = X + Math.cos(a * Math.PI) * rx * 0.96,
      by = y + thick * 0.56 + Math.sin(a * Math.PI) * ry;
    bloom(c, x, by, 20, 14, HEIGHTS.plumDeep, 0.5);
    c.beginPath();
    c.arc(x, by, 4.4, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.gold);
    c.fill();
    ink(c, 1.4, 0.6);
  }
}
