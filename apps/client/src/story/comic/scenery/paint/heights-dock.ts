/**
 * Pillow Port's dock at standing height (chapter 4, panels 3 and 4): the
 * street comes in on the left, its boards run out over the cloud and end
 * under the moon, on posts that go down into it. The sky, the sea of cloud
 * and the Nest are heights-dusk's; Auralynx's stone, across the gap, is a
 * picture of its own (it bobs). By one perspective (heights-view.ts).
 */
import { FRAME } from "../vale-frame";
import { css, ink, mix, pen, rng, type Ctx } from "./brush";
import { rope } from "./heights-balloon";
import { duskShade, groundShade, solid } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { cotton } from "./cloud-sea";

import {
  flagPath,
  floatingStone,
  meadow,
  on,
  onTop,
  type Stone,
} from "./heights-stones";
import {
  house,
  houseShade,
  post,
  puffTree,
  streetLamp,
  type House,
} from "./heights-town";
import { scaleAt, seen, type Point3, type View } from "./heights-view";

const { w: W } = FRAME;
const VIEW: View = { x: W / 2, eye: 0.95, focal: 1200 };
/** The dock, in metres: from the street to its end, and its two sides. */
const DOCK = { from: -4.1, to: -0.62, near: 4.15, away: 6.1, thick: 0.13 };
const BOARD = 0.235;

/** The street's own stone, its right end under the dock's first boards. */
const STREET: Stone = {
  x: W * 0.125,
  y: 706,
  rx: 520,
  ry: 74,
  depth: 330,
  seed: 83,
  crystals: [{ at: 0.86, down: 0.2, shards: 4, size: 1.5, lean: 0.22 }],
};
const HOUSES: readonly House[] = [
  {
    x: 440,
    y: 676,
    s: 214,
    roof: "mint",
    pattern: "dots",
    chimney: "bare",
    seed: 21,
  },
  {
    x: 738,
    y: 690,
    s: 232,
    roof: "rose",
    pattern: "stripes",
    chimney: "nightcap",
    seed: 22,
  },
];

const at = (across: number, up: number, away: number) =>
  seen(VIEW, [across, up, away] satisfies Point3);

export function portDock(c: Ctx, light: HeightsLight) {
  street(c, light);
  posts(c, DOCK.away, light, -0.35);
  underside(c, light);
  posts(c, DOCK.near, light, 0);
  boards(c, light);
  beam(c, light);
  fittings(c, light);
  // Cloud drawn up round the feet of the posts and the stone's points.
  for (const [x, y, s] of [
    [330, 930, 120],
    [735, 918, 62],
    [880, 944, 108],
    [1235, 906, 54],
    [1330, 938, 92],
    [1655, 942, 84],
  ])
    cotton(c, x, y, s, x, light, 0.8);
}

function street(c: Ctx, light: HeightsLight) {
  floatingStone(c, STREET, light);
  flagPath(
    c,
    [
      on(STREET, -0.98, 0.42),
      on(STREET, 0.1, 0.52),
      on(STREET, 0.62, 0.28),
      on(STREET, 0.95, 0.12),
    ],
    46,
    light,
    12,
  );
  onTop(c, STREET, () =>
    duskShade(c, (s) => {
      HOUSES.forEach((h) => houseShade(s, h, light));
      groundShade(s, 590, 672, 60, 100, light);
    }),
  );
  puffTree(c, 590, 672, 210, 25, light);
  HOUSES.forEach((h) => house(c, h, light));
  meadow(c, STREET, 420, light, (_x, y) => y > STREET.y + 40);
}

/** The posts of one side, down into the cloud, each with its brace. */
function posts(c: Ctx, away: number, light: HeightsLight, dark: number) {
  const m = scaleAt(VIEW, away);
  const w = 0.17 * m;
  for (const across of [-3.1, -2.3, -1.35, DOCK.to - 0.12]) {
    const [x, y] = at(across, -DOCK.thick, away);
    c.beginPath();
    c.moveTo(x - w * 0.2, y + 0.42 * m);
    c.lineTo(x - 0.36 * m, y);
    ink(c, 0.075 * m + 3, 0.75);
    c.lineWidth = pen(0.075 * m);
    c.strokeStyle = css(lit(HEIGHTS.wood, dark - 0.25, light));
    c.stroke();
    post(c, x, y + 1.35 * m, 1.37 * m, w, light);
  }
}

