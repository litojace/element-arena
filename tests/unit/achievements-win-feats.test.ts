import { expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation";
import { matchSummary } from "../../apps/server/src/match-summary";

// How a win was won (apps/server/src/achievements/win-feats.ts), as the match
// summary carries it to the database, and the moves a fight counts.
function wonBy(change: (a: Arena) => void = () => {}) {
  const a = new Arena("FEATS");
  a.add("p1", "Ana", "voltkit");
  a.add("p2", "Ben", "tidefin");
  a.start();
  a.winnerTeam = 0;
  a.roundLog = [0, 0];
  a.players[0].stats.ults = 1;
  a.players[0].stats.skills = 4;
  change(a);
  return matchSummary(a, (id) => id).players.map((p) => p.feats);
}

it("says nothing of an ordinary win, nor of who lost", () => {
  expect(wonBy()).toEqual([undefined, undefined]);
});
it("knows a win without skills, without an ultimate, and a close one", () => {
  expect(wonBy((a) => (a.players[0].stats.ults = 0))[0]).toEqual([
    "no-ultimate",
  ]);
  expect(
    wonBy((a) => Object.assign(a.players[0].stats, { ults: 0, skills: 0 }))[0],
  ).toEqual(["no-ultimate", "no-skill"]);
  expect(wonBy((a) => (a.players[0].hp = 3))[0]).toEqual(["low-health"]);
  expect(wonBy((a) => (a.players[0].hp = 0))[0]).toBeUndefined();
});
it("knows Roulette", () => {
  expect(wonBy((a) => a.mutators.add("random"))[0]).toEqual(["roulette"]);
});
it("gives nothing for a match the other left before a round", () => {
  expect(
    wonBy((a) => {
      a.players[0].stats.skills = 0;
      a.roundLog = [];
    })[0],
  ).toBeUndefined();
});

it("counts dashes, and starts again with the next match", () => {
  const a = new Arena("MOVES");
  const p = a.add("p1", "Ana", "voltkit")!;
  a.add("p2", "Ben", "tidefin");
  a.start();
  a.phase = "playing";
  a.submit(p, {
    seq: 1,
    dx: 1,
    dy: 0,
    angle: 0,
    dash: true,
    basic: false,
    skill: -1,
  });
  a.tick();
  expect(a.movesOf("p1")).toEqual({ dashes: 1, orbs: 0 });
  Object.assign(p.stats, { skills: 3, ults: 1, healed: 250 });
  expect(a.deedsOf(p)).toEqual({
    skillUses: 3,
    ults: 1,
    healed: 250,
    dashes: 1,
    orbs: 0,
  });
  a.start();
  expect(a.movesOf("p1")).toEqual({ dashes: 0, orbs: 0 });
});
