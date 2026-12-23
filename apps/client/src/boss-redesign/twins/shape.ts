// The Storm Twins' shapes, from the middle of a bell: x its left, y up, z
// forward. Fizz's bell is plump with round scallops; Crackle's is a peaked
// hood with petals. A bell looks the same from every side, so one drawing
// serves them all and only the face goes round it.
import { clamp, smooth } from "../kit/color";
import type { Lathe } from "../kit/lathe";
import type { Placed } from "../kit/on-skin";
import { DEG, vec, viewAt, type Vec } from "../kit/view";

export type Pre = "fz" | "ck";
/** Front, three-quarter and side; the back's are mirrors (or have no face). */
export const TWIN_VIEWS = [0, 45, 90].map((deg, i) =>
  viewAt(deg * DEG, i, 7 * DEG),
);
export const FRONT = TWIN_VIEWS[0];
/**
 * The same for a face: in profile it stays this far round from the edge, where
 * its eye and mouth would be slivers.
 */
const PROFILE = 64;
const FACE_VIEWS = [0, 45, PROFILE].map((deg, i) =>
  viewAt(deg * DEG, i, 7 * DEG),
);

interface BellShape {
  /** Half its width, its widest height, its crown, and how round that is. */
  wide: number;
  waist: number;
  crown: number;
  round: number;
  lobes: number;
  /** How deep its scallops are, and how much they swell. */
  scallop: number;
  swell: number;
  hem: number;
  /** A scallop's edge: 0 between two, 1 at its lowest. */
  drape(u: number): number;
}
/** How far along a lobe: 0 between two of them, 1 in the middle of one. */
const lobeAt = (around: number, lobes: number) => {
  const turn = ((around / (Math.PI * 2)) * lobes) % 1;
  return 1 - 2 * Math.abs(((turn + 1.5) % 1) - 0.5);
};
const BELLS: Record<Pre, BellShape> = {
  fz: {
    wide: 42,
    waist: -13,
    crown: 32,
    round: 2.25,
    lobes: 11,
    scallop: 8,
    swell: 0.13,
    hem: -26,
    drape: (u) => Math.sin((u * Math.PI) / 2) ** 0.75,
  },
  ck: {
    wide: 41,
    waist: -14,
    crown: 34,
    round: 2,
    lobes: 9,
    scallop: 10,
    swell: 0.12,
    hem: -28,
    drape: (u) => Math.sin((u * Math.PI) / 2),
  },
};
export function bellOf(pre: Pre): Lathe {
  const b = BELLS[pre],
    dome = (y: number) =>
      y > b.waist
        ? b.wide *
          Math.pow(
            clamp(1 - Math.pow((y - b.waist) / (b.crown - b.waist), b.round)),
            1 / b.round,
          )
        : b.wide * (1 - 0.1 * ((b.waist - y) / 12) ** 2);
  return {
    top: b.crown,
    bottom: b.hem,
    radius(y, around) {
      // Smooth over its crown, puffed out at its rim.
      const near = smooth(b.crown * 0.7, b.hem + 6, y),
        u = Math.sin((lobeAt(around, b.lobes) * Math.PI) / 2);
      return dome(y) * (1 + near * b.swell * (u - 0.7));
    },
    hem: (around) => b.hem + b.scallop * (1 - b.drape(lobeAt(around, b.lobes))),
  };
}
/** The crease between two lobes: 1 in it, and how low on the bell it shows. */
export function creaseAt(pre: Pre, { y }: Vec, around: number) {
  const { lobes, waist, crown } = BELLS[pre];
  return (
    (1 - smooth(0, 0.2, lobeAt(around, lobes))) *
    smooth(crown * 0.5, waist - 4, y)
  );
}
/** How far aside of its scallop's middle a point is, and how low that hangs. */
export function crestAt(pre: Pre, { y }: Vec, around: number) {
  const { lobes, hem } = BELLS[pre],
    aside = (1 - lobeAt(around, lobes)) * (Math.PI / lobes);
  return { off: aside * bellOf(pre).radius(y, around), middle: hem };
}
/** The second frill, under the bell's rim. */
export function frillOf(pre: Pre): Lathe {
  const lobes = pre === "fz" ? 9 : 7,
    low = pre === "fz" ? -38 : -41,
    drape = BELLS[pre].drape;
  return {
    top: -10,
    bottom: low,
    radius: (y, around) =>
      (24 + 11 * smooth(-16, low, y)) *
      (1 +
        0.24 *
          smooth(-14, low, y) *
          (Math.sin((lobeAt(around, lobes) * Math.PI) / 2) - 0.7)),
    hem: (around) => low + 8 * (1 - drape(lobeAt(around, lobes))),
  };
}

/** A place on a bell's face, `side` round from its middle and `y` up. */
export function onFace(
  pre: Pre,
  view: number,
  side: number,
  y: number,
): Placed {
  const { waist, crown, round, wide } = BELLS[pre],
    r =
      wide *
      Math.pow(
        clamp(1 - Math.pow(clamp((y - waist) / (crown - waist)), round)),
        1 / round,
      ),
    a = Math.asin(clamp(side / r, -1, 1)),
    p = vec(Math.sin(a) * r, y, Math.cos(a) * r),
    { x } = FACE_VIEWS[view].at(p),
    { z } = FACE_VIEWS[view].turn(vec(Math.sin(a), 0, Math.cos(a)));
  // Its height is its own in every view, so the face keeps its lines.
  return { x, y: -y + 2, facing: z, wide: clamp(z * 1.04, 0.3, 1), tilt: 0 };
}
/** How far the face slides across, turned this much from a view's own angle. */
export const slideOf = (view: number, yaw: number) =>
  36 * (Math.sin(yaw) - Math.sin(view * 45 * DEG));
/** The bell's outline as we see it, for what is painted within it. */
export function bellPath(pre: Pre, inset = 1.5) {
  const { top, bottom, radius } = bellOf(pre),
    path = new Path2D();
  for (const side of [1, -1])
    for (let i = 0; i <= 24; i++) {
      const t = side > 0 ? i / 24 : 1 - i / 24,
        y = top - inset - (top - bottom - 7) * t;
      path.lineTo(side * Math.max(0, radius(y, 1.5) - inset), -y + 1);
    }
  path.closePath();
  return path;
}
