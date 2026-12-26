import { flat, line, path } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#3a3440";
const face = (d: string, color: string) =>
  path(d, color, ` stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`);
/** A folded paper crane, sitting on (0, 0), its head to the viewer's left. */
export const crane = (k: Kit) =>
  softGlow(k, "crane", "#fff2dc", [0, -10, 21], 1) +
  // Tail and neck, then the far wing, the body and the near wing.
  face("M4 -2L19 -14L9 -1Z", "#e9dfd2") +
  face("M-4 -2L-13 -15L-20 -11L-14 -11.6L-8 -1Z", "#ffffff") +
  flat("M-13 -15L-20 -11L-14.6 -11.8Z", "#e0262f") +
  face("M-2 -5L8 -25L7 -4Z", "#d9cdbf") +
  face("M-9 -2L0 -7L10 -2L0 4Z", "#fffaf2") +
  face("M-5 -4L-3 -27L6 -3L0 1Z", "#ffffff") +
  flat("M-3 -27L6 -3L.4 .4Z", "#e0262f") +
  line("M-3 -27L.4 .4", INK, 1.1);
