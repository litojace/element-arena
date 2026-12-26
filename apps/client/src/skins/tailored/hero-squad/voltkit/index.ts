import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { seam } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { FURS } from "../props/furs";
import { FLANKS, panel, sleevesOf, stripe } from "../props/suit";
import { goggles } from "./goggles";
import { BLUE, NAVY, SPARK } from "./cloth";

const INK = FURS.voltkit.ink;
const sleeves = sleevesOf("voltkit", {
  fabric: BLUE,
  ink: INK,
  ease: [1.8, 1.8, 2],
  cuff: { fabric: SPARK, share: 0.18, line: SPARK.light },
});
const ARM = "M-1.9 0L-3 -6.4L-0.2 -5.4L1.4 -13L4.4 -4.6L1.7 -5.2L1.9 0Z";
/** Its own mark: one spark with three arms, turning. */
const spark = (k: Kit) => {
  const arms = [0, 120, 240].map((turn) => `rotate(${turn})`);
  return softGlow(
    k,
    { r: 17, color: "#ffe45c" },
    dot(0, 0, 11.6, 11.6, INK) +
      dot(0, 0, 10, 10, NAVY.base) +
      group(
        arms.map((turn) => group(flat(ARM, SPARK.base), turn)).join("") +
          dot(0, 0, 2.8, 2.8, "#fff9d0"),
        "scale(.76)",
      ),
  );
};
const suit = (k: Kit, dir: RedesignView) =>
  seat(k, dir, NAVY) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: BLUE,
    ink: INK,
    folds: [],
    sewnOn: (_, on) =>
      FLANKS[dir]
        .map((side) => {
          const cut = panel(on, side, [118, 164]);
          return line(cut, BLUE.deep, 2.6) + flat(cut, SPARK.base);
        })
        .join("") +
      stripe(on.level(151), NAVY, 5) +
      (dir === "up"
        ? seam(on.down(0, 116, 148), BLUE, 1.2)
        : seam(on.down(frontOf(dir), 112, 148), BLUE, 1.2) +
          sewn(spark(k), on.spot(frontOf(dir), 134), 0.98)),
  }) +
  standCollar(k, dir, {
    cloth: NAVY,
    lining: SPARK.deep,
    edge: SPARK.base,
    gap: 4,
  });

/**
 * Voltkit "Volt Streak": the fastest of the squad, in a blue sprint suit with
 * yellow sides, its goggles up on the brow and a three-armed spark alight on
 * the chest.
 */
export const VOLTKIT: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NAVY),
      ...sleeves(view),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => goggles(k, dir) },
    };
  },
};
