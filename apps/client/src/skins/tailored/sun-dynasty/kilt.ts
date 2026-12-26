import { flat, line } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { drape, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading, hem } from "../folds";
import { sideOf, type Side } from "../hua-yun/middle-jacket";
import { pleated } from "../pleats";
import type { Kit } from "../types";
import { GILT, GOLD, LINEN } from "./metal";

/**
 * A wrapped linen kilt in fine standing pleats, a stiff apron hanging down the
 * middle in front, held by a belt. It ends at the knee: the feet are bare.
 */
export interface Kilt {
  cloth?: Fabric;
  /** The apron in front: its cloth, and what is woven on it. */
  apron?: {
    cloth: Fabric;
    worn?: (on: Drape, from: number, to: number) => string;
  };
  belt?: Fabric;
  /** Along the hem. */
  edge?: string;
  worn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
const TOP = 141,
  FOOT = 161;
export const KILT: { cut: Record<Side, string>; on: Record<Side, Drape> } = {
  cut: {
    front: `M71 ${TOP}Q100 146 129 ${TOP}L134.6 ${FOOT}Q117 168.6 100 168.6Q83 168.6 65.4 ${FOOT}Z`,
    side: `M73.4 ${TOP}Q100 146 128.4 ${TOP}L132.6 ${FOOT}Q117 168.6 101 168.6Q85 168.6 69 ${FOOT}Z`,
  },
  on: {
    front: drape([
      [TOP, 71, 129, 6],
      [FOOT, 65.4, 134.6, 7.4],
    ]),
    side: drape([
      [TOP, 73.4, 128.4, 6],
      [FOOT, 69, 132.6, 7.4],
    ]),
  },
};
/** Where the apron hangs, at its top and its foot; none from behind. */
const APRON = {
  down: [-0.17, 0.17, -0.3, 0.3],
  left: [-0.76, -0.46, -0.88, -0.32],
} as const;
const apronShape = (on: Drape, dir: "down" | "left") => {
  const [a, b, c, d] = APRON[dir],
    p = (u: number, v: number) => {
      const { x, y } = on.spot(u, v);
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    };
  return `M${p(a, TOP)}L${p(b, TOP)}L${p(d, FOOT - 0.6)}Q${p((c + d) / 2, FOOT + 1.4)} ${p(c, FOOT - 0.6)}Z`;
};
export const kilt = (
  k: Kit,
  dir: RedesignView,
  { cloth = LINEN, apron, belt = GILT, edge = GOLD.base, worn }: Kilt,
) => {
  const side = sideOf(dir),
    on = KILT.on[side],
    folds = pleated(on, 15, 0.7);
  const beltBand = on.band(TOP - 3, TOP + 3.4);
  return (
    k.form(
      KILT.cut[side],
      clothFill(k, "kilt", cloth, [68, 148, 132, 158]),
      folds.relief(TOP - 4, FOOT + 2, cloth.deep, cloth.light) +
        (worn?.(k, on, dir) ?? "") +
        hem(on.level(FOOT - 1.8), cloth, edge, "#fff6cf", 1.5) +
        flat(on.band(TOP, TOP + 7.4), cloth.deep, 0.36) +
        fading(
          k,
          "kiltfar",
          on.down(1, TOP - 2, FOOT + 4),
          13,
          cloth.deep,
          0.6,
          true,
        ),
    ) +
    (apron && dir !== "up"
      ? k.form(
          apronShape(on, dir),
          clothFill(k, "apron", apron.cloth, [84, 142, 118, 158]),
          (apron.worn?.(on, APRON[dir][2], APRON[dir][3]) ?? "") +
            line(apronShape(on, dir), GOLD.deep, 4.2) +
            line(apronShape(on, dir), GOLD.base, 3) +
            flat(on.band(TOP, TOP + 7), apron.cloth.deep, 0.4),
          { kind: "seam" },
        )
      : "") +
    k.form(
      beltBand,
      clothFill(k, "belt", belt, [70, 138, 130, 144]),
      line(on.level(TOP - 1.4), belt.light, 1, 0.7) +
        line(on.level(TOP + 2.4), belt.deep, 1.3, 0.7),
      { outline: on.level(TOP - 3) + on.level(TOP + 3.4) },
    )
  );
};
