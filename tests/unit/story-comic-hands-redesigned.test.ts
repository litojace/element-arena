// The 2.0 Tidefin holds a fin-blade, and in chapter 2 it carries the royal
// order in the same hand: the blade lay over the order and hid its seal.
import { afterEach, describe, expect, it } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { astrabunPolished } from "../../apps/client/src/champion-redesign/plush/astrabun";
import { duskveilPolished } from "../../apps/client/src/champion-redesign/plush/duskveil";
import { tidefinPolished } from "../../apps/client/src/champion-redesign/plush/tidefin";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { championAssets } from "../../apps/client/src/story/comic/cast/champion";
import { emptyHandedAssets } from "../../apps/client/src/story/comic/cast/empty-hands";
import { drawingOf } from "../../apps/client/src/story/comic/cast/redrawn-assets";
import {
  ORDER_ON_CHEST,
  ORDER_UNDER_ARM,
} from "../../apps/client/src/story/comic/chapters/chapter-2";
import { orderFor } from "../../apps/client/src/story/comic/comic-stage";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

const you = { champion: "tidefin", skin: null } as const;
const tidefin: ComicActor = {
  who: "tidefin",
  pose: "idle",
  facing: "right",
  spot: { x: 50, bottom: 14, height: 34 },
};
/** How many of the figure's drawings hold its own piece. */
const holding = (actor: ComicActor) =>
  championAssets("tidefin", orderFor(actor, you)).filter((a) =>
    drawingOf(a).includes("data-held"),
  ).length;

describe("a champion whose hands are full", () => {
  afterEach(() => useRedesign("tidefin", null));

  it("puts away what its own look holds", () => {
    useRedesign("tidefin", tidefinPolished);
    expect(holding(tidefin)).toBeGreaterThan(0);
    for (const has of [ORDER_UNDER_ARM, ORDER_ON_CHEST])
      expect(holding({ ...tidefin, has })).toBe(0);
  });

  it("is drawn as it is when its look holds nothing", () => {
    const mystowl = orderFor(
      { ...tidefin, who: "mystowl", has: ORDER_ON_CHEST },
      you,
    );
    expect(mystowl.emptyHands).toBeFalsy();
    expect(() => championAssets("mystowl", mystowl)).not.toThrow();
  });

  it('leaves "you" as you are, whose skin may hold anything', () => {
    useRedesign("tidefin", tidefinPolished);
    const mine = orderFor({ ...tidefin, who: "you", has: ORDER_ON_CHEST }, you);
    expect(mine.emptyHands).toBeFalsy();
  });
});

// Its lantern hung on the Yard's post, and its light still glowed under the
// bare hook of its crook.
describe("the 2.0 Duskveil without its lantern", () => {
  afterEach(() => useRedesign("duskveil", null));

  it("has no light left on its crook, only the cord", () => {
    useRedesign("duskveil", duskveilPolished);
    const crook = (of: ReturnType<typeof rigAssets>) => {
      const tail = of.find((a) => a.key.includes("duskveil-down-tail"));
      if (!tail) throw new Error("no crook among Duskveil's parts");
      return drawingOf(tail);
    };
    const own = crook(rigAssets("duskveil")),
      empty = crook(emptyHandedAssets("duskveil"));
    const [, cord] = /data-light="1"[^>]*\/>(<path\b[^>]*\/>)/.exec(own) ?? [];
    expect(cord).toBeTruthy();
    expect(empty).toContain(cord);
    expect(empty).not.toContain("data-light");
    expect(empty).not.toContain("data-held");
  });
});

// Its mochi in its paw at the evening table, and the mallet's head still in
// the air before its face: only the handle had gone.
describe("the 2.0 Astrabun without its mallet", () => {
  afterEach(() => useRedesign("astrabun", null));

  it("has put away the mallet's head with its handle", () => {
    useRedesign("astrabun", astrabunPolished);
    const holds = (of: ReturnType<typeof rigAssets>, piece: string) =>
      of.some((a) => drawingOf(a).includes(`data-held="${piece}"`));
    expect(holds(rigAssets("astrabun"), "head")).toBe(true);
    const empty = emptyHandedAssets("astrabun");
    expect(holds(empty, "head")).toBe(false);
    expect(holds(empty, "1")).toBe(false);
  });
});
