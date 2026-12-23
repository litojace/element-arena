import { DRAWN_ENTRANCES, playCollectionEntrance } from "./collection-fx";
import { rigEntrance } from "./rig-piece-fx";
import type { FxParticle } from "./skin-fx";

/**
 * How long one loop of an entrance's preview lasts: what it plays and a
 * short rest, so its thumbnail (cosmetic-fx-preview.ts) neither cuts it off
 * nor stays empty for long (LEAD review, 21 Dec 2026: about a second of
 * empty panel after Trail's End). A drawn entrance says how long it draws;
 * a burst is measured by its longest particle, and its rest has room for the
 * random spread of a burst's lives.
 */
const BURST_LOOP_MAX = 2.4;
/** The shortest loop: a quick one repeating faster would read as busy. */
const ENTRANCE_LOOP_MIN = 2;
const ENTRANCE_REST = 0.3;
const BURSTS_MEASURED = 4;

/** The longest life of the particles a few bursts of `id` throw. */
function longestParticle(id: string): number {
  let longest = 0;
  const measure = (p: FxParticle) => {
    longest = Math.max(longest, p.life);
  };
  // A few bursts, since lives are random within a range.
  for (let i = 0; i < BURSTS_MEASURED; i++)
    if (!playCollectionEntrance(measure, id, 0, 0, 1))
      rigEntrance(measure, id, 0, 0);
  return longest;
}

function measureLoop(id: string): number {
  const drawn = DRAWN_ENTRANCES[id];
  if (drawn) return Math.max(ENTRANCE_LOOP_MIN, drawn.length + ENTRANCE_REST);
  const longest = longestParticle(id);
  if (longest <= 0) return BURST_LOOP_MAX;
  return Math.min(
    BURST_LOOP_MAX,
    Math.max(ENTRANCE_LOOP_MIN, longest + ENTRANCE_REST),
  );
}

const entranceLoops = new Map<string, number>();
export function entranceLoopSeconds(id: string): number {
  const loop = entranceLoops.get(id) ?? measureLoop(id);
  entranceLoops.set(id, loop);
  return loop;
}
