import { afterEach, describe, expect, it } from "vitest";
import { setLocale } from "../../apps/client/src/i18n";
import { attackName, attackSummary } from "../../apps/client/src/raid-words";
import { spireFloorLine, spireFloorPlan } from "../../apps/client/src/spire-ui";
import { RAID_ATTACKS } from "../../packages/shared/src/raid";
import { SPIRE_FLOORS, SPIRE_ZONES } from "../../packages/shared/src/spire";

// A Spire boss floor's briefing names the Ascendant's new moves. It printed
// the shared data's English in every language, though the raids already had
// each move's name and summary translated.
const bossFloors = Object.values(SPIRE_FLOORS).filter((f) => f.kind === "boss");

afterEach(async () => await setLocale("en"));

describe("a Spire boss floor's new moves", () => {
  for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"] as const)
    it(`are named and told in ${lang}`, async () => {
      await setLocale(lang);
      expect(bossFloors.length).toBeGreaterThan(0);
      for (const f of bossFloors) {
        const plan = spireFloorPlan(f);
        const line = spireFloorLine(f);
        for (const move of SPIRE_ZONES[f.zone].ascendantMoves) {
          const where = `floor ${f.floor}, ${move}`;
          expect(attackSummary(move), where).not.toBe(
            RAID_ATTACKS[move].summary,
          );
          expect(plan, where).toContain(attackName(move));
          expect(plan, where).toContain(attackSummary(move));
          expect(line, where).toContain(attackName(move));
        }
      }
    });
});
