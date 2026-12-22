// Lumiwick as the comics draw it (story/comic/cast/lumiwick-pose.ts):
// chapter 6's Keeper, high up and laughing, then low and quiet.
import { describe, expect, it } from "vitest";
import {
  lumiwickAt,
  type LumiMoment,
} from "../../apps/client/src/story/comic/cast/lumiwick-pose";
import { GROUND_H } from "../../apps/client/src/boss-lumiwick";

const at = (o: Partial<LumiMoment> = {}) =>
  lumiwickAt({
    clock: 1,
    held: "idle",
    from: "idle",
    settled: 1,
    move: "idle",
    k: 0,
    mood: undefined,
    light: 0.5,
    ...o,
  });
/** Its flame's size over a second, frame by frame. */
const flames = (o: Partial<LumiMoment>) =>
  Array.from({ length: 60 }, (_, i) => at({ clock: i / 60, ...o }).fl!);
const spread = (list: number[]) => Math.max(...list) - Math.min(...list);

describe("Lumiwick in a comic", () => {
  it("wears a face for every mood: a grin to heckle, none to be serious", () => {
    expect(at({ mood: "happy" }).mouth).toBe("grin");
    expect(at({ mood: "focus" })).toMatchObject({
      expr: "idle",
      mouth: "flat",
    });
    const faces = (["normal", "happy", "hurt", "dizzy", "focus"] as const).map(
      (mood) => `${at({ mood }).expr} ${at({ mood }).mouth}`,
    );
    expect(new Set(faces).size).toBe(5);
  });

  it("hovers, and comes to rest lower, on its hem, when it sits", () => {
    expect(at({ held: "sit" }).h).toBeCloseTo(GROUND_H);
    expect(at({ held: "idle" }).h!).toBeGreaterThan(GROUND_H + 10);
  });

  it("settles from one to the other with no jump", () => {
    let last = at({ held: "sit", from: "idle", settled: 0 }).h!;
    expect(last).toBeCloseTo(at({ held: "idle" }).h!);
    for (let t = 0.05; t <= 1.001; t += 0.05) {
      const h = at({ held: "sit", from: "idle", settled: t }).h!;
      expect(Math.abs(h - last)).toBeLessThan(5);
      last = h;
    }
  });

  it("goes over once in its swoop: upright, upside down, upright", () => {
    const turn = (k: number) => at({ move: "dash", k }).brot!;
    const upright = at().brot!;
    expect(turn(0)).toBeCloseTo(upright);
    expect(Math.cos(turn(0.5) - upright)).toBeCloseTo(-1);
    expect(Math.cos(turn(1) - upright)).toBeCloseTo(1);
  });

  it("swells its flame once and gives it back", () => {
    const swell = (k: number) => at({ move: "skill3", k });
    expect(swell(0.5).fl!).toBeGreaterThan(swell(0).fl! * 1.5);
    expect(swell(1).fl!).toBeCloseTo(at().fl!);
    expect(swell(1).flare).toBeCloseTo(0);
  });

  it("burns by its light, and never goes out", () => {
    expect(at({ light: 1 }).fl!).toBeGreaterThan(at({ light: 0.5 }).fl!);
    expect(at({ light: 0.5 }).fl).toBe(1);
    expect(at({ light: 0 }).fl!).toBeGreaterThan(0.2);
  });

  it("gutters when its flame is low in the air, and burns steady at rest", () => {
    expect(spread(flames({ light: 0.25 }))).toBeGreaterThan(0.15);
    expect(spread(flames({ light: 0.25, held: "sit" }))).toBe(0);
    expect(spread(flames({ light: 0.5 }))).toBe(0);
  });

  it("gutters as a fade, under three times a second, never a blink", () => {
    const list = flames({ light: 0.25 });
    let turns = 0;
    for (let i = 1; i < list.length; i++) {
      expect(Math.abs(list[i] - list[i - 1])).toBeLessThan(0.08);
      if (i > 1 && (list[i] - list[i - 1]) * (list[i - 1] - list[i - 2]) < 0)
        turns++;
    }
    expect(turns).toBeLessThanOrEqual(6);
  });
});
