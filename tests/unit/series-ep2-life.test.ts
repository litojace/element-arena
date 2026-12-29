/** Episode 2: who is told to blink (scripts/series/episodes/ep2/film/life.ts). */
import { describe, expect, it } from "vitest";
import type { MoveStage } from "../../apps/client/src/animation/champion-moves";
import type { Actor } from "../../scripts/series/episodes/ep2/cast/actors";
import { lives } from "../../scripts/series/episodes/ep2/film/life";
import type { Moment } from "../../scripts/series/episodes/ep2/film/moment";

/** How far its eyes shut at most in ten seconds of a shot. */
function shutsMost(mood: Actor["mood"]) {
  const who: Actor = {
    ...{ id: "voltkit", facing: "down", mood },
    at: { x: 0, y: 0, up: 0 },
  };
  let most = 0;
  const stage = {
    ...{ side: 1, p: { body: { y: 0 }, head: { y: 0, rotation: 0 } } },
    ...{ squash() {}, move() {}, turn() {}, lean() {} },
    shut: (k: number) => (most = Math.max(most, k)),
  } as unknown as MoveStage;
  for (let t = 0; t < 10; t += 1 / 30) {
    const moment: Moment = {
      ...{ t, lasts: 10, lines: [], speaks: () => undefined },
      ...{ effort: () => 0, says: () => 0 },
    };
    lives(who, 17, moment).act!(stage);
  }
  return most;
}
describe("blinks in episode 2", () => {
  it("come in a face with open eyes", () => {
    expect(shutsMost("normal")).toBeGreaterThan(0.9);
  });
  it("never turn a laughing eye's arc over", () => {
    expect(shutsMost("happy")).toBe(0);
  });
});
