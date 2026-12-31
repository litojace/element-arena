import { describe, expect, it } from "vitest";
import {
  ambientFighters,
  petAura,
} from "../../apps/client/src/battle/own-first";
import { BATTLE_QUALITY } from "../../apps/client/src/battle-quality";

/** Owner's rules, 22 Dec: other players' cosmetics go before yours, and
 * yours show at every graphics level (battle/own-first.ts). */
describe("whose skin keeps its light and small effects", () => {
  const shown = (level: keyof typeof BATTLE_QUALITY, wearers: string[]) => [
    ...ambientFighters(wearers, "me", BATTLE_QUALITY[level].mythicAmbient),
  ];
  it("yours at every level, before anyone's", () => {
    const all = ["pal", "foe", "me"];
    expect(shown("high", all)).toEqual(["me", "pal"]);
    expect(shown("medium", all)).toEqual(["me"]);
    expect(shown("low", all)).toEqual(["me"]);
  });
  it("without such a skin on you, the room goes to others: none on Low", () => {
    expect(shown("high", ["pal", "foe", "far"])).toEqual(["pal", "foe"]);
    expect(shown("medium", ["pal", "foe"])).toEqual(["pal"]);
    expect(shown("low", ["pal", "foe"])).toEqual([]);
  });
});

describe("a pet's aura in a fight", () => {
  it("is yours at every level, everyone's where there is room", () => {
    expect(petAura({ mine: true, room: false, reduced: false })).toBe("moving");
    expect(petAura({ mine: false, room: false, reduced: false })).toBe("none");
    expect(petAura({ mine: false, room: true, reduced: false })).toBe("moving");
  });
  it("holds still with Reduce motion, never gone", () => {
    expect(petAura({ mine: true, room: false, reduced: true })).toBe("still");
    expect(petAura({ mine: false, room: true, reduced: true })).toBe("still");
  });
});
