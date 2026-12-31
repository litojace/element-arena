import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate, rivets } from "../../armor/steel";
import { sewn } from "../../drape";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { CRATE, robotBody } from "../props/body";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { CHROME, INK } from "../props/paint";
import { CREAM, OLIVE, SAND } from "./cloth";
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
/** The lighter plate it is set in, bolted to the chest. */
const CHEST =
  path("M-28 -15Q0 -18.4 28 -15V13Q0 17.6 -28 13Z", CREAM.base) +
  line("M-24 -12.4Q0 -15.4 24 -12.4", CREAM.edge, 1.5, 0.95) +
  rivets(
    CHROME,
    [
      [-24.4, -11],
      [24.4, -11],
      [-24.4, 10],
      [24.4, 10],
    ],
    1.5,
  );
/** A round guard over each knee, on the edge of the hips. */
const kneeGuards = (k: Kit, dir: RedesignView) =>
  (dir === "left" ? [88, 113] : [83, 117])
    .map((x, i) =>
      group(
        plate(
          k,
          `knee${i}`,
          "M-9 -4.6Q0 -8 9 -4.6Q9.4 4 0 7.4Q-9.4 4 -9 -4.6Z",
          CREAM,
          { span: [-8, -6, 8, 6], rim: 1.1 },
        ),
        `translate(${x} 166)`,
      ),
    )
    .join("");
const hull = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: OLIVE,
    hips: OLIVE,
    cut: CRATE,
    worked: (_, on) =>
      dir === "up" ? "" : sewn(CHEST + SLIT, on.spot(frontOf(dir), 134), 0.92),
  }) + (dir === "up" ? "" : kneeGuards(k, dir));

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
