import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  spanOf,
  standsOn,
  stonesOf,
} from "../../apps/client/src/story/world/trail/paint/heights/stones";
import type { HeightsKind } from "../../apps/client/src/story/world/trail/paint/heights/shapes";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";
import type { PropKind } from "../../apps/client/src/story/world/trail/paint/trail-props";

// Dozy Heights' road runs from one floating stone to the next: whatever
// stands beside it must have turf under it, never cloud (the first painting
// had trees and lamps out past the stones' ends).
const AIRBORNE: readonly HeightsKind[] = ["airship", "perch"];
/** What stands on the dock's planks, west of the first stone. */
const ON_DOCK: readonly HeightsKind[] = ["bollard", "barrel", "coil"];
const isOneOf = (kinds: readonly PropKind[], kind: PropKind) =>
  kinds.includes(kind);

describe("Dozy Heights' trail", () => {
  const chapter = STORY_CHAPTERS.find((c) => c.id === "c4")!;
  const frame = trailFrame(chapter);
  const stones = stonesOf(frame);

  it("stands every thing on a stone's turf", () => {
    const adrift = placeScenes(frame)
      .placements.filter(
        (p) => !isOneOf(AIRBORNE, p.kind) && !isOneOf(ON_DOCK, p.kind),
      )
      .filter((p) => {
        // What touches the ground is its middle: a tree's trunk, a wall.
        const half = ((p.box.x1 - p.box.x0) / 2) * 0.4;
        return !stones.some((s) => standsOn(s, p.x, p.y, half));
      })
      .map(
        (p) =>
          `${frame.ids[p.stop]}'s ${p.kind} at ${Math.round(p.x)}, ${Math.round(p.y)}`,
      );
    expect(adrift).toEqual([]);
  });

  it("leaves room for a bridge between every two stones", () => {
    const spans = stones.map(spanOf);
    spans.slice(1).forEach(([start], i) => {
      expect(start - spans[i][1]).toBeGreaterThan(80);
    });
  });
});
