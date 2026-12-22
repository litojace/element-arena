import { describe, expect, it } from "vitest";
import { blankInput } from "../../packages/shared/src/index";
import {
  COMMIT,
  SteadyBrain,
} from "../../scripts/app-store/preview/steady-brain";

// The App Store previews' film-only bot steadiness (scripts/app-store/
// preview/steady-brain.ts): the game's Hard bots turned back up to ten
// times a second, which read as jerky movement on film (owner, 18 Dec).
describe("SteadyBrain", () => {
  // A bot that reverses every tick, with a dash and a skill now and then.
  const jittery = () => {
    let t = 0;
    return {
      think: () => {
        t++;
        return {
          ...blankInput(),
          dx: t % 2 ? 1 : -1,
          dy: 0,
          skill: t % 10 === 0 ? 1 : -1,
          dash: t === 25,
        };
      },
      reset: () => {},
    };
  };

  it("turns back at most once per COMMIT ticks while walking", () => {
    const brain = new SteadyBrain(jittery());
    let last = 0,
      turns = 0;
    for (let t = 1; t <= 90; t++) {
      const input = brain.think(null, null);
      if (input.dash) continue;
      const dir = Math.sign(input.dx);
      if (last && dir && dir !== last) turns++;
      if (dir) last = dir;
    }
    // Unsteadied, this bot turns back 89 times in 90 ticks.
    expect(turns).toBeLessThanOrEqual(Math.ceil(90 / COMMIT) + 1);
  });

  it("passes the bot's other decisions through", () => {
    const brain = new SteadyBrain(jittery());
    const inputs = Array.from({ length: 30 }, () => brain.think(null, null));
    expect(inputs.filter((i) => i.skill === 1)).toHaveLength(3);
    expect(inputs.filter((i) => i.dash)).toHaveLength(1);
  });
});
