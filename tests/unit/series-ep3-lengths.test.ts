/** Episode 3's clips against its plan: a shot that runs over would push every
 *  sound after it. */
import { expect, test, vi } from "vitest";
import { CLIPS } from "../../scripts/series/episodes/ep3/clips/all";
import { SCENERY } from "../../scripts/series/episodes/ep3/scenery/all";
import {
  CUT_SHOTS,
  cutShot,
  nameOfClip,
  SCENERY_OF,
} from "../../scripts/series/episodes/ep3/plan/cut";
import { timedShots } from "../../scripts/series/episodes/ep3/plan/timing";

/** (The studio itself needs a browser: only lengths are asked for.) */
vi.hoisted(() => {
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
});
vi.mock("phaser", () => ({ default: {} }));
/** (Its shadows are cast by living figures, who need a browser: not asked for.) */
vi.mock("../../scripts/series/episodes/ep3/cast/five-shadows", () => ({}));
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
    plan: Number(planned.get(nameOfClip(shot.shot))?.toFixed(2)),
  })).filter(({ clip, plan }) => !(Math.abs(clip - plan) < 0.1));
  expect(off).toEqual([]);
});

test("the cut has every shot of the plan once, in its order", () => {
  expect(CUT_SHOTS.map(({ name }) => name)).toEqual(
    timedShots().map(({ number }) => number),
  );
});
test("sound and picture have the same lengths", () => {
  const cut = [
    ...CLIPS.map(
      ({ shot, seconds }) => [nameOfClip(shot.shot), seconds] as const,
    ),
    ...Object.entries(SCENERY_OF).map(
      ([name, key]) =>
        [name, SCENERY.find((it) => it.key === key)!.seconds] as const,
    ),
  ];
  const off = cut.filter(
    ([name, seconds]) =>
      Math.abs(cutShot(name).lasts - seconds) > 1 / 60 + 1e-6,
  );
  expect(off).toEqual([]);
  expect(cut.length).toBe(CUT_SHOTS.length);
});
test("every line is over before its shot is, and none talks over another", () => {
  const seconds = new Map(
    timedShots().flatMap(({ says }) =>
      says.map((it) => [it.id, it.seconds] as const),
    ),
  );
  for (const { name, lasts, lines } of CUT_SHOTS) {
    // (Its breath before a word may be over the shot before.)
    let quietFrom = -1;
    for (const [id, at] of Object.entries(lines)) {
      expect(at, `${id} in shot ${name}`).toBeGreaterThanOrEqual(quietFrom);
      // (A recording has up to half a second of quiet after its last word.)
      quietFrom = at + seconds.get(id)! - 0.5;
    }
    expect(quietFrom, `shot ${name}`).toBeLessThanOrEqual(lasts);
  }
});
