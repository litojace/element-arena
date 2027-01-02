import { afterEach, describe, expect, it, vi } from "vitest";
import { GFX } from "../../apps/client/src/hub-art/gfx";
import { drawDragonflies } from "../../apps/client/src/plaza/plaza-air";
import { makeDragonflies } from "../../apps/client/src/plaza/wildlife/dragonflies";
import {
  PLAZA_DOCK,
  PLAZA_FISHING,
  PLAZA_POND,
} from "../../packages/shared/src/plaza";

// One hovered on an angler's forehead for a whole landing (26 Dec).
describe("the pond's dragonflies", () => {
  afterEach(() => vi.restoreAllMocks());
  it("stay clear of the angler, the line and the fish's way in", () => {
    const at: [x: number, y: number][] = [];
    vi.spyOn(GFX, "shadow").mockImplementation(() => {});
    vi.spyOn(GFX, "dragonfly").mockImplementation(
      (_g: unknown, _t: number, x: number, y: number) => {
        at.push([x, y]);
      },
    );
    const { flies, step } = makeDragonflies(),
      everywhere = { x0: -1e5, y0: -1e5, x1: 1e5, y1: 1e5 };
    // Ten minutes, 20 frames a second.
    for (let i = 0; i < 12_000; i++) {
      step(1 / 20, []);
      drawDragonflies(
        {} as CanvasRenderingContext2D,
        flies,
        i / 20,
        everywhere,
      );
    }
    expect(at).toHaveLength(36_000);
    const west = Math.min(...at.map(([x]) => x));
    // Half a leaping fish (27) and half a dragonfly's wings and tail (12).
    expect(west).toBeGreaterThan(PLAZA_FISHING.bobber.x + 27 + 12);
    expect(west).toBeGreaterThan(PLAZA_DOCK.stand.x + 100);
    // Still all over the open water, not in a corner.
    expect(Math.max(...at.map(([x]) => x))).toBeGreaterThan(
      PLAZA_POND.x + PLAZA_POND.rx * 0.8,
    );
    const ys = at.map(([, y]) => y);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(PLAZA_POND.ry);
  });
});
