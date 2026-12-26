import { describe, expect, it, vi } from "vitest";
import { lulls } from "../../scripts/instagram/reels-2-0/lull";

vi.mock("../../packages/shared/src/index", () => ({
  unpackSnapshot: (snap: unknown) => snap,
}));

type Event = Record<string, string>;
const cast = { kind: "cast", owner: "me", abilityId: "bop" };
const hit = { kind: "hit", target: "p2", abilityId: "bop" };
const burn = { kind: "hit", target: "p2" };
/** Two seconds of two fighters; each event stays in a few snapshots, as in a
 * match. `p2` walks from tick `walks` on. */
const fight = (at: Record<number, Event>, walks = Infinity) =>
  Array.from({ length: 61 }, (_, tick) => ({
    players: [
      { id: "me", x: 0, y: 0 },
      { id: "p2", x: Math.max(0, tick - walks) * 8, y: 0 },
    ],
    events: Object.entries(at)
      .filter(([since]) => tick >= +since && tick < +since + 5)
      .map(([since, event]) => ({ id: +since, ...event })),
  })) as unknown as Parameters<typeof lulls>[0];

describe("a filmed fight's lulls", () => {
  it("are the longest wait between two blows, each counted once", () => {
    expect(lulls(fight({ 10: cast, 40: hit, 55: cast }), 0, 0).all).toBe(1);
  });

  it("count the wait till the end, and from its big moment only", () => {
    expect(lulls(fight({ 40: hit }), 0, 1).all).toBe(0.67);
  });

  it("take neither a jump nor a burn's tick for a blow", () => {
    const quiet = fight({ 20: { kind: "jump", owner: "me" }, 40: burn });
    expect(lulls(quiet, 0, 0).all).toBe(2);
  });

  it("know the one who only stands there while the others fight", () => {
    const busy = { 15: cast, 30: cast, 45: cast };
    expect(lulls(fight(busy), 0, 0).one).toBe(2);
    expect(lulls(fight(busy, 25), 0, 0).one).toBe(0.87);
  });
});
