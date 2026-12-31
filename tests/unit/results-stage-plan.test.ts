// Whose victory scene the results' stage makes ready: one a side, played
// with nobody in its way (results/stage/stage.ts). Everyone's plays in the
// fight itself.
import { expect, it } from "vitest";
import { stagePlan } from "../../apps/client/src/results/screen/stage-plan";
import type { Snapshot } from "../../packages/shared/src/index";
import {
  finishedClimb,
  finishedMatch,
  finishedRaid,
} from "../helpers/finished-rooms";

const LOOK = { victory: "twin-spark", aura: "tide-pool" };
const plan = (s: Snapshot, you = "me") =>
  stagePlan(s, you, () => ({ skin: null, look: { ...LOOK } as never }));
const owners = (s: Snapshot, you?: string) =>
  plan(s, you)
    .actors.filter((a) => a.look.victory)
    .map((a) => a.id);

it("makes yours ready in a duel, a team and a raid", () => {
  expect(owners(finishedMatch("duel", [3, 1]))).toEqual(["me"]);
  expect(owners(finishedMatch("teams", [3, 1]))).toEqual(["me"]);
  expect(owners(finishedRaid(true, [10, 20, 30, 40]))).toEqual(["me"]);
  expect(owners(finishedRaid(true, [10, 20, 30, 40]), "p3")).toEqual(["p3"]);
  expect(owners(finishedClimb(true, 10, 9))).toEqual(["me"]);
});
it("makes everyone's ready in a free-for-all: anyone may win it", () => {
  expect(owners(finishedMatch("ffa", [1, 2, 3, 0]))).toEqual([
    "me",
    "p2",
    "p3",
    "p4",
  ]);
});
it("makes each side's first ready for somebody who only watches", () => {
  expect(owners(finishedMatch("teams", [3, 1]), "watcher")).toEqual([
    "me",
    "p2",
  ]);
});
it("leaves the others all else they wear", () => {
  for (const a of plan(finishedRaid(true, [10, 20])).actors)
    expect(a.look.aura).toBe(LOOK.aura);
});
