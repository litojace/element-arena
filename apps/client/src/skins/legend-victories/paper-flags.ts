import { smoothstep } from "../../animation/fade-curves";
import { easeOut, leave, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  billow,
  contactShadow,
  disc,
  limb,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { pinata } from "./star-pinata";

/**
 * Alma Mexicana's victory: two ribboned poles in clay pots of marigolds, and
 * papel picado on the line between them, over the winner's head and under
 * the health bar. The paper drops open from the middle out and flutters. Then
 * the party: a star piñata swings down on each side of the winner and bursts
 * into sweets and marigold petals (star-pinata.ts).
 *
 * Seconds: poles up by 0.28, the paper open 0.25 to 0.85, still flying at
 * 2; the piñatas come down at 0.7 and burst at 1.3 and 1.42; the paper rolls
 * up into the line from 2.05, the poles go down into their pots from 2.25, and
 * the pots sink last.
 */
const LENGTH = 2.6;
/** When the paper goes. */
const PAPER_GOES = [2.05, 2.3] as const;
/** When the poles go down, and then the pots: no pole ever hangs over the floor
 *  without its pot. */
const POLES_GO = [2.22, 2.46] as const,
  POTS_GO = [2.42, 2.7] as const;

const WOOD = { ink: 0x3d2212, base: 0xa9683a, lit: 0xd79a62, shade: 0x7c4826 };
const RIBBON = { base: 0xff4a94 };
const MARIGOLD = {
  ink: 0x7a3206,
  base: 0xff9a1a,
  lit: 0xffcf52,
  deep: 0xe56a08,
};
const CORD = 0xf6ead2;
/** Tissue paper: its edge, the sheet, what is cut out, its lit fold. */
const PAPER = [
  { ink: 0x6d0f3b, base: 0xff4a94, cut: 0xa8154f, lit: 0xffb0d2 },
  { ink: 0x0b4a48, base: 0x25bdb4, cut: 0x0b6a66, lit: 0x9ff0e8 },
  { ink: 0x7a3206, base: 0xffa62e, cut: 0xb85a04, lit: 0xffdf9a },
  { ink: 0x3a1467, base: 0x9a52e6, cut: 0x521a94, lit: 0xd9b6ff },
  { ink: 0x12492a, base: 0x3cb863, cut: 0x136a33, lit: 0xb0efc2 },
];

/** Where the poles stand, how tall, and how far the line sags. */
const POLE = { x: 122, tall: 106, half: 3.2 };
const SAG = 9;
/** How far under the floor a pole waits. */
const DEEP = POLE.tall + 14;
const CLAY = { ink: 0x4a1d10, base: 0xc8623a, lit: 0xee9468, shade: 0x8f3d20 };
/** The clay pot a pole stands in: half its width, its height. */
const POT = { half: 14, tall: 20 };
const SHEETS = 9,
  SHEET = { half: 12.4, tall: 32 };
/** How far from the line's middle, along it, each piñata hangs. */
const PINATA_AT = 0.295;
/** Strips a sheet is painted in, so light runs over its folds. */
const FOLDS = 5;

/** How far out of the floor poles and pots come, and they go down in turn. */
const risen = (t: number) => easeOut(span(t, 0, 0.28));
const polesUp = (t: number) => risen(t) * leave(t, ...POLES_GO);
const potsUp = (t: number) => risen(t) * leave(t, ...POTS_GO);
/** The line from pole to pole, `k` (0 to 1) along it. */
const cordAt = (k: number, up: number): Pt => ({
  x: mix(-POLE.x, POLE.x, k),
  y: -POLE.tall + (1 - up) * DEEP + SAG * Math.sin(Math.PI * k),
});

/** A pole wound with ribbon, in a clay pot of marigolds. */
function pole(g: G, s: Stage, way: -1 | 1, t: number, plain: boolean) {
  const x = way * POLE.x,
    up = polesUp(t),
    down = (1 - up) * DEEP,
    // Its first stump fades in as it comes up.
    out = (share: number) =>
      share < 1
        ? faded(
            aboveFloor(g, s.at({ x, y: 1 }).y),
            smoothstep(0.02, 0.2, risen(t)),
          )
        : g,
    pen = out(up),
    at = (u: number, v: number) =>
      s.at({ x: x + u * POLE.half, y: -v * POLE.tall + down }),
    side = (u0: number, u1: number) => [
      at(u0, 0),
      at(u0, 1),
      at(u1, 1),
      at(u1, 0),
    ];
  solidShape(pen, side(-1, 1), WOOD.base, WOOD.ink, 1.6 * s.u);
  // The ribbon climbs it, the side away from the light in shade.
  for (let i = 0; i < (plain ? 4 : 7); i++) {
    const v = 0.2 + (i * 0.76) / (plain ? 4 : 7);
    pen
      .fillStyle(RIBBON.base)
      .fillPoints(
        [at(-1, v), at(-1, v + 0.045), at(1, v + 0.075), at(1, v + 0.03)],
        true,
      );
  }
  pen.fillStyle(0xffffff, 0.3).fillPoints(side(-0.85, -0.35), true);
  pen.fillStyle(WOOD.ink, 0.35).fillPoints(side(0.35, 1), true);
  marigold(pen, s, { x, y: -POLE.tall + down }, 8, plain);
  // The last of its flowers fade as they go under.
  const above = POT.tall + 9 - (1 - potsUp(t)) * DEEP,
    gone = t > POTS_GO[0] ? span(above, 2, 14) : 1;
  if (gone > 0) pot(g, faded(out(potsUp(t)), gone), s, x, potsUp(t), plain);
}
function pot(g: G, pen: G, s: Stage, x: number, up: number, plain: boolean) {
  const down = (1 - up) * DEEP,
    at = (u: number, v: number) =>
      s.at({ x: x + u * POT.half, y: 2 - v * POT.tall + down }),
    out = smoothstep(0.6, 1, up);
  contactShadow(g, s, { x, y: 1, w: 24 * out }, out);
  for (const [u, v] of plain
    ? [[0, 1.3]]
    : [
        [-0.62, 1.22],
        [0.62, 1.22],
        [0, 1.42],
      ])
    marigold(
      pen,
      s,
      { x: x + u * POT.half, y: 2 - v * POT.tall + down },
      7,
      plain,
    );
  solidShape(
    pen,
    [at(-0.62, 0), at(-0.95, 0.75), at(0.95, 0.75), at(0.62, 0)],
    CLAY.base,
    CLAY.ink,
    1.4 * s.u,
  );
  pen
    .fillStyle(CLAY.shade)
    .fillPoints(
      [at(0.3, 0), at(0.42, 0.75), at(0.95, 0.75), at(0.62, 0)],
      true,
    );
  pen
    .fillStyle(CLAY.lit)
    .fillPoints(
      [at(-0.5, 0.1), at(-0.76, 0.7), at(-0.5, 0.7), at(-0.32, 0.1)],
      true,
    );
  solidShape(
    pen,
    [at(-1.05, 0.7), at(-1.05, 0.98), at(1.05, 0.98), at(1.05, 0.7)],
    CLAY.base,
    CLAY.ink,
    1.3 * s.u,
  );
  pen
    .fillStyle(CLAY.lit)
    .fillPoints(
      [at(-1.05, 0.86), at(-1.05, 0.98), at(1.05, 0.98), at(1.05, 0.86)],
      true,
    );
}
/** A round, ruffled marigold, its middle at `at`. */
function marigold(g: G, s: Stage, at: Pt, r: number, plain: boolean) {
  const p = s.at(at),
    ruffle = (k: number) =>
      billow(r * k * s.u, r * k * s.u, 3, { puffs: 4, rough: 0.05, n: 40 }).map(
        (q) => ({ x: q.x + p.x, y: q.y + p.y }),
      );
  solidShape(g, ruffle(1), MARIGOLD.base, MARIGOLD.ink, 1.3 * s.u);
  if (plain) return;
  g.fillStyle(MARIGOLD.lit).fillPoints(ruffle(0.62), true);
  g.fillStyle(MARIGOLD.deep);
  disc(g, p.x, p.y, r * 0.26 * s.u);
}

/** What is cut out of a sheet, `u` across and `v` down it. */
const FLOWER: [number, number][] = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2,
    r = i % 2 ? 0.17 : 0.46;
  return [Math.cos(a) * r, 0.42 + Math.sin(a) * r * 0.42];
});
const leaf = (u: number, v: number, w: number, h: number) =>
  [
    [u, v - h],
    [u + w, v],
    [u, v + h],
    [u - w, v],
  ] as [number, number][];
