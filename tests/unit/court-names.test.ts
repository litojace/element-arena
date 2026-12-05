import { describe, expect, it } from "vitest";
import { ARENAS, ARENA_ROTATION } from "@arena/shared";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { useLanguage } from "../../apps/client/src/i18n";
import { arenaName, arenaTip } from "../../apps/client/src/court-names";

// The PvP courts' names and tips in six languages (i18n/areas/match/).
// The English lines are the shared data's own words, so the server, the
// bots' notes and the client never tell two stories about a court.
describe("court names and tips", () => {
  it("has every court's name and tip in every language", () => {
    for (const [lang, lines] of Object.entries(MESSAGES))
      for (const id of ARENA_ROTATION)
        for (const part of ["name", "tip"])
          expect(
            (lines as Record<string, string>)[`match.arena.${id}.${part}`],
            `${lang} ${id} ${part}`,
          ).toBeTruthy();
  });

  it("keeps the English lines word for word the shared data's", () => {
    const en = MESSAGES.en as Record<string, string>;
    for (const id of ARENA_ROTATION) {
      expect(en[`match.arena.${id}.name`]).toBe(ARENAS[id].name);
      expect(en[`match.arena.${id}.tip`]).toBe(ARENAS[id].tip);
    }
  });

  it("shows a court in the player's language, and another arena by its own name", () => {
    useLanguage(MESSAGES.vi as never);
    expect(arenaName("classic")).toBe("Võ Đường Trúc");
    expect(arenaTip("tide-pools")).toBe(
      (MESSAGES.vi as Record<string, string>)["match.arena.tide-pools.tip"],
    );
    expect(arenaName("lagoon")).toBe(ARENAS.lagoon.name);
    useLanguage(MESSAGES.en as never);
    expect(arenaName("classic")).toBe("Bamboo Dojo");
  });
});
