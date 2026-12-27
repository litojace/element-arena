import { describe, expect, it } from "vitest";
import {
  TwinStances,
  type TwinFate,
  type TwinStance,
} from "../../apps/client/src/boss-life/twin-stance";
import {
  twinPose,
  type TwinCue,
  type TwinIndex,
} from "../../apps/client/src/boss-vector-twins";

const FRAME = 1 / 60;
const UP: TwinFate = { down: false, downAge: 9, dead: false, deadAge: 0 };
const DOWN: TwinFate = { ...UP, down: true };
const BEATEN: TwinFate = { ...UP, dead: true };

/** One twin's stance, frame by frame, through what happens to it. */
function play(steps: [TwinFate, number][], reduced = false) {
  const stances = new TwinStances(),
    seen: TwinStance[] = [];
  for (const [fate, seconds] of steps)
    for (let f = 0; f < Math.round(seconds / FRAME); f++)
      seen.push(stances.follow(fate, FRAME, reduced));
  return seen;
}
/** How the rig stands in a stance: height (rig units), opacity and light. */
const poseOf = (twin: TwinIndex, stance: TwinStance, fate = UP) =>
  twinPose({
    twin,
    clock: 1,
    phase: 1,
    reduced: false,
    windup: 0,
    castAge: 99,
    roarAge: 99,
    exposed: false,
    stagger: false,
    hurt: 0,
    ...fate,
    stance,
  } as TwinCue);
/** The most one frame moves it. */
const biggest = (values: number[]) =>
  Math.max(...values.slice(1).map((v, i) => Math.abs(v - values[i])));

describe.each([
  ["Fizz", 0],
  ["Crackle", 1],
] as const)("%s getting up again", (_, twin) => {
  it("rises over about 0.45 s, its light coming on, never in one frame", () => {
    const rise = play([
      [DOWN, 0.1],
      [UP, 0.6],
    ])
      .slice(5)
      .map((s) => poseOf(twin, s));
    expect(rise[0].dy).toBeLessThan(-35);
    expect(rise[0].glow).toBeLessThan(0.1);
    expect(biggest(rise.map((q) => q.dy))).toBeLessThan(4);
    expect(biggest(rise.map((q) => q.alpha))).toBeLessThan(0.1);
    expect(rise.at(-1)).toEqual(poseOf(twin, play([[UP, 0.1]])[0]));
  });
});

describe("a Storm Twin's stance", () => {
  it("reads as up soon after it can be hit, before it is all the way up", () => {
    const rise = play([
      [DOWN, FRAME],
      [UP, 0.45 + FRAME],
    ]);
    const at = rise[Math.round(0.2 / FRAME) + 1];
    expect(at.alpha).toBe(1);
    expect(at.gray).toBe(0);
    expect(at.sunk).toBeGreaterThan(0.3);
    expect(rise.at(-1)!.sunk).toBeCloseTo(0, 5);
  });

  it("falls again in the middle of a rise from where it had come to", () => {
    const seen = play([
      [DOWN, 0.1],
      [UP, 0.2],
      [DOWN, 1],
    ]);
    expect(biggest(seen.map((s) => s.sunk))).toBeLessThan(0.1);
    expect(biggest(seen.map((s) => s.alpha))).toBeLessThan(0.1);
    expect(seen.at(-1)).toMatchObject({ sunk: 1, alpha: 0.5, gray: 1 });
  });

  it("lies down for good from where it lay when its twin falls too", () => {
    const seen = play([
      [DOWN, 0.1],
      [BEATEN, 1],
    ]);
    expect(biggest(seen.map((s) => s.sunk * s.depth))).toBeLessThan(1);
    expect(biggest(seen.map((s) => s.alpha))).toBeLessThan(0.1);
    expect(seen.at(-1)).toMatchObject({ sunk: 1, depth: 62, alpha: 1 });
  });

  it("plays no rise for one who joins, or comes back, after it", () => {
    const up = { sunk: 0, alpha: 1, gray: 0 };
    expect(new TwinStances().follow(UP, FRAME, false)).toMatchObject(up);
    const away = new TwinStances();
    away.follow(DOWN, FRAME, false);
    expect(away.follow(UP, FRAME, false, true)).toMatchObject(up);
    // One who joins while it is down finds it down.
    expect(new TwinStances().follow(DOWN, FRAME, false).sunk).toBe(1);
  });

  it("fades and doesn't move with Reduce motion", () => {
    const rise = play(
      [
        [DOWN, 0.1],
        [UP, 0.5],
      ],
      true,
    );
    expect(biggest(rise.map((s) => s.alpha))).toBeLessThan(0.15);
    expect(new Set(rise.map((s) => s.sunk))).toEqual(new Set([1, 0]));
    // It changes place only while it is nearly out of sight.
    const moved = rise.findIndex((s) => s.sunk === 0);
    expect(rise[moved].alpha).toBeLessThan(0.3);
    expect(rise.at(-1)!.alpha).toBe(1);
  });
});
