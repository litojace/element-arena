import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { flapOverTail } from "../../over-tail/flap";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { corpsStar, lightSeam } from "../kit/light";
import { AMBER, CHANNEL, NAVY, PULSE, SHELL } from "./cloth";

/** The courier's bag on its back: a broad flap over it, two buckles, the corps star. */
const bag = (k: Kit) =>
  // A parcel looks out at the top.
  k.form(
    "M-13 -26H9L10 -12H-14Z",
    "#d9a066",
    line("M-3 -28V-10", SHELL.base, 4) +
      flat("M-16 -17H12V-10H-16Z", NAVY.deep, 0.4),
  ) +
  k.form(
    "M-23 -17Q0 -20 23 -17Q25.4 0 23 16Q0 20.6 -23 16Q-25.4 0 -23 -17Z",
    clothFill(k, "bag", NAVY, [-22, -16, 22, 14]),
    line("M-22 12Q0 16 22 12", NAVY.light, 1.2, 0.7),
  ) +
  k.form(
    "M-25 -18Q0 -22 25 -18Q26.4 -8 25 2.6Q20 8.4 0 9Q-20 8.4 -25 2.6Q-26.4 -8 -25 -18Z",
    clothFill(k, "flap", SHELL, [-24, -18, 24, 6]),
    line("M-23 1.4Q-19 6.2 0 6.8Q19 6.2 23 1.4", SHELL.deep, 1.1, 0.8),
  ) +
  lightSeam("M-20 -6H-12L-9 -11L-5 0L-2.4 -6", PULSE, CHANNEL, 1.7) +
  group(corpsStar(6.4, AMBER.base, NAVY.base), "translate(9 -6)") +
  [-14, 14]
    .map(
      (x) =>
        line(`M${x} 2V13`, AMBER.deep, 5.4) +
        line(`M${x} 2V13`, AMBER.base, 3.4) +
        path(
          `M${x - 3.6} 6H${x + 3.6}V11H${x - 3.6}Z`,
          SHELL.base,
          ' stroke-width="1.5"',
        ),
    )
    .join("");
export const carriedBag = (k: Kit, dir: RedesignView) =>
  slungProp(
    "satchel",
    group(
      bag(k),
      dir === "up"
        ? "translate(98 141) rotate(-5) scale(.96)"
        : "translate(131 139) rotate(6) scale(.56 .96)",
    ),
  );

/** A heartbeat along its pocket. */
const BEAT = "M90 166H96L98 163.8L101 168.6L103 166H110";
/** Its tool apron, buckled on under the bag: a pocket, a wrench and a pen in it. */
export const TOOL_APRON = flapOverTail({
  top: 153,
  foot: 166.4,
  out: [80, 149],
  wide: [18.6, 18],
  cloth: NAVY,
  worn: (_, on, edge) =>
    line(edge, AMBER.deep, 5.4) +
    line(edge, AMBER.base, 3.6) +
    flat(on.band(160.4, 167, -0.52, 0.52), SHELL.base) +
    line(on.level(160.4, -0.52, 0.52), CHANNEL, 1.6) +
    // Not a light of its own: a costume lights three layers at most.
    line(BEAT, CHANNEL, 3) +
    line(BEAT, PULSE, 1.3),
  hungBy: () =>
    [88.4, 111.6]
      .map(
        (x) =>
          line(`M${x} 152.6V159`, CHANNEL, 5.6) +
          line(`M${x} 152.6V159`, AMBER.base, 3.4) +
          dot(x, 158.4, 1.1, 1.1, SHELL.light),
      )
      .join(""),
});

/** What it delivers: a sealed case with something bright in it, standing at (0, 0). */
export const parcel = (k: Kit) =>
  k.form(
    "M-13 -20Q0 -23 13 -20Q14.6 -10 13 0Q0 2.4 -13 0Q-14.6 -10 -13 -20Z",
    clothFill(k, "case", SHELL, [-12, -20, 12, 0]),
    flat("M-20 -8H20V6H-20Z", SHELL.deep, 0.35) +
      line("M-14 -10.4Q0 -8 14 -10.4", NAVY.base, 2.2),
  ) +
  [-1, 1]
    .map((way) => line(`M${way * 10.4} -20V-.6`, AMBER.base, 3.2))
    .join("") +
  dot(0, -10.6, 7, 7, CHANNEL) +
  lightSeam(
    "M-4.6 -10.4H-2.4L-1 -13.6L1 -7.6L2.4 -10.4H4.6",
    PULSE,
    CHANNEL,
    1.5,
  ) +
  line("M-5 -23.4Q0 -27.4 5 -23.4", NAVY.base, 2.6);
