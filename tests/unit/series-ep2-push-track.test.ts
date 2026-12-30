import { describe, expect, it } from "vitest";
import { linesIn } from "../../scripts/series/episodes/ep2/film/lines";
import { momentAt } from "../../scripts/series/episodes/ep2/film/moment";
import { BOX_AT } from "../../scripts/series/episodes/ep2/film/the-push";
import { theShot } from "../../scripts/series/episodes/ep2/plan/timed";
import {
  pushMarks,
  TRACK_STARTS,
} from "../../scripts/series/episodes/ep2/shots/push-marks";
import { BOX } from "../../scripts/series/episodes/ep2/kitchen-map";
import { FPS } from "../../scripts/series/engine/scene";

/** Every frame of a shot: where the box is. */
const boxes = (number: number) => {
  const shot = theShot(number);
  return Array.from({ length: Math.round(shot.lasts * FPS) }, (_, i) =>
    BOX_AT[number](momentAt(shot, linesIn(shot), i / FPS)),
  );
};
describe("the one track of the box", () => {
  it.each([1, 30, 31, 33, 36])("%i: starts where the push began", (number) => {
    for (const box of boxes(number)) {
      const { from, to } = pushMarks(box);
      expect(from).toBe(TRACK_STARTS);
      expect(to).toBeCloseTo(box + BOX.wide / 2, 6);
      expect(to).toBeLessThanOrEqual(from);
    }
  });
  it("is never shorter than before, nor is anything of it, over the cuts too", () => {
    const all = [30, 31, 33, 36].flatMap(boxes).map(pushMarks);
    all.slice(1).forEach((now, i) => {
      const was = all[i];
      expect(now.to).toBeLessThanOrEqual(was.to + 1e-9);
      expect(now.heap).toBeGreaterThanOrEqual(was.heap - 1e-9);
      expect(now.feet.length).toBeGreaterThanOrEqual(was.feet.length);
      expect(now.heels?.big ?? 0).toBeGreaterThanOrEqual(
        (was.heels?.big ?? 0) - 1e-9,
      );
    });
  });
  it("gathers speed in 31: behind the cut it is hardly quicker", () => {
    const own = boxes(31),
      late = (own.at(-4)! - own.at(-1)!) * (FPS / 3),
      behind = (own.at(-1)! - boxes(33)[0]) / theShot(32).lasts;
    expect(behind).toBeGreaterThan(0);
    expect(behind).toBeLessThan(1.5 * late);
    expect(late).toBeGreaterThan(0.5);
  });
  it("goes on over the cut from 30 to 31 where it was", () => {
    expect(boxes(31)[0]).toBeCloseTo(boxes(30).at(-1)!, 1);
  });
  it("is still where nothing moves, and has no grooves before Voltkit is there", () => {
    expect(pushMarks(boxes(30)[0]).heels).toBeUndefined();
    expect(pushMarks(boxes(30)[0]).heap).toBe(0);
  });
});
