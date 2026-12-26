import { flat, line, path } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#3a3440";
const face = (d: string, color: string) =>
  path(d, color, ` stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`);
/** A folded paper crane, sitting on (0, 0), its head to the viewer's left. */
export const crane = (k: Kit) =>
  softGlow(k, "crane", "#fff2dc", [0, -9, 23], 1) +
  // Tail and the far wing, then neck and head, the body and the near wing.
  face("M5 -3L23 -13L10 1Z", "#a81c28") +
  face("M-3 -5L-2 -19L6 -5Z", "#8a1422") +
  face("M-5 0L-18 -18L-26 -11L-18.6 -12.4L-9 3Z", "#ff6a62") +
  flat("M-18 -18L-26 -11L-19.4 -12.6Z", "#fff6ea") +
  face("M-10 -1L-2 -7L11 -3L1 6Z", "#e0262f") +
  face("M-5 -5L13 -25L9 -3L1 3Z", "#ff5750") +
  flat("M13 -25L9 -3L1 3Z", "#c4202c") +
  line("M13 -25L1 3", INK, 1.1);
