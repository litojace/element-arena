import { DRAWN_ENTRANCES, playCollectionEntrance } from "./collection-fx";
import { rigEntrance } from "./rig-piece-fx";
import type { FxParticle } from "./skin-fx";

/**
 * How long one loop of an entrance's preview lasts: its burst's longest
 * particle and a short rest, so the window is never left empty for long
 * between bursts in its thumbnail (cosmetic-fx-preview.ts; LEAD review, 21 Dec 2026: about a second of empty panel
 * after Trail's End). The rest has room for the random spread of a burst's
 * lives, so no particle is cut off mid-fade. Drawn entrances keep the full
 * loop their drawing is timed to; none runs longer than it, nor shorter
 * than 2 s.
 */
const ENTRANCE_LOOP = 2.4;
/** The shortest loop: a quick burst repeating faster would read as busy. */
const ENTRANCE_LOOP_MIN = 2;
const ENTRANCE_REST = 0.3;
const BURSTS_MEASURED = 4;
const entranceLoops = new Map<string, number>();
export function entranceLoopSeconds(id: string): number {
  const known = entranceLoops.get(id);
  if (known !== undefined) return known;
  let loop = ENTRANCE_LOOP;
  if (!DRAWN_ENTRANCES[id]) {
    let longest = 0;
    const measure = (p: FxParticle) => {
      longest = Math.max(longest, p.life);
    };
    // A few bursts, since lives are random within a range.
    for (let i = 0; i < BURSTS_MEASURED; i++)
      if (!playCollectionEntrance(measure, id, 0, 0, 1))
        rigEntrance(measure, id, 0, 0);
    if (longest > 0)
      loop = Math.min(
        ENTRANCE_LOOP,
        Math.max(ENTRANCE_LOOP_MIN, longest + ENTRANCE_REST),
      );
  }
  entranceLoops.set(id, loop);
  return loop;
}
