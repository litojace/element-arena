import { describe, expect, it } from "vitest";
import { ULT_SLOT, blankInput } from "../../packages/shared/src/index";
import {
  playScript,
  type Script,
} from "../../scripts/instagram/reels-2-0/script";
import { countReversals } from "../../scripts/instagram/reels-2-0/turns";

const SEATS = ["me", "p2"];

/** An arena of two that only knows where its fighters are. */
function play(script: Script) {
  let frame = 0;
  const players = SEATS.map((id, i) => ({
    id,
    x: 100 + i * 200,
    y: 100,
    angle: 0,
    ult: 0,
    cooldowns: [9, 9, 9, 9],
  }));
  const arena = { players, botInput: () => ({ ...blankInput(), basic: true }) };
  playScript(arena, script, SEATS, () => frame);
  const press = (seat: number, at: number) => {
    frame = at;
    return (arena.botInput as any)(players[seat], blankInput());
  };
  return { players, press };
}

describe("a fight played to a script", () => {
  it("runs to its goal and stops there", () => {
    const { players, press } = play([[{ at: 0, run: [200, 100] }], []]);
    expect(press(0, 0)).toMatchObject({ dx: 1, dy: 0 });
    players[0].x = 199;
    expect(press(0, 1)).toMatchObject({ dx: 0, dy: 0 });
  });

  it("has the move ready it casts, at its frame only, aimed at its foe", () => {
    const { players, press } = play([
      [{ at: 1, cast: ULT_SLOT, aim: "p2" }],
      [],
    ]);
    expect(press(0, 29).skill).toBe(-1);
    expect(press(0, 30)).toMatchObject({ skill: ULT_SLOT, aimX: 300 });
    expect(players[0].ult).toBe(100);
    expect(press(0, 31).skill).toBe(-1);
  });

  it("strikes once it stands, never while it runs, till it is told to stop", () => {
    const { players, press } = play([
      [
        { at: 0, run: [200, 100] },
        { at: 0, strike: "p2" },
        { at: 1, strike: null },
      ],
      [],
    ]);
    expect(press(0, 0).basic).toBe(false);
    players[0].x = 200;
    const stands = Array.from({ length: 10 }, (_, i) => press(0, i + 1).basic);
    expect(stands[0]).toBe(false);
    expect(stands.at(-1)).toBe(true);
    expect(press(0, 30).basic).toBe(false);
  });

  it("turns to what it is told to look at, without a swing", () => {
    const { press } = play([[{ at: 0, look: "p2" }], []]);
    expect(press(0, 0)).toMatchObject({ aimX: 300, basic: false });
    expect(press(0, 20)).toMatchObject({ aimX: 300, basic: false });
  });

  it("says whom the script names that is not there", () => {
    const { press } = play([[{ at: 0, strike: "p9" }], []]);
    expect(() => press(0, 0)).toThrow('nobody called "p9"');
  });
});

describe("walking back the way one came", () => {
  const way = (vy: number, walks: boolean) => ({
    vx: 0,
    vy,
    walks,
    dashes: false,
  });
  it("counts a walk that turns round at once", () => {
    expect(countReversals([way(100, true), way(-100, true)])).toBe(1);
  });
  it("does not count being thrown back by a hit", () => {
    expect(countReversals([way(100, true), way(-100, false)])).toBe(0);
  });
});
