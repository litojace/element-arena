import { describe, expect, it } from "vitest";
import { FOOTFALLS } from "../../scripts/series/episodes/ep2/sound/footfalls";

/** When each foot of a run comes down, in seconds. */
const landsOf = (parts: (typeof FOOTFALLS)[string]) =>
  parts.flatMap(({ at = 0, lands }) => lands?.map((it) => at + it) ?? [at]);

/** Steps closer than this, in seconds, are heard as one noise. */
const RATTLES = 0.3;
describe("the footfalls of episode 2", () => {
  // (They came every 0.12 s once, and rattled like a machine.)
  it.each(Object.entries(FOOTFALLS))("%s: on no even beat", (_, parts) => {
    const lands = landsOf(parts),
      gaps = lands.slice(1).map((it, i) => it - lands[i]);
    expect(Math.min(...gaps)).toBeGreaterThan(0.05);
    // (Slow steps may be nearly even: only quick ones rattle.)
    if (gaps.length > 1 && Math.min(...gaps) < RATTLES)
      expect(Math.max(...gaps) / Math.min(...gaps)).toBeGreaterThan(1.1);
  });
});
