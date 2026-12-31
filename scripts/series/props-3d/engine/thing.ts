/** What a thing is made of, in its own units: solid pieces, how each takes the
 *  light, and lines that lie on them. */
import type { Mesh, Spot } from "./mesh";

export interface Look {
  flat: string;
  /** Where the light from above does not reach. */
  shade: string;
  /** Where it is brightest. */
  light?: string;
  /** From so much light down it is shade, from so much up the brightest (-1
   *  away from the lamp, 1 right at it). */
  shadeAt?: number;
  lightAt?: number;
  /** Over so much of that the one goes over into the other; 0: a clean edge. */
  soft?: number;
  /** A bar of lamplight on a round, glossy thing: where it looks this way in
   *  the picture (right, down; 1 is its very edge), from one to the other. */
  gloss?: {
    from: readonly [number, number];
    to: readonly [number, number];
    wide: number;
    color: string;
    much: number;
  };
  /** How much of what is behind it this covers, if its piece is glass. */
  much?: number;
  /** Glass: how much more it covers where one looks along it. */
  glance?: number;
  /** Seen from inside. */
  inside?: string;
}
export interface Piece {
  name: string;
  mesh: Mesh;
  /** Where in the whole thing its places are; `paints` and `keeps` are asked by
   *  its own. */
  place?: (spot: Spot) => Spot;
  look: Look;
  /** Pieces of one body have no line between them. */
  body?: string;
  /** Wool or fur: no line where one of its own tufts ends before another. */
  fluffy?: boolean;
  /** The color of its own lines, if not the whole thing's. */
  pen?: string;
  /** So thin that the pen goes all outside it. */
  thin?: boolean;
  /** Cloth or elastic: it gives way, so nothing rests on it. */
  gives?: boolean;
  /** One sees through it, and nothing outlines it: its frame does. */
  glass?: boolean;
  /** Only its inner side is there, as the far walls of what one sees through
   *  are. */
  farWalls?: boolean;
  /** The ground it stands in: never seen, but what is under it isn't either. */
  hides?: boolean;
  /** Another look for some of its places. */
  paints?: (spot: Spot) => Look | undefined;
  /** Of its places, those that are there: the rest is cut away. */
  keeps?: (spot: Spot) => boolean;
}
export interface Mark {
  /** The one piece it is drawn on; else whatever is there. */
  on?: string;
  line: readonly Spot[];
  color: string;
  wide: number;
  /** How much of it covers what is under it. */
  much?: number;
}
export interface Thing {
  /** Cm to one of its units (100 a champion's height). */
  unit: number;
  ink: { color: string; wide: number; inner?: number };
  pieces: readonly Piece[];
  marks?: readonly Mark[];
  /** Where it is held, by name. */
  grips?: Readonly<Record<string, Spot>>;
  /** Its weight's middle, where its pieces' own insides don't tell it: a shell,
   *  a thing with some of it gone. */
  weight?: Spot;
  /** Its first piece is cut by these solids and its others are the cuts' faces:
   *  Blender cuts it the same way, to compare. */
  cutBy?: readonly Mesh[];
}
