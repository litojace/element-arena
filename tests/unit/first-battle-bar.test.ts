import { describe, expect, it } from "vitest";
import { firstBattleBar } from "../../apps/client/src/curtain/first-battle-bar";

/** A new player's one loading (owner, 1 Jan 2027): its bar moves on steadily. */
describe("the bar while the first battle loads", () => {
  it("goes on by itself between the pieces: a percent a second for 10 s at least", () => {
    for (let s = 0; s < 10; s++)
      expect(
        firstBattleBar(0, (s + 1) * 1000) - firstBattleBar(0, s * 1000),
      ).toBeGreaterThan(0.01);
    // And still on a very slow phone, a minute in.
    expect(
      firstBattleBar(0, 65_000) - firstBattleBar(0, 60_000),
    ).toBeGreaterThan(0.002);
  });
  it("never goes back as pieces come, nor past its end", () => {
    let before = 0;
    for (const [i, arena] of [0, 0, 0.05, 0.05, 0.57, 0.7, 0.95, 1].entries()) {
      const at = firstBattleBar(arena, i * 900);
      expect(at).toBeGreaterThan(before);
      expect(at).toBeLessThanOrEqual(0.97);
      before = at;
    }
  });
});