/** The dark under the boards, between the two rows of posts. */
function underside(c: Ctx, light: HeightsLight) {
  const y = -DOCK.thick;
  solid(
    c,
    [
      at(DOCK.from, y, DOCK.near),
      at(DOCK.to, y, DOCK.near),
      at(DOCK.to, y, DOCK.away),
      at(DOCK.from, y, DOCK.away),
    ],
    HEIGHTS.woodDeep,
    light,
    { line: 0, round: 0.2, grain: 0.4 },
  );
}

/** The boards, laid across: their seams run to the vanishing point. */
function boards(c: Ctx, light: HeightsLight) {
  const r = rng(37);
  const n = Math.round((DOCK.to - DOCK.from) / BOARD);
  const wide = (DOCK.to - DOCK.from) / n;
  for (let i = 0; i < n; i++) {
    const a = DOCK.from + i * wide,
      b = a + wide;
    // No two cut to one length.
    const near = DOCK.near - r() * 0.05,
      away = DOCK.away + r() * 0.07;
    const p0 = at(a, 0, near),
      p3 = at(a, 0, away);
    solid(
      c,
      [p0, at(b, 0, near), at(b, 0, away), p3],
      mix(HEIGHTS.wood, HEIGHTS.woodLit, 0.12 + r() * 0.42),
      light,
      {
        line: 1.9,
        round: 0.16,
        grain: 0.8,
        seed: 40 + i,
        // The grain runs with the board, away from the eye.
        wood: (p3[1] - p0[1]) / (p3[0] - p0[0]),
      },
    );
    // Two nails at each end.
    for (const k of [0.28, 0.72])
      for (const z of [near + 0.12, away - 0.16]) {
        const [x, y] = at(a + wide * k, 0, z);
        c.beginPath();
        c.ellipse(x, y, 2.6, 1.5, 0, 0, Math.PI * 2);
        c.fillStyle = css(HEIGHTS.woodDeep, 0.8);
        c.fill();
      }
  }
}

/** The stout beams: across the dock's end, then under the near side. */
function beam(c: Ctx, light: HeightsLight) {
  const face = (a: Point3, b: Point3) =>
    [
      seen(VIEW, a),
      seen(VIEW, b),
      seen(VIEW, [b[0], -DOCK.thick * 1.5, b[2]]),
      seen(VIEW, [a[0], -DOCK.thick * 1.5, a[2]]),
    ] as const;
  // The end looks away from the sun.
  solid(
    c,
    face([DOCK.to, 0, DOCK.near], [DOCK.to, 0, DOCK.away]),
    mix(HEIGHTS.woodDeep, HEIGHTS.plum, 0.3),
    light,
    { line: 2.2, round: 0.1, grain: 0.7, wood: 0, seed: 72 },
  );
  solid(
    c,
    face([DOCK.from, 0, DOCK.near], [DOCK.to, 0, DOCK.near]),
    mix(HEIGHTS.wood, HEIGHTS.woodDeep, 0.55),
    light,
    { line: 2.4, round: 0.3, grain: 0.8, wood: 0, seed: 71 },
  );
}

/** The outline of the dock's floor, as the path. */
function deckTop(c: Ctx) {
  c.beginPath();
  c.moveTo(...at(DOCK.from, 0, DOCK.near));
  c.lineTo(...at(DOCK.to, 0, DOCK.near));
  c.lineTo(...at(DOCK.to, 0, DOCK.away));
  c.lineTo(...at(DOCK.from, 0, DOCK.away));
  c.closePath();
}

