import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  freshStoryState,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { wayLayout } from "../../apps/client/src/story/world/trail/trail-way";
import { TRAIL_H } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { lookAtGround, type PatchLook } from "./trail-ground-pixels";

// Every stop needs road under it in its trail's painting. Chapter 2's
// causeway once ended at the Keeper, and the comic after it hung over open
// water (23 Dec); chapter 3's cobbles ended there too, three comics early.

/** What tells a chapter's road from its ground, and a place that is not road
 *  (painting units), so the rule can't pass everything. */
const ROADS: Record<
  string,
  { isRoad: (look: PatchLook) => boolean; beside: [x: number, row: number] }
> = {
  // Planks and stone are warm; the tide is blue.
  c2: { isRoad: ({ mean: [red, , blue] }) => red >= blue, beside: [5000, 730] },
  // Boards and cobbles are violet by moonlight; the lawn is green.
  c3: { isRoad: ({ mean: [red, green] }) => red > green, beside: [2000, 740] },
  // Flagstones and planks have dark joints; turf is green, a cloud smooth.
  c4: {
    isRoad: ({ mean: [red, green], joints }) => red > green + 10 && joints > 45,
    beside: [5540, 600],
  },
};

for (const [id, { isRoad, beside }] of Object.entries(ROADS))
  test(`${id}'s stops all stand on the road`, async ({ page }) => {
    const chapter = STORY_CHAPTERS.find((c) => c.id === id)!;
    const [state] = freshStoryState([chapter]).chapters;
    const layout = wayLayout(trailStops(chapter, state, new Set()), chapter.id);
    expect(layout.spots.length).toBeGreaterThan(layout.keeper + 1);
    await page.goto("/");
    const side = 28 / TRAIL_H; // the layout's units are the trail's height
    const looks = await lookAtGround(
      page,
      `trail-${id}-ground`,
      layout.width,
      [
        ...layout.spots,
        [beside[0] / TRAIL_H, beside[1] / TRAIL_H] as const,
      ].map(([x, y]) => ({ x, y, width: side, height: side })),
    );
    expect(isRoad(looks.pop()!), "the ground beside it is no road").toBe(false);
    expect(
      looks.flatMap((look, i) =>
        isRoad(look) ? [] : [`stop ${i}: ${look.mean}, joints ${look.joints}`],
      ),
    ).toEqual([]);
  });
