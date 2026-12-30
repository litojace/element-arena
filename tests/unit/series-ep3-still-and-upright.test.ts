import { describe, expect, it, vi } from "vitest";
import type { Actor } from "../../scripts/series/episodes/ep3/cast/roof-actors";
import { onTheFloor } from "../../scripts/series/episodes/ep3/cast/on-the-floor";
import {
  burnsWrong,
  LEANS,
} from "../../scripts/series/episodes/ep3/clips/burns-upright";
import {
  movedAtRest,
  stance,
  type SpotSeen,
} from "../../scripts/series/episodes/ep3/clips/stays-put";

vi.mock("phaser", () => ({ default: {} }));

describe("a flame", () => {
  const burns = (leans: number, goes = 0) =>
    burnsWrong({ frame: 0, tall: 30, leans, goes });
  it("burns up from its root, however it flickers", () => {
    for (const leans of [0, -LEANS.most, LEANS.most, 360 + 12])
      expect(burns(leans)).toBe(false);
    // As it lay on the crawler.
    for (const leans of [73, -73, 180, NaN]) expect(burns(leans)).toBe(true);
  });
  it("streams back from a fast way, never ahead of it", () => {
    expect(burns(-60, 1.5)).toBe(false);
    expect(burns(60, -1.5)).toBe(false);
    expect(burns(60, 1.5)).toBe(true);
    expect(burns(-80, 1.5)).toBe(true);
  });
});

describe("what rests on the floor", () => {
  const track = (
    y: (frame: number) => number,
    sizeAt = (_: number) => 1,
  ): SpotSeen[] =>
    Array.from({ length: 40 }, (_, frame) => ({
      ...{ frame, who: "voltkit", spot: "legL", x: 0, y: y(frame) },
      size: sizeAt(frame),
    }));
  it("is told how far it goes while nothing else happens", () => {
    const [moved] = movedAtRest(
      track((frame) => Math.sin(frame / 5)),
      () => "stands",
    );
    expect(moved.up).toBeGreaterThan(1.9);
    expect(moved.aside).toBe(0);
  });
  it("is whoever stands low or sits, on a folded quilt too", () => {
    const at = (up: number, sits?: number) =>
      onTheFloor({ at: { x: 0, y: 0, up }, sits });
    expect(at(0)).toBe(true);
    expect(at(0.13, 1)).toBe(true);
    expect(at(0.13)).toBe(false);
  });
  it("stays where it is though the camera comes nearer", () => {
    const [moved] = movedAtRest(
      track(
        () => 2.2,
        (frame) => 5 + frame / 10,
      ),
      () => "stands",
    );
    expect(moved.up).toBe(0);
  });
  it("may go where its clip sends it", () => {
    const steps = movedAtRest(
      track((frame) => (frame < 20 ? 0 : 9)),
      (_, frame) => (frame < 20 ? "here" : "there"),
    );
    expect(steps.map(({ up }) => up)).toEqual([0, 0]);
  });
  it("rests while only breath moves a body, not while it hops", () => {
    const told = (act: Actor["act"]) =>
      stance({
        ...{ id: "voltkit", facing: "down", at: { x: 0, y: 0, up: 0 }, act },
      });
    expect(told((s) => void (s.p.body.y += 1))).toBe(told(undefined));
    expect(told((s) => s.move(0, -3))).not.toBe(told(undefined));
  });
});
