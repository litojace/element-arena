// The hairdo: a great quiff of fire, up from the hole, over the brow and swept
// to one side; from the side it runs back from the brow, and from behind the
// tips show on the other side. The locks that won't lie down are pieces of
// their own, for its temper to raise.
import type { Ctx } from "../kit/brush";
import { paintFire, type Lick, type Lock } from "./fire";

interface Strand {
  lock: Lock;
  lick: Lick;
}
const strand = (swing: number, late: number, lock: Lock): Strand => ({
  lock,
  lick: { swing, late },
});
/** From the front: every tip on the viewer's left. */
const FRONT: Strand[] = [
  strand(0, 0, [
    [2, 150, 2, 36],
    [6, 180, 8, 32],
    [2, 204, 12, 22],
  ]),
  strand(9, 0.1, [
    [40, 150, -16, 34],
    [66, 198, -16, 28],
    [54, 236, -12, 17],
    [26, 262, -8, 3],
  ]),
  strand(7, 0.45, [
    [56, 152, -6, 26],
    [88, 184, -4, 17],
    [96, 206, -2, 8],
    [92, 220, 0, 2.4],
  ]),
  strand(10, 0.7, [
    [-26, 152, -6, 34],
    [-56, 180, -2, 26],
    [-90, 184, 2, 14],
    [-118, 200, 4, 2.6],
  ]),
  strand(10, 0.3, [
    [22, 150, 8, 40],
    [34, 192, 14, 38],
    [2, 224, 20, 32],
    [-44, 230, 24, 23],
    [-84, 218, 26, 12],
    [-106, 236, 26, 2.6],
  ]),
];
/** From the ¾: the brow's roll is nearer its face, the tips stream behind. */
const TURNED: Strand[] = [
  FRONT[0],
  FRONT[1],
  strand(5, 0.45, [
    [50, 152, -6, 28],
    [82, 180, 0, 21],
    [92, 206, 4, 11],
    [80, 222, 4, 3],
  ]),
  FRONT[3],
  strand(10, 0.3, [
    [30, 150, 8, 40],
    [44, 190, 14, 38],
    [10, 224, 20, 32],
    [-42, 230, 24, 22],
    [-86, 216, 26, 12],
    [-112, 230, 26, 2.6],
  ]),
];
/** From the side: rolled over the brow in front, swept back in three tails. */
const SIDE: Strand[] = [
  strand(0, 0, [
    [0, 150, 0, 40],
    [4, 180, 0, 36],
    [0, 204, 0, 24],
  ]),
  // The roll over its brow.
  strand(4, 0.2, [
    [40, 150, 6, 32],
    [72, 176, 10, 26],
    [80, 206, 12, 20],
    [54, 226, 12, 15],
    [30, 224, 12, 10],
  ]),
  strand(10, 0.5, [
    [18, 150, 4, 38],
    [30, 196, 6, 34],
    [-6, 230, 8, 26],
    [-52, 238, 8, 16],
    [-98, 252, 8, 2.8],
  ]),
  strand(11, 0.75, [
    [-14, 152, 10, 38],
    [-38, 188, 14, 31],
    [-78, 200, 16, 19],
    [-124, 214, 16, 2.8],
  ]),
  strand(9, 0.05, [
    [-34, 150, 0, 30],
    [-64, 168, 2, 20],
    [-94, 166, 4, 11],
    [-122, 174, 4, 2.6],
  ]),
];
/** From the ¾ behind: the tails come towards us. */
const AWAY: Strand[] = [
  SIDE[0],
  strand(4, 0.2, [
    [40, 150, -8, 32],
    [66, 180, -10, 25],
    [68, 208, -10, 17],
    [44, 224, -8, 9],
  ]),
  strand(9, 0.5, [
    [20, 150, 4, 38],
    [28, 196, 8, 36],
    [-4, 232, 12, 26],
    [-40, 250, 14, 14],
    [-70, 270, 14, 2.8],
  ]),
  strand(11, 0.75, [
    [-8, 152, 16, 40],
    [-30, 190, 22, 33],
    [-68, 206, 26, 20],
    [-110, 226, 26, 2.8],
  ]),
  strand(9, 0.05, [
    [-30, 150, 10, 32],
    [-60, 166, 14, 22],
    [-92, 172, 16, 11],
    [-118, 186, 16, 2.6],
  ]),
];
const flipped = (from: Strand[]): Strand[] =>
  from.map(({ lock, lick }) => ({
    lick,
    lock: lock.map(([x, y, z, r]) => [-x, y, z, r]),
  }));
/** From behind: the tips on the other side, and a crown where the locks part. */
const BACK: Strand[] = flipped([
  FRONT[0],
  FRONT[1],
  FRONT[2],
  FRONT[3],
  strand(10, 0.3, [
    [22, 150, 8, 40],
    [30, 190, 20, 39],
    [-4, 214, 26, 32],
    [-48, 218, 26, 22],
    [-88, 212, 24, 12],
    [-112, 228, 22, 2.6],
  ]),
]);
const DOS = [FRONT, TURNED, SIDE, AWAY, BACK];

/** A beat of it, in pictures, and how many a second. */
export const BEATS = 6;
export const PACE = 9;
export const paintHair = (ctx: Ctx, view: number, beat: number) =>
  paintFire(ctx, DOS[view], beat / BEATS);

/** Locks that stand up on their own, from their root, bent to the left. */
const LOOSE: Strand[] = [
  strand(7, 0, [
    [0, -16, 0, 15],
    [4, 14, 0, 14.5],
    [2, 42, 0, 9],
    [-14, 70, 0, 2.4],
  ]),
  strand(8, 0.4, [
    [0, -14, 0, 12],
    [7, 12, 0, 12],
    [1, 34, 0, 8],
    [-18, 48, 0, 2.2],
  ]),
];
export const LOOSE_BEATS = 4;
export const looseLocks = LOOSE.map((_, i) => i);
export const paintLoose = (ctx: Ctx, which: number, beat: number) =>
  paintFire(ctx, [LOOSE[which]], beat / LOOSE_BEATS);
/** The one hair left when the rest has gone out: long, thin, and it flops. */
const LAST: Strand[] = [
  strand(5, 0.2, [
    [0, -14, 0, 7],
    [3, 14, 0, 7],
    [16, 34, 0, 6],
    [34, 34, 0, 4.4],
    [44, 20, 0, 2],
  ]),
];
export const paintLastHair = (ctx: Ctx, beat: number) =>
  paintFire(ctx, LAST, beat / LOOSE_BEATS);
