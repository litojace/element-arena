/** What a champion's drawing needs for it to turn round in space
 *  (props/round-figure.ts): each part of it from any way between its front and
 *  its side. `round-voltkit.ts` is the first; another one adds its own. */
import type { CharacterId } from "@arena/shared";
import type { Point } from "../engine/arms";
import { ROUND_VOLTKIT } from "./round-voltkit";

/** Which way a part looks. */
export interface Look {
  /** So far from the front (0) to the side (1). */
  k: number;
  /** To the viewer's right: the pen is mirrored. */
  mirrored: boolean;
  /** Of a torso: how far its hips are, below a chest that leads. */
  hips?: number;
}
type DrawPart = (c: CanvasRenderingContext2D, look: Look) => void;
export interface RoundArt {
  /** In the finished picture's art units: with its eyes and its mouth. */
  drawHead: DrawPart;
  drawGoggles: DrawPart;
  /** About its own middle. */
  drawEar: DrawPart;
  /** In the body's own art units. */
  drawBody: DrawPart;
  drawScarf: DrawPart;
  /** One wing, to the right of its root at (0, 0). */
  drawWing(c: CanvasRenderingContext2D): void;
  /** Where the rig turns each, seen from the front, in the finished picture. */
  headsJoint: Point;
  gogglesJoint: Point;
  scarfsJoint: Point;
  wingsJoint: Point;
  /** A wing's root: how far out from its back's middle, and how high. */
  wingsRoot: { out: number; y: number };
  /** How large an ear's own units are in the finished picture, and the far one
   *  against the near one. */
  earsUnit: number;
  farEar: number;
}
const ROUND: Partial<Record<CharacterId, RoundArt>> = {
  voltkit: ROUND_VOLTKIT,
};
export function roundArtOf(id: CharacterId): RoundArt {
  const art = ROUND[id];
  if (!art)
    throw new Error(`${id} has no drawing that turns round (round-art.ts)`);
  return art;
}
