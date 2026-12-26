import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets } from "../../armor/steel";
import { MALLET } from "../../stars-stripes/props/mallet-paw";
import { stood } from "../../alma-mexicana/held";
import { CHROME, INK, RUBBER } from "../props/paint";
import { LILAC, PEARL, PINK } from "./cloth";

/** Half the drum's length, half its depth, and how far its faces turn to us. */
const LONG = 13.6,
  DEEP = 12,
  TURNED = 5.4;
const face = (x: number, share: number, fill: string, edge = "") =>
  `<ellipse cx="${x}" cy="0" rx="${(TURNED * share).toFixed(1)}" ry="${(DEEP * share).toFixed(1)}" fill="${fill}"${edge}/>`;
const inked = (width: number) => ` stroke="${INK}" stroke-width="${width}"`;
/** A pearl hoop round the drum, bent as its faces are. */
const hoop = (x: number) => {
  const bend = `M${x} ${-DEEP}A${TURNED} ${DEEP} 0 0 1 ${x} ${DEEP}`;
  return (
    line(bend, INK, 6, 1) +
    line(bend, PEARL.base, 3.2) +
    rivets(CHROME, [[x + TURNED, 0]], 1.3)
  );
};
/**
 * Its mallet's head: a short drum lying across the handle, seen from the side.
 * The face it strikes with, on the left, is the ring it hops through, lit.
 */
const HEAD =
  path(
    `M${-LONG} ${-DEEP}H${LONG}A${TURNED} ${DEEP} 0 0 1 ${LONG} ${DEEP}H${-LONG}Z`,
    LILAC.base,
    ' stroke-width="2"',
  ) +
  flat(
    `M${-LONG} ${-DEEP + 2}H${LONG + 1}V${-DEEP + 6}H${-LONG}Z`,
    LILAC.edge,
    0.8,
  ) +
  flat(
    `M${-LONG} ${DEEP - 6}H${LONG + 3}L${LONG + 1} ${DEEP - 1}H${-LONG}Z`,
    LILAC.deep,
    0.6,
  ) +
  hoop(-4) +
  hoop(9) +
  face(-LONG, 1, CHROME.base, inked(2)) +
  face(-LONG, 0.74, PINK, ` fill-opacity=".45"`) +
  face(-LONG, 0.68, INK) +
  `<ellipse cx="${-LONG}" cy="0" rx="${TURNED * 0.56}" ry="${DEEP * 0.6}" fill="none" stroke="${PINK}" stroke-width="2.6"/>`;
/** In profile it hangs a little lower, turned in the fist: clear of the chin. */
const LOWERED = "rotate(-9 99.6 147.6)";
/** The lit face looks out, away from the head; in profile, down. */
export const warpMallet = (dir: RedesignView) => () => {
  const mallet = stood(MALLET[dir], (long) => {
    const pole = `M0 0V${-long + DEEP}`;
    return (
      line(pole, INK, 8.4) +
      line(pole, LILAC.base, 5.6) +
      line(`M-1.3 -4V${-long + DEEP + 4}`, LILAC.edge, 1.3, 0.9) +
      line("M0 1V-6M0 -13V-24", INK, 10.4) +
      line("M0 .6V-5.6M0 -13.6V-23.4", RUBBER.base, 7.4) +
      group(
        HEAD,
        `translate(0 ${-long})${dir === "left" ? "" : " scale(-1 1)"}`,
      )
    );
  });
  return dir === "left" ? group(mallet, LOWERED) : mallet;
};
