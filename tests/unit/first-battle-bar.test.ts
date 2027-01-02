import { describe, expect, it } from "vitest";
import {
  firstBattleBar,
  goesOn,
} from "../../apps/client/src/curtain/first-battle-bar";
import {
  advanceRunner,
  standingAt,
} from "../../apps/client/src/curtain/runner-gait";

/** A new player's one loading (owner, 1 Jan 2027): its bar moves on steadily. */
describe("the bar while the first battle loads", () => {
  it("goes on by itself between the pieces: a percent a second for 10 s at least", () => {
    let value = 0.5;
    for (let s = 0; s < 10; s++) {
      const next = firstBattleBar(value, 1000, 0);
      expect(next - value).toBeGreaterThan(0.01);
      value = next;
    }
    // And still on a very slow phone, a minute in.
    value = firstBattleBar(0.5, 60_000, 0);
    expect(firstBattleBar(value, 5_000, 0) - value).toBeGreaterThan(0.002);
  });
  it("goes as far in one long wait as in many short ones", () => {
    let value = 0.5;
    for (let i = 0; i < 100; i++) value = firstBattleBar(value, 100, 0);
    expect(value).toBeCloseTo(firstBattleBar(0.5, 10_000, 0), 6);
  });
  // It stood at 95% for most of a second as the last piece had taken it there.
  it("moves on at a percent a second once every piece is in, for 2 s more", () => {
    let value = 0.6;
    for (let ms = 0; ms < 3_000; ms += 100) {
      const next = firstBattleBar(value, 100, 1);
      expect(next - value).toBeGreaterThan(0.001);
      value = next;
    }
  });
  it("never goes back as pieces come, nor past its end", () => {
    let before = 0.5;
    for (const arena of [0, 0, 0.05, 0.05, 0.57, 0.7, 0.95, 1]) {
      const at = firstBattleBar(before, 900, arena);
      expect(at).toBeGreaterThan(before);
      expect(at).toBeLessThanOrEqual(0.97);
      before = at;
    }
  });

  // On main's model the runner, and the fill with it, stood until the bar was
  // half a stride ahead: for seconds, on a slow start (owner, 1 Jan 2027).
  for (const legs of [true, false])
    it(`never stands still for more than 0.7 s on a slow start (${legs ? "its legs going" : "Low: a glide"})`, () => {
      const phone = { bar: 426, leg: 10 };
      // The account takes 6 s, the room 6 more, the arena's pieces 8 more.
      const from = goesOn(0.5, 0.7, 6_000);
      const bar = (ms: number, value: number) =>
        ms < 6_000
          ? goesOn(0.5, 0.7, ms)
          : firstBattleBar(
              value,
              100,
              ms < 12_000 ? 0 : ms < 16_000 ? 0.3 : 0.6,
              from,
            );
      let gait = standingAt(0.5),
        value = 0.5,
        moved = { at: gait.at, since: 0 },
        longest = 0,
        asked = 0;
      for (let ms = 0; ms < 20_000; ms += 1000 / 60) {
        // The curtain asks every 100 ms.
        if (ms >= asked) {
          value = Math.max(value, bar(asked, value));
          asked += 100;
        }
        gait = advanceRunner(gait, value, 1 / 60, phone, legs, 1, true);
        expect(gait.at).toBeLessThanOrEqual(value);
        if ((gait.at - moved.at) * phone.bar < 0.5) continue;
        longest = Math.max(longest, ms - moved.since);
        moved = { at: gait.at, since: ms };
      }
      expect(longest).toBeLessThan(700);
      expect(20_000 - moved.since).toBeLessThan(700);
    });
});
