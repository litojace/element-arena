import { flat, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { PRISM } from "./cloth";

/** One end of it, and the same end carried along its length. */
const NEAR = { left: [-21, -6], right: [-6.6, -2.6], top: [-14.6, -22] },
  ALONG = [25, -6];
const at = ([x, y]: readonly number[], far = 0) =>
  `${x + ALONG[0] * far} ${y + ALONG[1] * far}`;
/** A strip down its near face, from `from` to `to` of the way up. */
const strip = (from: number, to: number) => {
  const up = (t: number) =>
    NEAR.right.map((v, i) => +(v + (NEAR.top[i] - v) * t).toFixed(1));
  return `M${at(up(from))}L${at(up(from), 1)}L${at(up(to), 1)}L${at(up(to))}Z`;
};
/** The colors a prism parts the light into, soft, from its foot up. */
const PARTED = ["#a79cff", "#7ce4ff", "#c9fbe6", "#ffd9f3"];
/** The long prism it measures light with, lying on a tray on (0, 0). */
export const prism = (k: Kit) =>
  softLight(k, [0, -16, 23], PRISM) +
  // The tray it lies on, a lip at the far end.
  path(
    "M-19 -5Q-2 -1 13 -4.6L22 -11L22.6 -6.4L15 1Q0 5.4 -16.6 1.4Z",
    CHROME.base,
    ' stroke-width="1.8"',
  ) +
  line("M-14 -.4Q0 2.4 13 -1.4", CHROME.edge, 1.3, 0.9) +
  PARTED.map((color, i) =>
    flat(strip(i / PARTED.length, (i + 1) / PARTED.length), color),
  ).join("") +
  flat(`M${at(NEAR.left)}L${at(NEAR.right)}L${at(NEAR.top)}Z`, "#f2feff") +
  line("M-11.6 -19L9 -24", "#ffffff", 2, 0.95) +
  line(
    `M${at(NEAR.left)}L${at(NEAR.right)}L${at(NEAR.top)}ZM${at(NEAR.right)}L${at(NEAR.right, 1)}L${at(NEAR.top, 1)}L${at(NEAR.top)}`,
    INK,
    2,
  );
