/**
 * Takes the flicks out of a filmed fight's facings (README.md here). A bot's
 * aim trembles; where it crosses a diagonal the fighter is drawn turned to one
 * side for a frame or two. Only which way it is drawn is steadied: its shots,
 * hits, walk and health are in the match already.
 */
import type { WireSnapshot } from "../../../packages/shared/src/index";
import { facings } from "../reels-2-0/turns";

/** A facing shorter than this many frames is a flick. */
const FLICK = 5;
const PASSES = 12;
const MIDDLE: Record<string, number> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
};

/** The first and the end frame of each facing in `looks`. */
function runsOf(looks: string[]) {
  const starts = looks.flatMap((l, i) => (!i || l !== looks[i - 1] ? [i] : []));
  return starts.map((from, k) => [from, starts[k + 1] ?? looks.length]);
}

/** Changes `snaps`' angles so that nobody's look flicks. */
export function steadyLooks(snaps: WireSnapshot[]) {
  for (let pass = 0; pass < PASSES; pass++) {
    let flicks = 0;
    for (const [id, looks] of facings(snaps))
      for (const [from, end] of runsOf(looks)) {
        if (!from || end === looks.length || end - from >= FLICK) continue;
        flicks++;
        for (let f = from; f < end; f++) {
          const p = (snaps[f] as any).players.find((p: any) => p.id === id);
          p.angle = MIDDLE[looks[from - 1]];
        }
      }
    if (!flicks) return;
  }
}
