/**
 * A den's room map (docs/den-keepers.md, "The room map"): what stands in the
 * room, what is in front of what, and where a small creature could really
 * be. Data only, measured off the painted den in its drawing units
 * (1600×720; one unit is one unit of width at the wall's foot, y 460).
 *
 * A line in the picture is not a surface: a trim, a frame, a rod or a
 * board's edge has no depth to stand on, and a curtain hangs in front of
 * the wall.
 */

/** Left, top, right, bottom. */
export type Box = readonly [x0: number, y0: number, x1: number, y1: number];
export type Span = readonly [x0: number, x1: number];

/** Where a thing is, from the back of the room to the front. */
export type Layer =
  | "far" // outside the room, seen through a window or over the parapet
  | "flat" // on the wall: a picture, a trim, a clock
  | "fixed" // built onto the wall and standing out of it: a shelf, a sill
  | "hung" // hanging free in front of the wall: a curtain, a lamp, a flag
  | "set" // standing on another thing
  | "floor"; // standing on the floor

export interface RoomObject {
  id: string;
  name: string;
  box: Box;
  layer: Layer;
  /** Where what carries it meets the floor, if it stands on something. */
  foot?: number;
  /** Why nothing rests on it. Without it, a surface below names the object. */
  not?: string;
  /** What a Keeper may come to it for. */
  offers?: readonly Offer[];
  /** Cloth or loose paper: a flame keeps a hand's width clear of it. */
  cloth?: true;
  /** It hangs where it would look worn by whoever stands before it. */
  worn?: true;
  /** Someone lives there already: a cat, the owl, the robot. */
  lives?: true;
  /** The edge someone behind it looks out past, top to bottom, and to which side. */
  edge?: { side: -1 | 1; points: readonly (readonly [x: number, y: number])[] };
  /** The part of it that lights up when it is played with. */
  screen?: Box;
}

export type Offer =
  | "warm"
  | "electric"
  | "shiny"
  | "water"
  | "soft"
  | "glass"
  | "noise"
  | "light"
  | "view"
  | "hide";

export type SurfaceKind = "floor" | "top" | "wall" | "glass" | "air" | "inside";

/** Down the picture: where one walks, and nearer, where one rests. */
export interface Rows {
  track: number;
  rest: number;
}
/** The lane's, behind the fighters. */
export const LANE_ROWS: Rows = { track: 465, rest: 488 };

export interface Surface {
  id: string;
  kind: SurfaceKind;
  /** The object it belongs to; none for the bare floor, wall or air. */
  on?: string;
  /** Floor and tops: where the feet go; the others: the whole clear area. */
  box: Box;
  /**
   * A stretch of floor they live along, and where on it: whoever walks goes
   * behind those who rest (moves/depth.ts).
   */
  rows?: Rows;
  /** Air: what on the wall one hovers before, well out in the room. */
  before?: readonly string[];
  /** Floor and tops: the stretches nothing stands on. */
  free?: readonly Span[];
  /** Where on those one may stay; everywhere, unless it would hide something. */
  rests?: readonly Span[];
  /** From front to back, in units; 0 for a wall, glass and air. */
  depth: number;
  /** "drawn": measured off a top or a side the picture shows; else by what stands on it. */
  known: "drawn" | "judged";
  /** How the depth is known, and what a creature could do there. */
  why: string;
  /** Clear height over it, where something is above (else enough for all). */
  headroom?: number;
  soft?: true;
  /** Paper: it takes a stain, and tears under any weight. */
  paper?: true;
  offers?: readonly Offer[];
}

export interface RoomMap {
  /** The height the floor's lines run to: the eye's level. */
  eye: number;
  /** Back to front: a later one is drawn over an earlier one. */
  objects: readonly RoomObject[];
  surfaces: readonly Surface[];
  /** Walls of paper: a flame keeps as clear of them as of cloth. */
  paperWalls?: readonly Box[];
}
