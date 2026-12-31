import { flat, group, line, path } from "../../../../champion-redesign/kit";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { LEAF } from "./cloth";

/** A small tin watering can, its rose to the left, about (0, 0). */
export const wateringCan = (k: Kit) =>
  line("M10 -10Q22 -10 19 1Q17 7 10 7", INK, 7) +
  line("M10 -10Q22 -10 19 1Q17 7 10 7", CHROME.base, 3.8) +
  line("M-9 5L-16.6 -10", INK, 8) +
  line("M-9 5L-16.6 -10", LEAF.base, 5) +
  group(
    path(
      "M-3 0L-6.6 -7Q0 -10.4 6.6 -7L3 0Z",
      CHROME.base,
      ' stroke-width="1.8"',
    ) + line("M-3 -6V-5M0 -6.8V-5.8M3 -6V-5", INK, 1.3),
    "translate(-16.6 -10) rotate(-28)",
  ) +
  plate(k, "can", "M-11 -11Q0 -14 11 -11L12.6 9Q0 14 -12.6 9Z", LEAF, {
    span: [-11, -10, 12, 9],
    rim: 1.2,
    inner:
      line("M-16 4Q0 9 16 4", LEAF.deep, 1.8) +
      flat(
        "M-1 1Q-7 -1 -6.6 -7Q0 -6 0 0Q1 -6 7 -6Q6.6 0 1 1Z",
        "#ffffff",
        0.95,
      ),
  }) +
  line("M-10 -11.6Q0 -9 10 -11.6", INK, 1.7);
