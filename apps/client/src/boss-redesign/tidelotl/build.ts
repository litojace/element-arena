// Tidelotl's skeleton in the redesign: where each piece hangs in each view.
// The gills, legs and tail are single drawings that turn at their joints, so
// a pose is a few angles, not a drawing of its own.
import { moved, mul, scaled, turned, type Affine } from "../kit/affine";
import { DEG, VIEWS, add, vec, type Pt, type Vec } from "../kit/view";
import { frondTip } from "./gill";
import { LEG } from "./legs";
import { onHead, pearlLie } from "./place";
import { HEAD_VIEWS, JOINTS, MOUTH, PEARL } from "./shape";
import type { LotlBuild, LotlFrond, LotlGill, LotlSide } from "./skeleton";
import { LEAF, STALK } from "./tail";
import { TEMPER } from "./temper";

const NONE = scaled(1);

// ── gills ──
/** Root on the head, the way it points (degrees, clockwise from right), its length, and whether it is before the head. */
type Place = [x: number, y: number, way: number, long: number, front: boolean];
/** Per view: the three on the right of the picture, then on its left. */
const GILLS: [Place[], Place[]][] = [
  mirrored([
    [72, -38, -47, 1, false],
    [84, -6, -12, 1, false],
    [80, 24, 20, 0.96, false],
  ]),
  [
    [
      [60, -48, -60, 0.92, false],
      [78, -20, -26, 0.86, false],
      [82, 8, 6, 0.74, false],
    ],
    [
      [-60, -34, -138, 1.04, true],
      [-72, -6, -168, 1.06, true],
      [-66, 20, 166, 0.98, true],
    ],
  ],
  [
    [[-14, -60, -98, 0.8, false]],
    [
      [-34, -34, -128, 1.04, true],
      [-45, -6, -163, 1.08, true],
      [-39, 20, 169, 0.98, true],
    ],
  ],
  [
    [
      [52, -36, -50, 1, true],
      [62, -6, -14, 1, true],
      [56, 22, 18, 0.94, true],
    ],
    [
      [-62, -42, -126, 0.96, false],
      [-80, -14, -158, 0.96, false],
      [-78, 14, 172, 0.86, false],
    ],
  ],
  mirrored([
    [66, -36, -46, 1, true],
    [78, -6, -13, 1, true],
    [72, 22, 19, 0.96, true],
  ]),
];
function mirrored(right: Place[]): [Place[], Place[]] {
  return [
    right,
    right.map(([x, y, way, long, front]) => [-x, y, 180 - way, long, front]),
  ];
}
/** Whose gills are on its far side, by view: set back in the shade. */
const FAR: (LotlSide | undefined)[] = [undefined, "L", "L", "R", undefined];
const SHADE = 0xcfb4d2;
/** A drawing that grows along +x, laid along a way, right side up. */
const along = (way: number, long: number, thick = 1): Affine =>
  Math.cos(way) < 0
    ? mul(turned(way - Math.PI), scaled(-long, thick))
    : mul(turned(way), scaled(long, thick));

function frond(view: number, side: LotlSide, i: LotlGill): LotlFrond | null {
  const it = GILLS[view][side === "L" ? 0 : 1][i];
  if (!it) return null;
  const [x, y, way, long, front] = it;
  return {
    piece: `gill_${i}`,
    x,
    y,
    front,
    over: true,
    // The lowest nearest: each lies over the one above.
    z: (front ? 0.5 : -0.5) + i * 0.1,
    base: along(way * DEG, long),
    down: Math.cos(way * DEG) < 0 ? -1 : 1,
    shade: FAR[view] === side ? SHADE : undefined,
  };
}
const FRONDS = VIEWS.map((_, view) => ({
  L: ([0, 1, 2] as const).map((i) => frond(view, "L", i)),
  R: ([0, 1, 2] as const).map((i) => frond(view, "R", i)),
}));
const gillTip = FRONDS.map(({ L }): Pt => {
  const { x, y, base } = L[0]!,
    tip = frondTip(0);
  return {
    x: x + base[0] * tip.x + base[2] * tip.y,
    y: y + base[1] * tip.x + base[3] * tip.y,
  };
});

// ── tail ──
type Curve = [Vec, Vec, Vec];
const curve = (middle: Vec, tip: Vec): Curve => [vec(0, 0, 0), middle, tip];
/** At rest it swings out to where each view shows it. */
const REST: Curve[] = [
  curve(vec(62, 10, -44), vec(132, 20, -26)),
  curve(vec(-14, 9, -58), vec(-54, 20, -108)),
  curve(vec(0, 9, -60), vec(0, 18, -128)),
  curve(vec(16, 16, -58), vec(58, 40, -104)),
  curve(vec(48, 22, -50), vec(124, 48, -58)),
];
const POSES: Record<string, Curve> = {
  up: curve(vec(14, 40, -52), vec(34, 104, -38)),
  out: curve(vec(4, 6, -72), vec(8, 12, -146)),
  curl: curve(vec(34, 6, -52), vec(86, 10, -40)),
  flop: curve(vec(26, -22, -50), vec(74, -28, -52)),
};
const tailCurve = (view: number, pose: string) => POSES[pose] ?? REST[view];
/** The point of a tail's curve `t` of the way along. */
const at = ([a, b, c]: Curve, t: number): Vec =>
  add(
    add(
      vec(a.x * (1 - t) ** 2, a.y * (1 - t) ** 2, a.z * (1 - t) ** 2),
      b,
      2 * (1 - t) * t,
    ),
    c,
    t * t,
  );
