import { describe, expect, it, vi } from "vitest";
import {
  swungAlong,
  swungTail,
} from "../../scripts/series/episodes/ep3/clips/swinging";
import { namedMouth } from "../../scripts/series/episodes/ep3/clips/named-mouth";

/** (The studio itself needs a browser: only its two measures are asked for.) */
const UNIT = vi.hoisted(() => ({ BODY_ART_IN_RIG: 0.5, RIG_TALL: 85 }));
vi.mock("../../scripts/series/engine/studio", () => UNIT);

describe("what moves in episode 3", () => {
  it("keeps whoever hangs on the tail where the tail has gone", () => {
    const spine = Array.from(
        { length: 11 },
        (_, i) => [100 - i * 10, 0, 9] as const,
      ),
      swing = { right: 0.1, up: 0.05, turn: 4 },
      moved = swungTail({ spine }, swing).spine,
      { at, tilt } = swungAlong(
        { id: "voltkit", facing: "down", at: { x: 2, y: 0, up: 0.2 } },
        swing,
      );
    // (Its root stays on its owner; at 0.8 of its way somebody holds on.)
    expect(moved[0]).toEqual(spine[0]);
    const gone = moved[8][0] - spine[8][0],
      risen = spine[8][1] - moved[8][1];
    const heights = (units: number) =>
      (units * UNIT.BODY_ART_IN_RIG) / UNIT.RIG_TALL;
    expect(heights(gone)).toBeCloseTo(swing.right);
    expect(heights(risen)).toBeCloseTo(swing.up);
    expect([at.x, at.up, tilt]).toEqual([2.1, 0.25, 4]);
  });
  it("shapes a word nobody hears, shut before it and after it", () => {
    const marks = [
      { at: 0.2, shape: "wide" },
      { at: 0.5, shape: "closed" },
    ] as const;
    expect(namedMouth(marks, 0.1)).toBeUndefined();
    expect(namedMouth(marks, 0.4)!.form.open).toBeGreaterThan(5);
    expect(namedMouth(marks, 0.9)!.form.open).toBe(0);
  });
});
