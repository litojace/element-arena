import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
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
  paint: SAND,
  brow: 64,
  nape: 82,
  top: 46,
  pods: OLIVE,
  worked: (_, on, dir) => {
    const c = dir === "left" ? -0.2 : 0,
      // One painted stripe, from the brow over the top to the nape.
      stripe = on.round.band(40, 74, c - 0.2, c + 0.2);
    const lid = on.round.spot(c, 53);
    return (
      flat(stripe, OLIVE.base) +
      line(stripe, INK, 1.7) +
      group(HANDLE, `translate(${lid.x.toFixed(1)} ${lid.y.toFixed(1)})`)
    );
  },
};
/** What the hatch is lifted by. */
const HANDLE =
  line("M-13 3V-1Q-13 -4 -10 -4H10Q13 -4 13 -1V3", INK, 6.4) +
  line("M-13 3V-1Q-13 -4 -10 -4H10Q13 -4 13 -1V3", CHROME.base, 3.4) +
  line("M-9 -4.6H8", "#ffffff", 1.1);
/** A tank's round turret for a hat, its hatch shut. */
export const hatch = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 104 : dir === "up" ? 88 : 112;
  return (
    group(dish(k), `translate(${x} 44)${dir === "up" ? " scale(-1 1)" : ""}`) +
    helmet(k, dir, TURRET)
  );
};