/** From one joint to the next on screen: its way, and its share of the drawing's length. */
function stretch(view: number, from: Vec, to: Vec, drawn: number) {
  const [a, b] = [VIEWS[view].at(from), VIEWS[view].at(to)],
    long = Math.hypot(b.x - a.x, b.y - a.y) / drawn;
  return {
    way: Math.atan2(b.y - a.y, b.x - a.x),
    long: Math.max(0.45, long),
    // Coming at us it looks shorter, and a little narrower.
    thick: 0.8 + 0.2 * Math.min(1, long),
  };
}
const BEND = 0.42;
const tails = new Map<string, { stalk: Affine; joint: Affine; leaf: Affine }>();
function tailOf(view: number, pose: string) {
  const key = `${view}${pose}`;
  let it = tails.get(key);
  if (!it) {
    const line = tailCurve(view, pose),
      stalk = stretch(view, at(line, 0), at(line, BEND), STALK),
      leaf = stretch(view, at(line, BEND), at(line, 1), LEAF),
      reach = STALK * stalk.long;
    it = {
      stalk: along(stalk.way, stalk.long, stalk.thick),
      joint: moved(Math.cos(stalk.way) * reach, Math.sin(stalk.way) * reach),
      leaf: along(leaf.way, leaf.long, leaf.thick),
    };
    tails.set(key, it);
  }
  return it;
}

// ── legs ──
/** From the hip to the foot, `side` 1 on its left. */
const FEET: Record<string, (side: number, front: boolean) => Vec> = {
  stand: (s, front) => vec(s * 8, -27, front ? 6 : -2),
  paddle: (s) => vec(s * 16, -16, -20),
  splay: (s, front) => vec(s * 34, -18, front ? 18 : -14),
  up: (s) => vec(s * 27, 24, 16),
};

const parts = VIEWS.map((V) =>
  Object.fromEntries(Object.entries(JOINTS).map(([k, p]) => [k, V.at(p)])),
);

export const BUILD: LotlBuild = {
  at: parts,
  headYaw: HEAD_VIEWS.map((v) => v.yaw),
  tailCurve,
  fin: () => 1,
  tail(view, pose, wag) {
    const { x, y } = parts[view].tail,
      { stalk, joint, leaf } = tailOf(view, pose),
      root = mul(moved(x, y), turned(wag * 0.7));
    return [
      {
        key: "leaf",
        piece: "leaf",
        m: mul(root, mul(joint, mul(turned(wag * 0.8), leaf))),
      },
      { key: "tail", piece: "stalk", m: mul(root, stalk) },
    ];
  },
  leg(view, side, fb, pose) {
    const hip = parts[view]["leg" + fb + side],
      foot = VIEWS[view].turn(FEET[pose](side === "L" ? 1 : -1, fb === "F")),
      long = Math.hypot(foot.x, foot.y),
      sideways = view > 0 && view < 4 && pose !== "splay";
    return {
      key: `leg${fb}${side}`,
      piece: sideways ? "legSide" : "leg",
      m: mul(
        moved(hip.x, hip.y),
        mul(
          turned(Math.atan2(-foot.x, -foot.y)),
          scaled(1, Math.max(0.72, long / LEG)),
        ),
      ),
    };
  },
  gill: (view, side, i) => FRONDS[view][side][i],
  hot: (piece) => `${piece}_hot`,
  face(view, P) {
    if (view > 2) return [];
    return [
      { key: "mouth", piece: `mouth_${view}_${P.mouth}`, m: NONE },
      { key: "eyes", piece: `eyes_${view}_${P.expr}`, m: NONE },
      { key: "pearl", piece: `pearl_${view}`, m: moved(...pearlAt(view)) },
    ];
  },
  pearl: VIEWS.map((_, view) => {
    const [x, y] = pearlAt(view),
      { ball } = pearlLie(view);
    return { x: x + ball.x, y: y + ball.y, seen: view < 3 };
  }),
  mouth: VIEWS.map((_, view) => onHead(view, 0, MOUTH.y(0))),
  gillTip,
  temper: TEMPER,
};
function pearlAt(view: number): [number, number] {
  const p = onHead(view, PEARL.x, PEARL.y);
  return [p.x, p.y];
}
