import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets } from "../../armor/steel";
import { sewn } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { FOAM, PINK, TEAL } from "./cloth";

const ring = [0, 60, 120, 180, 240, 300].map((a) => {
  const r = (a * Math.PI) / 180;
  return [Math.sin(r) * 10.6, -Math.cos(r) * 10.6] as const;
});
/** A porthole with the sea in it, and a small fish looking out. */
const porthole = (k: Kit) =>
  dot(0, 0, 14, 14, INK) +
  dot(0, 0, 12.3, 12.3, CHROME.base) +
  rivets(CHROME, ring, 1.2) +
  dot(0, 0, 8.9, 8.9, INK) +
  dot(
    0,
    0,
    7.7,
    7.7,
    k.linear(
      "sea",
      [0, -8, 0, 8],
      [
        [0, "#c9fbff"],
        [0.5, "#58c8e6"],
        [1, "#1f6fae"],
      ],
    ),
  ) +
  path(
    "M-5 1.4Q-1.6 -2.6 2.4 .4L5 -1.8V4.4L2.4 2.2Q-1.6 5 -5 1.4Z",
    "#ffb14a",
    ' stroke-width="1.1"',
  ) +
  dot(-2.6, 0.8, 0.8, 0.9, INK) +
  line("M-5 -3.6Q-3.4 -6 -.6 -6.2", "#ffffff", 1.6, 0.95);
/** Two fins of a ship's screw round its hub: it stands still. */
const BLADE = "M-2 -3Q-9 -8 -7 -15Q0 -18.6 6 -13Q6.6 -7 2 -3Z";
const screw = (wide: number) =>
  group(
    [0, 120, 240]
      .map((a) =>
        group(
          path(BLADE, CHROME.base, ' stroke-width="1.9"') +
            line("M-4.4 -13Q0 -15.6 3.4 -12.4", CHROME.edge, 1.4, 0.95),
          `rotate(${a})`,
        ),
      )
      .join("") +
      dot(0, 0, 5.4, 5.4, INK) +
      dot(0, 0, 3.8, 3.8, PINK.base) +
      dot(-1, -1.2, 1.3, 1.1, "#ffffff", 0.9),
    `scale(${wide} 1)`,
  );
export const hull = (k: Kit, dir: RedesignView) =>
  (dir === "left"
    ? line("M124 138H137", INK, 8) +
      line("M124 138H137", CHROME.deep, 4.8) +
      group(screw(0.42), "translate(139 138)")
    : "") +
  robotBody(k, dir, {
    paint: TEAL,
    hips: FOAM,
    worked: (kit, on) =>
      line(on.level(147.4), TEAL.deep, 5.6) +
      line(on.level(147.4), PINK.base, 3.8) +
      (dir === "up"
        ? ""
        : sewn(porthole(kit), on.spot(frontOf(dir), 131.4), 0.98)),
  }) +
  (dir === "up" ? group(screw(1), "translate(100 148) scale(.86)") : "");
