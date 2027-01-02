/**
 * A standing tail's slow sway. Each figure has a beat of its own, from who it
 * is and where it first stood, so a row of friends never wags in time. It
 * keeps that beat through every pose, so no change of pose makes a jump, and
 * the same figure in the same place sways the same again.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";

/** How far it goes each way (radians), and how long a radian of it takes. */
export const SWAY = 0.12;
const SLOW = 340;
/** Places this far apart (pixels) are a whole beat apart. */
const ROUND = 211;

const IDS = Object.keys(CHARACTERS);
/** One champion to the next, in beats: no two of the cast come near one
 *  another by the golden ratio's share. */
const APART = 0.618;

/** Where in its beat (radians) a figure starts. */
export function tailBeat(id: CharacterId, x: number) {
  return (IDS.indexOf(id) * APART + x / ROUND) * 2 * Math.PI;
}
/** Where in its swing it is `now`, having begun at `beat` (radians). */
export const beatNow = (now: number, beat: number) => now / SLOW + beat;
export const tailSway = (now: number, beat: number) =>
  Math.sin(beatNow(now, beat)) * SWAY;