/** Mooring posts along the far side with a rope between, a lamp, a cleat. */
function fittings(c: Ctx, light: HeightsLight) {
  const side = DOCK.away - 0.16;
  const m = scaleAt(VIEW, side);
  const stand = [-3.4, -2.5, -1.62, DOCK.to - 0.16];
  c.save();
  // The posts' shadows lie on the boards, and end where the boards do.
  deckTop(c);
  c.clip();
  duskShade(c, (s) =>
    stand.forEach((a) =>
      groundShade(s, ...at(a, 0, side), 0.12 * m, 0.5 * m, light),
    ),
  );
  c.restore();
  const up = 0.46;
  for (let i = 1; i < stand.length; i++) {
    const a = at(stand[i - 1], up * 0.78, side),
      b = at(stand[i], up * 0.78, side);
    slack(c, a, b, 0.13 * m, light);
  }
  for (const a of stand) {
    const [x, y] = at(a, 0, side);
    post(c, x, y, up * m, 0.13 * m, light);
    turns(c, x, y - up * 0.78 * m, 0.13 * m, light);
  }
  const [lx, ly] = at(-2.95, 0, side + 0.05);
  streetLamp(c, lx, ly, 1.18 * m, light, 1);
}

/** A rope hanging slack from `a` to `b`. */
function slack(
  c: Ctx,
  [ax, ay]: readonly [number, number],
  [bx, by]: readonly [number, number],
  sag: number,
  light: HeightsLight,
) {
  const N = 9;
  const p = (t: number): [number, number] => [
    ax + (bx - ax) * t,
    ay + (by - ay) * t + sag * 4 * t * (1 - t),
  ];
  for (let i = 0; i < N; i++) rope(c, p(i / N), p((i + 1) / N), 5, light);
}

/** A few turns of rope round a post. */
function turns(c: Ctx, x: number, y: number, w: number, light: HeightsLight) {
  for (let k = -1; k <= 1; k++) {
    c.beginPath();
    c.ellipse(x, y + k * 6, w * 0.62, w * 0.2, 0, 0, Math.PI);
    ink(c, 7.4, 0.65);
    c.lineWidth = pen(5);
    c.strokeStyle = css(lit(HEIGHTS.rope, 0.2 - k * 0.1, light));
    c.stroke();
  }
}

// ── Auralynx's stone ──

export const PERCH_BOX = { w: 480, h: 300 } as const;
const PERCH: Stone = {
  x: PERCH_BOX.w / 2,
  y: 74,
  rx: 182,
  ry: 32,
  depth: 150,
  seed: 58,
  crystals: [{ at: 0.44, down: 0.3, shards: 3, size: 1.1, lean: -0.2 }],
};
/** Where who sits on it sits, in parts of its picture's height from below. */
export const PERCH_SEAT = 1 - (PERCH.y + 6) / PERCH_BOX.h;

/** The stone Auralynx sits on, with the cairn it has balanced. */
export function perch(c: Ctx, light: HeightsLight) {
  floatingStone(c, PERCH, light);
  const [x, y] = on(PERCH, 0.66, -0.1);
  onTop(c, PERCH, () =>
    duskShade(c, (s) => {
      groundShade(s, PERCH.x, PERCH.y + 8, 110, 40, light);
      groundShade(s, x, y, 30, 26, light);
    }),
  );
  meadow(c, PERCH, 120, light, (px) => Math.abs(px - PERCH.x) > 76);
  let foot = y + 2;
  for (const [w, h, lean] of [
    [40, 19, 1],
    [29, 15, -2],
    [19, 12, 1.5],
    [11, 8, 0],
  ]) {
    pebble(c, x + lean, foot - h / 2, w / 2, h / 2, light);
    foot -= h - 2;
  }
}

function pebble(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  light: HeightsLight,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  const g = c.createLinearGradient(
    x + light.side * rx,
    y - ry,
    x - light.side * rx,
    y + ry,
  );
  g.addColorStop(0, css(lit(HEIGHTS.marble, 0.3, light)));
  g.addColorStop(1, css(lit(HEIGHTS.marbleShade, -0.4, light)));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.8, 0.7);
}
