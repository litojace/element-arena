import type { BodyPaint } from "../../../pets/pet-bodies";
import { oval } from "../../kit";
import type { LookDraw, SkinLook } from "../look";
import { mane, tuft, type Quill } from "./mane";

const SHADE = "#b4cdf0";
/** A clump of soft snow. */
const clump =
  (p: BodyPaint, r = 6.7): Quill =>
  (row, i) => {
    const s = r * (row > 0 ? 0.96 : 1) * (i % 2 ? 0.94 : 1.04);
    return (
      `<circle cy="-5" r="${s.toFixed(2)}" fill="${SHADE}" stroke="${p.line}" stroke-width="1.6"/>` +
      // Lying down on its back it hangs: the light stays above.
      (row > 0
        ? oval(0, -3.4, s * 0.78, s * 0.7, "#ffffff")
        : oval(-0.6, -5.8, s * 0.8, s * 0.76, "#ffffff"))
    );
  };
/** Snowball: its quills are soft clumps of snow. */
const draw: LookDraw = (p, view) => ({
  body: {
    quills: mane(p, view, clump(p), { n: 12, root: 21.8, base: SHADE }),
    quiff: tuft(view, clump(p, 6.5)),
  },
});
export const snowball: SkinLook = { draw };
