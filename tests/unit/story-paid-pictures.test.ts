// The small pictures of what a story stage paid (results/screen/
// story-markup.ts) take their size from themes/poster/results-story.css, by
// the class each kind of picture has: a skin's was misnamed there, and its
// picture would have stood at its full size.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { itemPicture } from "../../apps/client/src/shop-ui";

const css = readFileSync(
  new URL(
    "../../apps/client/src/themes/poster/results-story.css",
    import.meta.url,
  ),
  "utf8",
);
/** The classes each rule for `.rx-items`' pictures names. */
const sized = [...css.matchAll(/\.rx-items\s*> :is\(([^)]*)\)/g)].map(
  ([, list]) => list.split(",").map((c) => c.trim().slice(1)),
);

describe("the pictures of what a story stage paid", () => {
  it("have their size: beside the pay, short of room, in a chest", () => {
    expect(sized).toHaveLength(3);
  });
  it.each([
    ["a skin", CHAMPION_SKINS[0].id],
    ["a pet", PET_SKINS[0].id],
  ])("is sized: %s", (_, id) => {
    const classes = itemPicture(id, "story-paid")
      .match(/class="([^"]*)"/)![1]
      .split(" ");
    for (const names of sized)
      expect(classes.some((c) => names.includes(c))).toBe(true);
  });
});
