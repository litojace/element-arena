import { describe, expect, it, vi } from "vitest";
import { swungTail } from "../../scripts/series/episodes/ep3/clips/swinging";
import type { CoilTail } from "../../scripts/series/episodes/ep3/props/coil-tail";

/** (The studio itself needs a browser: only its two measures are asked for.) */
const UNIT = vi.hoisted(() => ({ BODY_ART_IN_RIG: 0.5, RIG_TALL: 85 }));
vi.mock("../../scripts/series/engine/studio", () => UNIT);

const POST: CoilTail = {
  spine: [
    [0, 0, 8],
    [-60, 5, 10],
    [-120, 3, 12],
    [-160, -40, 13],
    [-170, -110, 14],
    [-170, -180, 14],
  ],
};
const SWING = { right: 0.1, up: -0.08 };

describe("episode 3: a tail that lies on the floor", () => {
  it("keeps what lies there where it is while the rest swings", () => {
    const swung = swungTail({ ...POST, lies: 3 }, SWING).spine;
    expect(swung.slice(0, 3)).toEqual(POST.spine.slice(0, 3));
    expect(swung[5][0]).toBeGreaterThan(POST.spine[5][0]);
    expect(swung[5][1]).toBeGreaterThan(POST.spine[5][1]);
  });
  it("carries whoever is stuck four fifths along by the whole swing", () => {
    const spine = POST.spine,
      goes = (lies?: number) =>
        swungTail({ ...POST, lies }, SWING).spine[4][0] - spine[4][0];
    expect(goes(3)).toBeCloseTo(goes(), 5);
  });
});
