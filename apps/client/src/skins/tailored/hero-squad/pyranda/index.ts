import { flat, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { foldedSleeves } from "../../folded-sleeves";
import { seam } from "../../folds";
import { paintedComet } from "../../props/chestnut-touches";
import { belt } from "../../stars-stripes/props/belt";
import { fur } from "../../stars-stripes/props/fur";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { stripe } from "../props/suit";
import { BRASS, INK, LEATHER, RUST } from "./cloth";
import { aviatorGoggles } from "./goggles";

const CANVAS = fabric("cotton", "#4a5474", {
  light: "#a9b6dc",
  deep: "#232a42",
});
const FLEECE = { ink: INK, base: "#fff3dc", shade: "#d8b98e" };
const sleeves = foldedSleeves({
  cut: {
    fabric: RUST,
    ink: INK,
    ease: [3, 3.4, 3.2],
    cuff: { fabric: LEATHER, share: 0.18, line: BRASS.base },
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
/** The fleece of the collar, round the neck. */
const NECK: Record<RedesignView, string> = {
  down: "M73 113Q84 121 97 123M127 113Q116 121 103 123",
  left: "M76 114Q79 120 83 122M91 122.6Q110 123 125 112",
  up: "M72 115Q100 125 128 115",
};
/** Low enough from the front for its buckle to show whole under the chestnut. */
const BELT = { down: 154.4, left: 152.2, up: 154.4 } as const;
const buckle =
  path(
    "M-5 -3.4H5V3.4H-5Z",
    BRASS.base,
    ` stroke="${INK}" stroke-width="1.7"`,
  ) + flat("M-2.2 -1.2H2.2V1.2H-2.2Z", LEATHER.deep);
const jacket = (k: Kit, dir: RedesignView) => {
  const c = frontOf(dir);
  return (
    seat(k, dir, CANVAS) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: RUST,
      ink: INK,
      backSeam: true,
      sewnOn: (_, on) => {
        const zip = smooth(on.down(c, 112, 148), false);
        return (
          (dir === "up"
            ? stripe(on.level(126), LEATHER, 2)
            : line(zip, INK, 3.6) + line(zip, BRASS.light, 1.7)) +
          seam(on.down(0.8, 118, 146), RUST, 1.1) +
          belt(on, dir, {
            v: BELT[dir],
            wide: 6,
            leather: LEATHER,
            ink: INK,
            buckle,
          })
        );
      },
    }) +
    fur(NECK[dir], 9, FLEECE)
  );
};

/**
 * Pyranda "Chestnut Comet": first off the ground, in a rust leather flight
 * jacket with a fleece collar, its goggles' amber lenses alight on the brow.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 6 },
  heldTouch: paintedComet,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CANVAS),
      ...sleeves(view),
      body: { over: (k) => jacket(k, dir) },
      flame: { keep: "", over: (k) => aviatorGoggles(k, dir) },
    };
  },
};
