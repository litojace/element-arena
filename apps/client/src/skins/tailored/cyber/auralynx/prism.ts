import { flat, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { PRISM } from "./cloth";

/** The prism it measures light with, in a chrome foot on (0, 0). */
export const prism = (k: Kit) =>
  softLight(k, [0, -17, 23], PRISM) +
  flat("M0 -34L12 -9L0 -5.4L-12 -9Z", "#dffcff") +
  flat("M0 -34L-12 -9L0 -5.4Z", "#b8f4ff") +
  flat("M0 -34L12 -9L0 -5.4Z", "#8d9cff") +
  flat("M0 -34L4 -7L0 -5.4Z", "#ffb8ec") +
  flat("M0 -34L-4.6 -7L0 -5.4Z", "#ffffff", 0.9) +
  line("M-8.6 -11.4L-1.6 -27", "#ffffff", 1.6, 0.95) +
  line("M0 -34L12 -9L0 -5.4L-12 -9Z", INK, 2) +
  path(
    "M-9.4 -8.4Q0 -3.4 9.4 -8.4L6 -1Q0 1.4 -6 -1Z",
    CHROME.base,
    ' stroke-width="1.8"',
  ) +
  line("M-6 -4.6Q0 -1.6 5 -4.2", CHROME.edge, 1.2, 0.9);
