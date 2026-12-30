/** Where the bundle of letters stands on the room's table after the blackout: one
 *  place for all scenes, so that it is never gone from one picture to the next. */
import { POST_AT } from "../../props/lid-poses";
import { PEEK } from "./peeking";

/** The bundle that a short courier stands on later: behind the box,
 *  its right end past it. */
export const POST_BY_BOX = { x: 670, y: 557 } as const;
/** All that is on the table is so much nearer to where the last scene had it than
 *  he first listened (lid-poses.ts). */
export const ALONG = 15;
/** By the ember it is where the last scene had it, its right end in the first
 *  picture, and the nut goes by in front; till he has come down, and pulls it
 *  nearer to stand on. */
export const lettersAt = (t: number) =>
  t < PEEK.toEar ? POST_BY_BOX : { ...POST_AT, x: POST_AT.x + ALONG };
