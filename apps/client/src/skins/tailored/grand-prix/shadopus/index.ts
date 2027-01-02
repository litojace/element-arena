import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { garment, SHIRT, SHIRT_HEM, sideOf } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { standCollar } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#221650";
const BLACK = fabric("cotton", "#2a2440", {
    light: "#8a7fc0",
    deep: "#14121f",
  }),
  SHIRTING = fabric("cotton", "#f4eeff", { light: "#ffffff", deep: "#a99bd0" });
const MAGENTA = "#ff4fd8";

/** Short in the sleeve: past the cuff its arms are bare, suckers and all. */
const SLEEVE: SleeveCut = {
  fabric: BLACK,
  ink: INK,
  ease: [2.4, 3, 2.4],
  cuff: { fabric: SHIRTING, share: 0.24, line: MAGENTA },
};
const LONG = 0.36;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH);
const sleeves = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
        armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", FRONT, SLEEVE, "under"),
        armL: sleeved("l", otherArm(FRONT), SLEEVE, "under"),
      };

/** The team's gilet over a white shirt, piped in magenta. */
const clothes = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: SHIRTING,
      ink: INK,
      sewnOn: () =>
        dir === "up"
          ? ""
          : [124, 133, 142]
              .map((v) => {
                const { x, y } = on.spot(c, v);
                return dot(x, y, 1.6, 1.6, INK) + dot(x, y, 0.9, 0.9, MAGENTA);
              })
              .join(""),
    }) +
    openVest(k, dir, on, {
      cloth: BLACK,
      hem: 154,
      gap: [0.16, 0.3],
      edge: MAGENTA,
      sewnOn: (_, from, to) =>
        [126, 136, 146]
          .map(
            (v) =>
              line(on.level(v, from, to), BLACK.deep, 2) +
              line(on.level(v + 1.8, from, to), BLACK.light, 1.2, 0.55),
          )
          .join(""),
    }) +
    standCollar(k, dir, BLACK, false)
  );
};

/** The whole track on one small screen, and where everyone is on it. */
const tablet = (k: Kit) =>
  softGlow(k, "screen", "#12e6ff", [0, 0, 30], 0.75) +
  path(
    "M-15 -19H15Q18 -19 18 -16V16Q18 19 15 19H-15Q-18 19 -18 16V-16Q-18 -19 -15 -19Z",
    BLACK.base,
    ' stroke-width="2"',
  ) +
  flat(
    "M-14.6 -15.6H14.6V15.6H-14.6Z",
    k.linear(
      "screen",
      [-12, -16, 12, 16],
      [
        [0, "#4a3aa8"],
        [1, "#1c1548"],
      ],
    ),
  ) +
  line(
    "M-9 8Q-13 -1 -7 -8Q-1 -14 3 -7Q5 -2 9.6 -4Q13 3 7 9Q2 13 -1 7Q-4 2 -9 8Z",
    "#12e6ff",
    5,
    0.25,
  ) +
  line(
    "M-9 8Q-13 -1 -7 -8Q-1 -14 3 -7Q5 -2 9.6 -4Q13 3 7 9Q2 13 -1 7Q-4 2 -9 8Z",
    "#d6faff",
    2.4,
  ) +
  dot(-8.4, -6, 2.8, 2.8, MAGENTA) +
  dot(9.8, 3, 2.5, 2.5, "#ffd23f") +
  dot(1, 9.6, 2.5, 2.5, "#7dff9a") +
  flat("M-14.6 -15.6H-5L-14.6 -2Z", "#ffffff", 0.2);
/** From behind only its case is seen. */
const casing =
  path(
    "M-15 -19H15Q18 -19 18 -16V16Q18 19 15 19H-15Q-18 19 -18 16V-16Q-18 -19 -15 -19Z",
    BLACK.base,
    ' stroke-width="2"',
  ) +
  line("M-14 -13Q-14 -15.4 -11 -15.4", BLACK.light, 1.6) +
  dot(0, 0, 5, 5, MAGENTA) +
  dot(0, 0, 2.4, 2.4, BLACK.base);
/** In the curl of the arm that does not strike. */
const PLACE: Record<RedesignView, string> = {
  down: "translate(35 129) rotate(-9)",
  left: "translate(51 130) rotate(-8) scale(.84 1)",
  up: "translate(165 129) rotate(9)",
};
const held = ({ dir, armsDir, arms }: TailorView): TailoredLayers => {
  if (arms === "raised") return {};
  const drawn = (k: Kit) =>
    heldUp(
      slungProp(
        "tablet",
        group(dir === "up" ? casing : tablet(k), PLACE[armsDir]),
      ),
    );
  return { [armsDir === "up" ? "armR" : "armL"]: { under: drawn } };
};

/** A slim headset for the pit wall: one thin band, a cup, a mouthpiece. */
const cup = (x: number, y: number, wide: number) =>
  group(
    dot(0, 0, 9.4, 11, INK) +
      dot(0, 0, 7.6, 9.2, BLACK.base) +
      dot(0, 0, 4.4, 5.6, MAGENTA) +
      line("M-5 -4.6Q-3.6 -7 -1 -7.4", "#ffffff", 1.4, 0.85),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
const thin = (d: string) => line(d, INK, 6) + line(d, "#8a7fc0", 3);
const headset = (dir: RedesignView) => {
  if (dir === "left")
    return (
      thin("M108 78Q109 54 103 38.6") +
      thin("M104 90Q92 111 76 111.4") +
      dot(74, 111.4, 4.4, 3.6, INK) +
      dot(74, 111.2, 2.9, 2.1, MAGENTA) +
      cup(108, 84, 1)
    );
  const over = thin("M56.6 78C55 56 73 38.8 100 38.8C127 38.8 145 56 143.4 78");
  return dir === "up"
    ? over + cup(55.6, 83, 0.6) + cup(144.4, 83, 0.6)
    : over +
        thin("M57 92Q63 111 79 113.4") +
        dot(81, 113.4, 4.6, 3.6, INK) +
        dot(81, 113.2, 3.1, 2.1, MAGENTA) +
        cup(55.6, 83, 0.6) +
        cup(144.4, 83, 0.6);
};

/**
 * Shadopus "Pit Wall Strategist": it sees the whole race on one screen, and
 * has arms left for the timing.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: SHIRT_HEM },
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(dir), held(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { over: () => headset(dir) },
    };
  },
};
