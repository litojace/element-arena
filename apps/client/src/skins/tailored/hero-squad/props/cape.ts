import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf, type Side } from "../../alma-mexicana/garment";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fold, headShade } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { stripe } from "./suit";

/** Round the shoulders, over both arms to the elbow. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [104, 82, 118, 4],
    [116, 68, 132, 5],
    [135, 56.6, 143.4, 5.4],
  ]),
  side: drape([
    [104, 84, 114, 4],
    [116, 74, 123, 5],
    [135, 65.6, 134, 5.4],
  ]),
};
export interface Cape {
  cloth: Fabric;
  trim: Fabric;
  /** The height of its hem, cut straight. */
  hem: number;
  /** What shuts it in front, drawn round (0, 0), and how high it is. */
  clasp: { art: string; v: number; size?: number };
}
/** A short cape, shut at the neck; it goes on the shoulders (onShoulders). */
export const cape = (
  k: Kit,
  dir: RedesignView,
  { cloth, trim, hem, clasp }: Cape,
) => {
  const on = ROUND[sideOf(dir)];
  return (
    k.form(
      on.band(104, hem),
      clothFill(k, "cape", cloth, [66, 110, 134, hem - 2]),
      [-0.74, -0.4, 0.4, 0.74]
        .map((u, i) =>
          fold(k, `cape${i}`, on.down(u, 112, hem + 5), 6, cloth, {
            depth: 0.7,
          }),
        )
        .join("") +
        headShade(k, cloth, [108, 122]) +
        stripe(on.level(hem - 3), trim, 2.2),
    ) +
    (dir === "up"
      ? ""
      : sewn(clasp.art, on.spot(frontOf(dir), clasp.v), clasp.size))
  );
};
