import { describe, expect, it } from "vitest";
import { FOOTFALLS } from "../../scripts/series/episodes/ep2/sound/footfalls";

/** When each foot of a run comes down, in seconds. */
const landsOf = (parts: (typeof FOOTFALLS)[string]) =>
  parts.flatMap(({ at = 0, lands }) => lands?.map((it) => at + it) ?? [at]);

describe("the footfalls of episode 2", () => {
  // (They came every 0.12 s once, and rattled like a machine.)
  it.each(Object.entries(FOOTFALLS))("%s: on no even beat", (_, parts) => {
    const lands = landsOf(parts),
      gaps = lands.slice(1).map((it, i) => it - lands[i]);
    expect(Math.min(...gaps)).toBeGreaterThan(0.05);
    if (gaps.length > 1)
      expect(Math.max(...gaps) / Math.min(...gaps)).toBeGreaterThan(1.1);
  });
});
