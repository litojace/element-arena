/** Coilemur's birthday hat, as episode 3's cast/party-hat.ts draws it, about
 *  its brim's middle: a cone of striped paper, a pompom, a thin elastic. */
import { along, ball, curve, lathe, rod, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";

const HALF = 17,
  TALL = 36,
  THICK = 0.5,
  /** The cone ends under its pompom, this far up. */
  TIP = 0.95 * TALL;
const paper = (flat: string, shade: string): Look => ({
  ...{ flat, shade, shadeAt: 0.02, soft: 0.42 },
});
/** Each stripe, and how far up it goes. */
const STRIPES = [
  { look: paper("#ffd866", "#b98532"), to: 0.055 * TALL },
  { look: paper("#ff7391", "#a83a5b"), to: 0.24 * TALL },
  { look: paper("#fff3da", "#b8968a"), to: 0.45 * TALL },
  { look: paper("#58c9cf", "#2f7f8c"), to: 0.64 * TALL },
  { look: paper("#fff3da", "#b8968a"), to: 0.82 * TALL },
  { look: paper("#ffc83d", "#b57f28"), to: TALL },
];
const INSIDE = paper("#e3c39a", "#a87f5a"),
  POMPOM: Look = {
    ...{ flat: "#ffd054", shade: "#d69a2a", light: "#fff3c4" },
    ...{ shadeAt: -0.05, lightAt: 0.82, soft: 0.15 },
  },
  ELASTIC: Look = { flat: "#fff3da", shade: "#cbb393" };
const halfAt = (y: number) => HALF * (1 - y / TALL);
type Bent = (spot: Spot) => Spot;

/** Tufts all round a ball: a pompom, not a bead. */
const tufts: Spot[] = [
  ...Array.from({ length: 14 }, (_, i): Spot => {
    const up = 1 - (2 * (i + 0.5)) / 14,
      a = i * 2.4,
      far = Math.sqrt(1 - up * up);
    return [far * Math.sin(a), up, far * Math.cos(a)];
  }),
];
/** Its elastic, from one side of the brim to the other. */
const LOOPS = {
  hanging: curve<Spot>(
    [-16.6, 0.4, 0],
    [-9, -27, 5],
    [12, -31, 3],
    [16.6, 0.4, 0],
  ),
  /** On what it stands on, before its brim. */
  standing: curve<Spot>(
    [-16.6, 0.5, 1],
    [-22, 0.5, 30],
    [14, 0.5, 36],
    [16.6, 0.5, 1],
  ),
  /** On what it lies on, its right side down. */
  lying: curve<Spot>(
    [-16.6, 0.4, 0],
    [-10, -13, 5],
    [20, -24, 9],
    [16.6, 0.4, 0],
  ),
} as const;
const pieces = (loop: keyof typeof LOOPS, bent?: Bent): Piece[] => [
  {
    ...{ name: "cone", place: bent, look: STRIPES[0].look },
    mesh: lathe([
      ...along(26, (k): [number, number] => [halfAt(k * TIP), k * TIP]),
      ...along(14, (k): [number, number] => [
        Math.max(0.2, halfAt((1 - k) * TIP) - THICK),
        (1 - k) * TIP,
      ]),
      [HALF, 0],
    ]),
    paints: ([x, y, z]) =>
      Math.hypot(x, z) < halfAt(y) - THICK / 2
        ? INSIDE
        : STRIPES.find(({ to }) => y <= to)!.look,
  },
  ...tufts.map(([x, y, z], i): Piece => ({
    ...{ name: `tuft ${i}`, body: "pompom", place: bent, look: POMPOM },
    mesh: ball([2.9, 2.9, 2.9], [3.5 * x, TALL + 2 + 3.5 * y, 3.5 * z], 10),
  })),
  {
    ...{ name: "elastic", place: bent, look: ELASTIC },
    ...{ thin: true, gives: true, mesh: rod(along(30, LOOPS[loop]), 0.4) },
  },
];
/** Sat on: its brim out of round, its upper half folded over in a crease. */
const crumple: Bent = ([x, y, z]) => {
  const over = Math.max(0, y - 13),
    a = Math.min(1, over / 5) * 1.05,
    // (The paper bulges where it folds.)
    fold = 1 + 0.22 * Math.exp(-(((y - 13) / 3.5) ** 2)),
    low = Math.max(0, 1 - y / 13);
  const [side, near] = [
    x * fold * (1 + 0.1 * low),
    z * fold * (1 - 0.24 * low),
  ];
  return [
    side * Math.cos(a) + over * Math.sin(a),
    Math.min(y, 13) + over * Math.cos(a) - side * Math.sin(a) * 0.7,
    near + 1.4 * low * Math.sin(side / 3.2),
  ];
};
const INK = "#4a2c10",
  common = {
    ...{ unit: 0.5 / 0.85, ink: { color: INK, wide: 1.7, inner: 1.1 } },
  };
const whole = (loop: keyof typeof LOOPS): Thing => ({
  ...{ ...common, pieces: pieces(loop) },
  // (A shell of paper: a third of the way up, and its pompom.)
  weight: [0, 14, 0],
  grips: { brim: [0, 0, 0], pompom: [0, TALL + 2, 0], middle: [0, 14, 9] },
});
/** In the air or in a paw: its elastic hangs. */
export const birthdayHat = whole("hanging");
export const birthdayHatStanding = whole("standing");
export const birthdayHatLying = whole("lying");
export const birthdayHatCrumpled: Thing = {
  ...{ ...common, pieces: pieces("standing", crumple) },
  weight: [3, 11, 0],
  grips: { brim: [0, 0, 0], middle: [0, 11, 11] },
};
