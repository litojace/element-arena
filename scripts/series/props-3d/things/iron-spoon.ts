/** Coilemur's iron spoon of episode 3, by its neck, its bowl up. (Cindrake's
 *  wooden one is another: spoon-3d/.) */
import { along, sheet, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";
import { ROOF_UNIT, roofInk } from "./roof-ink";

const STEEL: Look = {
    ...{ flat: "#c9d2e2", shade: "#7f89a3", light: "#ffffff" },
    ...{ shadeAt: 0, lightAt: 0.86, soft: 0.16 },
  },
  HOLLOW: Look = {
    ...{ flat: "#a3adc5", shade: "#717b97", light: "#eef2fa" },
    ...{ shadeAt: 0.25, lightAt: 0.93, soft: 0.2 },
  };
const BOWL = { y: 15, wide: 9.6, tall: 13, deep: 5.4, lip: 0.8 } as const,
  ROUND = 48;
/** `k` from the bowl's middle to its lip, so deep there. */
const row = (k: number, deep: number) =>
  Array.from({ length: ROUND }, (_, i): Spot => {
    const a = (i / ROUND) * 2 * Math.PI;
    return [
      k * BOWL.wide * Math.sin(a),
      BOWL.y + k * BOWL.tall * Math.cos(a),
      deep,
    ];
  });
const deepAt = (k: number) => -BOWL.deep * Math.sqrt(1 - Math.min(1, k) ** 2);
const bowl: Piece = {
    ...{ name: "bowl", body: "spoon", look: STEEL },
    mesh: sheet(
      [
        ...along(10, (k) =>
          row(Math.sin((k * Math.PI) / 2), deepAt(Math.sin((k * Math.PI) / 2))),
        ),
        row(1, BOWL.lip),
        row(0.86, BOWL.lip),
        ...along(9, (k) => 0.84 * Math.cos((k * Math.PI) / 2)).map((k) =>
          row(k, deepAt(k / 0.86) * 0.78),
        ),
      ],
      true,
    ),
    paints: ([x, y, z]) => {
      const far = Math.hypot(x / BOWL.wide, (y - BOWL.y) / BOWL.tall);
      return far < 0.85 && z > deepAt(far) * 0.93 + 0.1 ? HOLLOW : undefined;
    },
  },
  /** Half as wide, half as thick and how far toward us, down from the bowl. */
  handle: Piece = {
    ...{ name: "handle", body: "spoon", look: STEEL },
    mesh: sheet(
      along(24, (k) => k)
        .map((k) => {
          const y = 5 - 40 * k,
            end = k > 0.93 ? Math.sqrt(1 - ((k - 0.93) / 0.075) ** 2) : 1,
            wide = (1.5 + 1.5 * k ** 1.5) * end,
            thick = 1.1 * end,
            near = -3.4 * (1 - k) ** 4 + 1.6 * Math.sin(Math.PI * k);
          return Array.from({ length: 16 }, (_, i): Spot => {
            const a = (i / 16) * 2 * Math.PI;
            return [wide * Math.sin(a), y, near + thick * Math.cos(a)];
          });
        })
        .toReversed(),
      true,
    ),
  };
export const ironSpoon: Thing = {
  ...{ unit: ROOF_UNIT, ink: roofInk(2.7, 1.7) },
  pieces: [bowl, handle],
  weight: [0, 4, -1.5],
  grips: { neck: [0, 0, 0], handle: [0, -24, 1], end: [0, -35, 0] },
};
