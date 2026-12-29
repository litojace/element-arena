/** What lies on a head goes where the head goes: the owner saw the box hang in
 *  the air as Voltkit's head sank with a breath (episode 3, 2b, 29 Dec). */
import { describe, expect, it } from "vitest";
import { crownOf } from "../../scripts/series/props/crown-of-head";
import { onCrown, type Facing } from "../../scripts/series/props/on-crown";

const RIG_TALL = 85,
  /** The head's joint at rest, as the rig has it. */
  AT_REST: Record<Facing, number> = {
    ...{ down: -36.98, up: -36.98 },
    ...{ left: -30.17, right: -30.17 },
  },
  FACINGS = Object.keys(AT_REST) as Facing[];

describe("the crown of a head", () => {
  it.each(FACINGS)(
    "is where the box has always stood at rest: %s",
    (facing) => {
      const crown = crownOf({ x: 0, y: AT_REST[facing], turn: 0 }, facing);
      expect(crown.x).toBe(0);
      expect(crown.y).toBeCloseTo(onCrown({ x: 0, y: 0, tall: RIG_TALL }).y, 1);
    },
  );
  it.each(FACINGS)("sinks as far as the head does: %s", (facing) => {
    const y = AT_REST[facing],
      sunk = 3.4;
    expect(
      crownOf({ x: 0, y: y + sunk, turn: 0 }, facing).y -
        crownOf({ x: 0, y, turn: 0 }, facing).y,
    ).toBeCloseTo(sunk);
  });
  it("comes down with a squash, and goes the way the head leans", () => {
    const head = { x: 0, y: AT_REST.down, turn: 0 },
      crown = crownOf(head, "down");
    expect(crownOf(head, "down", 0.95).y).toBeGreaterThan(crown.y + 1);
    const leaning = crownOf({ ...head, turn: 0.2 }, "down");
    expect(leaning.x).toBeGreaterThan(4);
    expect(leaning.y).toBeGreaterThan(crown.y);
  });
});
