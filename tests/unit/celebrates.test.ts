import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";

const room = vi.hoisted(() => ({ teams: false }));
vi.mock("../../apps/client/src/room/teams", () => ({
  isTeams: () => room.teams,
  teamOf: (p: { team: number }) => p.team,
}));
import { celebrates } from "../../apps/client/src/battle/celebrates";

const [you, mate, foe] = [
  { id: "you", team: 0, hp: 40 },
  { id: "mate", team: 0, hp: 0 },
  { id: "foe", team: 1, hp: 20 },
] as any[];
const who = (state: Partial<Snapshot>) =>
  [you, mate, foe]
    .filter((p) => celebrates(state as Snapshot, p))
    .map((p) => p.id);

describe("who celebrates in a fight", () => {
  beforeEach(() => void (room.teams = false));
  it("nobody while it is on", () => {
    for (const phase of ["countdown", "playing"] as const)
      expect(who({ phase, winner: "you", roundWinner: "you" })).toEqual([]);
  });
  it("a round's winner in the break, the match's at the end", () => {
    const won = { winner: "foe", roundWinner: "you" };
    expect(who({ phase: "intermission", ...won })).toEqual(["you"]);
    expect(who({ phase: "finished", ...won })).toEqual(["foe"]);
  });
  it("the side that won, but for whoever fell", () => {
    room.teams = true;
    const won = { winnerTeam: 1, roundWinnerTeam: 0 };
    expect(who({ phase: "intermission", ...won })).toEqual(["you"]);
    expect(who({ phase: "finished", ...won })).toEqual(["foe"]);
  });
  it("a raid's side, without teams", () => {
    expect(who({ phase: "finished", raid: {} as any, winnerTeam: 0 })).toEqual([
      "you",
    ]);
    expect(
      who({ phase: "finished", raid: {} as any, winnerTeam: null }),
    ).toEqual([]);
  });
});
