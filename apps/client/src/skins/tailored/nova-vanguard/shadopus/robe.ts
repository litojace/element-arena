import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers } from "../../types";
import { cutTo, FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { BRASS, CHANNEL, DEEP, FOAM, INK, SONAR } from "./cloth";

const ROBE = cutTo({ hem: 156, wide: [36, 34.6], sag: 6 });
/** What the sonar shows: rings going out, and a small fish that answers. */
const fish = (way: 1 | -1) =>
  group(
    flat("M-5 0Q0 -4 5 0L8.6 -3V3L5 0Q0 4 -5 0Z", SONAR) +
      dot(-2.4, -0.6, 0.8, 0.8, CHANNEL),
    `scale(${way} 1)`,
  );
const sonar = (dir: RedesignView) => {
  const on = ROBE.on[sideOf(dir)],
    { x, y } = on.spot(FRONT[dir], dir === "up" ? 134 : 142),
    half = dir === "left" ? 0.78 : 1,
    // On the same side of it from behind.
    way = dir === "up" ? -1 : 1;
  const ring = (r: number, color: string, wide: number) =>
    lightSeam(
      `M${(x - r * half).toFixed(1)} ${y}A${(r * half).toFixed(1)} ${r} 0 1 1 ${(x + r * half).toFixed(1)} ${y}A${(r * half).toFixed(1)} ${r} 0 1 1 ${(x - r * half).toFixed(1)} ${y}`,
      color,
      CHANNEL,
      wide,
    );
  return (
    ring(25, "#5fb8b4", 1.4) +
    ring(16.4, "#7fe0cf", 1.7) +
    ring(8, SONAR, 2) +
    line(
      `M${x} ${y}L${(x + 17 * half * way).toFixed(1)} ${y - 14}`,
      SONAR,
      1.6,
      0.8,
    ) +
    dot(x, y, 2.4, 2.4, "#ffffff") +
    sewn(fish(way), on.spot(FRONT[dir] + 0.5 * way, 137)) +
    (dir === "left"
      ? ""
      : sewn(
          fish(way === 1 ? -1 : 1),
          on.spot(FRONT[dir] - 0.6 * way, 150),
          0.8,
        ))
  );
};
export const robe = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: ROBE,
    cloth: DEEP,
    ink: INK,
    folds: [
      [-0.78, 144, 6],
      [0.8, 144, 6],
    ],
    sewnOn: (_, on) =>
      sonar(dir) +
      line(on.level(153.6), FOAM.deep, 6) +
      line(on.level(153.6), FOAM.base, 4.2),
  });
/** The rim of a porthole for a collar, bolted down all round. */
const RIM: Record<
  RedesignView,
  { d: string; bolts: readonly [number, number][] }
> = {
  down: {
    d: "M70 114Q83 125.6 100 125.6Q117 125.6 130 114",
    bolts: [
      [76, 118.6],
      [87.6, 123.8],
      [112.4, 123.8],
      [124, 118.6],
    ],
  },
  left: {
    d: "M73 114Q83 125 97 125Q113 124.6 126 113.6",
    bolts: [
      [78.6, 118.8],
      [104, 124.6],
      [117.6, 119.6],
    ],
  },
  up: {
    d: "M70 113.6Q83 122.6 100 122.6Q117 122.6 130 113.6",
    bolts: [
      [76, 117.4],
      [88, 121.4],
      [100, 122.6],
      [112, 121.4],
      [124, 117.4],
    ],
  },
};
export const porthole = (dir: RedesignView) => {
  const { d, bolts } = RIM[dir];
  return (
    line(d, INK, 13) +
    line(d, BRASS.deep, 10) +
    line(d, BRASS.base, 7.6) +
    group(line(d, BRASS.light, 1.6, 0.9), "translate(0 -2.6)") +
    bolts
      .map(
        ([x, y]) =>
          dot(x, y, 2.1, 2.1, BRASS.deep) +
          dot(x - 0.3, y - 0.4, 1.3, 1.3, BRASS.light),
      )
      .join("") +
    (dir === "up"
      ? ""
      : group(
          dot(0, 0, 8, 8, INK) +
            dot(0, 0, 6.6, 6.6, BRASS.base) +
            corpsStar(5.2, SONAR, CHANNEL),
          dir === "left"
            ? "translate(85 124) scale(.78 1)"
            : "translate(100 126)",
        ))
  );
};
/** Short and wide, so its arms and their suckers stay its own. */
const SLEEVE: SleeveCut = {
  fabric: DEEP,
  ink: INK,
  ease: [2.8, 4, 4.6],
  cuff: { fabric: FOAM, share: 0.22, line: SONAR },
  crush: 0.6,
};
const LONG = 0.44;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const OPEN = onArm(REACH);
export const robeArms = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
        armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", OPEN, SLEEVE, "under"),
        armL: sleeved("l", otherArm(OPEN), SLEEVE, "under"),
      };
