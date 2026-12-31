import {
  dot,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate, rivets, steelFill } from "../../armor/steel";
import { sewn, type Drape } from "../../drape";
import { flapOverTail, WHOLE } from "../../over-tail/flap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { BRASS, EMBER, RED } from "./cloth";

/** The furnace door: a round window with bars, and the fire behind it. */
const furnace = (k: Kit) =>
  softLight(k, [0, 0, 21], EMBER) +
  dot(0, 0, 13.4, 13.4, INK) +
  dot(0, 0, 11.6, 11.6, BRASS.base) +
  line("M-9.6 -4.6Q-6 -10 1 -10.2", BRASS.edge, 1.7, 0.95) +
  dot(0, 0, 8.6, 8.6, INK) +
  dot(
    0,
    0,
    7.4,
    7.4,
    k.radial(
      "fire",
      [0, 2.4, 8],
      [
        [0, "#ffffff"],
        [0.35, "#fff2a6"],
        [0.75, EMBER],
        [1, "#f07a26"],
      ],
    ),
  ) +
  line("M-2.8 -7V7M2.8 -7V7", INK, 1.7) +
  path("M9.4 -3.4H14.6V3.4H9.4Z", CHROME.base, ' stroke-width="1.6"');
/** How much steam it has: a needle on a white face, no figures. */
const gauge =
  dot(0, 0, 6.8, 6.8, INK) +
  dot(0, 0, 5.4, 5.4, CHROME.base) +
  dot(0, 0, 4.2, 4.2, "#ffffff") +
  line("M-2.8 1.4A3.1 3.1 0 0 1 1 -2.9", "#3fae6a", 1.3) +
  line("M1.4 -2.8A3.1 3.1 0 0 1 2.8 1.4", RED.base, 1.3) +
  line("M0 0.4L1.6 -2", INK, 1.2);
/** Bands of rivets where the boiler's sheets are joined. */
const joined = (on: Drape) =>
  [120.4, 146].map(
    (v) =>
      line(on.level(v), RED.deep, 6.4, 0.7) +
      line(on.level(v), BRASS.base, 4.4) +
      line(on.level(v - 1.2), BRASS.edge, 1, 0.8) +
      rivets(
        BRASS,
        [-0.86, -0.62, -0.36, -0.1, 0.16, 0.42, 0.66, 0.88].map((u) => {
          const { x, y } = on.spot(u, v);
          return [x, y] as const;
        }),
        1.1,
      ),
  );
/** The flue: out of its back, up and bent over, a cap on the end. */
const FLUE: Record<RedesignView, string> = {
  down: "",
  left: "M124 142Q138 142 138 130V120",
  up: "M100 146V128",
};
const flue = (k: Kit, dir: RedesignView) => {
  if (dir === "down") return "";
  const d = FLUE[dir],
    top = dir === "left" ? "translate(138 117)" : "translate(100 125)";
  return (
    line(d, INK, 12.4) +
    line(d, CHROME.deep, 8.6) +
    group(line(d, CHROME.light, 2.6, 0.9), "translate(-1.8 0)") +
    group(
      plate(k, "cowl", "M-8 5L-9.6 -2Q0 -6 9.6 -2L8 5Q0 7.6 -8 5Z", BRASS, {
        span: [-9, -4, 9, 5],
        rim: 1,
      }),
      top,
    )
  );
};
/** The ash door over its tail's joint: red sheet bound in brass, embers in its slits. */
export const ASH_DOOR = flapOverTail({
  top: 150,
  foot: 165,
  out: WHOLE,
  wide: [19.4, 18.6],
  cut: "round",
  fill: (k) => steelFill(k, "ash", RED, [84, 150, 116, 168]),
  worn: (_, on, edge) => {
    const slits = [-0.36, -0.18, 0, 0.18, 0.36]
      .map((u) => smooth(on.down(u, 156.4, 163.4), false))
      .join("");
    return (
      line(edge, BRASS.deep, 6, 0.8) +
      line(edge, BRASS.base, 4) +
      line(edge, BRASS.edge, 1.1, 0.9) +
      line(slits, INK, 3.4) +
      line(slits, EMBER, 1.6)
    );
  },
});
export const boiler = (k: Kit, dir: RedesignView) =>
  (dir === "left" ? flue(k, dir) : "") +
  robotBody(k, dir, {
    paint: RED,
    hips: BRASS,
    worked: (kit, on) =>
      joined(on).join("") +
      (dir === "up"
        ? ""
        : sewn(furnace(kit), on.spot(frontOf(dir), 133), 0.94)),
  }) +
  (dir === "up"
    ? flue(k, dir)
    : dir === "down"
      ? group(gauge, "translate(121.6 139)")
      : group(gauge, "translate(77 143) scale(.8 1)"));
