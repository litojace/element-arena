/**
 * What lies on the old stair until First Tussle is won: the earth that came
 * down on it a hundred years ago and the roots that grew through, up to
 * where only the moon gets over. Nobody found the hall this way; the hunt had
 * to dig. Once the stage is won it is clear, and everyone goes home by it.
 */
import {
  bloom,
  fbm,
  grain,
  ink,
  mix,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { bedded } from "../../../../comic/scenery/paint/roots-hall";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import {
  drawLimbs,
  goesIn,
  limb,
} from "../../../../comic/scenery/paint/roots-wood";
import { brokenBlock } from "./broken-block";
import { packedEarth } from "./earth-look";
import { GATE, OPENING } from "./old-stair";
import { inHall, inUnits, standingAt, toHall } from "./place";
import { heightOn, type P } from "./rim";

const { half: HALF, spring: SPRING, foot: FOOT } = OPENING;

/** Its top inside the gate: across from its middle, and up from its foot. */
const TOP: readonly P[] = [
  [-HALF - 2, 176],
  [-62, 164],
  [-20, 142],
  [24, 136],
  [66, 150],
  [HALF + 2, 160],
];
/** How far it ran out over the paving: past the gate's stones on each side,
 *  how high it stands against them, and how far down. */
const RAN_OUT = { past: 46, high: 44, down: 46 } as const;
const WIDE = HALF + RAN_OUT.past;

const top = (x: number) =>
  FOOT -
  (heightOn(TOP, x - GATE.x) ?? TOP[0][1]) +
  (fbm(x / 15, 3, 2111, 4) - 0.5) * 16;
const rough = (at: number, seed: number, by: number) =>
  (fbm(at, seed, 2113, 4) - 0.5) * by;
/** Its side against the gate's stones, `t` from the opening out: steep, then
 *  flat, as loose earth lies. */
const side = (way: number, t: number): P => [
  GATE.x + way * (HALF - 2 + RAN_OUT.past * t),
  FOOT + 6 - RAN_OUT.high * (1 - t) ** 2.2 + rough(t * 6, 5 + way, 7),
];
/** Its lower edge, out on the paving. */
const toe = (t: number): P => [
  GATE.x + t * WIDE,
  FOOT +
    6 +
    RAN_OUT.down * (1 - Math.abs(t) ** 2.6) +
    rough(t * 6 + 9, 2, 15 * (1 - t * t)),
];
const steps = (n: number, at: (t: number) => P) =>
  Array.from({ length: n + 1 }, (_, i) => at(i / n));

export function stairFall(c: Ctx) {
  c.save();
  // It lies in the gate, behind its stones, and runs out at its foot.
  c.beginPath();
  c.moveTo(GATE.x - HALF, FOOT);
  c.lineTo(GATE.x - HALF, SPRING);
  c.arc(GATE.x, SPRING, HALF, Math.PI, 0);
  c.lineTo(GATE.x + HALF, FOOT);
  c.closePath();
  c.rect(GATE.x - WIDE - 8, FOOT - RAN_OUT.high, WIDE * 2 + 16, 140);
  c.clip("nonzero");
  bloom(c, GATE.x, FOOT + RAN_OUT.down, WIDE, 20, ROOTS.earthDeep, 0.75);
  const outline = [
    ...steps(66, (t) => {
      const x = GATE.x + (t * 2 - 1) * (HALF + 2);
      return [x, top(x)];
    }),
    ...steps(14, (t) => side(1, t)),
    ...steps(50, (t) => toe(1 - t * 2)),
    ...steps(14, (t) => side(-1, 1 - t)),
  ];
  trace(c, outline);
  grain(
    c,
    { x: GATE.x - WIDE, y: FOOT - 200, w: WIDE * 2, h: 270 },
    1.2,
    (x, y) => {
      // Lumps in it, each lit from over its top.
      const lump = (dy: number) => fbm(x / 17, (y + dy) / 12, 2117, 4);
      const lit = (lump(3) - lump(-3)) * 3.2;
      const col = packedEarth(x, y, y - top(x));
      return lit > 0
        ? mix(col, ROOTS.earthLit, Math.min(0.6, lit))
        : mix(col, ROOTS.earthDeep, Math.min(0.6, -lit));
    },
  );
  trace(c, outline);
  ink(c, 1.8, 0.5);
  stones(c);
  roots(c);
  c.restore();
}

/** Stones that came down with it: across, up from the gate's foot, how big. */
const STONES: readonly (readonly [number, number, number])[] = [
  [-78, 138, 9],
  [-44, 122, 7],
  [30, 118, 8],
  [72, 126, 11],
  [82, 84, 7],
  [6, 84, 10],
  [-84, 62, 11],
  [34, 58, 7],
  [-8, 22, 8],
  [84, 30, 9],
  [-52, 6, 7],
  [20, -14, 9],
  [-20, -28, 6],
];
/** Steps and wedges it broke, on top of it: the same. */
const BLOCKS: readonly (readonly [number, number, number])[] = [
  [-50, 82, 40],
  [56, 18, 48],
  [-108, -22, 34],
  [100, -30, 28],
  [-66, -36, 20],
];
function stones(c: Ctx) {
  STONES.forEach(([x, up, s], i) =>
    standingAt(c, GATE.x + x, FOOT - up, (own, px, py) =>
      bedded(own, px, py, inUnits(s), 2121 + i, false),
    ),
  );
  BLOCKS.forEach(([x, up, s], i) => {
    const y = FOOT - up;
    bloom(c, GATE.x + x, y + 2, s * 0.75, s * 0.2, ROOTS.earthDeep, 0.8);
    standingAt(c, GATE.x + x, y, (own, px, py) =>
      brokenBlock(own, px, py, inUnits(s), 2131 + i * 7),
    );
  });
}

/** The roots across it, from the gate's middle and up from its foot: out from
 *  behind its stones, into the earth. One hangs in what is left of the
 *  opening, against the night. */
const ACROSS: readonly { line: readonly P[]; from: number; to: number }[] = [
  {
    line: [
      [44, 290],
      [52, 236],
      [38, 190],
      [50, 152],
      [40, 118],
    ],
    from: 9,
    to: 5,
  },
  {
    line: [
      [HALF + 26, 104],
      [78, 78],
      [34, 72],
      [-14, 50],
      [-46, 38],
      [-74, 8],
    ],
    from: 15,
    to: 4,
  },
  {
    line: [
      [-HALF - 30, 196],
      [-84, 150],
      [-46, 118],
      [-6, 100],
      [22, 66],
      [36, 26],
      [70, -8],
      [84, -34],
    ],
    from: 24,
    to: 5,
  },
];
function roots(c: Ctx) {
  inHall(c, (own) => {
    const at = ([x, up]: P) => toHall(GATE.x + x, FOOT - up);
    drawLimbs(
      own,
      ACROSS.map(({ line, from, to }, i) =>
        limb(line.map(at), {
          from: inUnits(from),
          to: inUnits(to),
          seed: 2151 + i,
          moss: 0.35,
          step: 3,
        }),
      ),
    );
    for (const { line, to } of ACROSS) {
      const [x, y] = at(line[line.length - 1]);
      goesIn(own, x, y + 2, inUnits(to * 2.4));
    }
  });
}
