import { describe, expect, it, vi } from "vitest";
import { acted } from "../../scripts/series/engine/acted";
import { lagsBehind } from "../../scripts/series/engine/spring-lag";
import { tailOf } from "../../scripts/series/engine/tail-poses";
import type { Actor } from "../../scripts/series/episodes/ep3/cast/roof-actors";
import { withLife } from "../../scripts/series/episodes/ep3/clips/lives";

vi.mock("phaser", () => ({ default: {} }));

const SPRING = { swings: 8, dies: 0.35 };
const POSE = tailOf("pyranda", "rests");
const ownBends = () => POSE.bends;
const stands = (up = 0): Actor => ({
  ...{ id: "pyranda", facing: "right", tail: POSE },
  at: { x: 0, y: 0, up },
});
const tailAt = (t: number, whoAt: (t: number) => Actor) =>
  withLife((at) => [whoAt(at)], t, ownBends)[0].tail!;
const tipAt = (t: number, whoAt: (t: number) => Actor) =>
  tailAt(t, whoAt).bends.at(-1)!;

describe("what is soft on a body", () => {
  it("stays behind at first, goes past, and comes to rest", () => {
    const step = (t: number) => (t < 1 ? 0 : 10),
      off = (t: number) => lagsBehind(step, t, SPRING);
    expect(off(0.9)).toBeCloseTo(0);
    expect(off(1.05)).toBeLessThan(-7);
    expect(
      Math.max(...Array.from({ length: 20 }, (_, i) => off(1 + i / 20))),
    ).toBeGreaterThan(0.5);
    expect(Math.abs(off(1.9))).toBeLessThan(1);
  });
  it("is told by an act without anybody being drawn", () => {
    const { x, y, leans } = acted((s) => {
      s.move(2, -3);
      s.spin(0.1);
    }, "right");
    expect([x, y, leans]).toEqual([2, -3, 0.1]);
  });
});

describe("a tail in a clip that says nothing of it", () => {
  it("never holds still, and its fire feels that", () => {
    const tips = [1, 1.4, 1.8, 2.2].map((t) => tipAt(t, () => stands()));
    expect(Math.max(...tips) - Math.min(...tips)).toBeGreaterThan(3);
    const { own } = tailAt(1.4, () => stands()).goes!;
    expect(Math.hypot(own.x, own.y)).toBeGreaterThan(0);
  });
  it("comes down after its body has landed", () => {
    const hops = (t: number) =>
        stands(
          t < 1 || t > 1.4 ? 0 : 0.3 * Math.sin(((t - 1) / 0.4) * Math.PI),
        ),
      flung = (t: number) => tipAt(t, hops) - tipAt(t, () => stands());
    // Its body goes up and leaves it behind; once that is down, it is up yet.
    expect(flung(1.2)).toBeLessThan(-4);
    expect(flung(1.5)).toBeGreaterThan(4);
    // Not so far that the head hides what its tip bears.
    expect(
      Math.max(...Array.from({ length: 40 }, (_, i) => flung(1 + i / 40))),
    ).toBeLessThan(12);
    // Never held at an end: that would look like a stop.
    expect(flung(1.6)).not.toBeCloseTo(flung(1.55), 1);
  });
  it("has a fire that sinks with fear, not at once, unless it is told", () => {
    const frightened = (t: number): Actor => ({
        ...stands(),
        mood: t < 1 ? "normal" : "worried",
      }),
      fire = (t: number) => tailAt(t, frightened).fire!;
    expect(fire(0.9)).toBe(1);
    expect(fire(1.1)).toBeLessThan(1);
    expect(fire(1.1)).toBeGreaterThan(fire(1.5));
    expect(fire(1.5)).toBeCloseTo(0.6);
    const told = { ...frightened(2), tail: { ...POSE, fire: 0.3 } };
    expect(tailAt(2, () => told).fire).toBe(0.3);
  });
});
