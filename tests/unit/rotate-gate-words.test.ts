import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENGLISH } from "../../apps/client/src/i18n";

/**
 * The cover that asks for landscape is in the page's markup, in English,
 * before any script runs; boot.ts then words it in the player's language.
 */
describe("the rotate cover's words", () => {
  const html = readFileSync("apps/client/index.html", "utf8");
  const cover = html.slice(html.indexOf('id="rotate-gate"'));

  it("starts with the same English as the game's lines", () => {
    for (const key of [
      "misc.rotate.title",
      "misc.rotate.note",
      "misc.rotate.turn",
    ] as const)
      expect(cover).toMatch(new RegExp(`>\\s*${ENGLISH[key]}\\s*<`));
  });

  it("is worded as soon as the language is known, before the game loads", () => {
    const boot = readFileSync("apps/client/src/boot.ts", "utf8");
    const worded = boot.indexOf("wordRotateGate();");
    expect(worded).toBeGreaterThan(boot.indexOf("languageReady()"));
    expect(worded).toBeLessThan(boot.indexOf('import("./main")'));
  });
});
