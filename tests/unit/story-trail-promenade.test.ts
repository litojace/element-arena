import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  freshStoryState,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { edgesAt } from "../../apps/client/src/story/world/trail/paint/promenade/way";
import {
  trailFrame,
  toUnits,
} from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";
import { wayLayout } from "../../apps/client/src/story/world/trail/trail-way";

describe("Prism Promenade's trail", () => {
  const chapter = STORY_CHAPTERS.find((c) => c.id === "c5")!;
  const frame = trailFrame(chapter);
  const { bends } = frame.layout;

  // An item with no room by the road is moved back from it: a photo frame
  // and a fountain once stood on the canal behind the hedge that way.
  it("stands every thing on the boulevard's paving", () => {
    const { placements, unplaced } = placeScenes(frame);
    expect(unplaced).toEqual([]);
    const off = placements
      .filter((p) => {
        const { far, near } = edgesAt(bends, p.x);
        return p.y < far + 2 || p.y > near;
      })
      .map((p) => `${frame.ids[p.stop]}'s ${p.kind} at ${Math.round(p.y)}`);
    expect(off).toEqual([]);
  });

  it("runs its paving on under every comic after the Keeper", () => {
    // Its two last comics are still to be written: stand two in for them.
    const [state] = freshStoryState([chapter]).chapters;
    const stops = trailStops(chapter, state, new Set());
    const comic = { kind: "comic" } as const;
    const { spots } = wayLayout([...stops, comic, comic]);
    for (const spot of spots.slice(-2)) {
      const [x, y] = toUnits(spot);
      const { far, near } = edgesAt(bends, x);
      expect(x + 60).toBeLessThan(frame.w);
      expect(y - 40).toBeGreaterThan(far);
      expect(y + 40).toBeLessThan(near);
    }
  });
});
