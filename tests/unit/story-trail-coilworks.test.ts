import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  ART_BOXES,
  LAMP_POST,
} from "../../apps/client/src/story/world/trail/paint/coilworks/shapes";
import { footX } from "../../apps/client/src/story/world/trail/paint/prop-paint";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";

describe("Coilworks' trail", () => {
  // The lamps' shadows once lay east of their posts (23 Dec).
  it("shades every street lamp under its own post", () => {
    const frame = trailFrame(STORY_CHAPTERS.find((c) => c.id === "c7")!);
    const lamps = placeScenes(frame).placements.filter((p) =>
      p.kind.endsWith("Lamp"),
    );
    expect(lamps).toHaveLength(3);
    for (const p of lamps) {
      const { x, w } = ART_BOXES[p.kind as "blueLamp"];
      const post = p.box.x0 + ((LAMP_POST - x) / w) * (p.box.x1 - p.box.x0);
      expect(footX(p)).toBeCloseTo(post, 0);
    }
  });
});
