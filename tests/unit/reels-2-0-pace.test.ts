import { describe, expect, it } from "vitest";
import { track } from "../../scripts/instagram/reels-2-0/camera";
import {
  bigMoments,
  cameraMoves,
  PACE,
} from "../../scripts/instagram/reels-2-0/pace";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

describe("a boss fight leaves the eye time", () => {
  const scene = SCENES["cragmuff-pillars"];
  const fight = play("cragmuff-pillars", scene.seed!);
  const moments = bigMoments(scene, fight);
  const moves = cameraMoves(track(scene, fight.where).slice(scene.warm));

  it("shows two charges and three ultimates, one after the other", () => {
    expect(moments.map(({ what }) => what)).toEqual([
      "charge",
      "skyline-lance",
      "charge",
      "full-moon",
      "whiteout",
    ]);
  });

  it("has plain fighting between two big moments", () => {
    const air = moments.slice(1).map(({ from }, i) => from - moments[i].to);
    for (const gap of air) expect(gap).toBeGreaterThanOrEqual(PACE.air);
  });

  it("moves the camera slowly, and never while something big is shown", () => {
    expect(moves).toHaveLength(3);
    for (const { from, to } of moves) {
      expect(to - from).toBeGreaterThanOrEqual(PACE.move.least);
      expect(to - from).toBeLessThanOrEqual(PACE.move.most + 1e-6);
      for (const moment of moments)
        expect(to <= moment.from || from >= moment.to).toBe(true);
    }
  });
});

describe("cameraMoves", () => {
  it("tells one move from the next by the rest between them", () => {
    const shots = [0, 0, 1, 2, 2, 2, 3, 3].map((x) => ({ x, y: 0, z: 1 }));
    expect(
      cameraMoves(shots).map(({ from, to }) => [from * 30, to * 30]),
    ).toEqual([
      [1, 3],
      [5, 6],
    ]);
  });
});
