import { group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { BRASS, RED } from "./cloth";

const TIN: Helmet = {
  head: "cindrake",
  paint: BRASS,
  brow: 65,
  nape: 90,
  top: 43,
  pods: RED,
  seams: [
    [-0.42, 0.42],
    [-0.3, 0.4],
  ],
  studs: RED,
};
/** A short flue on the crown, a rain cap over its mouth; its foot on (0, 0). */
const flue = (k: Kit) =>
  line("M-4.6 -10V-22M4.6 -10V-22", INK, 4.4) +
  line("M-4.6 -10V-22M4.6 -10V-22", CHROME.base, 1.9) +
  plate(
    k,
    "flue",
    "M-8.4 5L-7.4 -13Q0 -10.6 7.4 -13L8.4 5Q0 8.6 -8.4 5Z",
    RED,
    {
      span: [-8, -4, 8, -2],
      rim: 1.1,
      inner:
        line("M-10 -8.6Q0 -6 10 -8.6", INK, 6) +
        line("M-10 -8.6Q0 -6 10 -8.6", CHROME.base, 3.6),
    },
  ) +
  plate(
    k,
    "rain",
    "M-12.4 -19.6Q-9 -25 0 -28.6Q9 -25 12.4 -19.6Q0 -15.4 -12.4 -19.6Z",
    CHROME,
    {
      span: [-11, -27, 11, -18],
      rim: 1,
    },
  );
export const boilerHelmet = (k: Kit, dir: RedesignView) =>
  group(
    flue(k),
    dir === "left" ? "translate(105 45) rotate(5)" : "translate(100 44)",
  ) + helmet(k, dir, TIN);
