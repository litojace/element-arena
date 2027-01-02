import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { garment, SHIRT, SHIRT_HEM, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { frontOf } from "../props/open-vest";
import { star } from "../props/star";
import { CYAN, GOLD, INK, NIGHT, PINK, RIB } from "./cloth";
import { deck } from "./deck";
import { headwear } from "./headwear";

/** Short in the sleeve: past the ribbing its arms are bare, suckers and all. */
const SLEEVE: SleeveCut = {
  fabric: NIGHT,
  ink: INK,
  ease: [2.6, 3.4, 2.2],
  cuff: { fabric: RIB, share: 0.24, line: CYAN },
  crush: 0.6,
};
const LONG = 0.44;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH);
const arms = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
        armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", FRONT, SLEEVE, "under"),
        armL: sleeved("l", otherArm(FRONT), SLEEVE, "under"),
      };
/** Zipped halfway over a black shirt, a gold chain with a star on it. */
const front = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir),
    { x } = on.spot(c, 118),
    half = dir === "left" ? 0.74 : 1;
  const chain = `M${x - 13 * half} 110Q${x - 8 * half} 126 ${x} 129Q${x + 8 * half} 126 ${x + 13 * half} 110`;
  return (
    path(
      `M${x - 17 * half} 104L${x} 136L${x + 17 * half} 104Z`,
      "#1a1226",
      ` stroke="${PINK}" stroke-width="2.6"`,
    ) +
    line(smooth(on.down(c, 136, 156), false), CYAN, 2) +
    line(chain, INK, 4.6) +
    `<path d="${chain}" fill="none" stroke="${GOLD}" stroke-width="2.8" stroke-dasharray="2.6 1"/>` +
    group(
      flat(star(7), INK) +
        flat(star(5.2), GOLD) +
        dot(-1, -1.4, 0.9, 0.9, "#fff"),
      `translate(${x} 131)`,
    )
  );
};
const bomber = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return garment(k, dir, {
    cut: SHIRT,
    cloth: NIGHT,
    ink: INK,
    sewnOn: () =>
      (dir === "up"
        ? sewn(
            flat(star(15), INK) +
              flat(star(13), PINK) +
              flat(star(8), NIGHT.deep) +
              flat(star(5.4), CYAN),
            on.spot(0, 134),
          )
        : front(on, dir)) +
      // The ribbed waist.
      line(on.level(157.4), RIB.deep, 10) +
      line(on.level(157.8), RIB.base, 8) +
      `<path d="${on.level(157.8)}" fill="none" stroke="${RIB.deep}" stroke-width="8" stroke-dasharray=".9 2.6" opacity=".6"/>` +
      line(on.level(152.6), CYAN, 1.5),
  });
};
/** The deck hangs from both shoulders. */
const PLACE: Record<
  "down" | "left",
  { at: string; straps: readonly (readonly Pt[])[] }
> = {
  down: {
    at: "translate(100 148)",
    straps: [
      [
        [80, 110],
        [74, 126],
        [73, 142],
      ],
      [
        [120, 110],
        [126, 126],
        [127, 142],
      ],
    ],
  },
  left: {
    at: "translate(77 148) rotate(-3) scale(.62 1)",
    straps: [
      [
        [92, 110],
        [92, 126],
        [92, 142],
      ],
    ],
  },
};
const slung = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const { at, straps } = PLACE[dir];
  return (
    straps
      .map((run) => {
        const d = smooth(run, false);
        return line(d, INK, 5) + line(d, "#8d7cc4", 2.8);
      })
      .join("") + slungProp("deck", group(deck(k), at))
  );
};

/**
 * Shadopus "Times Square DJ": the city's night in neon, a record turning at
 * its belly and arms enough for every fader.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: SHIRT_HEM },
  dress: ({ dir }) => ({
    ...arms(dir),
    body: { over: (k) => bomber(k, dir) + slung(k, dir) },
    flame: { keep: "", over: (k) => headwear(k, dir) },
  }),
};
