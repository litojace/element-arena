import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets } from "../../armor/steel";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { AMBER, OLIVE, SAND } from "./cloth";

/** The dish that listens on top, turned a little aside; its tip is the lamp. */
const dish = (k: Kit) =>
  line("M0 6V-9", INK, 6) +
  line("M0 6V-9", CHROME.base, 3) +
  group(
    path("M-14 -5Q-12 6.4 0 7Q12 6.4 14 -5Q0 1.6 -14 -5Z", OLIVE.light, "") +
      `<ellipse cx="0" cy="-5" rx="14" ry="5" fill="${SAND.base}"/>` +
      `<ellipse cx="0" cy="-4.4" rx="9.6" ry="2.9" fill="${SAND.deep}" opacity=".4" stroke="none"/>` +
      softLight(k, [0, -15, 12], AMBER) +
      line("M0 -5V-13", INK, 3.8) +
      line("M0 -5V-13", CHROME.base, 1.7) +
      dot(0, -15, 4.2, 4.2, INK) +
      dot(0, -15, 2.9, 2.9, AMBER) +
      dot(-0.8, -15.8, 1.1, 1, "#ffffff"),
    "translate(0 -13) rotate(-16)",
  );
const TURRET: Helmet = {
  head: "terradon",
  paint: OLIVE,
  brow: 64,
  nape: 82,
  top: 46,
  worked: (_, { round }, dir) => {
    const c = dir === "left" ? -0.2 : 0;
    const lid = round.band(44, 54, c - 0.62, c + 0.62);
    return (
      line(lid, INK, 1.8) +
      rivets(
        SAND,
        [-0.44, 0, 0.44].map((u) => {
          const { x, y } = round.spot(c + u, 51);
          return [x, y] as const;
        }),
        1.2,
      )
    );
  },
};
/** A tank's round turret for a hat, its hatch shut. */
export const hatch = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 104 : dir === "up" ? 88 : 112;
  return (
    group(dish(k), `translate(${x} 44)${dir === "up" ? " scale(-1 1)" : ""}`) +
    helmet(k, dir, TURRET)
  );
};
