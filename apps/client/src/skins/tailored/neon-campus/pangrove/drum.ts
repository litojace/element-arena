import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { stickInPaw, type HeldStick } from "../../alma-mexicana/held";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { BLUE, GOLD, INK, PAW, STICK, WHITE } from "./cloth";

/** A turned drumstick from (0, 0) up, a bead at its end. */
const drumstick = (long: number) =>
  line(`M0 0V${-long}`, INK, 6) +
  line(`M0 0V${-long}`, STICK.mid, 3.6) +
  line(`M-.8 -1V${-long + 2}`, STICK.lit, 1.1) +
  dot(0, -long, 4, 4.6, INK) +
  dot(0, -long, 2.7, 3.3, STICK.mid) +
  dot(-0.8, -long - 1, 0.9, 1.1, "#ffffff");
const STICKS: Record<RedesignView, HeldStick> = {
  down: {
    foot: [64.5, 162.9],
    top: [42.5, 112.9],
    at: [58.9, 147.9],
    wrist: [67.5, 136.9],
  },
  left: {
    foot: [68.8, 160.9],
    top: [44.8, 112.9],
    at: [62.1, 145.9],
    wrist: [73.8, 136],
  },
  up: {
    foot: [135.5, 162.9],
    top: [157.5, 112.9],
    at: [141.1, 147.9],
    wrist: [132.5, 136.9],
  },
};
export const heldStick = stickInPaw(
  "drumstick",
  PAW,
  (_, long) => drumstick(long),
  STICKS,
);
/** The snare drum round (0, 0): white head, blue shell, cords in a zigzag. */
const snare = (k: Kit) => {
  const cords = "M-19 -4L-13 10L-6.6 -2L0 12L6.6 -2L13 10L19 -4";
  const hoop = (y: number) => {
    const d = `M-20.4 ${y}Q0 ${y + 9} 20.4 ${y}`;
    return line(d, INK, 7) + line(d, GOLD.mid, 4) + line(d, GOLD.lit, 1.1, 0.9);
  };
  return (
    k.form(
      "M-20 -8V9Q0 18 20 9V-8Z",
      clothFill(k, "shell", BLUE, [-20, -6, 20, 12]),
      line(cords, BLUE.deep, 4) + line(cords, "#ffffff", 2),
    ) +
    hoop(9.4) +
    path(
      "M-20.4 -8.6A20.4 6 0 1 1 20.4 -8.6A20.4 6 0 1 1 -20.4 -8.6Z",
      "#fffaf0",
    ) +
    flat("M-16 -9.6Q-8 -13.6 4 -13.2Q-8 -11.6 -16 -9.6Z", "#ffffff") +
    line("M-17 -7Q0 -1.6 17 -7", WHITE.deep, 1.2, 0.6) +
    hoop(-8.4) +
    // The other stick, laid across the head.
    group(drumstick(27), "translate(15 -5) rotate(-74)")
  );
};
const PLACE: Record<"down" | "left", string> = {
  down: "translate(100 154)",
  left: "translate(80 154) scale(.72 1)",
};
const SLING: Record<RedesignView, string> = {
  down: "M80 108Q78 128 83 146M120 108Q122 128 117 146",
  left: "M96 108Q102 128 92 147",
  up: "M82 110Q92 134 130 154M118 110Q108 134 70 154",
};
/** Hung before the belly from a white sling over both shoulders. */
export const slungDrum = (k: Kit, dir: RedesignView) =>
  line(SLING[dir], INK, 7.4) +
  line(SLING[dir], WHITE.base, 5) +
  line(SLING[dir], WHITE.deep, 0.9, 0.7) +
  (dir === "up" ? "" : slungProp("drum", group(snare(k), PLACE[dir])));
