import { edgeOn, roundShape } from "../../props/edge-on";
import { dot, group, line, path } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets, steelFill } from "../../armor/steel";
import { sewn } from "../../drape";
import { holding } from "../../holding";
import { softLight } from "../../neon-campus/props/soft-light";
import { flapOverTail } from "../../over-tail/flap";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved } from "../../sleeve";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { robotBody } from "../props/body";
import { helmet, type Helmet } from "../props/helmet";
import { jointed, robotSleeve } from "../props/limbs";
import { CHROME, INK } from "../props/paint";
import { DOT, INDIGO, LILAC } from "./cloth";
import { tools } from "./tools";

const LONG = 0.44;
const SLEEVE = robotSleeve(INDIGO, { share: 0.6 });
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const OPEN = onArm(REACH);
const sleeves = jointed(
  ({ dir }) =>
    dir === "left"
      ? {
          armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
          armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
        }
      : {
          armR: sleeved("r", OPEN, SLEEVE, "under"),
          armL: sleeved("l", otherArm(OPEN), SLEEVE, "under"),
        },
  INDIGO,
  // Over the bend, lower than its first joint.
  { spine: [[102, 121, 8]], wrist: LONG },
);
const CAP: Helmet = {
  head: "shadopus",
  paint: LILAC,
  pods: INDIGO,
  seams: [
    [-0.42, 0.42],
    [-0.3, 0.4],
  ],
  studs: INDIGO,
  brow: 60,
  nape: 70,
  top: 36,
};
/** A springy feeler with a round end, its foot on (0, 0). */
const FEELER = "M0 4Q-2 -10 -9 -17";
const feeler =
  line(FEELER, INK, 5.8) +
  line(FEELER, CHROME.base, 3) +
  path(
    "M-7 5Q-6 -3 0 -3.4Q6 -3 7 5Q0 8 -7 5Z",
    LILAC.base,
    ' stroke-width="1.8"',
  ) +
  dot(-9.6, -18.4, 5.4, 5.4, INK) +
  dot(-9.6, -18.4, 4, 4, LILAC.base) +
  dot(-10.8, -19.8, 1.4, 1.2, "#ffffff");
const FEELERS: Record<RedesignView, readonly string[]> = {
  down: ["translate(86 39)", "translate(114 39) scale(-1 1)"],
  left: ["translate(94 38)", "translate(113 39) scale(-1 1)"],
  up: ["translate(86 39)", "translate(114 39) scale(-1 1)"],
};
/** The one light that says it is there. */
const light = (k: Kit) =>
  softLight(k, [0, 0, 13], DOT) +
  dot(0, 0, 5.8, 5.8, INK) +
  dot(0, 0, 4.4, 4.4, CHROME.base) +
  dot(0, 0, 3.1, 3.1, DOT) +
  dot(-0.9, -1, 1.1, 1, "#ffffff");
const cap = (k: Kit, dir: RedesignView) =>
  FEELERS[dir].map((at) => group(feeler, at)).join("") +
  helmet(k, dir, CAP) +
  (dir === "up"
    ? ""
    : dir === "left"
      ? edgeOn(
          { at: [67.6, 48], turn: 34 },
          {
            shape: roundShape(5.1),
            wall: CHROME.deep,
            face: light(k),
            deep: 2.4,
            wide: 0.54,
          },
        )
      : group(light(k), "translate(100 47)"));
/** The panel it mends itself by: four screws and a cable in a loop. */
const PANEL =
  path("M-15 -12Q0 -14 15 -12V11Q0 13.6 -15 11Z", LILAC.base) +
  line("M-7 -5Q-9 6 0 5Q9 4 6 -4", INK, 5.4) +
  line("M-7 -5Q-9 6 0 5Q9 4 6 -4", "#ffd27a", 2.8) +
  path("M-10 -8H-4V-3H-10ZM3 -8H9V-3H3Z", CHROME.base, ' stroke-width="1.5"') +
  rivets(
    CHROME,
    [
      [-12, -9.4],
      [12, -9.4],
      [-12, 8.6],
      [12, 8.6],
    ],
    1.2,
  );
const body = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: INDIGO,
    hips: LILAC,
    // Higher and smaller behind, clear of the hatch.
    worked: (_, on) =>
      dir === "up"
        ? sewn(PANEL, on.spot(0, 130.6), 0.84)
        : sewn(PANEL, on.spot(frontOf(dir), 134)),
  });

/** The hatch its ink goes in by, over the tail's root: a round cap, two hinges. */
const INK_HATCH = flapOverTail({
  top: 150,
  foot: 166.4,
  wide: [17.6, 18.6],
  cut: "round",
  fill: (k) => steelFill(k, "hatch", LILAC, [84, 150, 116, 168]),
  worn: (_, on, edge) =>
    line(edge, INDIGO.deep, 7) +
    line(edge, INDIGO.base, 5) +
    sewn(
      dot(0, 0, 5.6, 5.6, INK) +
        dot(0, 0, 4.2, 4.2, CHROME.base) +
        line("M-2.6 -2.2Q0 -3.8 2.6 -2.2", CHROME.edge, 1) +
        line("M-2.4 0H2.4", INK, 1.5),
      on.spot(0, 158.4),
    ) +
    rivets(
      CHROME,
      [-0.66, 0.66].map((u) => {
        const { x, y } = on.spot(u, 163);
        return [x, y];
      }),
      1.2,
    ),
  hungBy: () =>
    [89, 111]
      .map(
        (x) =>
          line(`M${x} 149V154`, INK, 6.4) +
          line(`M${x} 149V154`, CHROME.base, 4) +
          line(`M${x - 1} 149V153.6`, CHROME.edge, 1.1),
      )
      .join(""),
});

/**
 * Shadopus "Stealth Mk": a repair robot nobody hears coming, a tool in the
 * curl of each arm.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: INK_HATCH,
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), tools(view)),
      body: { over: (k) => body(k, dir) },
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
