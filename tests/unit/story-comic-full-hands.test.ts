// A champion that carries something in a comic: what its own look holds lay
// over it (the 2.0 Tidefin's fin-blade hid the royal order's seal). Here with
// Duskveil and its lantern, which it holds in every body.
import { describe, expect, it } from "vitest";
import { championAssets } from "../../apps/client/src/story/comic/cast/champion";
import { orderFor } from "../../apps/client/src/story/comic/comic-stage";
import type {
  ComicActor,
  ThingInHand,
} from "../../apps/client/src/story/comic/comic-types";

const you = { champion: "duskveil", skin: null } as const;
const duskveil: ComicActor = {
  who: "duskveil",
  pose: "idle",
  facing: "right",
  spot: { x: 50, bottom: 14, height: 34 },
};
const letter: ThingInHand = { picture: "letter", x: 14, up: 0, width: 20 };
const armful: ThingInHand = { ...letter, fillsHands: true };

/** How many of the figure's drawings hold its own piece. */
const holding = (actor: ComicActor) =>
  championAssets("duskveil", orderFor(actor, you)).filter((a) =>
    atob(a.url.slice(a.url.indexOf(",") + 1)).includes("data-held"),
  ).length;

describe("a champion whose hands are full", () => {
  it("puts away what its own look holds", () => {
    expect(holding(duskveil)).toBeGreaterThan(0);
    expect(holding({ ...duskveil, has: armful })).toBe(0);
  });

  it("keeps it beside a thing that leaves a hand free", () => {
    expect(holding({ ...duskveil, has: letter })).toBe(holding(duskveil));
  });

  it("is drawn as it is when its look holds nothing", () => {
    const mystowl = orderFor({ ...duskveil, who: "mystowl", has: armful }, you);
    expect(mystowl.emptyHands).toBeFalsy();
    expect(() => championAssets("mystowl", mystowl)).not.toThrow();
  });

  it('leaves "you" as you are, whose skin may hold anything', () => {
    const mine = orderFor({ ...duskveil, who: "you", has: armful }, you);
    expect(mine.emptyHands).toBeFalsy();
  });
});
