import { describe, expect, it } from "vitest";
import { behindIn } from "../../scripts/series/continuity/behind";
import type { View } from "../../scripts/series/continuity/holes";

/** Seen from the front: who stands nearer (a larger y) is drawn larger. */
const view: View = {
    place: "here",
    lands: ({ x, y }) => ({ x: 540 + 300 * x, y: 1200, size: 300 + 100 * y }),
  },
  FACES = new Set(["voltkit", "mossloth"]),
  at = (x: number, y: number) => ({ x, y, up: 0 });

describe("who may be covered", () => {
  it("is who stands behind another", () => {
    const staged = [
      { who: "voltkit", at: at(0, 0) },
      { who: "mossloth", at: at(0.2, 1) },
    ];
    expect(behindIn(staged, view, FACES)).toEqual(["voltkit"]);
  });
  it("is nobody where they stand side by side", () => {
    const staged = [
      { who: "voltkit", at: at(-0.6, 0) },
      { who: "mossloth", at: at(0.6, 1) },
    ];
    expect(behindIn(staged, view, FACES)).toEqual([]);
  });
  it("counts a box before a face, but has no face for a box", () => {
    const staged = [
      { who: "voltkit", at: at(0, 0) },
      { who: "box", at: at(0, 0.1) },
    ];
    expect(behindIn(staged, view, FACES)).toEqual(["voltkit"]);
  });
});
