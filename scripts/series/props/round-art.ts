/** What a champion's drawing needs for it to turn round in space
 *  (props/round-figure.ts): each part of it from any way between its front and
 *  its side. One more adds its own `round-….ts` to the list below. */
import type { CharacterId } from "@arena/shared";
import type { Point } from "../engine/arms";
import { ROUND_PYRANDA } from "./round-pyranda";
import { ROUND_VOLTKIT } from "./round-voltkit";

/** Which way a part looks. */
export interface Look {
  /** So far from the front (0) to the side (1). */
  k: number;
  /** To the viewer's right: the pen is mirrored. */
  mirrored: boolean;
  /** Of a torso: how far its hips are, below a chest that leads. */
  hips?: number;
  /** Of a torso: with no belly on it. */
  bare?: boolean;
}
type DrawPart = (c: CanvasRenderingContext2D, look: Look) => void;
/** A part that not every one has, and where the rig turns it, seen from the
 *  front, in the finished picture. */
interface Worn {
  draw: DrawPart;
  joint: Point;
}
export interface RoundArt {
  /** In the finished picture's art units: with its eyes and its mouth, and
   *  over its ears if it has them there. */
  drawHead(c: CanvasRenderingContext2D, look: Look, moved: MovedHead): void;
  /** In the body's own art units. */
  drawBody: DrawPart;
  headsJoint: Point;
  goggles?: Worn;
  /** In the body's own art units. */
  scarf?: Worn;
  wings?: {
    /** One wing, to the right of its root at (0, 0). */
    draw(c: CanvasRenderingContext2D): void;
    joint: Point;
    /** A wing's root: how far out from its back's middle, and how high. */
    root: { out: number; y: number };
  };
  /** An ear beside a box on its head (ears-by-box.ts), about its own middle:
   *  how large its units are in the finished picture, and the far one against
   *  the near one. */
  earByBox?: { draw: DrawPart; unit: number; far: number };
}
/** What moves on a head just now, beside its turn. */
export interface MovedHead {
  /** Its ears against it, in radians, as the picture shows them. */
  ears: number;
}
const ROUND: Partial<Record<CharacterId, RoundArt>> = {
  pyranda: ROUND_PYRANDA,
  voltkit: ROUND_VOLTKIT,
};
export function roundArtOf(id: CharacterId): RoundArt {
  const art = ROUND[id];
  if (!art)
    throw new Error(`${id} has no drawing that turns round (round-art.ts)`);
  return art;
}
