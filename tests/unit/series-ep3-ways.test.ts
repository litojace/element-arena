/** Episode 3's table of who turns toward what (plan/ways.ts), and the shared
 *  rule on it (continuity/ways.ts). The frames: film/check-ways.mts. */
import { expect, test } from "vitest";
import {
  wrongWays,
  type WaysFrame,
} from "../../scripts/series/continuity/ways";
import { CUT_SHOTS } from "../../scripts/series/episodes/ep3/plan/cut";
import { PLACES, WAYS } from "../../scripts/series/episodes/ep3/plan/ways";

const CAST = ["voltkit", "pyranda", "mossloth", "coilemur", "shadopus"];

test("every row is about a shot of the cut, and something that is there", () => {
  const shots = new Set(CUT_SHOTS.map(({ name }) => name)),
    known = new Set([...CAST, ...Object.keys(PLACES)]);
  expect(
    WAYS.filter(
      ({ shot, who, toward, meant }) =>
        !shots.has(shot) ||
        !CAST.includes(who) ||
        !(meant || known.has(toward)),
    ),
  ).toEqual([]);
});

/** Shot 6: Pyranda sits left of Voltkit, and looks up at it. */
const shot6 = (pyranda: "left" | "right"): WaysFrame[] =>
  [0, 1].map(() => {
    const x = { stairs: 300, pyranda: 390, voltkit: 640 };
    return {
      ...{ camera: "wall", x, stillX: x },
      who: [
        { who: "pyranda", facing: pyranda, arms: {} },
        { who: "voltkit", facing: "down", arms: {} },
      ],
    };
  });
test("in shot 6 Pyranda doesn't turn its back on Voltkit", () => {
  const found = (pyranda: "left" | "right") =>
    wrongWays(WAYS, [{ shot: "6", frames: shot6(pyranda) }]);
  expect(found("right")).toEqual([]);
  expect(found("left").map(({ who }) => who)).toContain("pyranda");
});
