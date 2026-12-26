import { describe, expect, it } from "vitest";
import { throwsOf } from "../../scripts/instagram/reels-2-0/throws";

const hit = (id: number, target: string, abilityId = "daybreak") => ({
  id,
  kind: "hit" as const,
  target,
  abilityId,
});
const tick = (x: number, events: ReturnType<typeof hit>[] = []) => ({
  players: [{ id: "p2", x, y: 0 }],
  events,
});

describe("the throws of a filmed fight", () => {
  it("finds a hit that moves its target in one tick", () => {
    expect(throwsOf([tick(0), tick(80, [hit(1, "p2")]), tick(80)])).toEqual([
      { at: 1, who: "p2", units: 80, by: ["daybreak"] },
    ]);
  });

  it("leaves out dashes, blinks, walks and somebody else's hit", () => {
    expect(throwsOf([tick(0), tick(95)])).toEqual([]);
    expect(throwsOf([tick(0), tick(9, [hit(1, "p2")])])).toEqual([]);
    expect(throwsOf([tick(0), tick(95, [hit(1, "p3")])])).toEqual([]);
  });

  it("counts a hit once, though the next snapshots repeat it", () => {
    const again = [hit(1, "p2")];
    expect(
      throwsOf([tick(0), tick(80, again), tick(160, again)]).map((t) => t.at),
    ).toEqual([1]);
  });
});
