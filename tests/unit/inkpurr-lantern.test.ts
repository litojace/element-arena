import { describe, expect, it } from "vitest";
import {
  INK_SCALE,
  inkPlacements,
  inkPose,
  type InkCue,
  type InkPose,
} from "../../apps/client/src/boss-inkpurr";
import { lanternBuild } from "../../apps/client/src/boss-redesign/inkpurr-lantern/build";
import { belly } from "../../apps/client/src/boss-redesign/inkpurr-lantern/temper";
import page from "../../apps/client/src/boss-redesign/painted/inkpurr-lantern.json";

/** At rest, and whatever a test changes. */
const cueOf = (own: Partial<InkCue> = {}): InkCue => ({
  clock: 2,
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  exposed: false,
  stagger: false,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: false,
  hurt: 0,
  ...own,
});
function shown(own: Partial<InkCue> = {}, facing = 0, pose = {}) {
  const cue = cueOf(own),
    P = inkPose(cue) as InkPose;
  lanternBuild.temper!.settle(P, cue);
  Object.assign(P, pose);
  return inkPlacements(
    P,
    { facing, phase: cue.phase, clock: cue.clock, gemGlow: 1 },
    lanternBuild,
  );
}
const STEP = 1 / 60;
const WINDS = ["lunge", "hands", "snuff", "curse", "split", "pulse"];
const pieces = new Set(
  Object.keys(page.frames).map((name) => name.replace(/~\d+$/, "")),
);

describe("the cat that swallowed a lantern", () => {
  it("has every piece it asks for, from every side and in every state", () => {
    const states: Partial<InkCue>[] = [
      {},
      { exposed: true },
      { stagger: true },
      ...WINDS.flatMap((kind) => [
        { windKind: kind, windup: 0.8 },
        { castKind: kind, castAge: 0.2 },
      ]),
      ...[0.4, 0.9, 1.4, 2.5].map((deadAge) => ({ dead: true, deadAge })),
    ];
    for (const phase of [1, 2, 3])
      for (const facing of [0, 1, 2, 3, 4, 5, 6, 7])
        for (const state of states)
          for (const p of shown({ ...state, phase }, facing).placements) {
            expect(pieces, `${p.piece} facing ${facing}`).toContain(p.piece);
            expect(
              [p.x, p.y, p.rot, p.sx, p.sy].every(Number.isFinite),
              `${p.piece} facing ${facing}`,
            ).toBe(true);
          }
  });

  it("sits: however high he rears, his pool and his foot stay where they are", () => {
    const footOf = (h: number) => {
      const { placements } = shown({}, 0, { h, sy: 1, sx: 1 }),
        at = (piece: string) => placements.find((p) => p.piece === piece)!;
      return { pool: at("puddle"), foot: at("foot_0_L") };
    };
    const low = footOf(94),
      high = footOf(124);
    expect(high.pool.y).toBeCloseTo(low.pool.y);
    expect(Math.abs(high.foot.y - low.foot.y)).toBeLessThan(2 * INK_SCALE);
  });

  it("sends his curse off the moon on his tail, from every side", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { gem, moon } = shown({}, facing);
      expect(gem).toEqual(moon);
    }
  });

  it("never lets his belly tell him from a copy", () => {
    for (const phase of [1, 2, 3])
      for (let clock = 0; clock < 6; clock += 0.1)
        expect(belly(cueOf({ phase, clock, flicker: true }))).toBe(
          belly(cueOf({ phase, clock, flicker: false })),
        );
  });

  it("gulps: the light sinks before a lantern goes out, and comes back", () => {
    const rest = belly(cueOf());
    expect(belly(cueOf({ windKind: "snuff", windup: 1 }))).toBeLessThan(
      rest / 2,
    );
    expect(belly(cueOf({ castKind: "snuff", castAge: 1 }))).toBeCloseTo(rest);
  });

  it("burns without a blink: no frame jumps, and at most three beats a second", () => {
    for (const own of [{}, { exposed: true }]) {
      const at = (n: number) => belly(cueOf({ ...own, clock: n * STEP }));
      let turns = 0;
      for (let n = 1; n < 600; n++) {
        expect(Math.abs(at(n) - at(n - 1))).toBeLessThan(0.05);
        if ((at(n) - at(n - 1)) * (at(n + 1) - at(n)) < 0) turns++;
      }
      // A beat is one turn up and one down.
      expect(turns / 2 / 10).toBeLessThanOrEqual(3);
    }
  });

  it("holds its light still under Reduce motion", () => {
    for (const own of [{}, { exposed: true }])
      expect(belly(cueOf({ ...own, reduced: true, clock: 1 }))).toBe(
        belly(cueOf({ ...own, reduced: true, clock: 4.3 })),
      );
  });
});
