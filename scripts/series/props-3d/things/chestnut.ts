/** Pyranda's chestnut, whole or with a bite gone, as props/chestnuts.ts and
 *  props/bitten.ts draw it from the front, in their units: glossy, a point on
 *  top, its pale foot below. */
import {
  along,
  curve,
  insideOut,
  lathe,
  moved,
  type Spot,
} from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";

export const NUT_INK = "#3d1a0e";
type Flat = readonly [number, number];
/** From the middle of its foot up to its point. */
const PROFILE: Flat[] = [
  ...along(14, (k) =>
    curve<Flat>(
      [-8.6, -2.6],
      [-7.6, -7.8],
      [7.6, -7.8],
      [8.6, -2.6],
    )(0.5 + k / 2),
  ),
  ...along(20, curve<Flat>([8.6, -2.6], [9, 2.6], [4.6, 6.4], [0, 8.6])).slice(
    1,
  ),
];
/** Toward us it is less thick than wide. */
const DEEP = 0.84;
const SKIN: Look = {
    ...{ flat: "#a85a2a", shade: "#6b3114", shadeAt: 0.3, soft: 0.45 },
    gloss: {
      ...{ from: [-0.56, -0.24], to: [-0.4, -0.5] },
      ...{ wide: 0.19, color: "#ffffff", much: 0.85 },
    },
  },
  FOOT: Look = {
    ...{ flat: "#ecc899", shade: "#d3a570", shadeAt: -0.6, soft: 0.15 },
  };
/** Its foot comes up a little in front, where one sees it. */
const isFoot = ([, y, z]: Spot) => y < -3.6 + 0.21 * z;
export const nutPiece = (
  name: string,
  place?: (spot: Spot) => Spot,
): Piece => ({
  ...{ name, place, mesh: lathe(PROFILE, DEEP), look: SKIN },
  paints: (spot) => (isFoot(spot) ? FOOT : undefined),
});

/** Teeth: where in its outline, and how far round. */
const TEETH = [
    [7.4, 4.8, 4.1],
    [2.9, 8.4, 3.3],
  ] as const,
  /** They leave more of its pale inside to be seen toward us. */
  OPENS = 0.23,
  BACK = 6;
const toothHalf = (r: number, z: number) => r + OPENS * (z + BACK);
const isLeft = ([x, y, z]: Spot) =>
  TEETH.every(([cx, cy, r]) => Math.hypot(x - cx, y - cy) > toothHalf(r, z));
function isInNut([x, y, z]: Spot) {
  const next = PROFILE.findIndex(([, up]) => up > y);
  if (next < 1) return false;
  const [[a, low], [b, high]] = [PROFILE[next - 1], PROFILE[next]];
  return (
    Math.hypot(x, z / DEEP) < a + ((b - a) * (y - low)) / (high - low || 1)
  );
}
const FLESH: Look = {
  ...{ flat: "#fbe3b4", shade: "#eac68c", shadeAt: -0.1, soft: 0.05 },
};
type Tooth = (typeof TEETH)[number];
const THROUGH = 9;
const toothSide = ([, , r]: Tooth) =>
  [-THROUGH, THROUGH].map((z) => [toothHalf(r, z), z] as const);
/** Its axis goes through the nut, toward us. */
const throughNut =
  ([cx, cy]: Tooth) =>
  ([x, y, z]: Spot): Spot => [cx + x, cy - z, y];
/** What each tooth takes, as a solid of its own. */
const teethSolids = TEETH.map((tooth) =>
  moved(
    lathe([[0, -THROUGH], ...toothSide(tooth), [0, THROUGH]]),
    throughNut(tooth),
  ),
);
const bite = (tooth: Tooth, i: number): Piece => ({
  ...{ name: `bite ${i}`, look: FLESH },
  mesh: moved(insideOut(lathe(toothSide(tooth))), throughNut(tooth)),
  keeps: (spot) =>
    isInNut(spot) &&
    TEETH.every(
      ([ox, oy, or], j) =>
        j === i ||
        Math.hypot(spot[0] - ox, spot[1] - oy) > toothHalf(or, spot[2]),
    ),
});

const skin = nutPiece("nut"),
  common = {
    unit: 1 / 1.7,
    ink: { color: NUT_INK, wide: 1.8, inner: 1.2 },
    grips: {
      ...{ "left side": [-8.6, -1.5, 0], "right side": [8.6, -1.5, 0] },
      ...{ point: [0, 8.6, 0], foot: [0, -6.5, 0] },
    },
  } satisfies Omit<Thing, "pieces">;
export const chestnut: Thing = { ...common, pieces: [skin] };
/** The middle of what the bite left. */
function leftOver(): Spot {
  const sum = [0, 0, 0, 0];
  for (let x = -9; x <= 9; x += 0.5)
    for (let y = -7; y <= 9; y += 0.5)
      for (let z = -8; z <= 8; z += 0.5)
        if (isInNut([x, y, z]) && isLeft([x, y, z]))
          [x, y, z, 1].forEach((v, k) => (sum[k] += v));
  return [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]];
}
export const chestnutBitten: Thing = {
  ...common,
  cutBy: teethSolids,
  weight: leftOver(),
  pieces: [{ ...skin, keeps: isLeft }, ...TEETH.map(bite)],
};
