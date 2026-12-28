import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  freshStoryState,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { basketSpot } from "../../apps/client/src/story/world/trail/paint/promenade/basket";
import { nearPier } from "../../apps/client/src/story/world/trail/paint/promenade/gate";
import { PROMENADE_SHAPES } from "../../apps/client/src/story/world/trail/paint/promenade/shapes";
import {
  edgesAt,
  middleAt,
} from "../../apps/client/src/story/world/trail/paint/promenade/way";
import {
  trailFrame,
  toUnits,
} from "../../apps/client/src/story/world/trail/paint/trail-frame";
import {
  placeScenes,
  roadHalf,
} from "../../apps/client/src/story/world/trail/paint/trail-placement";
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

  // Flower boxes once stood half on the runway, their blooms over its border.
  it("keeps the near flower boxes off the runway, clear of its border", () => {
    const { placements } = placeScenes(frame);
    const near = placements.filter(
      (p) => p.kind === "planter" && p.y > middleAt(bends, p.x),
    );
    expect(near.length).toBeGreaterThan(0);
    for (const p of near) {
      const middle = middleAt(bends, p.x);
      expect(p.y - PROMENADE_SHAPES.planter.h * p.k).toBeGreaterThan(
        middle + roadHalf(middle),
      );
    }
  });

  // It is the evening's own, not one of the scenes' items: nothing else keeps
  // it off them.
  it("stands the basket of sunglasses clear, on the paving", () => {
    const { placements } = placeScenes(frame);
    const { x, y, w } = basketSpot({ placements })!;
    const { far, near } = edgesAt(bends, x);
    expect(y).toBeGreaterThan(far);
    expect(y).toBeLessThan(near);
    const touching = placements
      // The arch's box holds the road under it: only its near pier counts.
      .map((p) => {
        const [x0, x1] =
          p.kind === "westGate" ? nearPier(p) : [p.box.x0, p.box.x1];
        return { kind: p.kind, x0, x1, y: p.y };
      })
      .filter(
        (p) => Math.abs(p.y - y) < 40 && x + w / 2 > p.x0 && x - w / 2 < p.x1,
      );
    expect(touching).toEqual([]);
    for (const spot of frame.layout.spots) {
      const [sx, sy] = toUnits(spot);
      expect(Math.hypot(sx - x, sy - y)).toBeGreaterThan(70 + w / 2);
    }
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
