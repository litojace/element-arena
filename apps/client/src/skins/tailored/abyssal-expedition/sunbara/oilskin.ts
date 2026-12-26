import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import type { Kit } from "../../types";
import { INK, NAVY, OILSKIN, RED, SHADE, WHITE } from "./cloth";

type Side = "front" | "side";
/** Round the loaf of its body, as CUT is. */
const ROUND: Record<Side, Drape> = {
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
/** The life ring round its middle, red and white by turns. */
const RING = { v: 159, wide: 11 };
/** Where its red patches are, round the body. */
const PATCHES = [-0.66, -0.22, 0.22, 0.66];
const lifeRing = (on: Drape) => {
  const { v, wide } = RING;
  const out = (at: number): Pt[] => {
    const run = on.along(at);
    run[0] = [run[0][0] - 3, run[0][1]];
    run[run.length - 1] = [run[run.length - 1][0] + 3, run[run.length - 1][1]];
    return run;
  };
  const whole = smooth(out(v), false);
  const bands = PATCHES.map((u) => on.level(v, u - 0.11, u + 0.11)).join("");
  const flatEnds = (d: string, color: string, w: number) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="butt"/>`;
  return (
    line(whole, INK, wide + 3.8) +
    line(whole, WHITE.base, wide) +
    flatEnds(bands, INK, wide + 1) +
    flatEnds(
      PATCHES.map((u) => on.level(v, u - 0.095, u + 0.095)).join(""),
      RED.base,
      wide,
    ) +
    line(smooth(out(v + 3.4), false), INK, 2.6, 0.22) +
    line(smooth(out(v - 2.8), false), "#ffffff", 1.8, 0.75)
  );
};
const COLLAR: Record<RedesignView, string> = {
  down: "M71 113Q100 126 129 113",
  left: "M76 114Q100 126 125 112",
  up: "M71 113Q100 124.6 129 113",
};
export const oilskin = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "oilskin", OILSKIN, [48, 124, 152, 158]),
      (side === "front" ? [-0.7, 0.7] : [0.3, 0.7])
        .map((u, i) =>
          fold(k, `o${i}`, on.down(u, 134, 172), 8, OILSKIN, { depth: 0.7 }),
        )
        .join("") +
        (dir === "down"
          ? loafShoulders(k, OILSKIN)
          : line(on.level(128), OILSKIN.deep, 1.7) +
            flat(on.band(108, 127), OILSKIN.light, 0.25)) +
        (dir === "up"
          ? ""
          : seam(on.down(side === "side" ? -0.6 : 0, 112, 170), OILSKIN, 1.8)) +
        fading(k, "far", on.down(0.99, 120, 170), 14, OILSKIN.deep, 0.6, true) +
        headShade(k, OILSKIN, SHADE),
      { outline },
    ) +
    ends +
    lifeRing(on) +
    line(COLLAR[dir], INK, 12) +
    line(COLLAR[dir], NAVY.base, 8.4) +
    line(COLLAR[dir], NAVY.light, 1.3, 0.7)
  );
};
