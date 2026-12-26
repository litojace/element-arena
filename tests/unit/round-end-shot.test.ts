import { describe, expect, it } from "vitest";
import {
  ROUND_END_SHOT,
  RoundEndShot,
  punchOverShot,
  shotTarget,
  shotZoom,
} from "../../apps/client/src/battle/round-end-shot";

const { round, match, pushMs } = ROUND_END_SHOT;

describe("the round's end push-in", () => {
  it("eases out from 1 to its target over pushMs, and holds there", () => {
    expect(shotZoom(0, round, false)).toBe(1);
    const quarter = shotZoom(pushMs / 4, round, false);
    const half = shotZoom(pushMs / 2, round, false);
    // Eased out: past halfway by the first quarter of the time.
    expect(quarter - 1).toBeGreaterThan((round - 1) / 2);
    expect(half).toBeGreaterThan(quarter);
    expect(shotZoom(pushMs, round, false)).toBeCloseTo(round, 10);
    expect(shotZoom(pushMs * 3, round, false)).toBeCloseTo(round, 10);
  });

  it("never moves with Reduce motion on", () => {
    for (const t of [0, pushMs / 2, pushMs, pushMs * 2])
      expect(shotZoom(t, match, true)).toBe(1);
  });

  it("pushes in on the framed fighter only when their side won", () => {
    const duel = { teams: false, roundWinner: "me", winner: null };
    expect(
      shotTarget({ ...duel, phase: "intermission" }, "me", undefined),
    ).toBe(round);
    expect(
      shotTarget({ ...duel, phase: "intermission" }, "rival", undefined),
    ).toBe(1);
    expect(
      shotTarget(
        { teams: false, phase: "finished", winner: "me" },
        "me",
        undefined,
      ),
    ).toBe(match);
    expect(
      shotTarget(
        { teams: false, phase: "finished", winner: "rival" },
        "me",
        undefined,
      ),
    ).toBe(1);
    // Teams: by the framed fighter's team, the winner's own id aside.
    const teams = { teams: true, roundWinner: "mate", roundWinnerTeam: 1 };
    expect(shotTarget({ ...teams, phase: "intermission" }, "me", 1)).toBe(
      round,
    );
    expect(shotTarget({ ...teams, phase: "intermission" }, "me", 0)).toBe(1);
    // A draw, play, a pause, or nobody framed: no push.
    expect(
      shotTarget(
        { teams: true, phase: "intermission", roundWinnerTeam: null },
        "me",
        0,
      ),
    ).toBe(1);
    expect(
      shotTarget({ teams: false, phase: "playing", winner: "me" }, "me", 0),
    ).toBe(1);
    expect(
      shotTarget({ teams: false, phase: "paused", winner: "me" }, "me", 0),
    ).toBe(1);
    expect(
      shotTarget(
        { teams: false, phase: "finished", winner: "me" },
        undefined,
        0,
      ),
    ).toBe(1);
  });

  it("lets the knockout's punch flow into the push, never stacking on it", () => {
    // The camera's extra zoom times the push is the larger of the two.
    for (const [ko, shot] of [
      [1.18, 1],
      [1.18, 1.05],
      [1.02, 1.08],
      [1, 1.1],
    ])
      expect(punchOverShot(ko, shot) * shot).toBeCloseTo(
        Math.max(ko, shot),
        10,
      );
  });

  it("runs once from when play stops, and starts over in play or a new round", () => {
    const shot = new RoundEndShot();
    expect(shot.zoom("room:1", "playing", round, 0, false)).toBe(1);
    expect(shot.zoom("room:1", "intermission", round, 1000, false)).toBe(1);
    expect(
      shot.zoom("room:1", "intermission", round, 1000 + pushMs, false),
    ).toBeCloseTo(round, 10);
    // Back in play: no push, and the next break starts from 1 again.
    expect(shot.zoom("room:1", "playing", 1, 9000, false)).toBe(1);
    expect(shot.zoom("room:1", "intermission", round, 9500, false)).toBe(1);
    // A new round's key starts over too.
    expect(shot.zoom("room:2", "intermission", round, 9600, false)).toBe(1);
  });

  it("carries on from where it is when the target changes, never jumping", () => {
    const shot = new RoundEndShot();
    shot.zoom("room:1", "intermission", round, 0, false);
    const mid = shot.zoom("room:1", "intermission", round, pushMs / 2, false);
    // A forfeit in the break ends the match: the push goes on from mid.
    expect(shot.zoom("room:1", "finished", match, pushMs / 2, false)).toBe(mid);
    expect(
      shot.zoom("room:1", "finished", match, pushMs / 2 + pushMs, false),
    ).toBeCloseTo(match, 10);
  });
});
