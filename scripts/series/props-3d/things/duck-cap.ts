/** Pyranda's rain cap, a rubber duck's head, as the game draws it
 *  (rainy-day/props/duck-cap.ts), worn: 0 is the middle of the skull under it,
 *  so that turned about there it slides over the head. */
import { along, curve, insideOut, rod, sheet, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";
import {
  HEAD_UNIT,
  ringOf,
  roundHead,
  smoothly,
  worn,
  type Slid,
} from "./head";

const RUBBER: Look = {
    ...{ flat: "#ffd23f", shade: "#d1931f", light: "#ffe795" },
    ...{ shadeAt: 0.2, lightAt: 0.88, soft: 0.42 },
  },
  LINING: Look = { flat: "#c98a1c", shade: "#8f5c12" },
  BILL: Look = {
    ...{ flat: "#ff9a3a", shade: "#c9621f", light: "#ffc58c" },
    ...{ shadeAt: 0.12, lightAt: 0.9, soft: 0.3 },
  },
  EYE: Look = { flat: "#4a1410", shade: "#4a1410" },
  SHINE: Look = { flat: "#ffffff", shade: "#ffffff" };
/** Half as wide as it is at which height: a full crown that flares at its
 *  edge, a little off the skull. */
const CROWN = [
  ...([
    [52, 0],
    [51.2, 8],
    [48.5, 16],
    [44, 23.5],
  ] as const),
  ...([
    [37, 28],
    [30, 31],
    [27, 33.4],
    [23, 38],
    [19, 41.5],
  ] as const),
] as const;
const TOP = CROWN[0][0],
  THICK = 1.3,
  ROUND = 128;
/** Its edge: over the brow in front, lower at the nape. */
const edgeAt = (a: number) => 23 + 4 * Math.cos(a);
const crownRow = (k: number, inside = 0) =>
  ringOf(ROUND, (a) => {
    // (Closer rows where it rounds over.)
    const y = TOP - (TOP - edgeAt(a)) * k ** 1.6;
    return roundHead(
      a,
      Math.max(0, smoothly(CROWN, y) - inside),
      y - (k < 0.4 ? inside : 0),
    );
  });

/** Its eyes, printed on it: how far round, how high, and their size. */
const EYES = { round: 0.47, y: 37, half: [3.8, 4.5] } as const;
function eyeOn([x, y, z]: Spot): Look | undefined {
  if (z < 0) return;
  const far = Math.hypot(x, z),
    side = Math.sign(x),
    off = (Math.abs(Math.atan2(x, z)) - EYES.round) * far * side,
    [wide, tall] = EYES.half,
    up = y - EYES.y;
  if (Math.hypot(off / wide, up / tall) > 1) return;
  // (The light comes from the picture's left on both.)
  return Math.hypot(off + 1.1, up - 1.6) < 1.35 ? SHINE : EYE;
}
/** Its bill: `u` across it (-1 to 1), `v` out from the crown. */
const BILL_WIDE = 0.86,
  BILL_LONG = 23;
function onBill(u: number, v: number, up: 1 | -1): Spot {
  const a = u * BILL_WIDE,
    y = edgeAt(a) + 2.4,
    root = roundHead(a, smoothly(CROWN, y) - 1.6, y),
    // Rounded at its corners, broad in front.
    long = BILL_LONG * (1 - Math.abs(u) ** 2.6) ** 0.5,
    out = (long * v) / BILL_LONG,
    thick = 1.5 * Math.sqrt(Math.max(0, 1 - v ** 6)) * (1 - 0.3 * v);
  return [
    root[0] * (1 + 0.1 * v * (1 - u * u)),
    // It dips, and is hollow like a duck's.
    y - 1 - 9 * out ** 1.4 + 1.2 * v * (1 - v) * 4 * (1 - u * u) + up * thick,
    root[2] + long * v,
  ];
}
const BILL_ACROSS = 41,
  BILL_OUT = 17;
const bill = sheet(
  along(2 * BILL_OUT, (k) => {
    const under = k > 0.5,
      v = under ? 2 * (1 - k) : 2 * k;
    return along(BILL_ACROSS, (u) =>
      onBill(1.998 * u - 0.999, Math.min(1, v), under ? -1 : 1),
    );
  }),
);
/** Three soft feathers, curled over one way. */
const TUFT = [
  { to: [7, 60, -5], over: [-1, 63.5, 1], half: 3.1 },
  { to: [-6, 59, 4], over: [-5, 58, 2.4], half: 2.4 },
  { to: [4.6, 56, 3.4], over: [3, 57, 2], half: 2.2 },
] as const;
const pieces: Piece[] = [
  {
    ...{ name: "crown", look: { ...RUBBER, inside: LINING.flat } },
    mesh: insideOut(
      sheet(
        [
          ...along(30, (k) => crownRow(k)),
          ...along(24, (k) => crownRow(1 - k, THICK)),
        ],
        true,
      ),
    ),
    paints: (spot) => {
      const [x, y, z] = spot,
        half = smoothly(CROWN, y) - THICK * 0.6;
      return Math.hypot(x, z) < half && y < TOP - 1.2 ? LINING : eyeOn(spot);
    },
  },
  { name: "bill", mesh: bill, look: BILL },
  ...TUFT.map(({ to, over, half }, i): Piece => ({
    ...{ name: `feather ${i}`, body: "crown", look: RUBBER },
    mesh: rod(
      along(18, curve<Spot>([to[0] * 0.15, 50.4, to[2] * 0.4], over, over, to)),
      (k) => half * (1 - k ** 3 * 0.55) * (0.75 + k * (1 - k)),
    ),
  })),
];
export const duckCap: Thing = {
  ...{ unit: HEAD_UNIT, pieces },
  ink: { color: "#4a1410", wide: 1.45, inner: 1.1 },
  // (A shell: near its upper half, and a little ahead for its bill.)
  weight: [0, 36, 4],
  grips: {
    ...{ skull: [0, 0, 0], bill: [0, 22, 46] },
    ...{ top: [0, 52, 0], nape: [0, 19, -41] },
  },
};
/** On its head, slid so far (things/head.ts). */
export const duckCapWorn = (slid?: Slid) =>
  worn(
    duckCap,
    (a) => roundHead(a, smoothly(CROWN, edgeAt(a)), edgeAt(a)),
    slid,
  );
