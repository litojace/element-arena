import { describe, expect, it } from "vitest";
import { RULES } from "../../packages/shared/src/index";
import { buildBattle } from "../../scripts/app-store/preview/battle-sim";
import { FIGHTS } from "../../scripts/app-store/preview/fights";

// The App Store previews' fights (scripts/app-store/preview): a PvP round's
// clock must run down live on film. It once was reset to 1:24 after every
// tick (a stills trick), and every PvP clip showed a frozen 01:24.
describe("app preview fights", () => {
  for (const name of ["duel", "teams", "ffa"])
    it(`${name}: the round clock starts full and runs down`, () => {
      const { arena, tick } = buildBattle(FIGHTS[name].battle, 1);
      const left = () => arena.deadline - arena.time;
      expect(left()).toBeCloseTo(RULES.roundSeconds, 5);
      for (let t = 0; t < 3 * RULES.tick; t++) tick([]);
      expect(left()).toBeCloseTo(RULES.roundSeconds - 3, 1);
    });
});
