import { describe, expect, it } from "vitest";
import { track } from "../../scripts/instagram/reels-2-0/camera";
import {
  bigMoments,
  cameraMoves,
  PACE,
} from "../../scripts/instagram/reels-2-0/pace";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

/** Each boss film, its big moments in order and its camera's moves. */
const FILMS = [
  {
    film: "cragmuff-pillars",
    story: ["charge", "skyline-lance", "debris", "charge", "full-moon"],
    // The first as the Reel's opening gives way.
    moves: 4,
  },
  {
    film: "tidelotl-island",
    story: ["dive", "dive", "leaf-storm", "thunderstorm"],
    moves: 1,
  },
  {
    film: "inkpurr-yard",
    story: ["split", "radiant-flare"],
    // Still, for whoever looks for the shadow; then in on the cat asleep.
    moves: 1,
  },
  { film: "twins-late", story: ["thunderclap", "mountain-wake"], moves: 0 },
  { film: "twins-both", story: [], moves: 0 },
];

describe.each(FILMS)("$film leaves the eye time", (told) => {
  const scene = SCENES[told.film];
  const fight = play(told.film, scene.seed!);
  const moments = bigMoments(scene, fight);
  const moves = cameraMoves(track(scene, fight.where).slice(scene.warm));

  it("shows its big moments one after the other", () =>
    expect(moments.map(({ what }) => what)).toEqual(told.story));

  it("has plain fighting between two big moments", () => {
    const air = moments.slice(1).map(({ from }, i) => from - moments[i].to);
    for (const gap of air) expect(gap).toBeGreaterThanOrEqual(PACE.air);
  });

  it("moves the camera slowly, and never while something big is shown", () => {
    expect(moves).toHaveLength(told.moves);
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
