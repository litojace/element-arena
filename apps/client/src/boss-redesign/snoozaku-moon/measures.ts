// The moon's measures, in the units it was modeled in: a crescent on its back
// in a cloud, its two horns up. Its left horn (x above zero: screen right from
// ahead) wears the nightcap, its right one holds the lamp.
import { DEG, faceViewAt, vec, viewAt } from "../kit/view";
import { curve, type Bead } from "../sculpt/field";

/** How large it lies in the raid, of the model's own size. */
export const SIZE = 0.97;

/**
 * How each view turns it. From the side it is turned a little less than a
 * quarter, and from three-quarters behind a little more than half of one: edge
 * on, its horns would stand in one line and the crescent would be gone.
 */
const TURNS = [0, 36, 64, 155, 180];
export const MOON_VIEWS = TURNS.map((deg, i) => viewAt(deg * DEG, i));
/** The face keeps its eyes on one line as it turns. */
export const FACE_VIEWS = TURNS.map((deg, i) => faceViewAt(deg * DEG, i));
export const VIEW_COUNT = TURNS.length;
export const fromBehind = (view: number) => view > 2;

/** The crescent, as anyone draws one: a round outer edge, less a second round. */
export const OUTER = { y: 134, r: 118 };
export const HOLLOW = { y: 189.3, r: 71.3 };
/** Its horns end in a point, just blunt enough to hold a line round it. */
const POINT = 2.6;
/**
 * Its middle line, from its lowest point up into one horn's tip (x on either
 * side). Whatever touches both rounds has its middle on an ellipse about their
 * two middles; how far it reaches there is how thick the moon is.
 */
export const SPINE: Bead[] = (() => {
  const half = (OUTER.r + HOLLOW.r) / 2,
    apart = (HOLLOW.y - OUTER.y) / 2,
    across = Math.sqrt(half ** 2 - apart ** 2),
    beads: Bead[] = [];
  for (let i = -2; i < 90; i++) {
    const a = (i / 40) * (Math.PI / 2),
      x = across * Math.sin(a),
      y = OUTER.y + apart - half * Math.cos(a),
      r = OUTER.r - Math.hypot(x, y - OUTER.y);
    if (r < POINT) break;
    beads.push({ x, y, z: 0, r });
  }
  return beads;
})();
/** The horn's middle at a height. */
export const hornAt = (y: number): Bead =>
  SPINE.reduce((best, b) =>
    Math.abs(b.y - y) < Math.abs(best.y - y) ? b : best,
  );

/** Where the hammock is tied round each horn, under the cap's brim. */
export const TIED: Bead = hornAt(196);
/** The cap's brim, round its horn. */
export const BRIM = vec(72, 218, 0);

/** The lamp's gold arm: out of its horn under the tip, over, and down to a hook. */
export const ARM: Bead[] = curve([
  { x: -69, y: 229, z: 0, r: 4.8 },
  { x: -84, y: 256, z: -6, r: 4.8 },
  { x: -110, y: 266, z: -15, r: 4.4 },
  { x: -137, y: 252, z: -22, r: 3.8 },
  { x: -149, y: 236, z: -24, r: 3.4 },
]);
/** What the lamp hangs from, and how far under it the star's middle is. */
export const HOOK = vec(-149, 234, -24);
export const CORD = 36;

/** What it rocks about, as a cradle: the middle of its round belly. */
export const ROCKS_ABOUT = vec(0, 96, 0);
