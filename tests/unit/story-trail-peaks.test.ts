import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { along } from "../../apps/client/src/story/comic/scenery/paint/peaks-rock";
import { lowBench } from "../../apps/client/src/story/world/trail/paint/peaks/slopes";
import { peaksZones } from "../../apps/client/src/story/world/trail/paint/peaks/zones";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";
import { zoneOf } from "../../apps/client/src/story/world/trail/paint/zones";

describe("Candlewax Peaks' trail", () => {
  // A chimney once met the foot of a house on the bench above, which seemed
  // to stand on it (23 Dec): rock shows between the two.
  it("keeps every chimney below the bench the upper houses stand on", () => {
    const frame = trailFrame(STORY_CHAPTERS.find((c) => c.id === "c6")!);
    const zones = peaksZones(frame);
    const houses = placeScenes(frame).placements.filter((p) =>
      p.kind.endsWith("House"),
    );
    expect(houses).toHaveLength(5);
    const touching = houses.flatMap((p) => {
      const { edge } = lowBench(zoneOf(zones, p.scene)!, 0);
      const rock = Math.round(p.box.y0 - along(edge, p.x));
      return rock < 12 ? [`${p.scene} ${p.kind}: ${rock}`] : [];
    });
    expect(touching).toEqual([]);
  });
});
