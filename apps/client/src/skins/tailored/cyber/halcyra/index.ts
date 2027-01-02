import { raisedWingSleeves } from "../../raised-wing-sleeves";
import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { softLight } from "../../neon-campus/props/soft-light";
import { robotBody } from "../props/body";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { AMBER, CLOUD, COBALT } from "./cloth";
import { rotors } from "./rotors";
import { plated } from "./wings";

const TIN: Helmet = {
  head: "halcyra",
  paint: CLOUD,
  pods: COBALT,
  seams: [
    [-0.42, 0.42],
    [-0.3, 0.4],
  ],
  studs: COBALT,
  brow: 66,
  nape: 86,
  top: 48,
};
/** Its long-sighted lens, turned up off the eye, an amber ring round it. */
const lens = (k: Kit) =>
  softLight(k, [0, 0, 17], AMBER) +
  dot(0, 0, 10.4, 10.4, INK) +
  dot(0, 0, 8.8, 8.8, AMBER) +
  dot(0, 0, 6.4, 6.4, INK) +
  dot(
    0,
    0,
    5.4,
    5.4,
    k.linear(
      "lens",
      [-4, -5, 4, 5],
      [
        [0, "#cfe6ff"],
        [0.5, "#4d78c8"],
        [1, "#1f2f6a"],
      ],
    ),
  ) +
  dot(-1.8, -2, 1.7, 1.5, "#ffffff");
const headset = (k: Kit, dir: RedesignView) =>
  helmet(k, dir, TIN) +
  (dir === "up"
    ? ""
    : dir === "left"
      ? line("M108 76Q92 56 74 57", INK, 6.4) +
        line("M108 76Q92 56 74 57", CHROME.base, 3.6) +
        group(lens(k), "translate(74 58) scale(.72 1)")
      : line("M142 82Q142 64 122 59", INK, 6.4) +
        line("M142 82Q142 64 122 59", CHROME.base, 3.6) +
        group(lens(k), "translate(120 59)"));
/** A map of small hills on a round screen: what it sees from up there. */
const VIEW =
  dot(0, 0, 12.4, 12.4, INK) +
  dot(0, 0, 10.8, 10.8, CHROME.base) +
  dot(0, 0, 8.4, 8.4, INK) +
  dot(0, 0, 7.4, 7.4, "#bfe4ff") +
  path(
    "M-7 2.4Q-3.4 -2.6 0 1Q3 -2 7 2Q6 7.2 0 7.4Q-6 7.2 -7 2.4Z",
    "#6fc48a",
    ' stroke="none"',
  ) +
  dot(3, -3, 1.8, 1.8, "#fff0a8");
const body = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: COBALT,
    hips: CLOUD,
    worked: (_, on) =>
      dir === "up" ? "" : sewn(VIEW, on.spot(frontOf(dir), 138), 0.86),
  });

/**
 * Halcyra "Sniper Drone": a lookout that hits nothing but the view, a long
 * lens turned up on its helmet and four still rotors behind.
 */
export const HALCYRA: TailoredCostume = {
  whole: true,
  // Its sighting lens is on the helmet.
  takesOff: ["flame"],
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, plated(dir)),
      body: {
        ...(dir !== "up" && { under: () => rotors(dir) }),
        over: (k) => body(k, dir),
      },
      head: { over: (k) => headset(k, dir) },
    };
  },
};
