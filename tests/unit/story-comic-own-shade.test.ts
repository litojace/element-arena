// The shadow in a Keeper's own drawing (comic-timing.ts ownShadeAt). 25 Dec:
// at the top of chapter 2's small slide Tidelotl's hung on the water behind
// the ice, level with its feet.
import { describe, expect, it } from "vitest";
import {
  actorFrame,
  ownShadeAt,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const actor = (more: Partial<ComicActor>): ComicActor => ({
  who: "tidelotl",
  pose: "idle",
  spot: { x: 50, bottom: 10, height: 30 },
  ...more,
});

describe("the shadow in a Keeper's own drawing", () => {
  it("lies under one that stands on the ground", () => {
    expect(ownShadeAt(actor({}), 0)).toBe(1);
    expect(ownShadeAt(actor({}), Infinity)).toBe(1);
  });
  it("is never there for one in the water all along", () => {
    expect(ownShadeAt(actor({ noShadow: "in the water" }), 0)).toBe(0);
  });
  it("goes as the king leaves the island for the ice, and stays gone", () => {
    const page = COMICS.find((c) => c.id === "ch2.ending")!.pages.find(
      (p) => p.id === "one-more-go",
    )!;
    const king = page.panels[0].actors.find((a) => a.who === "tidelotl")!;
    const leaves = king.legs![0].at;
    expect(ownShadeAt(king, 0)).toBe(1);
    expect(ownShadeAt(king, leaves)).toBe(1);
    const going = ownShadeAt(king, leaves + 60);
    expect(going).toBeGreaterThan(0);
    expect(going).toBeLessThan(1);
    // On the crest, down the ice and afloat.
    for (const leg of king.legs!.filter(({ at }) => at > leaves + 150))
      expect(ownShadeAt(king, leg.at)).toBe(0);
    // Moving, as with Reduce motion, where it is afloat from the start.
    const held = () => true;
    expect(actorFrame(king, leaves + 400, 0, held).ownShade).toBe(0);
    expect(actorFrame(king, 0, -1, held, true).ownShade).toBe(0);
  });
});
