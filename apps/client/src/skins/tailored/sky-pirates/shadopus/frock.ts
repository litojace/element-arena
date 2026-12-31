import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { seam } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers } from "../../types";
import { braid, button, buttonOn, GOLD } from "../kit/gold";
import { INK, LINING, TEAL } from "./cloth";

const ROBE = cutTo({ hem: 157, wide: [37, 35.6], sag: 6 });
const at = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(Math.max(-0.99, Math.min(0.99, u)), v);
  return [x, y];
};
/** Gold cord looped across the front, a button at each end and the middle. */
const frogs = (on: Drape, c: number) =>
  [128, 136, 144]
    .map((v, i) => {
      const out = 0.5 - i * 0.05;
      return (
        braid(
          smooth(
            [
              at(on, c - out, v - 1.6),
              at(on, c, v + 1),
              at(on, c + out, v - 1.6),
            ],
            false,
          ),
          1.8,
        ) +
        buttonOn(on, INK, c - out, v - 1.6, 2.4) +
        buttonOn(on, INK, c + out, v - 1.6, 2.4) +
        buttonOn(on, INK, c, v + 1, 2.8)
      );
    })
    .join("");
export const frockRobe = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    garment(k, dir, {
      cut: ROBE,
      cloth: TEAL,
      ink: INK,
      folds: [
        [-0.78, 146, 6],
        [0.8, 146, 6],
      ],
      sewnOn: (_, on) =>
        line(on.level(151.6), LINING.deep, 4) +
        line(on.level(151.6), LINING.base, 2.6) +
        braid(on.level(155.4), 2.8) +
        (dir === "up"
          ? seam(on.down(0, 122, 150), TEAL, 1.8) +
            braid(
              smooth(
                [at(on, -0.36, 146), at(on, 0, 148), at(on, 0.36, 146)],
                false,
              ),
              2,
            ) +
            sewn(button(INK, 3), on.spot(-0.36, 146)) +
            sewn(button(INK, 3), on.spot(0.36, 146))
          : seam(on.down(c, 118, 160), TEAL, 2) + frogs(on, c)),
    }) +
    standCollar(k, dir, {
      cloth: TEAL,
      lining: LINING.base,
      edge: GOLD.mid,
      tall: 13,
      gap: 7,
    })
  );
};
/** Short and wide, so its arms and their suckers stay its own. */
const SLEEVE: SleeveCut = {
  fabric: TEAL,
  ink: INK,
  ease: [2.8, 4, 4.6],
  cuff: { fabric: LINING, share: 0.26, line: GOLD.mid },
  crush: 0.6,
};
const LONG = 0.44;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const OPEN = onArm(REACH);
export const frockArms = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
        armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", OPEN, SLEEVE, "under"),
        armL: sleeved("l", otherArm(OPEN), SLEEVE, "under"),
      };
