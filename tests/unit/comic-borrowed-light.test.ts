import { describe, expect, it, vi } from "vitest";
import { lumeLayers } from "../../apps/client/src/animation/assets";
import {
  championAssets,
  facingAssets,
} from "../../apps/client/src/story/comic/cast/champion";

vi.mock("phaser", () => ({ default: {} }));

// Owner, 31 Dec: in chapter 1's opening a glow moved over the empty field.
// Voltkit's spear glows, and its right side is the left's mirrored: the comic
// made the arm ready for the page, not the light that lies on it.
describe("a comic's champion seen from a side it borrows", () => {
  it("has each part's light made ready with the part", () => {
    const look = { skin: { skin: "voltkit-stormcrown", stage: 2 } } as const;
    const ready = facingAssets(
      championAssets("voltkit", look),
      "voltkit",
      new Set(["right" as const]),
    ).map((a) => a.key);
    const lit = [...lumeLayers.keys()].filter((part) => ready.includes(part));
    expect(lit).toContain("rig-voltkit-left-armL~voltkit-stormcrown~2");
    for (const part of lit)
      for (const light of lumeLayers.get(part)!)
        expect(ready).toContain(light.key);
  });
});
