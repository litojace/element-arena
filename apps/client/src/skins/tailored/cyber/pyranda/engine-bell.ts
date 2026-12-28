import { flat, line } from "../../../../champion-redesign/kit";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { EMBER, STEEL } from "./cloth";

/** A small rocket's bell, still warm, mouth up in both its paws; about (0, 0). */
export const engineBell = (k: Kit) =>
  softLight(k, [0, -11, 21], EMBER) +
  plate(
    k,
    "bell",
    "M-15.6 -11Q-12 0 -5.4 5V12Q0 14 5.4 12V5Q12 0 15.6 -11Q0 -5 -15.6 -11Z",
    STEEL,
    {
      span: [-14, -10, 14, 8],
      rim: 1,
      inner:
        line("M-15 -3.6Q0 2.4 15 -3.6M-11 2Q0 7 11 2", STEEL.deep, 1.8) +
        line("M-15 -2.4Q0 3.6 15 -2.4", STEEL.edge, 1, 0.7),
    },
  ) +
  `<ellipse cx="0" cy="-11" rx="15.6" ry="5.4" fill="${CHROME.base}" stroke="${INK}" stroke-width="2"/>` +
  `<ellipse cx="0" cy="-10.8" rx="12.6" ry="3.7" fill="${k.radial(
    "ember",
    [0, -10, 12],
    [
      [0, "#ffffff"],
      [0.4, "#fff0a8"],
      [0.8, EMBER],
      [1, "#e8702e"],
    ],
  )}" stroke="${INK}" stroke-width="1.4"/>` +
  flat("M-10 -12.6Q-6 -15 -1 -15.2Q-6 -13.8 -10 -12.6Z", "#ffffff", 0.9);
