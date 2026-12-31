/** Shot 63: the suspense makes room for the eye, wherever the eye opens. */
import { expect, it } from "vitest";
import { SOUNDS } from "../../scripts/series/episodes/ep2/plan/sounds";
import { theShot } from "../../scripts/series/episodes/ep2/plan/timed";
import { EPISODE_2 } from "../../scripts/series/episodes/ep2/sound/script";

it("holds its breath from just before the eye opens until its string is down", () => {
  const { holds } = EPISODE_2.music.find(({ piece }) => piece === "suspense")!;
  const starts = theShot(63).at;
  const heard = (what: string) =>
    SOUNDS[63].find(([name]) => name.includes(what))!;
  const [, opens] = heard("the eye opens"),
    [, , down] = heard("the eye's string");
  expect(starts + opens - holds!.from).toBeCloseTo(0.25, 2);
  expect(holds!.to).toBeCloseTo(starts + down, 2);
});
