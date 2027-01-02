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

/** Shot 4: Pyranda comes out of the door, left of Voltkit. */
const shot4 = (voltkit: "left" | "right"): WaysFrame[] =>
  [0, 1].map((i) => {
    const x = { stairs: 300, pyranda: 300 + 90 * i, voltkit: 640 };
    return {
      ...{ camera: "wall", x, stillX: x },
      who: [
        { who: "pyranda", facing: "right", arms: {} },
        { who: "voltkit", facing: voltkit, arms: {} },
      ],
    };
  });
test("in shot 4 Voltkit doesn't turn its back on Pyranda", () => {
  const found = (voltkit: "left" | "right") =>
    wrongWays(WAYS, [{ shot: "4", frames: shot4(voltkit) }]);
  expect(found("left")).toEqual([]);
  expect(found("right").map(({ who }) => who)).toContain("voltkit");
});