const CUTS = [
  FLOWER,
  ...[-1, 1].flatMap((way) => [
    leaf(way * 0.7, 0.2, 0.17, 0.065),
    leaf(way * 0.7, 0.64, 0.17, 0.065),
    leaf(way * 0.36, 0.76, 0.11, 0.045),
  ]),
  leaf(0, 0.76, 0.11, 0.045),
];

/** One sheet of cut paper hanging at `k` along the line. */
function sheet(
  g: G,
  s: Stage,
  i: number,
  t: number,
  up: number,
  plain: boolean,
) {
  const k = (i + 0.5) / SHEETS,
    // From the middle out.
    late = 0.25 + 0.07 * Math.abs(i - (SHEETS - 1) / 2),
    // It rolls up into the line again.
    open = easeOut(span(t, late, late + 0.28)) * leave(t, ...PAPER_GOES),
    a = smoothstep(late, late + 0.1, t);
  if (a <= 0 || open < 0.05) return;
  const pen = faded(g, a),
    tone = PAPER[i % PAPER.length],
    top = cordAt(k, up),
    slope = (SAG * Math.PI * Math.cos(Math.PI * k)) / (POLE.x * 2),
    // A breeze runs along the line: one wave through all the sheets.
    wind = (u: number, v: number) => t * 6.5 - (i + u * 0.5) * 1.15 - v * 1.6,
    at = (u: number, v: number) =>
      s.at({
        // Its free end swings, and folds draw it in a little.
        x:
          top.x +
          u * SHEET.half * (1 - 0.06 * v) +
          v * v * open * 3.4 * Math.sin(wind(0, v)),
        y:
          top.y +
          u * SHEET.half * slope +
          v * SHEET.tall * open +
          v * open * 1.7 * Math.sin(wind(u * 2.2, v)),
      }),
    // The lower edge is cut in four round tongues.
    hem = (u: number) =>
      0.84 + 0.16 * Math.abs(Math.sin((u + 1) * 2 * Math.PI)),
    edge = (u0: number, u1: number, n: number) =>
      Array.from({ length: n + 1 }, (_, j) => {
        const u = mix(u0, u1, j / n);
        return at(u, hem(u));
      });
  solidShape(
    pen,
    [at(-1, 0), at(1, 0), at(1, 0.42), ...edge(1, -1, 24), at(-1, 0.42)],
    tone.base,
    tone.ink,
    1.2 * s.u,
  );
  // Light runs over the folds: each strip lit or shaded by how it is turned.
  for (let f = 0; f < (plain ? 0 : FOLDS); f++) {
    const u0 = (f / FOLDS) * 2 - 1,
      u1 = ((f + 1) / FOLDS) * 2 - 1,
      turn = Math.cos(wind((u0 + u1) * 1.1, 0.6));
    pen
      .fillStyle(turn > 0 ? 0xffffff : tone.ink, Math.abs(turn) * 0.26)
      .fillPoints(
        [
          at(u0, 0.1),
          at(u1, 0.1),
          at(u1, 0.45),
          ...edge(u1, u0, 6),
          at(u0, 0.45),
        ],
        true,
      );
  }
  pen.fillStyle(tone.cut);
  for (const cut of plain ? [FLOWER] : CUTS)
    pen.fillPoints(
      cut.map(([u, v]) => at(u, v)),
      true,
    );
  if (plain) return;
  const heart = at(0, 0.42);
  pen.fillStyle(tone.base);
  disc(pen, heart.x, heart.y, 1.2 * s.u);
  // Folded over the line, the fold catching the light from above.
  pen
    .fillStyle(tone.lit)
    .fillPoints([at(-1, -0.03), at(1, -0.03), at(1, 0.08), at(-1, 0.08)], true);
}

export const PAPER_FLAGS: DrawnVictory = {
  length: LENGTH,
  still: 1.55,
  reach: { w: 292, h: 148, feet: 0.75 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      up = polesUp(t);
    if (potsUp(t) <= 0.02) return;
    const cord = Array.from({ length: 9 }, (_, i) => cordAt(i / 8, up)),
      pen = up < 1 ? aboveFloor(under, s.floor) : under,
      seen = smoothstep(0.3, 0.6, up);
    for (const [half, color] of [
      [1.3, WOOD.ink],
      [0.6, CORD],
    ])
      pen
        .fillStyle(color, seen)
        .fillPoints(limb(cord, () => half, 14).map(s.at), true);
    for (let i = 0; i < SHEETS; i++) sheet(pen, s, i, t, up, plain);
    for (const way of [-1, 1] as const) pole(under, s, way, t, plain);
    for (const way of [-1, 1] as const)
      pinata(under, s, way, cordAt(0.5 + way * PINATA_AT, up), t, plain);
  },
};
