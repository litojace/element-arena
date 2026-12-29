/** Episode 3's clips against its plan: a shot that runs over would push every
 *  sound after it. */
import { expect, test, vi } from "vitest";
import { CLIPS } from "../../scripts/series/episodes/ep3/clips/all";
import { SCENERY } from "../../scripts/series/episodes/ep3/scenery/all";
import { CUT_SHOTS, cutShot } from "../../scripts/series/episodes/ep3/plan/cut";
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

test("the cut has every shot of the plan once, in its order", () => {
  expect(CUT_SHOTS.map(({ name }) => name)).toEqual(
    timedShots().map(({ number }) => number),
  );
});
test("sound and picture have the same lengths", () => {
  const cut = [
    ...CLIPS.map(({ shot, seconds }) => [String(shot.shot), seconds] as const),
    ...(
      [
        ["2b", SCENERY[0]],
        ["38", SCENERY[1]],
        ["47b", SCENERY[2]],
      ] as const
    ).map(([name, { seconds }]) => [name, seconds] as const),
  ];
  const off = cut.filter(
    ([name, seconds]) =>
      Math.abs(cutShot(name).lasts - seconds) > 1 / 60 + 1e-6,
  );
  expect(off).toEqual([]);
  // (All but the title card, which has no clip.)
  expect(cut.length).toBe(CUT_SHOTS.length - 1);
});
test("every line is over before its shot is, and none talks over another", () => {
  const seconds = new Map(
    timedShots().flatMap(({ says }) =>
      says.map(
        (it) => [it.file.replace(/^.*\/|\.mp3$/g, ""), it.seconds] as const,
      ),
    ),
  );
  for (const { name, lasts, lines } of CUT_SHOTS) {
    let quietFrom = 0;
    for (const [id, at] of Object.entries(lines)) {
      expect(at, `${id} in shot ${name}`).toBeGreaterThanOrEqual(quietFrom);
      // (A recording has up to half a second of quiet after its last word.)
      quietFrom = at + seconds.get(id)! - 0.5;
    }
    expect(quietFrom, `shot ${name}`).toBeLessThanOrEqual(lasts);
  }
});
