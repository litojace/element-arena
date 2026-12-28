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

/** Its belly: thick enough that from the side it is a body, not a plate. */
export const BELLY = { at: vec(0, 128, 0), size: vec(116, 104, 68) };
/** What is cut out of it for the hammock to hang in: a round way through. */
export const HOLLOW = { y: 212, r: 86 };
/** A horn along its middle, from the belly to its tip (x on either side). */
export const HORN: Bead[] = curve(
  [
    { x: 88, y: 146, z: 0, r: 38 },
    { x: 100, y: 184, z: 0, r: 27 },
    { x: 91, y: 222, z: 0, r: 17 },
    { x: 54, y: 254, z: 0, r: 4 },
  ],
  28,
);
/** The horn's middle at a height. */
export const hornAt = (y: number): Bead =>
  HORN.reduce((best, b) =>
    Math.abs(b.y - y) < Math.abs(best.y - y) ? b : best,
  );

/** Where the hammock is tied round each horn, under the cap's brim: the horn's
 * middle there, and how thick it is where it still melts into the belly. */
export const TIED: Bead = { ...vec(98, 200, 0), r: 24.6 };
/** The cap's brim, round its horn. */
export const BRIM = vec(92, 221, 0);

/** The lamp's gold arm: out of its horn's tip, over, and down to a hook. */
export const ARM: Bead[] = curve([
  { x: -64, y: 249, z: 0, r: 5.4 },
  { x: -90, y: 267, z: -6, r: 5 },
  { x: -128, y: 270, z: -15, r: 4.4 },
  { x: -153, y: 256, z: -22, r: 3.8 },
  { x: -165, y: 243, z: -24, r: 3.4 },
]);
/** What the lamp hangs from, and how far under it the star's middle is. */
export const HOOK = vec(-165, 241, -24);
export const CORD = 36;

/** What it rocks about, as a cradle: the middle of its round belly. */
export const ROCKS_ABOUT = vec(0, 96, 0);
