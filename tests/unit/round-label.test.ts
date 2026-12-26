import { afterEach, describe, expect, it } from "vitest";
import { MUTATOR_RULES, RULES, roundsNeeded } from "@arena/shared";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { useLanguage } from "../../apps/client/src/i18n";
import { roundLabel } from "../../apps/client/src/round-label";

// The battle HUD's round line (main.ts). Two sides play a best-of; a
// free-for-all is first to N, which with four fighters can run to 9 rounds
// (first to 3), so "BO5" there was false.
describe("the HUD's round label", () => {
  afterEach(() => useLanguage(MESSAGES.en as never));

  it("reads best-of for a duel and 2v2", () => {
    const n = roundsNeeded();
    expect(n).toBe(RULES.roundsToWin);
    expect(roundLabel("duel", 2, n)).toBe(`R2 · BO${n * 2 - 1}`);
    expect(roundLabel("teams", 4, n)).toBe(`R4 · BO${n * 2 - 1}`);
    // Older snapshots without a mode are duels.
    expect(roundLabel(undefined, 1, n)).toBe(`R1 · BO${n * 2 - 1}`);
    // A new player's one-round intro match.
    expect(roundLabel("duel", 1, roundsNeeded([], 1))).toBe("R1 · BO1");
  });

  it("reads first to N in a free-for-all, past round five", () => {
    const n = roundsNeeded();
    expect(roundLabel("ffa", 7, n)).toBe(`R7 · FIRST TO ${n}`);
    expect(roundLabel("ffa", 7, n)).not.toMatch(/BO\d/);
    const quick = roundsNeeded(["quick"]);
    expect(quick).toBe(MUTATOR_RULES.quickRounds);
    expect(roundLabel("ffa", 3, quick)).toBe(`R3 · FIRST TO ${quick}`);
  });

  it("has the free-for-all line in every language, with its number", () => {
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const line = (lines as Record<string, string>)["match.hud.firstTo"];
      expect(line, lang).toContain("{n}");
      useLanguage(lines as never);
      const label = roundLabel("ffa", 7, 3);
      expect(label, lang).toMatch(/^R7 · .*3/);
      expect(label, lang).not.toMatch(/BO\d/);
    }
  });

  it("no longer tells the how-to-play page every match is a best-of", () => {
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const text = (lines as Record<string, string>)["welcome.help.win.text"];
      // The line names the two-sided modes' best-of and the free-for-all's
      // first-to, each with its own number.
      expect(text, lang).toContain("{bestOf}");
      expect(text.split("{rounds}").length - 1, lang).toBeGreaterThanOrEqual(2);
    }
  });
});
