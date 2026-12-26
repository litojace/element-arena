import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stood } from "../../alma-mexicana/held";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import { MALLET } from "../../stars-stripes/props/mallet-paw";
import type { Kit } from "../../types";
import { INK, MIDNIGHT, PEARL } from "./cloth";

/** Hollows in the rock, each with its lit lip. */
const crater = (x: number, y: number, r: number) =>
  dot(x, y, r, r * 0.86, "#d9b95e") +
  line(
    `M${x - r * 0.8} ${y + r * 0.4}Q${x} ${y + r * 1.1} ${x + r * 0.8} ${y + r * 0.4}`,
    "#fffbe0",
    1.2,
  );
/** A drum of moon rock on a satin-wound handle, bound in silver. */
const head = (k: Kit) =>
  k.form(
    "M-15 -10Q-17.6 0 -15 10Q-9 13 0 13Q9 13 15 10Q17.6 0 15 -10Q9 -13 0 -13Q-9 -13 -15 -10Z",
    k.radial(
      "rock",
      [-6, -6, 27],
      [
        [0, "#fffef0"],
        [0.5, "#ffeca6"],
        [1, "#d8ac4e"],
      ],
    ),
    crater(-10, 2, 3) +
      crater(10, -4, 3.2) +
      crater(11, 6, 1.9) +
      crater(-8.4, -7, 1.7),
  ) +
  k.form(
    "M-4.6 -14H4.6V14H-4.6Z",
    PEARL.base,
    line("M-2.6 -13V13", "#ffffff", 1.8) + line("M3.4 -13V13", PEARL.deep, 2.2),
  );
export const moonHammer = (k: Kit, dir: RedesignView) =>
  stood(MALLET[dir], (long) => {
    const grip = `M0 0V${-long + 8}`;
    return (
      line(grip, INK, 9) +
      line(grip, MIDNIGHT.base, 6) +
      line(`M-1.4 -2V${-long + 12}`, MIDNIGHT.light, 1.6) +
      line("M0 1V-5", INK, 11) +
      line("M0 .6V-4.6", PEARL.base, 7.8) +
      group(
        softGlow(k, { r: 27, color: "#fff0a8" }, head(k)),
        `translate(0 ${-long + 9})`,
      )
    );
  });
