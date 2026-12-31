import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { nearPier } from "../../apps/client/src/story/world/trail/paint/promenade/gate";
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";
import {
  TRAIL_H,
  trailFrame,
} from "../../apps/client/src/story/world/trail/paint/trail-frame";
import {
  coveredStretch,
  roadClip,
} from "../../apps/client/src/story/world/trail/trail-cover";

const CHAPTER = STORY_CHAPTERS.find((c) => c.id === "c5")!;

// The walked line is drawn over the painting; at the West Arch it must pass
// behind the near pier, not across its face.
describe("the line behind what stands in front of the road", () => {
  it("is left out exactly where the West Arch's near pier is painted", () => {
    const gate = placeScenes(trailFrame(CHAPTER)).placements.find(
      (p) => p.kind === "westGate",
    )!;
    const [from, to] = nearPier(gate).map((x) => (x / TRAIL_H) * 100);
    const covered = coveredStretch("c5")!;
    expect(covered[0]).toBeCloseTo(from, 0);
    expect(covered[1]).toBeCloseTo(to, 0);
  });
  it("leaves the other chapters' lines whole", () => {
    for (const chapter of ["c1", "c4"])
      expect(roadClip(chapter, 500)).toEqual({ attribute: "", markup: "" });
  });
});
