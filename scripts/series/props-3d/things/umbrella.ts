/** The pink umbrella of episode 3, rolled up, held by the middle of its cloth:
 *  its tip up, its wooden crook down. */
import {
  along,
  ball,
  curve,
  lathe,
  rod,
  sheet,
  type Spot,
} from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import { ROOF_UNIT, roofInk } from "./roof-ink";

const NYLON: Look = {
    ...{ flat: "#ea5b93", shade: "#a02f66", light: "#ff9ac0" },
    ...{ shadeAt: 0.12, lightAt: 0.72, soft: 0.36, inside: "#7d2350" },
  },
  FOLD: Look = { ...NYLON, flat: "#d84a83", light: "#ee7cab" },
  STRAP: Look = { flat: "#ffd866", shade: "#d79c2a", shadeAt: 0, soft: 0.15 },
  WOOD: Look = {
    ...{ flat: "#c98f4d", shade: "#8d5a27", light: "#e4b57a" },
    ...{ shadeAt: 0, lightAt: 0.8, soft: 0.2 },
  },
  STEEL: Look = { flat: "#dfe5f0", shade: "#8f98b2", shadeAt: 0, soft: 0.2 };

const RIBS = 6,
  ROUND = 96;
/** Half as wide at that height: it swells to where its ribs end. */
const halfAt = (y: number) => 10.6 * Math.max(0, (40 - y) / 66) ** 0.62;
/** Each fold lies over the next one, and winds a little. */
function foldAt(k: number, y: number) {
  const on = (k * RIBS + (40 - y) / 60 + 10) % 1;
  return { on, out: 0.9 + 0.12 * on ** 0.7 };
}
const wound = (k: number, y: number): Spot => {
  const a = 2 * Math.PI * k,
    far = halfAt(y) * foldAt(k, y).out;
  return [far * Math.sin(a), y, far * Math.cos(a)];
};
const cloth: Piece = {
    name: "cloth",
    mesh: sheet(
      [...along(34, (k) => -25 + 64.9 * k)]
        .toReversed()
        .map((y, i) =>
          Array.from({ length: ROUND }, (_, j) => {
            // (Its lower edge goes from rib to rib in points.)
            const { on } = foldAt(j / ROUND, -25),
              low = i === 33 ? -25 - 3.8 * Math.sin(Math.PI * on) : y,
              spot = wound(j / ROUND, y);
            return [spot[0], low, spot[2]] as const;
          }),
        )
        .toReversed(),
      true,
    ),
    look: NYLON,
    paints: ([x, y, z]) => {
      const k = Math.atan2(x, z) / (2 * Math.PI) + 1;
      return foldAt(k, y).on < 0.36 ? FOLD : undefined;
    },
  },
  strap: Piece = {
    ...{ name: "strap", look: STRAP, thin: true },
    mesh: lathe([
      ...([
        [8, -10],
        [9.9, -9.7],
        [9.7, -6.1],
        [8, -5.8],
      ] as const),
    ]),
  },
  crook: Piece = {
    ...{ name: "crook", look: WOOD },
    mesh: rod(
      [
        ...along(4, (k): Spot => [0, -14 - 30 * k, 0]),
        ...along(
          16,
          curve<Spot>([0, -46, 0], [0, -56, 0], [-16, -59, 0], [-16, -46, 0]),
        ),
      ],
      3.2,
    ),
  },
  end: Piece = {
    ...{ name: "crook's end", body: "crook", look: WOOD },
    mesh: ball([3.2, 3.2, 3.2], [-16, -46, 0], 12),
  },
  tip: Piece = {
    ...{ name: "tip", look: STEEL, thin: true },
    mesh: lathe([
      ...([
        [0, 36],
        [2.6, 36],
        [2.2, 40],
        [1.7, 47],
        [0, 48],
      ] as const),
    ]),
  };
const DEG = Math.PI / 180;
export const umbrella: Thing = {
  ...{ unit: ROOF_UNIT, ink: roofInk(2.8, 2) },
  pieces: [cloth, strap, crook, end, tip],
  marks: [
    // (Where each fold ends over the next.)
    ...Array.from({ length: RIBS }, (_, rib): Mark => ({
      ...{ on: "cloth", color: "#0d0d0f", wide: 1.5, much: 0.55 },
      line: along(30, (k): Spot => {
        const y = 33 - 58 * k;
        return wound((rib - 0.005) / RIBS - (40 - y) / 60 / RIBS, y);
      }),
    })),
    {
      ...{ on: "cloth", color: "#ffffff", wide: 1.9, much: 0.5 },
      line: along(10, (k): Spot => {
        const y = 14 - 16 * k,
          far = halfAt(y) * 1.03;
        return [far * Math.sin(-34 * DEG), y, far * Math.cos(-34 * DEG)];
      }),
    },
  ],
  weight: [0, -8, 0],
  grips: {
    ...{ cloth: [0, 0, 0], tip: [0, 47, 0], crook: [-8, -55.4, 0] },
    neck: [0, -36, 0],
  },
};
