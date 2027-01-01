/** Episode 2: who is told to blink (scripts/series/episodes/ep2/film/life.ts). */
import { describe, expect, it } from "vitest";
import type { MoveStage } from "../../apps/client/src/animation/champion-moves";
import type { Actor } from "../../scripts/series/episodes/ep2/cast/actors";
import { lives } from "../../scripts/series/episodes/ep2/film/life";
import type { Moment } from "../../scripts/series/episodes/ep2/film/moment";

/** How far its eyes are shut at most and at least in ten seconds of a shot. */
function lidsOf(mood: Actor["mood"], act?: Actor["act"]) {
  const who: Actor = {
    ...{ id: "voltkit", facing: "down", mood, act },
    at: { x: 0, y: 0, up: 0 },
  };
  let now = 0,
    most = 0,
    least = 1;
  const stage = {
    ...{ side: 1, p: { body: { y: 0 }, head: { y: 0, rotation: 0 } } },
    ...{ squash() {}, move() {}, turn() {}, lean() {} },
    shut: (k: number) => (now = k),
  } as unknown as MoveStage;
  for (let t = 0; t < 10; t += 1 / 30) {
    const moment: Moment = {
      ...{ t, lasts: 10, lines: [], speaks: () => undefined },
      ...{ effort: () => 0, says: () => 0 },
    };
    now = 0;
    lives(who, 17, moment).act!(stage);
    most = Math.max(most, now);
    least = Math.min(least, now);
  }
  return { most, least };
}
describe("blinks in episode 2", () => {
  it("come in a face with open eyes", () => {
    expect(lidsOf("normal").most).toBeGreaterThan(0.9);
  });
  it("never turn a laughing eye's arc over", () => {
    expect(lidsOf("happy").most).toBe(0);
  });
  it("never put a lid in place of a squeeze", () => {
    expect(lidsOf("hurt").most).toBe(0);
  });
  // (Shot 39: Pyranda's shut eyes were a squint as a blink began and ended.)
  it("never open the eyes a pose holds shut", () => {
    expect(lidsOf("normal", (s) => s.shut(1)).least).toBe(1);
    expect(lidsOf("normal", (s) => s.shut(0.42)).least).toBe(0.42);
  });
});
