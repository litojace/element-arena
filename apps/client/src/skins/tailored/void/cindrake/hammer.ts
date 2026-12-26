import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { plate, rivets, rune } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Weapon } from "../../armor/gauntlet";
import type { Kit, TailorView } from "../../types";
import { flame, IRON, LEATHER, MOLTEN } from "./iron";

/**
 * The hammer it is all forged with: a block of iron as big as its arm, split
 * by its own heat, one face always white hot. Its haft is ash wood in leather.
 */
const BLOCK =
  "M-21 -13.6H-9L-6 -10.6H7L10 -13H20L22.6 -9V9L20 13H10L7 10.6H-6L-9 13.6H-21L-23 10V-10Z";
const FACE = "M-23 -10L-21 -13.6H-14.6V13.6H-21L-23 10Z";
const block = (k: Kit, stage: number) =>
  (stage < 3
    ? ""
    : flame(
        k,
        "hf",
        [
          "M-23 -11Q-31 -22 -23 -31Q-21 -25 -16 -24Q-16 -34 -7 -40Q-8 -31 -1 -27Q3 -29 4 -34Q12 -22 4 -10Z",
          "M-18 -11Q-22 -18 -18 -22Q-15 -18 -12 -18Q-12 -25 -7 -29Q-7 -22 -2 -19Q3 -16 0 -10Z",
        ],
        [-8, -40],
      )) +
  plate(k, "block", BLOCK, IRON, { span: [-18, -12, 18, 12], rim: 1.5 }) +
  flat(
    FACE,
    k.linear(
      "face",
      [-23, 0, -13, 0],
      [
        [0, "#fff6d6"],
        [0.55, MOLTEN],
        [1, IRON.rune, 0.2],
      ],
    ),
  ) +
  livingLight(line("M-21.4 -10V10", "#fff6d6", 2.2), IRON.rune) +
  rune(
    IRON,
    "M-15 -4Q-11 -3 -8 1M-11 -2.4Q-12 1 -11 4M12 -8Q15 -3 13 1Q12 5 15 8",
    1.2,
  ) +
  plate(k, "band", "M-4.6 -12.4H5V12.4H-4.6Z", IRON, {
    span: [-5, -12, 5, 12],
    rim: 1.2,
  }) +
  rivets(
    IRON,
    [
      [0.2, -7],
      [0.2, 7],
    ],
    1.6,
  );
const haft = (top: number) =>
  line(`M0 22V${top}`, "#0c0608", 8.4) +
  line(`M0 21V${top}`, LEATHER.base, 5.2) +
  line(`M-1.2 20V${top}`, LEATHER.light, 1.4, 0.85) +
  line(
    "M-3.4 -9L3.4 -12M-3.4 -4L3.4 -7M-3.4 1L3.4 -2M-3.4 6L3.4 3M-3.4 11L3.4 8",
    "#0c0608",
    1.5,
  );

/** How it leans out of the paw, how long it is and how large at each stage. */
const HELD = {
  down: { at: "translate(62 154) rotate(-45)", haft: 53 },
  up: { at: "translate(138 154) rotate(45)", haft: 53 },
  left: { at: "translate(70 154) rotate(-58)", haft: 48 },
} as const;
const SIZE = [0.86, 0.94, 1] as const;
export const hammer = ({ dir, stage }: TailorView): Weapon => {
  const { at, haft: long } = HELD[dir],
    size = SIZE[stage - 1];
  // The hot face looks out, whichever paw is seen holding it.
  const way = dir === "up" ? -1 : 1;
  return {
    grip: at,
    held: (k) =>
      heldUp(
        group(
          haft(-long) +
            group(
              block(k, stage),
              `translate(0 ${-long}) scale(${way * size} ${size})`,
            ),
          at,
        ),
      ),
  };
};
