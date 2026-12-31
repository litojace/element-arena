import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { crossedFront } from "../../crossed-front";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, headShade } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { sideOf, type Side } from "../haori";
import { CREAM, GOLD, INK, RED, SHADE } from "./cloth";

/**
 * A winter coat padded with cotton until it is as round as the lucky doll it is
 * cut after, quilted from the neck down, with the doll's gold swirls on it.
 */
export const CUT: Record<Side, string> = {
  front:
    "M84 106Q70 112 63 126Q57.4 139 61 152Q65 165.6 80 170Q100 174.6 120 170Q135 165.6 139 152Q142.6 139 137 126Q130 112 116 106Z",
  side: "M86 106Q73 112 66.6 126Q61 139 63.6 152Q67 165.6 81 170Q100 174.6 119 170Q133.4 165.6 136.6 152Q139.6 139 134 126Q127 112 113 106Z",
};
export const ROUND: Record<Side, Drape> = {
  front: drape([
    [106, 84, 116, 4],
    [114, 71, 129, 6],
    [126, 63, 137, 8],
    [142, 59.6, 140.4, 9],
    [154, 61.6, 138.4, 8],
    [165, 71, 129, 6],
    [171, 80, 120, 3],
  ]),
  side: drape([
    [106, 86, 113, 4],
    [114, 74, 126, 6],
    [126, 66.6, 134, 8],
    [142, 62.6, 137.4, 9],
    [154, 64.4, 136, 8],
    [165, 73, 127, 6],
    [171, 81, 119, 3],
  ]),
};
/** The quilting: each seam pulled in, the padding round beside it. */
const SEAMS: Record<RedesignView, readonly number[]> = {
  down: [-0.72, -0.36, 0.36, 0.72],
  left: [-0.8, 0.1, 0.5, 0.82],
  up: [-0.72, -0.36, 0, 0.36, 0.72],
};
const quilted = (k: Kit, on: Drape, dir: RedesignView) =>
  SEAMS[dir]
    .map((u, i) => {
      const run = on.down(u, 108, 169);
      return (
        fading(k, `qs${i}`, run, 6, RED.deep, 0.62) +
        fading(k, `ql${i}`, run, -5, RED.light, 0.4) +
        line(smooth(run, false), RED.deep, 1.2, 0.9)
      );
    })
    .join("");
/** A curl of gold, as the painters lay it on the doll. */
const SWIRL =
  "M-9 5Q-10.4 -3.4 -3 -5.4Q4.4 -6.6 5.6 -0.6Q5.8 4 1.4 4.2Q-2 3.8 -1.6 0.6Q-0.6 -1.6 1.4 -0.4M-9 5Q0 9.6 9.4 4.4";
const swirl = () =>
  line(SWIRL, GOLD.deep, 3.8) +
  line(SWIRL, GOLD.base, 2.6) +
  line("M-8.6 2.4Q-8 -3 -2.6 -4.4", GOLD.lit, 1.1);
/** Where they lie, how big, and which way they curl. */
const SWIRLS: Record<
  RedesignView,
  readonly (readonly [u: number, v: number, size: number, way: 1 | -1])[]
> = {
  down: [
    [-0.1, 155, 1, 1],
    [0.42, 154, 1, -1],
    [0.66, 134, 0.7, -1],
  ],
  left: [
    [-0.22, 155, 0.96, 1],
    [0.36, 156, 1, -1],
    [0.7, 137, 0.7, -1],
  ],
  up: [
    [-0.36, 154, 1, 1],
    [0.36, 154, 1, -1],
  ],
};
const swirls = (on: Drape, dir: RedesignView) =>
  SWIRLS[dir]
    .map(([u, v, size, way]) =>
      sewn(
        `<g transform="scale(${way} 1)">${swirl()}</g>`,
        on.spot(u, v),
        size,
      ),
    )
    .join("");
/** From where the collar ends, the over front's edge down to the hem. */
const EDGE = {
  down: { from: [80, 146], u: -0.5 },
  left: { from: [76.6, 146], u: -0.62 },
  right: { from: [100, 146], u: 0.06 },
} as const;
const frontEdge = (k: Kit, on: Drape, facing: keyof typeof EDGE) => {
  const { from, u } = EDGE[facing],
    past = facing === "right" ? 1 : -1;
  const low = [158, 169].map((v): Pt => {
    const { x, y } = on.spot(u, v);
    return [x, y];
  });
  const run: Pt[] = [from, ...low];
  return (
    fading(k, "edge", run, 7 * past, RED.deep, 0.7) +
    line(smooth(run, false), CREAM.deep, 3.4) +
    line(smooth(run, false), CREAM.base, 2.2)
  );
};
const hemOf = (on: Drape) =>
  line(on.level(166.4), GOLD.deep, 4.6) +
  line(on.level(166.4), GOLD.base, 3.2) +
  line(on.level(165.8), GOLD.lit, 1);
export const coat =
  ({ dir, facing }: TailorView) =>
  (k: Kit) => {
    const side = sideOf(dir),
      on = ROUND[side];
    return k.form(
      CUT[side],
      clothFill(k, "coat", RED, [66, 116, 134, 156]),
      quilted(k, on, dir) +
        swirls(on, dir) +
        hemOf(on) +
        (facing === "up"
          ? ""
          : frontEdge(k, on, facing) +
            crossedFront(k, facing, {
              neck: "#e7cfc6",
              shade: INK,
              band: { cloth: CREAM, on: RED },
            })) +
        fading(k, "coatfar", on.down(1, 108, 170), 16, RED.deep, 0.6, true) +
        flat("M40 174H160V160Q100 176 40 160Z", RED.deep, 0.3) +
        headShade(k, RED, SHADE),
    );
  };
