import { describe, expect, it, vi } from "vitest";
import { bendTail, drawBentTail } from "../../apps/client/src/plaza/plaza-tail";
import { restPose } from "../../apps/client/src/plaza/plaza-emote-moves";

const PYRANDA = { id: "pyranda", view: "down" } as const;
const leanAt = (time: number, more: { calm?: boolean } = {}) =>
  bendTail(PYRANDA, restPose(), { time, phase: 1, ...more }).tailLean!;

describe("a soft tail in the Plaza", () => {
  it("bends all the while, a little more each frame", () => {
    const leans = Array.from({ length: 200 }, (_, i) => leanAt(i / 60));
    expect(Math.max(...leans) - Math.min(...leans)).toBeGreaterThan(0.3);
    leans.slice(1).forEach((lean, i) => {
      expect(Math.abs(lean - leans[i]!)).toBeLessThan(0.02);
    });
  });

  it("is straight in Reduce motion, and a stiff one always", () => {
    expect(leanAt(1, { calm: true })).toBe(0);
    const stiff = bendTail({ id: "terradon", view: "down" }, restPose(), {
      time: 1,
      phase: 1,
    });
    expect(stiff.tailLean).toBe(0);
  });

  it("is drawn at the size and place of the straight one", () => {
    const sheet = {
      width: 0,
      height: 0,
      getContext: () => ({ setTransform() {}, clearRect() {}, drawImage() {} }),
    };
    vi.stubGlobal("document", { createElement: () => sheet });
    const g = { drawImage: vi.fn() } as any,
      part = {
        image: { width: 40, height: 60 },
        iy: 20,
        ih: 30,
        bh: 50,
      } as any,
      place = [-5, -25, 20, 30] as const;
    expect(drawBentTail(g, PYRANDA, part, restPose(), place)).toBe(false);
    const pose = { ...restPose(), tailLean: 0.2 };
    expect(drawBentTail(g, PYRANDA, part, pose, place)).toBe(true);
    const [, , , wide, h, left, up, size, tall] = g.drawImage.mock.calls[0];
    expect(h).toBe(60);
    expect([up, tall]).toEqual([-25, 30]);
    // (Half a pixel of its picture is one of the Plaza's.)
    expect(size).toBeCloseTo(wide / 2, 9);
    expect(left + size / 2).toBeCloseTo(-5 + 10, 9);
    vi.unstubAllGlobals();
  });
});
