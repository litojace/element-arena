import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade, hem } from "../../folds";
import type { Kit } from "../../types";
import { closures } from "./closures";
import { sheen } from "./rubber";

/** Round the loaf of Sunbara's body, as its jackets are cut. */
const ROUND = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [165, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [165, 61.8, 156, 6],
  ]),
};
interface LoafCoat {
  cloth: Fabric;
  edge: Fabric;
  ink: string;
  shade: readonly [number, number];
  closed: { drawn: string; at: readonly number[] };
}
/** A raincoat for that body: as wide as the loaf, in the set's own cloth. */
export const loafCoat = (
  k: Kit,
  dir: RedesignView,
  { cloth, edge, ink, shade, closed }: LoafCoat,
) => {
  const side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side],
    c = side === "side" ? -0.56 : 0;
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, ink)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "coat", cloth, [48, 128, 152, 152]),
      [-0.74, 0.68]
        .map((u, i) =>
          fold(k, `c${i}`, on.down(u, 134, 172), 8, cloth, { depth: 0.6 }),
        )
        .join("") +
        (dir === "down" ? loafShoulders(k, cloth) : "") +
        sheen(k, "coat", on, cloth, [134, 162], dir === "left" ? 0.1 : -0.42) +
        fading(k, "far", on.down(0.99, 120, 170), 14, cloth.deep, 0.6, true) +
        hem(on.level(164), cloth, edge.base, edge.light, 2.6) +
        (dir === "up"
          ? line(on.level(124, -0.7, 0.7), cloth.deep, 1.3, 0.7)
          : closures(on, c, closed.at, closed.drawn, 1.1)) +
        headShade(k, cloth, shade),
      { outline },
    ) + ends
  );
};
