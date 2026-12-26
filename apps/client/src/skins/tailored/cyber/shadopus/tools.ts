import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { plate } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { CHROME, INK } from "../props/paint";
import { YELLOW, STEEL } from "./cloth";

/** Both tools stand on (0, 0), where the tip of an arm curls round them. */
const wrench = (k: Kit) =>
  plate(
    k,
    "wrench",
    "M-3.6 4Q0 7.4 3.6 4L4 -17Q10.6 -20 10.6 -27Q10.4 -31.6 7 -34L4.4 -25.6H-4.4L-7 -34Q-10.4 -31.6 -10.6 -27Q-10.6 -20 -4 -17Z",
    STEEL,
    {
      span: [-9, -30, 9, 4],
      rim: 1.2,
      inner: line("M0 -14V-1", STEEL.deep, 2.2),
    },
  );
const screwdriver = (k: Kit) =>
  line("M0 -12V-30", INK, 6) +
  line("M0 -12V-30", CHROME.base, 3) +
  path("M-3 -28L-4 -35H4L3 -28Z", CHROME.base, ' stroke-width="1.7"') +
  plate(
    k,
    "driver",
    "M-5 5Q0 8.6 5 5Q7 -4 5.4 -11.6Q0 -15 -5.4 -11.6Q-7 -4 -5 5Z",
    YELLOW,
    {
      span: [-6, -12, 6, 6],
      rim: 1.1,
      inner: line("M-2 -10V4M2.4 -10V4", YELLOW.deep, 1.6),
    },
  );
type Place = Record<RedesignView, string>;
const WRENCH: Place = {
    down: "translate(47 128) rotate(-14)",
    left: "translate(57 131) rotate(-24)",
    up: "translate(153 128) rotate(14)",
  },
  DRIVER: Place = {
    down: "translate(151 127) rotate(8)",
    left: "translate(78 138) rotate(-104)",
    up: "translate(49 127) rotate(-8)",
  };
/** One in the curl of each of its upper arms, whose tips lie in front. */
export const tools = ({ dir, arms }: TailorView): TailoredLayers => {
  if (arms === "raised") return {};
  const [left, right] =
    dir === "up" ? (["armR", "armL"] as const) : (["armL", "armR"] as const);
  const held = (name: string, art: (k: Kit) => string, at: Place) => ({
    under: (k: Kit) => heldUp(slungProp(name, group(art(k), at[dir]))),
  });
  return {
    [left]: held("wrench", wrench, WRENCH),
    [right]: held("screwdriver", screwdriver, DRIVER),
  };
};
