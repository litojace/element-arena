import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { HEAD_X } from "../../sproutling-place";
import { put, spotOn, type Ball } from "../around";
import type { LookDraw, SkinLook } from "../look";

/** The cap, as a ball its spots sit on: its middle, where the brim is. */
const CAP: Ball = { x: 0, y: 5, rx: 35, ry: 32, tip: 4 };
/** Its spots, of different sizes: round it, up it, how big. */
const SPOTS = [
  [12, 44, 6.6],
  [-38, 20, 5],
  [52, 24, 4.4],
  [-78, 48, 5.6],
  [92, 38, 6.6],
  [112, 8, 3.6],
  [-104, 12, 4.6],
  [170, 40, 7.4],
  [142, 14, 4.8],
  [-142, 18, 5.6],
  [-168, 6, 3.4],
  [20, 8, 3.2],
  [70, 76, 4.4],
] as const;
const BRIM =
  "M-36 2C-37 -18 -20 -31 0 -31C20 -31 37 -18 36 2C35.6 7 20 11 0 11C-20 11 -35.6 7 -36 2Z";
const GILLS = "M-31 3Q-29 9 -20 12.4Q0 17.4 20 12.4Q29 9 31 3Z";
/** The cap, (0, 0) over the crown of its head. */
function cap(p: BodyPaint, view: BodyView) {
  const c = p.c.trim;
  const at = spotOn(view, CAP);
  const spots = SPOTS.map(([lon, lat, r]) => {
    const s = at(lon, lat);
    if (s.z < 0.1) return "";
    // Raised: its own shade under it, its light on top.
    return put(
      oval(0, 0.9, r + 0.7, r * 0.86 + 0.6, mix(deep(c), p.line, 0.35)) +
        oval(0, 0, r, r * 0.86, "#ffe9d2") +
        oval(-0.4, -0.7, r * 0.84, r * 0.66, "#fffaf2"),
      s.x,
      s.y,
      { sx: Math.max(0.4, s.wide), sy: 0.7 + 0.3 * Math.min(1, s.z + 0.2) },
    );
  }).join("");
  return (
    form(
      p,
      "gills",
      GILLS,
      "#ffeccb",
      [-27, -22, -16.6, -11, -5.4, 0, 5.4, 11, 16.6, 22, 27]
        .map((x) => stroke(`M${f(x * 0.8)} 4L${x} 17`, "#d9a874", 1.1))
        .join(""),
      { w: 1.6 },
    ) +
    form(
      p,
      "cap",
      BRIM,
      c,
      fill("M-40 -34H40V-6Q0 -22 -40 2Z", lit(c, 0.22), 0.7) +
        shade([-8, -12, 40, 27], deep(c), 0.42) +
        spots +
        stroke("M-24 -17Q-16 -26 -4 -27.6", "#ffffff", 2.4, 0.55) +
        stroke("M-35 5Q-18 12.4 0 12.4Q18 12.4 35 5", lit(c, 0.3), 1.6, 0.6),
      { w: 2 },
    )
  );
}
/** Toadstool: its leaves have become one wide, soft cap over pale gills. */
const draw: LookDraw = (p, view) => ({
  instead: {
    top: `<g class="pet-sprout">${put(cap(p, view), HEAD_X[view], 36)}</g>`,
  },
});
export const toadstool: SkinLook = { draw };
