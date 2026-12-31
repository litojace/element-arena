import { path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";

/** Out from the middle of the front (as `u` round the body), and how high. */
export type OnFront = readonly [out: number, v: number];
/** In profile the near sleeve covers what lies further round on its side. */
const NEAR_SIDE = 0.62;
/** A point of the wearer's front, on the side `way` (-1 the viewer's left). */
export const onFront =
  (on: Drape, dir: RedesignView, way: 1 | -1) =>
  ([out, v]: OnFront) => {
    const round = dir === "left" && way > 0 ? out * NEAR_SIDE : out;
    const { x, y } = on.spot(
      Math.max(-1, Math.min(1, frontOf(dir) + way * round)),
      v,
    );
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
/** Both lapels of a jacket, cut alike and turned back from its edges. */
export const lapels = (
  k: Kit,
  dir: RedesignView,
  on: Drape,
  cloth: Fabric,
  cut: readonly OnFront[],
  sewnOn?: (at: (spot: OnFront) => string) => string,
) =>
  dir === "up"
    ? ""
    : ([-1, 1] as const)
        .map((way) => {
          const at = onFront(on, dir, way);
          return (
            path(
              `M${cut.map(at).join("L")}Z`,
              clothFill(
                k,
                way < 0 ? "lapell" : "lapelr",
                cloth,
                [78, 108, 122, 140],
              ),
              ' stroke-width="1.8"',
            ) + (sewnOn?.(at) ?? "")
          );
        })
        .join("");
