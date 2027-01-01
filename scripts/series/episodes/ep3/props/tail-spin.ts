/**
 * The one sign that Coilemur's tail pulls: its tip goes round and its stripes
 * run to its root. Whoever sees it knows that something comes.
 */
import type { CoilTail } from "./coil-tail";

/** How far the tip goes round, in the tail's own units: to either side of the
 *  tail, and up and down; the spot before it goes a third of that, later. */
const ROUND = { across: 24, up: 11 } as const,
  BEFORE_IT = { share: 0.34, late: 0.12 } as const;
/** So many of their own steps the stripes run in one turn of the tip. */
const STEPS_A_TURN = 1;
const TURN = Math.PI * 2;

/** `turns` it has made so far, `much` of them to be seen: 0 at rest, 1 at full
 *  speed. */
export function spinning(tail: CoilTail, turns: number, much = 1): CoilTail {
  const last = tail.spine.length - 1;
  return {
    ...tail,
    runs: turns * STEPS_A_TURN,
    spine: tail.spine.map(([x, y, half], i) => {
      const share = i === last ? 1 : i === last - 1 ? BEFORE_IT.share : 0,
        at = TURN * (turns - (i === last ? 0 : BEFORE_IT.late));
      return [
        x + share * much * ROUND.across * Math.cos(at),
        y + share * much * ROUND.up * Math.sin(at),
        half,
      ] as const;
    }),
  };
}
