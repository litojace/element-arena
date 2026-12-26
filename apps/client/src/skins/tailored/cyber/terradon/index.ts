import { dot, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets } from "../../armor/steel";
import { sewn } from "../../drape";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { CRATE, robotBody } from "../props/body";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { CHROME, INK } from "../props/paint";
import { OLIVE, SAND } from "./cloth";
import { hatch } from "./hatch";
import { tracks } from "./tracks";

const LONG = 0.7;
const { front, side, far } = ARM_POSES.terradon;
const sleeves = jointed(
  pairOfSleeves(robotSleeve(OLIVE), {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  }),
  OLIVE,
  side,
);
/** Its driver's slit, with a wiper: two shutters over a dark pane. */
const SLIT =
  path(
    "M-19 -8Q0 -10.4 19 -8V7Q0 10 -19 7Z",
    SAND.base,
    ' stroke-width="1.9"',
  ) +
  path(
    "M-14.6 -3.4Q0 -5.4 14.6 -3.4V2.4Q0 4.4 -14.6 2.4Z",
    "#26304a",
    ' stroke-width="1.6"',
  ) +
  line("M-11 -1.6Q-6 -2.6 -1 -2.8", "#9fb6e0", 1.6) +
  line("M9 6L3 -3", CHROME.base, 1.6) +
  dot(9, 6, 1.7, 1.7, INK) +
  rivets(
    SAND,
    [
      [-16.4, -5.6],
      [16.4, -5.6],
      [-16.4, 5.2],
      [16.4, 5.2],
    ],
    1.2,
  );
const hull = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: OLIVE,
    hips: SAND,
    cut: CRATE,
    worked: (_, on) =>
      dir === "up" ? "" : sewn(SLIT, on.spot(frontOf(dir), 134), 0.96),
  });

/**
 * Terradon "Tank Mk II": a small tank with nothing to shoot, rubber tracks
 * over its shell and a dish on its turret that only listens.
 */
export const TERRADON: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, OLIVE),
      ...sleeves(view),
      body: { keep: "", over: (k) => hull(k, dir) },
      wings: { keep: "", over: (k) => tracks(k, dir) },
      // The mossy stones on its shoulders go with its own body and shell.
      shoulder: { keep: "" },
      flame: { keep: "", over: (k) => hatch(k, dir) },
    };
  },
};
