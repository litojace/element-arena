import { describe, expect, it } from "vitest";
import { freshStoryState } from "../../apps/client/src/story/world/world-model";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  spanOf,
  standsOn,
  stonesOf,
} from "../../apps/client/src/story/world/trail/paint/heights/stones";
import {
  ART_BOXES,
  type HeightsKind,
} from "../../apps/client/src/story/world/trail/paint/heights/shapes";
import { footX } from "../../apps/client/src/story/world/trail/paint/prop-paint";
import { LOST_DREAMS } from "../../apps/client/src/story/world/trail/paint/heights/lost-dreams";
import {
  frontRim,
  onTurf,
  rockFoot,
  rockUnder,
} from "../../apps/client/src/story/comic/scenery/paint/heights-outline";
import {
  meadowSpots,
  rootsOf,
} from "../../apps/client/src/story/comic/scenery/paint/heights-stones";
import { rng } from "../../apps/client/src/story/comic/scenery/paint/brush";
import { LOOKOUT } from "../../apps/client/src/story/world/trail/paint/heights/land";
import {
  stopId,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { wayLayout } from "../../apps/client/src/story/world/trail/trail-way";
import {
  trailFrame,
  toUnits,
} from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";
import {
  PROP_SHAPES,
  type PropKind,
} from "../../apps/client/src/story/world/trail/paint/trail-props";

// Dozy Heights' road runs from one floating stone to the next: whatever
// stands beside it must have turf under it, never cloud (the first painting
// had trees and lamps out past the stones' ends).
const AIRBORNE: readonly HeightsKind[] = ["airship", "perch", "lostDreams"];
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

  // Three trees once stood behind their houses' roofs, as if they grew out
  // of them (23 Dec): each stands beside its house, its trunk in view.
  it("grows no tree out of a roof", () => {
    const { placements } = placeScenes(frame);
    const trees = placements.filter((p) => p.kind === "puffTree");
    const roofed = trees.flatMap((tree) =>
      placements
        .filter(
          (p) =>
            PROP_SHAPES[p.kind].landmark &&
            p.y > tree.y &&
            p.box.x0 < tree.x &&
            tree.x < p.box.x1,
        )
        .map((p) => `${tree.scene}'s tree behind its ${p.kind}`),
    );
    expect(trees.length).toBeGreaterThan(0);
    expect(roofed).toEqual([]);
  });

  // A comic after the opening has no scene of its own (trail-way.ts), so what
  // tells of it is laid by its neighbour: move the comic and this says so.
  it.each([
    ["ch4.captain", "pond"],
    ["ch4.captain", "pasture"],
    ["ch4.back-again", "lostDreams"],
  ] as const)("keeps beside %s its own %s", (id, kind) => {
    const [state] = freshStoryState([chapter]).chapters;
    const stops = trailStops(chapter, state, new Set());
    const at = stops.findIndex((stop) => stopId(stop) === id);
    const [x] = toUnits(wayLayout(stops).spots[at]);
    const mine = placeScenes(frame).placements.filter((p) => p.kind === kind);
    expect(mine).toHaveLength(1);
    expect(Math.abs(mine[0].x - x)).toBeLessThan(60);
  });

  // The lamps' shadows once lay beside their feet (22 Dec).
  it("shades every street lamp under its own foot, whichever way it turns", () => {
    const lamps = placeScenes(frame).placements.filter(
      (p) => p.kind === "streetLamp",
    );
    expect(new Set(lamps.map((p) => p.flip))).toEqual(new Set([true, false]));
    // Its post stands at 0 in its box; turned round, at 42 (draw.ts).
    const { x, w } = ART_BOXES.streetLamp;
    for (const p of lamps) {
      const post = ((p.flip ? 42 : 0) - (x + w / 2)) / w;
      expect(footX(p)).toBeCloseTo(p.x + post * (p.box.x1 - p.box.x0), 0);
    }
  });

  it("floats the five lost dreams apart, whole in their box", () => {
    const { x: x0, y: y0, w, h } = ART_BOXES.lostDreams;
    LOST_DREAMS.forEach(([of, x, y, across], i) => {
      const r = across / 2;
      expect(x - r, of).toBeGreaterThanOrEqual(x0);
      expect(x + r, of).toBeLessThanOrEqual(x0 + w);
      expect(y - r, of).toBeGreaterThanOrEqual(y0);
      expect(y + r, of).toBeLessThanOrEqual(y0 + h);
      for (const [other, ox, oy, oAcross] of LOST_DREAMS.slice(i + 1))
        expect(
          Math.hypot(x - ox, y - oy) - r - oAcross / 2,
          `${of} and ${other}`,
        ).toBeGreaterThan(3);
    });
  });

  // Chapter 4's comics after its Keeper stood at the island's very tip, on
  // grass (22 Dec): the road and the turf run on past the last of them.
  it("runs its road under every comic after the Keeper", () => {
    const [state] = freshStoryState([chapter]).chapters;
    const { spots, keeper } = wayLayout(trailStops(chapter, state, new Set()));
    const last = stones[stones.length - 1];
    expect(spots.length - 1).toBeGreaterThan(keeper);
    for (const spot of spots.slice(keeper + 1)) {
      const [x, y] = toUnits(spot);
      expect(x + 60).toBeLessThan(toUnits(spots[keeper])[0] + LOOKOUT);
      expect(standsOn(last, x, y, 60)).toBe(true);
    }
  });

  // Grass stood in the sky past the last island's rim (22 Dec): the meadow
  // was sown in an ellipse, the island's end was slimmer.
  it("sows every tuft and flower inside its stone's own rim", () => {
    // And in plain ovals, whose rim wears in the furthest.
    const ovals = Array.from({ length: 12 }, (_, seed) => ({
      ...stones[0],
      full: 1,
      seed,
    }));
    for (const s of [...stones, ...ovals]) {
      const feet = meadowSpots(s, 900, rng(s.seed + 21));
      expect(feet.length).toBeGreaterThan(400);
      expect(feet.filter(([x, y]) => !onTurf(s, x, y, 4))).toEqual([]);
    }
  });

  it("hangs every root over rock, never past where it has ended", () => {
    for (const s of stones) {
      const front = frontRim(s),
        foot = rockFoot(s, front);
      const roots = rootsOf(s, front, foot, rng(s.seed + 40));
      expect(roots.length).toBeGreaterThan(1);
      for (const { x, y, long } of roots)
        expect(long).toBeLessThan(rockUnder(foot, x, y));
      // Rock under the turf right out to both ends.
      const [west, east] = [front[0][0], front[front.length - 1][0]];
      expect(foot[foot.length - 1][0] - west).toBeLessThan(s.rx * 0.05);
      expect(east - foot[0][0]).toBeLessThan(s.rx * 0.05);
    }
  });

  it("leaves room for a bridge between every two stones", () => {
    const spans = stones.map(spanOf);
    spans.slice(1).forEach(([start], i) => {
      expect(start - spans[i][1]).toBeGreaterThan(80);
    });
  });
});
