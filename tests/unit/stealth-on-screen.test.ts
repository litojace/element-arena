import { describe, expect, it } from "vitest";
import type { Fighter } from "../../packages/shared/src/index";
import {
  hiddenFrom,
  linkedPair,
  type Viewer,
} from "../../apps/client/src/battle/stealth";

const fighter = (id: string, x: number, stealth = false) =>
  ({
    id,
    x,
    y: 0,
    hp: 100,
    statuses: stealth ? [{ kind: "stealth", until: 9 }] : [],
  }) as unknown as Fighter;
const me: Viewer = {
  id: "me",
  allied: (p) => p.id === "me" || p.id === "ally",
};

describe("a fighter in stealth on screen", () => {
  it("is hidden from its enemies only", () => {
    expect(hiddenFrom(me, fighter("foe", 0, true))).toBe(true);
    expect(hiddenFrom(me, fighter("foe", 0))).toBe(false);
    expect(hiddenFrom(me, fighter("ally", 0, true))).toBe(false);
    expect(hiddenFrom(me, fighter("me", 0, true))).toBe(false);
  });

  it("has no team-up link drawn to it on its enemies' screens", () => {
    const pair = (a: boolean, b: boolean) =>
      linkedPair(me, [fighter("foe", 0, a), fighter("foe2", 80, b)]);
    expect(pair(false, false)?.map((p) => p.id)).toEqual(["foe", "foe2"]);
    expect(pair(true, false)).toBeUndefined();
    expect(pair(false, true)).toBeUndefined();
    // Your partner's still shows: you see a ghost of it.
    expect(
      linkedPair(me, [fighter("me", 0), fighter("ally", 80, true)]),
    ).toBeDefined();
  });

  it("links only two living partners near each other", () => {
    expect(
      linkedPair(me, [fighter("foe", 0), fighter("foe2", 400)]),
    ).toBeUndefined();
    const down = { ...fighter("foe2", 80), hp: 0 };
    expect(linkedPair(me, [fighter("foe", 0), down])).toBeUndefined();
  });
});
