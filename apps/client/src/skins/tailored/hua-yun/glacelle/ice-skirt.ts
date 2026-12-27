import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fading } from "../../folds";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { sideOf } from "../middle-jacket";
import { SKIRT } from "../skirt";
import { CANDLE, ICE, SILVER } from "./cloth";

/**
 * A skirt like an ice lantern: clear panes set side by side in silver, and a
 * candle's light coming through the ones in the middle.
 */
const EDGES = [-1, -0.72, -0.4, 0, 0.4, 0.72, 1];
const FROM = 138,
  TO = 173;
export const iceSkirt = (k: Kit, dir: RedesignView) => {
  const side = sideOf(dir),
    on = SKIRT.on[side],
    { x, y } = on.spot(dir === "left" ? -0.2 : 0, 158);
  const pane = k.linear(
    "pane",
    [70, 142, 122, 172],
    [
      [0, ICE.lit],
      [0.45, ICE.base],
      [1, ICE.deep],
    ],
  );
  const at = (u: number, v: number) => {
    const spot = on.spot(u, v);
    return `${spot.x.toFixed(1)} ${spot.y.toFixed(1)}`;
  };
  const panes = EDGES.slice(0, -1).map((u, i) => [u, EDGES[i + 1]] as const);
  return k.form(
    SKIRT.cut[side],
    pane,
    // Every other pane is turned from the light.
    panes
      .filter((_, i) => i % 2)
      .map(([a, b]) => flat(on.band(FROM, TO, a, b), ICE.deep, 0.34))
      .join("") +
      lit(
        flat(
          "M40 130H160V180H40Z",
          k.radial(
            "candle",
            [+x.toFixed(1), +y.toFixed(1), 27],
            [
              [0, "#fff6d2", 1],
              [0.4, CANDLE, 0.9],
              [1, CANDLE, 0],
            ],
          ),
        ),
        CANDLE,
        "pulse",
      ) +
      // A cut across each pane, as in a faceted block.
      line(
        panes
          .map(([a, b], i) =>
            i % 2
              ? `M${at(a, 150)}L${at(b, 158)}`
              : `M${at(a, 160)}L${at(b, 152)}`,
          )
          .join(""),
        "#ffffff",
        1.1,
        0.8,
      ) +
      line(
        EDGES.slice(1, -1)
          .map((u) => `M${at(u, FROM)}L${at(u, TO)}`)
          .join(""),
        SILVER.deep,
        2.4,
        0.8,
      ) +
      line(
        EDGES.slice(1, -1)
          .map((u) => `M${at(u, FROM)}L${at(u, TO)}`)
          .join(""),
        "#ffffff",
        1.1,
      ) +
      line(on.level(166.6), SILVER.deep, 3.4, 0.8) +
      line(on.level(166.2), "#ffffff", 1.6) +
      fading(k, "skirtfar", on.down(1, 138, 172), 11, ICE.deep, 0.6, true),
  );
};
