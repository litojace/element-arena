import { describe, expect, it } from "vitest";
import { landing, UP } from "../../apps/client/src/animation/move-rise";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";

// The Lobby's speech bubble waits for this: it hung over the face in every
// jump (owner, 22 Dec 2026).
describe("landing", () => {
  it("waits out a high entrance, and only that", () => {
    const { at } = landing("wave", "voltkit", null, 2.5);
    expect(at).toBeGreaterThan(0.4);
    expect(at).toBeLessThan(1.2);
    // Mossloth never leaves the ground to wave.
    expect(landing("wave", "mossloth", null, 2.5).at).toBe(0);
  });

  it("waits to the end for a pose held high", () => {
    expect(landing("victory", "mystowl", null, 3)).toEqual({ at: 3, rise: 0 });
    // Until its rocks sink (skins/signature/rockslide.ts).
    const { at } = landing(
      "victory",
      "mossloth",
      { victory: "rockslide-flex" },
      3,
    );
    expect(at).toBeGreaterThan(2.6);
  });

  it("is at once for a gesture on the ground", () => {
    expect(landing("basic", "voltkit", null, 0.45)).toEqual({ at: 0, rise: 0 });
  });

  it("leaves no champion's head up after it", () => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[])
      for (const state of ["wave", "victory"] as const) {
        const { at, rise } = landing(state, id, null, 3);
        expect(at, `${id} ${state}`).toBeLessThanOrEqual(3);
        expect(rise, `${id} ${state}`).toBeLessThanOrEqual(UP);
      }
  });
});
