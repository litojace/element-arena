import { describe, expect, it } from "vitest";
import {
  COLUMNS,
  GRIPS,
  LONG_ROOT,
  TRUNKS,
} from "../../apps/client/src/story/world/trail/paint/roots/hall-roots";
import { NEAR_ROOTS } from "../../apps/client/src/story/world/trail/paint/roots/near-edge";
import { RUNNELS } from "../../apps/client/src/story/world/trail/paint/roots/runnels";

/**
 * The notes' light in the finale's hall (docs/story-trail.md) never stops
 * short: in a root it either goes on over the floor in a runnel that starts
 * at that root, or it dies away in the wood (`feeds`, veins.ts).
 */
const ROOTS = [...COLUMNS, ...LONG_ROOT, ...TRUNKS, ...GRIPS, ...NEAR_ROOTS];

describe("the notes' light in the finale's roots", () => {
  const feeding = ROOTS.filter((r) => r.feeds && r.notes.length);

  it("goes on in a runnel of its own note from every root that feeds one", () => {
    for (const { points, notes, look } of feeding) {
      const starts = RUNNELS.filter(({ note }) => notes.includes(note)).map(
        ({ line }) => line[0],
      );
      const [fx, fy] = points[points.length - 1];
      const near = points.some(([x, y], i) => {
        const [nx, ny] = points[i + 1] ?? [fx, fy];
        return starts.some(([sx, sy]) => {
          const long = (nx - x) ** 2 + (ny - y) ** 2 || 1;
          const t = Math.max(
            0,
            Math.min(1, ((sx - x) * (nx - x) + (sy - y) * (ny - y)) / long),
          );
          return Math.hypot(sx - x - (nx - x) * t, sy - y - (ny - y) * t) < 40;
        });
      });
      expect(near, `root ${look.seed}, notes ${notes.join()}`).toBe(true);
    }
  });

  it("reaches every note's stone from some root", () => {
    for (const { note } of RUNNELS)
      expect(feeding.some(({ notes }) => notes.includes(note))).toBe(true);
  });
});
