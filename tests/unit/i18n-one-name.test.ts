import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { CHARACTERS } from "../../packages/shared/src/index";
import { RAID_ATTACKS } from "../../packages/shared/src/raid";

// One thing has one name (docs/localization.md): a skill is called what its
// button calls it, a boss's attack what the raid calls it, in every area. A
// raid tip once named a skill the player had no button for.
const en = MESSAGES.en as Record<string, string>;
const NAMES = new Map<string, string>([
  ...Object.values(CHARACTERS).flatMap((c) =>
    [c.basic, ...c.skills].map(
      (a) => [a.name, `skills.name.${a.id}`] as [string, string],
    ),
  ),
  ...Object.entries(RAID_ATTACKS).map(
    ([id, a]) => [a.name, `raid.attack.${id}`] as [string, string],
  ),
]);

/** Other things that share a skill's English: a skin, a rite of the Spire's. */
const OTHER_THING = /^(shop\.|skills\.rite\.)/;
/** Only names of two words or more can be found inside a sentence: "Glare" or
 * "Tunnel" there may be the everyday word. */
const inSentences = [...NAMES]
  .filter(([name]) => name.includes(" "))
  // As it is, not in the plural, which other languages spell another way.
  .map(([name, own]) => ({ name, own, said: new RegExp(`\\b${name}\\b`) }));

describe("one thing has one name", () => {
  for (const [locale, messages] of Object.entries(MESSAGES)) {
    const lines = messages as Record<string, string>;
    const keys = Object.keys(en).filter((key) => !OTHER_THING.test(key));

    it(`each skill and boss attack, alone on a line, in ${locale}`, () => {
      const others = keys
        .filter((key) => NAMES.has(en[key]))
        .filter((key) => lines[key] !== lines[NAMES.get(en[key])!])
        .map((key) => `${key} (${en[key]}): ${lines[key]}`);
      expect(others.join("\n")).toBe("");
    });

    it(`each one a raid's or the Spire's sentence names, in ${locale}`, () => {
      const others: string[] = [];
      for (const key of keys.filter((k) => /^(raid|spire)\./.test(k)))
        for (const { name, own, said } of inSentences)
          if (
            said.test(en[key]) &&
            !lines[key].toLowerCase().includes(lines[own].toLowerCase())
          )
            others.push(`${key} (${name} is ${lines[own]}): ${lines[key]}`);
      expect(others.join("\n")).toBe("");
    });
  }
});
