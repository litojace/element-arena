/** Pyranda's bobble hat of its Fireside Knit, as episode 4 draws it: a rust
 *  crown in eight parts, a ribbed cuff turned up, a pompom. 0 is the middle of
 *  the skull. Off a head its wool draws in, and its cuff is level. */
import { along, insideOut, sheet, type Spot } from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import {
  HEAD_UNIT,
  ringOf,
  roundHead,
  smoothly,
  worn,
  type Slid,
} from "./head";

const RUST: Look = {
    ...{ flat: "#b04a2c", shade: "#7c2c18", light: "#dd7e58" },
    ...{ shadeAt: 0.16, lightAt: 0.86, soft: 0.45 },
  },
  LINING: Look = { flat: "#6a2413", shade: "#4c170b" },
  WOOL: Look = {
    ...{ flat: "#f4dfc0", shade: "#cfab84", light: "#fff8ea" },
    ...{ shadeAt: 0.06, lightAt: 0.9, soft: 0.35 },
  },
  POMPOM: Look = {
    ...{ flat: "#f0dcbc", shade: "#b98d68", light: "#ffffff" },
    ...{ shadeAt: 0.22, lightAt: 0.86, soft: 0.3 },
  };
const SEAM = "#6f2412",
  RIB = "#b98d68",
  INK = "#3e1a10";
type Outline = readonly (readonly [y: number, half: number])[];
/** What of it changes from lying alone to a head. */
interface Shape {
  /** Half as wide as its crown is at which height. */
  crown: (y: number) => number;
  /** Its edge, by how far round it. */
  edge: (a: number) => number;
  /** How much of the crown's lean its cuff has. */
  lean: number;
  /** Of what it is on a head: wool draws in with no head in it. */
  size: number;
}
const TOP = 49,
  THICK = 1.4,
  ROUND = 136;
const ALONE: Outline = [
  ...([
    [TOP, 0],
    [48.6, 8],
    [47, 14.5],
    [44, 19.8],
  ] as const),
  ...([
    [40, 24],
    [36, 27],
    [32, 29.4],
    [27, 32.6],
    [22, 35],
  ] as const),
];
const ON_HEAD: Outline = [
  ...([
    [TOP, 0],
    [48.3, 8],
    [46, 14.5],
    [42, 20],
  ] as const),
  ...([
    [36, 25],
    [30, 29.4],
    [26, 32.8],
    [22, 36.2],
    [19, 38.4],
  ] as const),
];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0: as it lies alone, its cuff level; 1: on a head, its edge over the brow in
 *  front and lower at the nape. */
const shapeAt = (on: number): Shape => ({
  crown: (y) => mix(smoothly(ALONE, y), smoothly(ON_HEAD, y), on),
  edge: (a) => 22.5 + 3.5 * on * Math.cos(a),
  lean: mix(0.3, 1, on),
  size: mix(0.6, 1, on),
});
const CUFF = { foot: -0.7, top: 9.5, thick: 3, ribs: 34 } as const;

const onCrown = (shape: Shape, a: number, k: number, inside = 0): Spot => {
  const y = TOP - (TOP - shape.edge(a)) * k ** 1.6;
  return roundHead(
    a,
    Math.max(0, shape.crown(y) - inside),
    y - (k < 0.4 ? inside : 0),
  );
};
/** On its cuff, `t` up from its foot; out by so much of its thickness. */
const onCuff = (shape: Shape, a: number, t: number, out: number): Spot => {
  const foot = shape.edge(a) + CUFF.foot,
    y = foot + (CUFF.top - CUFF.foot) * t,
    rib = 0.3 * Math.cos(CUFF.ribs * a);
  return roundHead(
    a,
    mix(shape.crown(foot), shape.crown(y), shape.lean) +
      out * (CUFF.thick + rib),
    y,
  );
};
/** Wool folded over: round at its foot and its top. */
const FOLD = along(25, (k): readonly [t: number, out: number] => {
  const a = -Math.PI / 2 - k * 2 * Math.PI,
    round = (x: number) => Math.sign(x) * Math.abs(x) ** 0.7;
  return [
    0.5 - 0.5 * round(Math.cos(a + Math.PI / 2)),
    0.3 - 0.7 * round(Math.sin(a + Math.PI / 2)),
  ];
});
const cuffMesh = (shape: Shape) =>
  sheet(
    FOLD.map(([t, out]) => ringOf(ROUND, (a) => onCuff(shape, a, t, out))),
    true,
  );
