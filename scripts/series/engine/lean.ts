/** What a body's turn in the picture, in radians, does to its soft legs
 *  (props/soft-leg.ts). */
/** Past that, the cosine of it, it is turned over: its legs no longer hang
 *  down from it. */
const TURNED_OVER = 0.7;
/** Within that it stands. */
const STANDS = 0.04;

/** One turned over further has the line of `grown-leg.ts`, all the way round. */
export const hangsDown = (turn = 0) => Math.cos(turn) > TURNED_OVER;
/** Only one who stands has its coat down to the leg's own line: of one who
 *  falls a leg kicks out past it every way. */
export const stands = (turn = 0) => Math.abs(turn) < STANDS;
