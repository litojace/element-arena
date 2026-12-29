/** Episode 3's clips against its plan: a shot that runs over would push every
 *  sound after it. */
import { expect, test, vi } from "vitest";
import { CLIPS } from "../../scripts/series/episodes/ep3/clips/all";
import { timedShots } from "../../scripts/series/episodes/ep3/plan/timing";

/** (The studio itself needs a browser: only lengths are asked for.) */
vi.hoisted(() => {
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
});
vi.mock("phaser", () => ({ default: {} }));
vi.mock("../../scripts/series/engine/studio", () => ({
  ...{ BODY_ART_IN_RIG: 0.5, RIG_TALL: 85 },
  createStudio: undefined,
}));

test("every clip is as long as the plan has it", () => {
  const planned = new Map(
    timedShots().map((it) => [it.number, it.ends - it.starts]),
  );
  const off = CLIPS.map(({ shot, seconds }) => ({
    shot: shot.shot,
    clip: seconds,
    plan: Number(planned.get(String(shot.shot))?.toFixed(2)),
  })).filter(({ clip, plan }) => !(Math.abs(clip - plan) < 0.1));
  expect(off).toEqual([]);
});
