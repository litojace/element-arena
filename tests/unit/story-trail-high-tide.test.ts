import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  fleetStands,
  HIGH_TIDE,
} from "../../apps/client/src/story/world/trail/paint/shallows/high-tide";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import {
  clearZone,
  overlaps,
  placeScenes,
  roadHalf,
} from "../../apps/client/src/story/world/trail/paint/trail-placement";
import { roadYAt } from "../../apps/client/src/story/world/trail/trail-layout";
import { TRAIL_H } from "../../apps/client/src/story/world/trail/paint/trail-frame";

// Chapter 2's sea comes back once Tidelotl is won (trail-turns.ts): the same
// places with the tide in over the Flats.

const frame = trailFrame(STORY_CHAPTERS.find((c) => c.id === "c2")!);
const { placements } = placeScenes(frame);

/** The road's edge nearest the eye at x. */
const edgeAt = (x: number) => {
  const y = roadYAt(frame.layout.bends, x / TRAIL_H) * TRAIL_H;
  return { far: y - roadHalf(y), near: y + roadHalf(y) };
};
/** What may stand off the road and look as it did: the idol has its landing,
 *  the pool's ice floats as it lay. */
const ABOVE_WATER = ["idolSteps", "frostPool", "icePile"];

describe("the Shallows with the tide in", () => {
  it("leaves nothing standing dry on what is now the sea", () => {
    const dry = placements.filter((p) => {
      const { far, near } = edgeAt(p.x);
      const onDeck = p.y >= far - 1 && p.y <= near + 1;
      return !onDeck && !(p.kind in HIGH_TIDE) && !ABOVE_WATER.includes(p.kind);
    });
    expect(dry.map((p) => `${frame.ids[p.stop]}: ${p.kind}`)).toEqual([]);
  });

  it("wets nothing that stands on the boardwalk", () => {
    const wet = placements.filter((p) => {
      const { far, near } = edgeAt(p.x);
      return p.y >= far - 1 && p.y <= near + 1 && p.kind in HIGH_TIDE;
    });
    expect(wet.map((p) => `${frame.ids[p.stop]}: ${p.kind}`)).toEqual([]);
  });

  it("brings the roofs' boats down clear of the stops, the road and the rest", () => {
    const boats = fleetStands(frame);
    expect(boats).toHaveLength(4);
    for (const { stand, box } of boats) {
      const at = `boat at ${Math.round(stand.x)}`;
      expect(box.y0, at).toBeGreaterThan(edgeAt(stand.x).near);
      frame.ids.forEach((id, i) =>
        expect(overlaps(box, clearZone(frame, i)), `${at}, ${id}`).toBe(false),
      );
      const met = placements.filter((p) => overlaps(box, p.box));
      expect(
        met.map((p) => p.kind),
        at,
      ).toEqual([]);
    }
  });
});