/** A ball of wool, a tuft at each of so many places all over it; its foot is
 *  sewn flat on the crown. */
const POM = { middle: 55, half: 8.3, tuft: 1.8, tufts: 26 } as const,
  TUFTS = along(POM.tufts, (k): Spot => {
    const up = 0.96 - 1.92 * k,
      a = k * (POM.tufts - 1) * 2.4,
      far = Math.sqrt(1 - up * up);
    return [far * Math.sin(a), up, far * Math.cos(a)];
  });
const onPompom = (a: number, down: number): Spot => {
  const way: Spot = [
      Math.sin(down) * Math.sin(a),
      Math.cos(down),
      Math.sin(down) * Math.cos(a),
    ],
    near = Math.max(
      ...TUFTS.map((it) => it[0] * way[0] + it[1] * way[1] + it[2] * way[2]),
    ),
    // (Round on top, a furrow where two meet.)
    apart = Math.min(1, Math.acos(Math.min(1, near)) / 0.46),
    far = POM.half + POM.tuft * Math.sqrt(1 - apart * apart);
  return [
    way[0] * far,
    Math.max(TOP - THICK / 2, POM.middle + way[1] * far),
    way[2] * far,
  ];
};
const pompom: Piece = {
  ...{ name: "pompom", fluffy: true, look: POMPOM },
  mesh: sheet(
    along(40, (k) => ringOf(72, (a) => onPompom(a, k * Math.PI))),
    true,
  ),
};
/** So far from lying alone (0) to a head (1). */
function hat(on: number): Thing {
  const shape = shapeAt(on);
  const seams = along(8, (k) => (k * 7 * Math.PI) / 4).map((a): Mark => ({
      on: "crown",
      line: along(24, (k) => onCrown(shape, a, 0.12 + 0.7 * k)),
      ...{ color: SEAM, wide: 1.8, much: 0.8 },
    })),
    // (In the furrow between two ribs.)
    ribs = along(CUFF.ribs, (k) => k * (CUFF.ribs - 1)).map((i): Mark => {
      const a = ((i + 0.5) / CUFF.ribs) * 2 * Math.PI;
      return {
        on: "cuff",
        line: along(8, (k) => onCuff(shape, a, 0.16 + 0.68 * k, 1.05)),
        ...{ color: RIB, wide: 1.2, much: 0.9 },
      };
    });
  return {
    unit: HEAD_UNIT * shape.size,
    ink: { color: INK, wide: 1.45, inner: 1.2 },
    pieces: [
      {
        ...{ name: "crown", look: RUST },
        mesh: insideOut(
          sheet(
            [
              ...along(28, (k) => ringOf(ROUND, (a) => onCrown(shape, a, k))),
              ...along(22, (k) =>
                ringOf(ROUND, (a) => onCrown(shape, a, 1 - k, THICK)),
              ),
            ],
            true,
          ),
        ),
        paints: ([x, y, z]) =>
          Math.hypot(x, z) < shape.crown(y) - THICK * 0.6 && y < TOP - 1.2
            ? LINING
            : undefined,
      },
      { name: "cuff", look: WOOL, mesh: cuffMesh(shape) },
      pompom,
    ],
    marks: [...seams, ...ribs],
    weight: [0, 34, 0],
    grips: {
      ...{ skull: [0, 0, 0], pompom: [0, POM.middle, 0] },
      brow: onCuff(shape, 0, 0.5, 1),
      ...{ nape: onCuff(shape, Math.PI, 0.5, 1) },
    },
  };
}
/** Alone, as it lies, or stretched so far toward a head: 0 to 1. */
export const knitHat = (stretched = 0) => hat(stretched);
/** On its head, slid so far (things/head.ts). */
export const knitHatWorn = (slid?: Slid) =>
  worn(hat(1), (a) => onCuff(shapeAt(1), a, 0.04, 0.5), slid);
